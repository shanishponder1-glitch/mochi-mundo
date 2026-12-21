#!/usr/bin/env bash
# Reads the SIGNING secret into a keystore. Forgives invisible characters from pasting on a phone. Prints only counts.
set -euo pipefail
RAW=$(printf %s "$SIGNING" | LC_ALL=C tr -cd 'A-Za-z0-9+/=:')
echo "pasted: $(printf %s "$SIGNING" | wc -c) bytes, usable: ${#RAW}, expected: 1381"
KEY=$(printf %s "$RAW" | grep -oE '[0-9a-f]{32}:[A-Za-z0-9+/]+=*' | head -1 || true)
echo "key part found: ${#KEY}"
[ -n "$KEY" ] || { echo "::error::The SIGNING secret does not contain the key text"; exit 1; }
PW="${KEY%%:*}"; echo "::add-mask::$PW"
printf %s "${KEY#*:}" | base64 -d > "$RUNNER_TEMP/mochi.p12" || { echo "::error::The SIGNING secret is cut or changed"; exit 1; }
keytool -list -keystore "$RUNNER_TEMP/mochi.p12" -storepass "$PW" -alias mochi > /dev/null || { echo "::error::The SIGNING secret is cut or changed"; exit 1; }
echo "KEYSTORE_FILE=$RUNNER_TEMP/mochi.p12" >> "$GITHUB_ENV"; echo "KEYSTORE_PASSWORD=$PW" >> "$GITHUB_ENV"; echo "key ok"
