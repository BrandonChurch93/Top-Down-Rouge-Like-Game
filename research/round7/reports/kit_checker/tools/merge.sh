#!/bin/bash
# assemble the writers' out/ trees into merged/ (text files only). Reads only.
R=/home/user/workspace/dk_decisions/round7
M=$R/kit_checker/merged
rm -rf "$M"; mkdir -p "$M"
for w in kit_rules_writer kit_subject_writer kit_look_writer kit_method_writer kit_order_writer; do
  [ -d "$R/$w/out" ] || continue
  (cd "$R/$w/out" && find . -type f \( -name '*.md' -o -name '*.json' -o -name '*.tsv' \) ! -name NOTES.md ! -name QUOTES.tsv | while read f; do
     case "$f" in ./AGENTS.md|./kit/*|./config/*) mkdir -p "$M/$(dirname "$f")"; if [ -e "$M/$f" ]; then echo "TWICE: $f (also from $w)"; fi; cp "$f" "$M/$f";; esac; done)
done
(cd "$M" && find . -type f | sort)
