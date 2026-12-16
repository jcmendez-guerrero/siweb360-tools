# siweb360-tools

> **Unofficial.** This is a community project. It is **not affiliated with, endorsed by or supported by Siweb or Sygna**.
> The API description in `openapi/siweb360.yaml` was derived from Siweb360's public developer docs: <https://app.siweb360.com/developers>.
> **Response schemas were inferred from published examples and may not match the live API.**

A Claude Code plugin that exposes the Siweb360 / Sygna Public API (v1.5.0) through MCP, plus skills with workflow notes.
The `siweb360` skill holds the shared rules, and there is one skill per API domain (`siweb360-contactos`, `-presupuestos`, `-albaranes`, `-empleados`, `-facturas`, `-compras`, `-inventario`, `-contabilidad`, `-informes`, `-tickets`, `-control-horario`, `-auctions`, `-club`). Each domain skill lists its tools, which entry serves them, and the business rules stated in the spec.

| MCP entry              | Installed by the plugin | Tools | What                                                                                                               |
| ---------------------- | ----------------------- | ----- | ------------------------------------------------------------------------------------------------------------------ |
| `siweb-erp`            | yes                     | 41    | ERP GET operations (facturas, presupuestos, albaranes, compras, contactos, inventario, control horario, informes…) |
| `siweb-auctions`       | yes                     | 14    | Auctions GET operations                                                                                            |
| `siweb-club`           | yes                     | 17    | Club GET operations (reservas, monedero, puntos, bonos, membresías)                                                |
| `siweb-erp-write`      | yes                     | 35    | ERP POST/PUT/DELETE, **without** VeriFactu quick-ticket                                                            |
| `siweb-auctions-write` | yes                     | 22    | Auctions POST/PUT                                                                                                  |
| `siweb-club-write`     | yes                     | 3     | Club: create and cancel bookings, enrol in loyalty                                                                 |
| `siweb-verifactu`      | no (opt-in)             | 1     | `POST /api/verifactu-external/quick-ticket` (creates VeriFactu tax records)                                        |

Every one of the spec's 133 operations is in exactly one entry. `node scripts/mcp.mjs verify` checks this.

## Requirements

- Node.js 18+ with `npx` (the servers run through `npx`).
- A Siweb360 / Sygna API token: Sygna → Configuración → API → select your company → Generar API Key.

## 1. Set the token (environment only)

Secrets come **only** from environment variables. Never put a token in a file in this repository. Add these to your shell profile (for example `~/.zshrc`), then restart Claude Code:

```bash
export SIWEB360_API_TOKEN='...'
```

Set `SIWEB360_VERIFACTU_KEY` only if you enable `siweb-verifactu`. It is a different key, from Configuración → VeriFactu.

If the variable is unset, Claude Code shows a missing-variable warning and API calls fail with 401.

## 2. Install

### As a plugin (recommended, user scope, works in every project)

In a Claude Code session:

```text
/plugin install jcmendez-guerrero/siweb360-tools
```

Or in two steps: `/plugin marketplace add jcmendez-guerrero/siweb360-tools`, then `/plugin install siweb360-tools@siweb360-tools`.
From the shell: `claude plugin install siweb360-tools --marketplace jcmendez-guerrero/siweb360-tools`.
The plugin installs every entry except `siweb-verifactu`, plus the skills.

### Manually with `claude mcp add` (user scope)

Clone the repository, then print the commands (they point at the spec inside your clone):

```bash
git clone https://github.com/jcmendez-guerrero/siweb360-tools.git && cd siweb360-tools
```

```bash
node scripts/mcp.mjs user-scope
```

That prints one `claude mcp add-json --scope user <name> '<json>'` line per entry the plugin would install. Pass entry names to pick, for example `node scripts/mcp.mjs user-scope siweb-erp siweb-club` for read-only access. Run them. The JSON holds `${SIWEB360_API_TOKEN}` as a reference, never the value. The skills are not installed this way; use the plugin for that.

## Writes and approvals

