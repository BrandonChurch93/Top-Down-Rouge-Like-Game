#!/bin/bash
# The proof of the closing list (text tools builder). Run in dk_compose/:  bash <this file>
# It writes only under /tmp/text_tools_builder/ (the copy of v0 and the checks' reports).
C=/home/user/workspace/dk_decisions/round7/text_tools_builder/close
S=/tmp/text_tools_builder
CHK=/home/user/workspace/dk_decisions/round7/lead/integrate3/check_edits.py
rm -rf $S/copy $S/out; mkdir -p $S/out
cp -r /tmp/plan_stage1/v0 $S/copy && chmod -R u+w $S/copy
echo "the code this run reads (research/round7/compose/): $(cd /home/user/workspace/dk_compose && md5sum dk/measure.py dk/strings.py rules.json | awk '{printf "%s %s; ", $2, $1}')"
echo "== 1. check_edits.py against v0"; python3 $CHK $C/edits.json | tail -1; echo "exit ${PIPESTATUS[0]}"
echo "== 2. applied on the copy"; python3 $CHK $C/edits.json --root $S/copy --apply | tail -1; echo "exit ${PIPESTATUS[0]}"
echo "== 3. the copy's text file against the lead's copy for the assembler, research/round7/lead/integrate3/text/GAME-PLAN-text.md (the lead's holds TX-001 to TX-174; the rows that differ are named)"; LT=/home/user/workspace/dk_decisions/round7/lead/integrate3/text/GAME-PLAN-text.md; echo "the copy: $(md5sum $S/copy/game-plan/GAME-PLAN-text.md | cut -c1-32), $(wc -l < $S/copy/game-plan/GAME-PLAN-text.md) lines; the lead's: $(md5sum $LT | cut -c1-32), $(wc -l < $LT) lines"; diff $LT $S/copy/game-plan/GAME-PLAN-text.md | grep '^> ' | cut -d'|' -f2 | tr -d ' ' | tr '\n' ' '; echo "(rows that differ: $(diff $LT $S/copy/game-plan/GAME-PLAN-text.md | grep -c '^> '))"
echo "== 4. no-break spaces in the copy's text file"; python3 - <<EOF
t=open('$S/copy/game-plan/GAME-PLAN-text.md',encoding='utf-8').read().split('\n')
r=[l.split(' | ')[0][3:-1] for l in t if l.startswith('| \x60') and len(l.split(' | '))>1 and '\u00a0' in l.split(' | ')[1]]
print(len(r), 'rows hold U+00A0 in their words:', ', '.join(r), '; U+00A0 in the file:', sum(l.count('\u00a0') for l in t))
EOF
echo "== 5. game-plan/model/check_text.py from the copy's root"; (cd $S/copy && python3 game-plan/model/check_text.py > $S/out/check_text_stdout.txt; echo "exit $?"; grep -n -A14 '^NOTES' $S/out/check_text_stdout.txt | cut -c1-170; head -2 $S/out/check_text_stdout.txt)
echo "== 6. the gate, dk.tests.check_text_real on the copy"; DK_REPO=$S/copy DK_CHECK_OUT=$S/out nice python3 -B -m dk.tests.check_text_real > $S/out/gate_stdout.txt 2>&1; echo "exit $?"; grep -E '^(ERRORS|Keys with text|Placeholders)' $S/out/gate_stdout.txt | cut -c1-200; tail -2 $S/out/gate_stdout.txt | cut -c1-240
echo "== 7. dk.tests.test_strings on the copy"; DK_REPO=$S/copy nice python3 -B -m dk.tests.test_strings > $S/out/test_strings.txt 2>&1; echo "exit $?"; tail -2 $S/out/test_strings.txt | cut -c1-300
echo "== 8. dk.measure --fit-all on the copy, and on v0 to compare"; DK_REPO=$S/copy nice python3 -B -m dk.measure --fit-all --out $S/out/text_fit.md > $S/out/fit_copy.txt 2>&1; echo "exit $?"; grep -v '^   MISS' $S/out/fit_copy.txt | tail -1 | cut -c1-300; DK_REPO=/tmp/plan_stage1/v0 nice python3 -B -m dk.measure --fit-all --out $S/out/text_fit_v0.md > $S/out/fit_v0.txt 2>&1; echo "v0: $(grep -v '^   MISS' $S/out/fit_v0.txt | tail -1 | cut -c1-200)"; echo "keys that miss on the copy and not on v0: $(comm -13 <(grep '^   MISS' $S/out/fit_v0.txt | awk '{print $2}' | sort) <(grep '^   MISS' $S/out/fit_copy.txt | awk '{print $2}' | sort) | tr '\n' ' ')"
echo "keys that miss at 100% on the copy (v0's run adds the keys new by a ruling, so the line above cannot show a miss of theirs): $(awk -F' [|] ' '/^[|] `/ && $7 ~ /^[*][*]miss/ {print $1}' $S/out/text_fit.md | tr -d '|` ' | sort -u | tr '\n' ' ')"
echo "== 9. the lint of round 3's layouts with the longest values, on the copy: research/round7/lead/farm/r3/layouts/t100, t125, t150, each layout at the Text size it carries (a root of links to the live code, with layouts/ the set)"; for s in 100 125 150; do R3=$S/r3root_$s; rm -rf $R3; mkdir -p $R3; for f in /home/user/workspace/dk_compose/*; do case $(basename $f) in layouts|out|__pycache__) ;; *) ln -s $f $R3/;; esac; done; ln -s /home/user/workspace/dk_decisions/round7/lead/farm/r3/layouts/t$s $R3/layouts; (cd $R3 && DK_COMPOSE=$R3 DK_REPO=$S/copy nice python3 -B -m dk.measure --fit-layout layouts/*/*.json --longest > $S/out/lint_$s.txt 2>&1; echo "t$s: exit $?; files: $(ls layouts/*/*.json | wc -l); layouts linted: $(grep -c '^layouts/.*: [0-9]* miss' $S/out/lint_$s.txt); with 0 misses: $(grep -c '^layouts/.*: 0 misses' $S/out/lint_$s.txt); MISS lines: $(grep -c '^ *MISS' $S/out/lint_$s.txt); could not be read: $(grep -c 'could not be read' $S/out/lint_$s.txt)"); grep '^layouts/.*: [0-9]* miss' $S/out/lint_$s.txt | grep -v ': 0 misses' | cut -c1-200; grep '^ *MISS' $S/out/lint_$s.txt | sort | uniq -c | cut -c1-200; rm -rf $R3; done
echo "== 10. strings.py on the copy: pending, ruled keys, retired"; DK_REPO=$S/copy PYTHONPATH=. nice python3 -B -c "
from dk import strings
p=strings.pending(); rn=strings.ruled_new()
print('pending entries:', len(p), 'landed:', sum(1 for d in p if d['landed']), 'not landed:', [d['name'] for d in p if not d['landed']])
print('keys new by a ruling:', len(rn), 'in the file with the ruled words and room:', sum(1 for r in rn if r['in_file'] and r['file_text']==r['text'] and [float(x) for x in strings.get(r['key'])['room']]==[float(x) for x in r['room']]), 'differ:', [r['key'] for r in rn if not (r['in_file'] and r['file_text']==r['text'] and [float(x) for x in strings.get(r['key'])['room']]==[float(x) for x in r['room']])])
print('retired keys with a row left:', [k for k,v in strings.retired().items() if v['line']])
print('rows not parsed:', len(strings.problems()), '; keys:', len(strings.keys()))
for k in ('run.result.total',):
    try: strings.get(k); print(k, 'still read')
    except Exception as e: print(k, 'raises', type(e).__name__)
"
TZ=America/Boise date '+%-I:%M %p MT, %a %b %-d, %Y'
