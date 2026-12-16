#!/usr/bin/env node
// Builds and checks the MCP entries defined in config/entries.json.
//   node scripts/mcp.mjs gen                 write .mcp.json (the entries the plugin installs)
//   node scripts/mcp.mjs user-scope [name..] print `claude mcp add-json --scope user` commands
//   node scripts/mcp.mjs verify              list each entry's tools offline and assert them against the spec
// No Siweb360 API call is made: the servers are only asked for tools/list, with a dummy token.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SPEC = 'openapi/siweb360.yaml';
const cfg = JSON.parse(readFileSync(`${ROOT}/config/entries.json`, 'utf8'));
// The repo has no package.json, so the YAML parser is a pinned npx package too.
const spec = JSON.parse(execFileSync('npx', ['-y', 'js-yaml@4.1.0', `${ROOT}/${SPEC}`], { encoding: 'utf8', maxBuffer: 64e6 }));

const ops = Object.entries(spec.paths).flatMap(([path, item]) =>
  ['get', 'post', 'put', 'delete', 'patch'].filter((m) => item[m]).map((method) => ({ path, method, ...item[method] })));
const domainOf = (op) => Object.keys(cfg.domainTagPrefixes).find((d) => op.tags[0].startsWith(cfg.domainTagPrefixes[d])) || 'erp';
// Tool ID rule of @ivotoby/openapi-mcp-server 1.18.0 (generateToolId): METHOD::path, {x} -> ---x, / -> __
const toolId = (op) => `${op.method.toUpperCase()}::${op.path.replace(/^\//, '').replace(/\{([^}]+)\}/g, '---$1').replace(/\//g, '__')}`;

function expected(e) {
  if (e.operationIds) return ops.filter((op) => e.operationIds.includes(op.operationId));
  return ops.filter((op) => domainOf(op) === e.domain && e.methods.includes(op.method) && !(e.excludeOperationIds || []).includes(op.operationId));
}

function server(e, specPath, headers = cfg.auth[e.auth]) {
  let filters;
  if (e.operationIds || e.excludeOperationIds) {
    // Tag filters cannot drop a single operation, so these entries list their tools one by one.
    filters = ['--tools', 'explicit', ...expected(e).flatMap((op) => ['--tool', toolId(op)])];
  } else {
    const tags = [...new Set(ops.filter((op) => domainOf(op) === e.domain).map((op) => op.tags[0]))];
    filters = [...tags.flatMap((t) => ['--tag', t]), ...e.methods.flatMap((m) => ['--operation', m])];
  }
  return { command: 'npx', args: ['-y', cfg.package, '--api-base-url', cfg.baseUrl, '--openapi-spec', specPath, ...filters], env: { API_HEADERS: headers } };
}

const pluginJson = () => `${JSON.stringify({ mcpServers: Object.fromEntries(
  cfg.entries.filter((e) => e.default).map((e) => [e.name, server(e, `\${CLAUDE_PLUGIN_ROOT}/${SPEC}`)])) }, null, 2)}\n`;

function listTools({ command, args, env }) {
  return new Promise((ok, fail) => {
    const p = spawn(command, args, { env: { ...process.env, ...env, VERBOSE: 'false' }, stdio: ['pipe', 'pipe', 'pipe'] });
    let buf = '', err = '';
    const send = (m) => p.stdin.write(`${JSON.stringify(m)}\n`);
    const timer = setTimeout(() => { p.kill(); fail(new Error(`timeout\n${err}`)); }, 180000);
    p.stderr.on('data', (d) => (err += d));
    p.on('exit', (code) => { clearTimeout(timer); fail(new Error(`server exited (${code}) before listing tools\n${err}`)); });
    p.stdout.on('data', (d) => {
      buf += d;
      for (let i = buf.indexOf('\n'); i >= 0; i = buf.indexOf('\n')) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 1);
        let m; try { m = JSON.parse(line); } catch { continue; }
        if (m.id === 1) { send({ jsonrpc: '2.0', method: 'notifications/initialized' }); send({ jsonrpc: '2.0', id: 2, method: 'tools/list' }); }
        if (m.id === 2) { clearTimeout(timer); p.kill(); m.error ? fail(new Error(JSON.stringify(m.error))) : ok(m.result.tools); }
      }
    });
    send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'siweb360-verify', version: '0' } } });
  });
}

