#!/bin/sh
# Run from 05-git. Create a new practice repository; preserve existing work.
set -eu
if test -e reading-log; then
    printf '%s\n' 'reading-log already exists. Open it or copy this script to a new directory.'
    exit 1
fi
mkdir reading-log
cd reading-log
git init -q
git config user.name 'Workshop Student'
git config user.email 'student@example.invalid'
git symbolic-ref HEAD refs/heads/main
printf 'Reading log\n' > README.md
git add README.md
git commit -qm 'Start a shared reading log'
git checkout -qb detailed
printf 'Reading log with page numbers\n' > README.md
git commit -qam 'Track pages for print copies'
git checkout -q main
printf 'Reading log with completion dates\n' > README.md
git commit -qam 'Record when a book was finished'
git log --graph --all --oneline
