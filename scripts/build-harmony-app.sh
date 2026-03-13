#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(CDPATH='' cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
TARGET_PROJECT_DIR="${HARMONY_PROJECT_DIR:-$REPO_ROOT/harmony}"
JAVA_HOME_DEFAULT="/Applications/DevEco-Studio.app/Contents/jbr/Contents/Home"
JAVA_HOME_VALUE="${JAVA_HOME:-$JAVA_HOME_DEFAULT}"
HARMONY_CLI_BIN="${HARMONY_CLI_BIN:-}"

export JAVA_HOME="$JAVA_HOME_VALUE"
if [[ -n "$HARMONY_CLI_BIN" ]]; then
  export PATH="$JAVA_HOME/bin:$HARMONY_CLI_BIN:$PATH"
else
  export PATH="$JAVA_HOME/bin:$PATH"
fi

echo "Using Harmony project: $TARGET_PROJECT_DIR"
echo "Using JAVA_HOME: $JAVA_HOME"

cd "$REPO_ROOT"
npm run build
HARMONY_PROJECT_DIR="$TARGET_PROJECT_DIR" npm run sync:harmony

cd "$TARGET_PROJECT_DIR"
hvigorw assembleApp -p product=default --no-daemon

echo "Build finished."
