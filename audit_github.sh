#!/usr/bin/env bash
set -e
pwd
git status -s
git branch -vv
git log -n 5 --oneline
ls -la
