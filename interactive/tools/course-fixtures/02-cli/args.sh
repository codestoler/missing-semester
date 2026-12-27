#!/bin/sh
printf 'language=%s\n' "${LAB_LANG:-unset}"
printf 'count=%s\n' "$#"
for argument do
    printf 'argument=<%s>\n' "$argument"
done
test "$#" -gt 0
