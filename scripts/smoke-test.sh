#!/usr/bin/env bash
# Post-deploy smoke test; `pnpm ship` runs it last. Usage: scripts/smoke-test.sh <base-url>
#
# Retries because a fresh deploy can take a few seconds to reach every edge.
# Fails (non-zero) unless the home page serves and /api/health reports ok.
set -euo pipefail

base="${1:?usage: smoke-test.sh <base-url>}"
base="${base%/}"
curl_opts=(--fail --silent --show-error --retry 6 --retry-delay 5 --retry-all-errors --max-time 20)

curl "${curl_opts[@]}" --output /dev/null "$base/"
echo "ok  $base/"

# A browser must not keep a missing file as missing: it can be there when the deploy has spread.
missing=$(curl --silent --show-error --max-time 20 --head "$base/_astro/no-such-file.js" | tr -d '\r')
if [[ "$missing" != *" 404"* || "$missing" == *immutable* ]]; then
  echo "$base/_astro/no-such-file.js isn't a short-lived 404" >&2
  exit 1
fi
echo "ok  $base/_astro/no-such-file.js → 404, not kept"

health=$(curl "${curl_opts[@]}" "$base/api/health")
echo "    $base/api/health → $health"
if [[ "$health" != *'"status":"ok"'* ]]; then
  echo "health check did not report ok" >&2
  exit 1
fi
echo "ok  $base/api/health"
