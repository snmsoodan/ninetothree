#!/usr/bin/env bash
# Upload the native UX flows and an app binary to Maestro Cloud.
# Usage: MAESTRO_CLOUD_API_KEY=... scripts/e2e/run-cloud.sh <app-binary> [device-model]
#
# Maestro Cloud installs the binary fresh and gives the flow no shell, so the
# local returning-parent seed cannot run there. Until onboarding (#157) can be
# completed by a flow, a cloud run stops at onboarding; the flows are uploaded
# as-is for when that journey exists.
set -euo pipefail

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

app="${1:-${MAESTRO_APP_FILE:-}}"
device="${2:-${MAESTRO_CLOUD_DEVICE:-iPhone-15-Pro}}"
if [[ -z "${MAESTRO_CLOUD_API_KEY:-}" ]]; then
  echo "Set MAESTRO_CLOUD_API_KEY to upload to Maestro Cloud." >&2
  exit 1
fi
if [[ -z "$app" || ! -f "$app" ]]; then
  echo "Pass the app binary to upload, or set MAESTRO_APP_FILE." >&2
  exit 1
fi
app="$(cd "$(dirname "$app")" && pwd)/$(basename "$app")"

maestro="${MAESTRO_BIN:-$(command -v maestro || true)}"
if [[ -z "$maestro" ]]; then
  maestro="$HOME/.maestro/bin/maestro"
fi
if [[ ! -x "$maestro" ]]; then
  echo "Maestro not found. Install it with: curl -Ls https://get.maestro.mobile.dev | bash" >&2
  exit 1
fi

cd "$MOBILE/.maestro"
exec "$maestro" cloud \
  --api-key "$MAESTRO_CLOUD_API_KEY" \
  --app-file "$app" \
  --device-model "$device" \
  "${FLOWS[@]}"
