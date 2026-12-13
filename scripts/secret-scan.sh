#!/bin/sh
# Fails if a token-like value is in the staged index or in the working tree (tracked + untracked, not ignored).
# Runs from .githooks/pre-commit; enable once per clone with: git config core.hooksPath .githooks
cd "$(git rev-parse --show-toplevel)" || exit 2
PATTERN='eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}|Bearer [A-Za-z0-9._~+/=-]{20,}|(SIWEB360_API_TOKEN|SIWEB360_VERIFACTU_KEY|API_HEADERS)[ ]*[=:][ ]*["'"'"']?[A-Za-z0-9._~+/-]{8,}|x-verifactu-api-key:[ ]*[A-Za-z0-9._-]{12,}|(sk-|ghp_|gho_|github_pat_|xox[abp]-|AKIA)[A-Za-z0-9_-]{16,}|-----BEGIN [A-Z ]*PRIVATE KEY-----'
found=$( { git grep --cached -nIE "$PATTERN"; git grep --untracked -nIE "$PATTERN"; } | sort -u)
if [ -n "$found" ]; then
  echo "secret-scan: possible secret found, commit blocked:" >&2
  echo "$found" | cut -c1-160 >&2
  exit 1
fi
echo "secret-scan: clean"
