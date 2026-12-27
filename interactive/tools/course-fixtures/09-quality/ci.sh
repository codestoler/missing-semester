#!/bin/sh
# Run every check to keep the coverage report even when a test fails.
set -u
cd "$(dirname "$0")"
status=0
ruff check . || status=1
ruff format --check . || status=1
python3 -m coverage run -m unittest -v || status=1
python3 -m coverage report -m || status=1
python3 -m coverage html -d htmlcov || status=1
exit "$status"
