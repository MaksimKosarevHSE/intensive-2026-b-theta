#!/usr/bin/env bash
# Откат на предыдущий (или указанный) тег.
# Использование:
#   ./rollback.sh              # предыдущий тег
#   ./rollback.sh v1.0.0       # конкретный
set -euo pipefail
cd "$(dirname "$0")/.."

TARGET="${1:-}"

if [[ -z "$TARGET" ]]; then
  CURRENT="$(git describe --tags --abbrev=0 2>/dev/null || true)"
  TARGET="$(git tag --sort=-v:refname | grep -v "^${CURRENT}$" | head -1 || true)"
fi

if [[ -z "$TARGET" ]]; then
  echo "Не найден тег для отката" >&2
  exit 1
fi

echo "Откат на $TARGET"
./scripts/deploy.sh "$TARGET"