Reads and writes are separate MCP servers: `siweb-erp`, `siweb-auctions` and `siweb-club` only read, and their `-write` twins only write.
`verify` checks that no server mixes the two.
Claude Code asks before every MCP tool call unless you allow it, so writes stay behind an approval until you decide otherwise.

Write operations issue invoices, register payments, send emails, book courts and settle auctions.
Many of these have fiscal or external effects and are hard to undo.

To stop being asked for reads only, allow the three read servers in your Claude Code settings (for example `~/.claude/settings.json`):

```json
{
  "permissions": {
    "allow": [
      "mcp__plugin_siweb360-tools_siweb-erp",
      "mcp__plugin_siweb360-tools_siweb-auctions",
      "mcp__plugin_siweb360-tools_siweb-club"
    ]
  }
}
```

To turn writes off completely, put the write servers in `deny` instead:
`mcp__plugin_siweb360-tools_siweb-erp-write`, `mcp__plugin_siweb360-tools_siweb-auctions-write` and `mcp__plugin_siweb360-tools_siweb-club-write`.
With the manual `claude mcp add` setup the prefix is `mcp__<entry>` instead (for example `mcp__siweb-erp`).

**VeriFactu quick-ticket stays opt-in.** It creates a VeriFactu tax record and uses its own key (`SIWEB360_VERIFACTU_KEY`), so the plugin never installs it.
To add it at user scope, run the command this prints:

```bash
node scripts/mcp.mjs user-scope siweb-verifactu
```

To remove it: `claude mcp remove --scope user siweb-verifactu`.

## Limits and caveats

- **Rate limit:** 1,000 requests per hour per token (from the spec). Filter on the server instead of paging through everything.
- Base URL: `https://app.siweb360.com`. The spec also lists `https://sygna.es` for the same API. To use it, change `baseUrl` in `config/entries.json` and run `node scripts/mcp.mjs gen`.
- Standard response: `{ "success": true, "data": ... }`. Schemas are inferred, as noted above.
- Tool names come from the generator (for example `get-invoices-by-id`). Long ones are abbreviated (`get-actns-by-actn-id-prtcpnts-by-prtcpnt-id-invc`) to stay under the 64-character limit.
- **Local spec patch:** OpenAPI 3.0 writes "greater than 0" as `minimum: 0` plus `exclusiveMinimum: true`. Claude's API rejects that form, and Claude Code then drops the whole tool.
  The vendored spec therefore keeps only `minimum: 0` for the payment `amount` and the ticket line `cantidad`; the API itself still rejects 0.
  `verify` fails if a tool schema contains the boolean form again, for example after copying in a new spec.

## Troubleshooting

**Every call returns 401, but cURL with the same token works.**
The MCP servers did not get the token. Claude Code leaves `${SIWEB360_API_TOKEN}` as literal text when the variable is not set in its own environment.
This is common with the Claude desktop app on macOS: opened from the Dock or Finder, it does not read `~/.zshrc` or `~/.bash_profile`.
Make the variable visible to the app, then quit it completely and reopen it:

- Until the next reboot, run `launchctl setenv SIWEB360_API_TOKEN "$SIWEB360_API_TOKEN"` in a terminal where the variable is set.
- Permanently, put it in the `env` block of `~/.claude/settings.json`. That file then holds the token in plain text.

The CLI (`claude` started from a terminal) inherits the shell's environment and does not need this.

**A tool is missing, and Claude Code reports a schema error for it.** See the local spec patch above, and run `node scripts/mcp.mjs verify`.

## Why `@ivotoby/openapi-mcp-server` (pinned to 1.18.0)

Candidates were tested offline on spec v1.4.0, before the Club API was added (tool listing only, no API calls):

