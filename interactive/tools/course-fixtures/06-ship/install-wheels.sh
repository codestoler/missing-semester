#!/bin/sh
set -eu
cd "$(dirname "$0")"
python3 -m venv --without-pip .venv
python3 -m pip --python .venv/bin/python install --no-index --find-links "${1:-wheelhouse}" reading-label-workshop
BOOK_PREFIX=LAB .venv/bin/reading-label Notes
