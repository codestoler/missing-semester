#!/bin/sh
set -eu
python3 -m compileall -q labels.py test_labels.py
python3 -m unittest -v
