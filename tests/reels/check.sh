#!/usr/bin/env bash
# Regression tests for the reel pipeline. Exit 0 = all pass, exit 2 = a test failed (Stop-hook friendly).
set -u
cd "$(dirname "$0")/../.."
fail=0
t() { if eval "$2"; then echo "ok   $1"; else echo "FAIL $1" >&2; fail=1; fi; }
B=.claude/skills/scholarship-reel-engine/scripts/build_batch.py
C=tools/post-check/check_posts.py
tmp=$(mktemp -d)
python3 -I $B .claude/skills/scholarship-reel-engine/data/sample-external-fullride-2026-12-01.json --today 2026-12-02 --out $tmp/sample.md >/dev/null 2>&1
t "sample data builds 4 reels" "[ \$(grep -c '^## Reel' $tmp/sample.md) -eq 4 ]"
t "sample data still flags SMART and Morehead-Cain conflicts" "grep -q 'SMART' $tmp/sample.md && grep -q 'CONFLICT' $tmp/sample.md"
python3 -I $B tests/reels/same-name-awards.json --today 2026-12-22 --out $tmp/same.md >/dev/null 2>&1
t "full_tuition with an underscore is kept" "[ \$(grep -c 'full_tuition, due' $tmp/same.md) -eq 2 ]"
t "same-name awards at two schools stay separate" "grep -q 'Spelman College' $tmp/same.md && grep -q 'Campbellsville University' $tmp/same.md"
t "current-format caption passes the rule check" "python3 -I $C tests/reels/captions-pass.json >/dev/null 2>&1"
t "gendered caption fails the rule check" "! python3 -I $C tests/reels/captions-fail.json >/dev/null 2>&1"
t "rule check example file fails with exit 2" "python3 -I $C tools/post-check/examples.json >/dev/null 2>&1; [ \$? -eq 2 ]"
rm -rf "$tmp"
[ $fail -eq 0 ] && echo "all reel tests pass" && exit 0
exit 2
