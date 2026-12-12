#!/usr/bin/env bash
# Деплой тега (или main) на прод через ssh.
# Использование:
#   ./deploy.sh v1.0.0
#   ./deploy.sh main
# Переменные: HOST (f), APP_DIR (starter), SERVICE (fullstack-sprint),
#             HEALTH_URL (https://final.pet4ru-starter.tech/api/health)
set -euo pipefail

HOST="${HOST:-f}"
APP_DIR="${APP_DIR:-starter}"
SERVICE="${SERVICE:-fullstack-sprint}"
HEALTH_URL="${HEALTH_URL:-https://final.pet4ru-starter.tech/api/health}"
REF="${1:-}"

if [[ -z "$REF" ]]; then
  echo "Использование: $0 <тег|main>" >&2
  exit 2
fi

echo "Деплой $REF → $HOST:~/$APP_DIR"

ssh "$HOST" bash -s -- "$APP_DIR" "$SERVICE" "$REF" <<'REMOTE'
set -euo pipefail

APP_DIR="$1"
SERVICE="$2"
REF="$3"

cd "$APP_DIR"

if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "Ошибка: на сервере есть незакоммиченные изменения в $APP_DIR" >&2
  echo "Разберитесь вручную: git status" >&2
  exit 1
fi

export NVM_DIR="$HOME/.nvm"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  # shellcheck disable=SC1091
  . "$NVM_DIR/nvm.sh"
fi

git fetch --tags --prune
if [ "$REF" = "main" ]; then
  git checkout main
  git pull --ff-only
else
  git checkout "$REF"
fi

if [ -f package-lock.json ]; then
  npm ci
else
  npm install --no-audit --no-fund
fi

npm run build
systemctl --user restart "$SERVICE"
sleep 2
systemctl --user is-active --quiet "$SERVICE"
curl -fsS http://127.0.0.1:3000/api/health
REMOTE

echo
echo "Внешняя проверка: $HEALTH_URL"
curl -fsS "$HEALTH_URL"
echo
echo "Готово: $REF"
