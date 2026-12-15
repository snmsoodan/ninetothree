#!/usr/bin/env bash
# Seed a returning parent and run every native UX flow on a booted Android emulator.
# Usage: scripts/e2e/run-android.sh [serial]   (or ANDROID_SERIAL=<serial>)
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

device="${ANDROID_SERIAL:-${1:-emulator-5554}}"

if [[ -n "${ADB:-}" ]]; then
  adb="$ADB"
elif [[ -n "${ANDROID_HOME:-}" && -x "$ANDROID_HOME/platform-tools/adb" ]]; then
  adb="$ANDROID_HOME/platform-tools/adb"
elif [[ -n "${ANDROID_SDK_ROOT:-}" && -x "$ANDROID_SDK_ROOT/platform-tools/adb" ]]; then
  adb="$ANDROID_SDK_ROOT/platform-tools/adb"
elif command -v adb >/dev/null 2>&1; then
  adb="$(command -v adb)"
elif [[ -x "$HOME/Library/Android/sdk/platform-tools/adb" ]]; then
  adb="$HOME/Library/Android/sdk/platform-tools/adb"
else
  echo "adb not found. Set ANDROID_HOME or ADB." >&2
  exit 1
fi
export ADB="$adb"

if [[ "$("$adb" -s "$device" get-state 2>/dev/null || true)" != "device" ]]; then
  echo "Android device $device is not connected. Start an emulator or set ANDROID_SERIAL." >&2
  exit 1
fi
if ! "$adb" -s "$device" shell pm path "$APP_ID" >/dev/null 2>&1; then
  echo "$APP_ID is not installed on $device. Build and install it first:" >&2
  echo "  pnpm --filter @ninetothree/mobile exec expo run:android" >&2
  exit 1
fi

# Debug builds fetch their JS bundle from Metro on the host.
"$adb" -s "$device" reverse tcp:8081 tcp:8081 >/dev/null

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
  --platform android --device "$device" --app-id "$APP_ID"

cd "$MOBILE/.maestro"
exec "$maestro" test "${FLOWS[@]}" --device "$device"
