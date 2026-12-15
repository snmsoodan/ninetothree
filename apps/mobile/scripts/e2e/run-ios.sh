#!/usr/bin/env bash
# Seed a returning parent and run every native UX flow on a booted iOS simulator.
# Usage: scripts/e2e/run-ios.sh [simulator-udid]   (or IOS_DEVICE=<udid>)
set -euo pipefail

APP_ID="${APP_ID:-com.ninetothree.app}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
MOBILE="$ROOT/apps/mobile"
FLOWS=(
  01-today.yaml
  02-week-done-undo.yaml
  03-pin-shelf.yaml
  04-library.yaml
  05-together.yaml
  06-settings.yaml
  07-sign-in.yaml
  08-safety.yaml
)

device="${IOS_DEVICE:-${1:-}}"
if [[ -z "$device" ]]; then
  booted="$(xcrun simctl list devices booted | awk -F '[()]' '/Booted/ { print $2 }')"
  if [[ -z "$booted" ]]; then
    echo "No booted iOS simulator. Boot one with: xcrun simctl boot <udid>" >&2
    exit 1
  fi
  while IFS= read -r candidate; do
    [[ -z "$candidate" ]] && continue
    if xcrun simctl get_app_container "$candidate" "$APP_ID" >/dev/null 2>&1; then
      device="$candidate"
      break
    fi
  done <<< "$booted"
  if [[ -z "$device" ]]; then
    echo "$APP_ID is not installed on any booted simulator. Build and install it first:" >&2
    echo "  pnpm --filter @ninetothree/mobile exec expo run:ios" >&2
    exit 1
  fi
fi
if ! xcrun simctl get_app_container "$device" "$APP_ID" >/dev/null 2>&1; then
  echo "$APP_ID is not installed on $device. Build and install it first:" >&2
  echo "  pnpm --filter @ninetothree/mobile exec expo run:ios --device \"$device\"" >&2
  exit 1
fi

maestro="${MAESTRO_BIN:-$(command -v maestro || true)}"
if [[ -z "$maestro" ]]; then
  maestro="$HOME/.maestro/bin/maestro"
fi
if [[ ! -x "$maestro" ]]; then
  echo "Maestro not found. Install it with: curl -Ls https://get.maestro.mobile.dev | bash" >&2
  exit 1
fi

node --disable-warning=ExperimentalWarning \
  "$MOBILE/scripts/e2e/seed-returning-parent.mjs" \
  --platform ios --device "$device" --app-id "$APP_ID"

cd "$MOBILE/.maestro"
exec "$maestro" test "${FLOWS[@]}" --device "$device"
