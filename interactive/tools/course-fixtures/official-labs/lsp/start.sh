#!/bin/sh
set -eu
materials=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
workspace=$(mktemp -d /tmp/semester-lsp.XXXXXX)
cp -R "$materials/project/." "$workspace/"
cd "$workspace"
printf 'Workspace: %s\n' "$workspace"
exec vim -u "$materials/lesson.vim" '+call cursor(8, 17)' app.py
