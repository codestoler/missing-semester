#!/bin/sh
set -eu
cd "$(dirname "$0")"
python3 -m pip wheel --no-index --no-build-isolation --no-deps ./dependency -w built-wheels
python3 -m pip wheel --no-index --no-build-isolation --find-links built-wheels . -w built-wheels