async function verify() {
  const fails = [];
  const check = (ok, msg) => { if (!ok) fails.push(msg); };
  check(readFileSync(`${ROOT}/.mcp.json`, 'utf8') === pluginJson(), '.mcp.json is stale: run `node scripts/mcp.mjs gen`');

  const gets = {};
  for (const op of ops.filter((o) => o.method === 'get')) gets[domainOf(op)] = (gets[domainOf(op)] || 0) + 1;
  console.log(`spec: ${ops.length} operations; GET-only per domain: ${JSON.stringify(gets)}`);

  const seen = new Map();
  const listed = [];
  for (const e of cfg.entries) {
    const want = expected(e);
    for (const op of want) seen.set(op.operationId, (seen.get(op.operationId) || 0) + 1);
    const tools = await listTools(server(e, `${ROOT}/${SPEC}`, 'Authorization:Bearer verify-dummy'));
    const names = tools.map((t) => t.name);
    listed.push(...names);
    // Claude's API rejects OpenAPI 3.0's boolean exclusiveMinimum/Maximum and Claude Code then drops the tool.
    const boolExclusive = tools.filter((t) => /"exclusive(Minimum|Maximum)":(true|false)/.test(JSON.stringify(t.inputSchema)));
    check(!boolExclusive.length, `${e.name}: boolean exclusiveMinimum/Maximum in ${boolExclusive.map((t) => t.name)} (Claude drops these tools)`);
    const desc = tools.map((t) => (t.description || '').length).sort((a, b) => a - b);
    console.log(`${e.name.padEnd(21)} ${e.default ? 'default' : 'opt-in '} tools=${tools.length} expected=${want.length} desc median/max=${desc[desc.length >> 1] ?? 0}/${desc.at(-1) ?? 0} chars`);
    check(tools.length === want.length, `${e.name}: ${tools.length} tools, expected ${want.length}`);
    check(new Set(names).size === names.length, `${e.name}: duplicate tool names`);
    // An entry is all-read or all-write, so allowing a whole server never lets writes through.
    const reads = want.filter((op) => op.method === 'get').length;
    check(reads === 0 || reads === want.length, `${e.name}: mixes GET and write operations`);
    if (reads) check(e.domain && tools.length === gets[e.domain], `${e.name}: expected all ${gets[e.domain]} ${e.domain} GET operations`);
    // The plugin installs only Bearer entries, which keeps VeriFactu quick-ticket opt-in.
    if (e.default) check(e.auth === 'bearer', `${e.name}: only Bearer entries may be installed by the plugin`);
  }
  // Every operation is exposed by exactly one entry.
  check(ops.every((op) => seen.get(op.operationId) === 1), `operations not covered exactly once: ${ops.filter((op) => seen.get(op.operationId) !== 1).map((op) => op.operationId)}`);

  // Every listed tool is in exactly one domain skill's table, and every table row names a real tool.
  const rows = readdirSync(`${ROOT}/skills`).flatMap((d) =>
    [...readFileSync(`${ROOT}/skills/${d}/SKILL.md`, 'utf8').matchAll(/^\| `([^`]+)` +\|/gm)].map((m) => m[1]));
  check(listed.every((n) => rows.filter((r) => r === n).length === 1), `tools missing from or repeated in skills: ${listed.filter((n) => rows.filter((r) => r === n).length !== 1)}`);
  check(rows.every((r) => listed.includes(r)), `skill tables name unknown tools: ${rows.filter((r) => !listed.includes(r))}`);

  if (fails.length) { console.error(`FAIL\n- ${fails.join('\n- ')}`); process.exit(1); }
  console.log('OK');
}

const [cmd, ...names] = process.argv.slice(2);
if (cmd === 'gen') writeFileSync(`${ROOT}/.mcp.json`, pluginJson());
else if (cmd === 'user-scope') {
  const unknown = names.filter((n) => !cfg.entries.some((e) => e.name === n));
  if (unknown.length) { console.error(`unknown entry: ${unknown.join(', ')}; known: ${cfg.entries.map((e) => e.name).join(', ')}`); process.exit(2); }
  for (const e of cfg.entries.filter((x) => (names.length ? names.includes(x.name) : x.default))) {
    const json = JSON.stringify(server(e, `${ROOT}/${SPEC}`)).replace(/'/g, `'\\''`);
    console.log(`claude mcp add-json --scope user ${e.name} '${json}'`);
  }
} else if (cmd === 'verify') await verify();
else { console.error('usage: node scripts/mcp.mjs gen | verify | user-scope [entry...]'); process.exit(2); }
