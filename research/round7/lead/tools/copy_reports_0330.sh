#!/bin/sh
# Project Planner, Nov 30, 2026, 3:30 AM MT. Copies helper folders of Round 7 into the checkout.
# Text, code and small proof pictures only. Raw store screenshots, scratch copies and earlier-version copies stay out.
set -e
SRC=/home/user/workspace/dk_decisions/round7
DST=${1:-/home/user/workspace/tdr_r6}/research/round7
R=$DST/reports
cp_set() { # $1 folder, rest: names or globs relative to it
  f=$1; shift; mkdir -p "$R/$f"
  for g in "$@"; do for p in $SRC/$f/$g; do [ -e "$p" ] || continue; rel=${p#$SRC/$f/}; mkdir -p "$R/$f/$(dirname "$rel")"; cp "$p" "$R/$f/$rel"; done; done
}
cp_set competitor_buttons_measurer notes.md notes_controls.md SOURCES.txt '*.py' 'crop_*.jpg' 'ctl_*.jpg' 'top_inset_*.png' 'view_*.jpg' sio.json
cp_set faults_bodies_a camo_both.jpg
cp_set faults_bodies_c veteran_v2.md
cp_set faults_screens_a faults_new.jsonl
cp_set faults_screens_b faults_new.jsonl
cp_set faults_strips_a faults_new.jsonl
cp_set rulings_drafter_bodies apply.py entry_changes.json index.md jitter.py jitter_veteran.json make_json.py make_rows.py notes.md prompt_notes.md rows.md rulings.md test.log verdict_changes.json 'proof/*'
cp_set rulings_drafter_screens apply.py build_rows.py gen_changes.py entry_changes.json index.md notes.md prompt_notes.md report_details.md rows.md rulings.md test.log verdict_changes.json 'patch*.py' check_text_real_on_scratch.txt
cp_set rulings_drafter_strips apply.py caption_check.md cue_entries.md cue_list.md entry_changes.json index.md new_pictures.json notes.md prompt_notes.md rows.md rows_later.md rulings.md test.log verdict_changes.json
cp_set screen_compose_pilot notes.md '*.py' '*.html'
cp_set second_pass_assembler '*.py' '*.md' '*.json' check_v2_output.txt
cp_set second_pass_integrator '*.py' '*.md' run.log
cp_set white_hart_judge six_place_kitbox.py notes.md
cp_set run_practice_reader practice.md
cp_set menu_practice_reader practice.md
cp_set hit_area_practice_reader practice.md
cp_set g23_reader_a answers.txt
cp_set g23_reader_c answers.txt
# the lead's own folder: every file but the 19 MB of plate pages (they are made again by the C1 tools)
mkdir -p "$DST/lead"
(cd "$SRC/lead" && find . -type f ! -path './g23/pages/*' ! -name '*.pyc' | while read p; do mkdir -p "$DST/lead/$(dirname "$p")"; cp "$p" "$DST/lead/$p"; done)
# the folder LR237 (3) brings into being
mkdir -p "$DST/tools"
[ -e "$DST/tools/README.md" ] || cat > "$DST/tools/README.md" <<'T'
# Corrected tools of Round 7

LR237 (3): a Round 6 tool is never edited. A corrected tool is a new file in this folder that names the tool it replaces, so an old reading can always be made again.

No corrected tool stands here yet (Nov 30, 2026, 3:30 AM MT). Tools written new in Round 7 stand with the report that used them, under `research/round7/reports/`, and the compose tool under `research/round7/compose/`.
T
echo done
