#!/usr/bin/env bash
# Create a scheduled post from a reviewed markdown file. Usage:
#   bash scripts/.out/new-post.sh <md> "<tags,comma>" "<trek ids>" <card trek id> <publish ISO UTC>

F="$1"; TAGS="$2"; TREKS="$3"; CARD="$4"; AT="$5"
OUT=$(FILE="$F" node --env-file=.env scripts/.out/md-to-draft.mjs 2>&1 | grep -E "CREATED|ALREADY|rror" || true)
echo "$OUT"
ID=$(echo "$OUT" | grep -oE "id [0-9]+" | grep -oE "[0-9]+" | head -1)
[ -z "$ID" ] && { echo "no id"; exit 1; }
ID=$ID TAGS="$TAGS" TREKS="$TREKS" CARD=$CARD node --env-file=.env scripts/.out/post-extras.mjs 2>&1 | grep -E "^[0-9]|rror" || true
SET="$ID=$AT" node --env-file=.env scripts/.out/sched.mjs >/dev/null 2>&1
node --env-file=.env scripts/.out/sched-show.mjs 2>&1 | grep -E "^$ID "
