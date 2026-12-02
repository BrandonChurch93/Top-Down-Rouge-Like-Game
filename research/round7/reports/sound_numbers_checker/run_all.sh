#!/bin/bash
# run_all.sh <folder> <outdir> [older folder] [the build before ruling SND-23] [the build before ruling SND-25] [the folder of my lists of that build] [the build of SND-25] [the folder of my lists of it] [the build of SND-27] [the folder of my lists of it] [the build of SND-28] [the folder of my lists of it]: every check of checker one on one copy of the writer's files.
# <folder> holds SOUND.md, cues.tsv, music.tsv, coverage.tsv, ORDER.tsv, BUDGET.txt, COUNTS.txt (and SECOND-CUT.tsv if there is one).
# The pages are read by scripts/fetch_pages.sh <folder> (public pages only; no ElevenLabs API call); run it first on a new day.
cd "$(dirname "$0")"
F="$1"; O="$2"
[ -d "$F" ] || { echo "no such folder: $F"; exit 1; }
mkdir -p "$O"
python3 scripts/whole.py "$F" || echo "WARNING: the copy is not of one build; the results below are not to be used"
for s in numbers order lists desc words planwords planlines planlines_new nofile_lines snd17 pages; do
  echo "=== check_$s"
  python3 scripts/check_$s.py "$F" "$O" > "$O/log_$s.txt" 2>&1 || echo "check_$s stopped with an error: see $O/log_$s.txt"
  case $s in
    numbers) head -6 "$O/log_$s.txt";;
    order|lists) grep -c '^differ' "$O/log_$s.txt" | sed 's/^/tests that differ: /'; grep '^differ' "$O/log_$s.txt" | cut -c1-300; tail -1 "$O/log_$s.txt";;
    desc) grep '^differ' "$O/log_$s.txt" | cut -c1-300; tail -1 "$O/log_$s.txt";;
    *) head -12 "$O/log_$s.txt" | cut -c1-300;;
  esac
done
# the difference against an older copy (a third argument), and the file list of the writer's lay
if [ -n "$3" ]; then echo "=== check_diff against $3"; python3 scripts/check_diff.py "$F" "$O" "$3" "${4:+BUDGET.txt,cut.py}${5:+,SOUND.md}" > "$O/log_diff.txt" 2>&1 || echo "check_diff stopped with an error"; head -1 "$O/log_diff.txt" | cut -c1-300; fi
# ruling SND-23: a fourth argument is the copy of the build before it; the difference against it, and cut.py run in a copy
if [ -n "$4" ]; then
  # check_snd23.py holds the build of SND-23 against the build before it; on a later build (a fifth argument) its places are tested by check_snd25.py
  [ -z "$5" ] && { echo "=== check_snd23 against $4"; python3 scripts/check_snd23.py "$F" "$O" "$4" > "$O/log_snd23.txt" 2>&1 || echo "check_snd23 stopped with an error"; head -1 "$O/log_snd23.txt" | cut -c1-300; grep '^differ' "$O/log_snd23.txt" | cut -c1-300; }
  echo "=== check_cut against $4"; python3 scripts/check_cut.py "$F" "$O" "$4" > "$O/log_cut.txt" 2>&1 || echo "check_cut stopped with an error"; head -1 "$O/log_cut.txt" | cut -c1-300; grep '^differ' "$O/log_cut.txt" | cut -c1-300
fi
# ruling SND-25 (a build of words only): a fifth argument is the copy of the build before it, a sixth the folder of my lists of that build
# on a build of the rulings SND-26 and SND-27 (a seventh argument) the places of SND-25 are tested by check_snd27.py against the build of SND-25 itself
if [ -n "$5" ] && [ -z "$7" ]; then
  echo "=== check_snd25 against $5"; python3 scripts/check_snd25.py "$F" "$O" "$5" "$6" > "$O/log_snd25.txt" 2>&1 || echo "check_snd25 stopped with an error"; head -1 "$O/log_snd25.txt" | cut -c1-300; grep '^differ' "$O/log_snd25.txt" | cut -c1-400
fi
# rulings SND-26 and SND-27 (the Music Plan as he got it; five mends of words): a seventh argument is the copy of the build of SND-25, an eighth the folder of my lists of that build
# on a build of ruling SND-28 (a ninth argument) check_snd27.py is not run: its lists were made on the build of SND-27 and are kept as made
if [ -n "$7" ] && [ -z "$9" ]; then
  echo "=== check_snd27 against $7"; python3 scripts/check_snd27.py "$F" "$O" "$7" "$8" > "$O/log_snd27.txt" 2>&1 || echo "check_snd27 stopped with an error"; head -1 "$O/log_snd27.txt" | cut -c1-300; grep '^differ' "$O/log_snd27.txt" | cut -c1-400
fi
# ruling SND-28 (one mend in section 7 for house rule 16): a ninth argument is the copy of the build of SND-27, a tenth the folder of my lists of that build
# on a build of ruling SND-29 (an eleventh argument) check_snd28.py is not run: its lists were made on the build of SND-28 and are kept as made
if [ -n "$9" ] && [ -z "${11}" ]; then
  echo "=== check_snd28 against $9"; python3 scripts/check_snd28.py "$F" "$O" "$9" "${10}" > "$O/log_snd28.txt" 2>&1 || echo "check_snd28 stopped with an error"; head -1 "$O/log_snd28.txt" | cut -c1-300; grep '^differ' "$O/log_snd28.txt" | cut -c1-400
fi
# ruling SND-29 (a fault of form: no bullet under a bullet): an eleventh argument is the copy of the build of SND-28, a twelfth the folder of my lists of that build
if [ -n "${11}" ]; then
  echo "=== check_snd29 against ${11}"; python3 scripts/check_snd29.py "$F" "$O" "${11}" "${12}" > "$O/log_snd29.txt" 2>&1 || echo "check_snd29 stopped with an error"; head -1 "$O/log_snd29.txt" | cut -c1-300; grep '^differ' "$O/log_snd29.txt" | cut -c1-400
fi
echo "outputs in $O: $(ls "$O" | tr '\n' ' ')"
