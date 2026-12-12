#!/usr/bin/env bash
# Релиз: проверить дерево, поставить тег на main, запушить и задеплоить.
# Использование:
#   ./release.sh v1.0.0 "release: блог и чат"
#   BRANCH=main ./release.sh v1.1.0
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="${1:-}"
MESSAGE="${2:-release $VERSION}"
BRANCH="${BRANCH:-main}"

if [[ -z "$VERSION" ]]; then
  echo "Использование: $0 <vX.Y.Z> [сообщение]" >&2
  exit 2
fi

if ! [[ "$VERSION" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "Ошибка: версия должна быть в формате vMAJOR.MINOR.PATCH" >&2
  exit 2
fi

if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "Ошибка: рабочее дерево грязное. Закоммитьте или спрячьте изменения." >&2
  git status --short >&2
  exit 1
fi

git checkout "$BRANCH"
git pull --ff-only

if git rev-parse "$VERSION" >/dev/null 2>&1; then
  echo "Ошибка: тег $VERSION уже существует" >&2
  exit 1
fi

git tag -a "$VERSION" -m "$MESSAGE"
git push origin "$VERSION"

echo "Тег $VERSION запушен"
./scripts/deploy.sh "$VERSION"
