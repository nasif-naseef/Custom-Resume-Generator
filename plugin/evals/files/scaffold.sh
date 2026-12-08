#!/bin/bash
# Shared by the eval cases: copies the named files from evals/files/ into the
# run's working folder (src:dest pairs). Each case's scaffold.sh calls it.
set -euo pipefail
files="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
for pair in "$@"; do cp "$files/${pair%%:*}" "./${pair##*:}"; done
