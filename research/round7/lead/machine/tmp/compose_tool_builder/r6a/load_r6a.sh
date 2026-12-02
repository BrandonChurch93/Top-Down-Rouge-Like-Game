# Release 6a into the live tool, on the lead's word only.   sh load_r6a.sh "<the time of the lead's word, as his mail gives it>"
# One file of the tool changes, lay.py (cd95ce62 to 9af7567b), and README.md gets the block README-6a.md and one line with the time of the load.
# No browser, no slot. First the proof on the live tree of that minute:  sh pre_r6a.sh > pre_r6a.log 2>&1; echo "exit $?" >> pre_r6a.log
# After the load:  sh post_r6a.sh > post_r6a.log 2>&1; echo "exit $?" >> post_r6a.log   then sh make_release.sh in the live folder.
set -e; A=/tmp/compose_tool_builder/r6a; L=/home/user/workspace/dk_compose; B=$A/back_live; WORD="$1"
OLD=cd95ce620a126574a1780d1ecc5bc826; NEW=9af7567b502671e82ca07fb3445b0358
[ -n "$WORD" ] || { echo "give the time of the lead's word"; exit 1; }
[ "$(tail -1 $A/pre_r6a.log)" = "exit 0" ] || { echo "pre_r6a.sh has not passed: no load"; exit 1; }
for f in lay.py README.md; do [ -L $L/$f ] && { echo "a link in live: $f"; exit 1; }; done; [ -L $A/lay.py ] && { echo "a link in scratch: lay.py"; exit 1; }
[ "$(md5sum $A/lay.py | cut -c1-32)" = $NEW ] || { echo "the scratch lay.py is not $NEW: no load"; exit 1; }
[ "$(md5sum $L/lay.py | cut -c1-32)" = $OLD ] || { echo "the live lay.py is not release 6's ($OLD): no load"; exit 1; }
grep -q '^### Release 6a' $L/README.md && { echo "README.md holds a block of release 6a already: no load"; exit 1; }
mkdir -p $B; cp -p $L/lay.py $B/lay.py; cp -p $L/README.md $B/README.md
(cd $L && find . -type f ! -path './out/*' ! -path './art/*' ! -path '*/__pycache__/*' ! -path './layouts/*' ! -path './screens/*' -exec md5sum {} + | sort -k2) > $A/md5.before
cp $A/lay.py $L/lay.py
T=$(TZ=America/Boise date '+%-I:%M:%S %p')
{ printf '\n\n'; cat $A/README-6a.md; printf '\nRelease 6a is live: loaded at %s MT, Dec 2, 2026 (clock read by `load_r6a.sh`), on the word of Project Planner of %s MT.\nThe proof before the load, run again on the live tool of that minute (`pre_r6a.sh`): %s; %s.\nThe files before the load: the tool builder'"'"'s scratch `r6a/back_live/`.\n' "$T" "$WORD" "$(head -1 $A/pre_r6a.log)" "$(tail -2 $A/pre_r6a.log | head -1)"; } >> $L/README.md
(cd $L && find . -type f ! -path './out/*' ! -path './art/*' ! -path '*/__pycache__/*' ! -path './layouts/*' ! -path './screens/*' -exec md5sum {} + | sort -k2) > $A/md5.after
echo "loaded $T MT; files of the tool with another md5 than before (layouts/, screens/, out/, art/ not read):"; diff $A/md5.before $A/md5.after | grep '^>' | cut -c3-; cd $L; md5sum compose.py lay.py rules.json parts/parts.json README.md
