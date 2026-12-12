#!/usr/bin/env bash
# Состояние прода: служба, health, последние логи.
set -euo pipefail

HOST="${HOST:-f}"
APP_DIR="${APP_DIR:-starter}"
SERVICE="${SERVICE:-fullstack-sprint}"

ssh "$HOST" bash -s -- "$APP_DIR" "$SERVICE" <<'REMOTE'
set -uo pipefail
APP_DIR="$1"
SERVICE="$2"

cd "$APP_DIR" 2>/dev/null || true
echo "=== git ==="
git log --oneline -1 2>/dev/null || true
git describe --tags --always 2>/dev/null || true

echo "=== service ==="
systemctl --user is-active "$SERVICE" || true
systemctl --user status "$SERVICE" --no-pager -n 5 || true

echo "=== health ==="
curl -sS -m 3 http://127.0.0.1:3000/api/health || true
echo

echo "=== last logs ==="
journalctl --user -u "$SERVICE" -n 10 --no-pager || true
REMOTE
