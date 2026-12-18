#!/usr/bin/env bash
set -e
pwd
git status -s
git branch -vv
git log -n 5 --oneline
ls -la .github/workflows 2>/dev/null || echo "NO_WORKFLOWS"
env | grep -iE 'GITHUB|CODESPACES|TELEGRAM|WHATSAPP|GEMINI|OPENAI|ANTHROPIC|KASPI|DB|PORT' | cut -d= -f1 | sort -u || true
command -v gh >/dev/null && gh repo list --limit 20 || true
