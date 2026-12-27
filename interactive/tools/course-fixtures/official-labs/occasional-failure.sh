#!/usr/bin/env bash
# Reproducible substitute for the lecture's randomized test.
# Pass a unique state-file path to start another independent run.
state=${1:?Provide a counter file, such as /tmp/lab-counter}
attempt=0
if [[ -f "$state" ]]; then
  read -r attempt < "$state"
fi
[[ "$attempt" =~ ^[0-9]+$ ]] || { echo "invalid counter" >&2; exit 2; }
attempt=$((attempt + 1))
printf '%s\n' "$attempt" > "$state"
printf 'attempt %s\n' "$attempt"
if (( attempt % 4 == 0 )); then
  echo "simulated test failure" >&2
  exit 1
fi
echo "checks passed"