|                                     | `@ivotoby/openapi-mcp-server` 1.18.0                                      | `@openapi-mcp/server` 0.0.1                    | FastMCP `from_openapi` 4.2.9 (Python)                                           |
| ----------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------- |
| Loads all 113 operations            | yes                                                                       | no: needs the Bun runtime and fails under Node | yes                                                                             |
| Filter by tag                       | yes, `--tag` (repeat for OR)                                              | no                                             | `RouteMap(tags=...)` needs **all** listed tags, so one domain takes custom code |
| Filter by HTTP method               | yes, `--operation` (repeat; `get,post` silently matches nothing)          | no                                             | yes                                                                             |
| Per-operation `x-verifactu-api-key` | no: headers apply to the whole server, so quick-ticket gets its own entry | no                                             | not tested                                                                      |
| Tool names                          | from operationId, kebab-case, abbreviated (`get-contacts`, `pst-budgets`) | n/a                                            | operationId (`getContacts`)                                                     |
| Description size                    | summary + description: median 149, max 1,271 chars (all 113)              | n/a                                            | the same text                                                                   |

It is the only one that filters by tag and by method with plain CLI flags, so no wrapper is needed. Its tag filters cannot drop one operation, so `siweb-erp-write` and `siweb-verifactu` use explicit tool lists (`--tools explicit --tool METHOD::path`), generated from the spec.

The version is pinned in `config/entries.json`. `npx` still resolves the package's own dependency ranges, so pinning the top-level version does not freeze its dependencies.

## Repository layout

```text
.claude-plugin/plugin.json      plugin manifest
.claude-plugin/marketplace.json single-plugin marketplace for /plugin install
.mcp.json                       entries the plugin installs (generated, do not edit)
config/entries.json             source of truth: entries, filters, auth header templates
openapi/siweb360.yaml           the spec (OpenAPI 3.0.3, v1.5.0)
skills/siweb360/                shared rules + routing to the domain skills
skills/siweb360-<domain>/       one skill per API domain (tool table + rules from the spec)
scripts/mcp.mjs                 gen | verify | user-scope
scripts/secret-scan.sh          blocks token-like strings; run by .githooks/pre-commit
.github/workflows/ci.yml        lint (Super-Linter), verify, release-please
release-please-config.json      release-please settings (.release-please-manifest.json holds the version)
.github/linters/                Super-Linter configs (Checkov, jscpd, codespell)
```

## Development

```bash
git config core.hooksPath .githooks
```

```bash
node scripts/mcp.mjs gen && node scripts/mcp.mjs verify
```

```bash
claude plugin validate .
```

`verify` starts each entry through `npx` with a dummy token and asks only for `tools/list`.
It makes no Siweb360 API calls; `npx` does download packages from npm.
It asserts each entry's tool count against the spec (41 ERP, 14 Auctions and 17 Club GET operations).
It also checks that no entry mixes reads and writes and that the plugin installs only Bearer entries (so never quick-ticket), checks that every operation is in exactly one entry, checks that every tool appears exactly once in the domain skill tables with its real name, and checks that `.mcp.json` matches the config.

## CI and releases

`.github/workflows/ci.yml` runs on every push to `main` and on every pull request:

- **Lint:** [Super-Linter](https://github.com/super-linter/super-linter) v9 (slim image) on the whole repository, except the vendored spec, the generated `.mcp.json` and `CHANGELOG.md` (written by release-please).
  Prettier formats Markdown, JSON and YAML (`npx prettier@3.9.8 --write .`).
- **Verify:** the secret scan and `node scripts/mcp.mjs verify`.

Every action is pinned to a commit SHA.

Releases are automated with [release-please](https://github.com/googleapis/release-please):

1. Write commit messages as [Conventional Commits](https://www.conventionalcommits.org/): `feat: …` bumps the minor version, `fix: …` the patch version, and `feat!: …` (or a `BREAKING CHANGE:` footer) the major version.
   While the version is below 1.0.0, release-please bumps the minor version for breaking changes.
   Other prefixes (`docs:`, `chore:`, `ci:`…) don't trigger a release.
2. After lint and verify pass on `main`, the `release-please` job opens or updates a release PR.
   It bumps `version.txt` and the `version` in `.claude-plugin/plugin.json`, and updates `CHANGELOG.md`.
3. Merge the release PR to tag `vX.Y.Z` and publish the GitHub Release.

The release PR is opened with the workflow's own token, so GitHub does not run CI on it.
It only changes versions and the changelog, and every commit in it already passed CI on `main`.

## License

Code: [MIT](LICENSE). The API and the Siweb360/Sygna names belong to their owners.
