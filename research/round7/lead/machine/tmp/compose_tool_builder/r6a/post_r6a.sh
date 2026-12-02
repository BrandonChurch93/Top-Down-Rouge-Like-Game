# Release 6a, the proof AFTER the load, on the live tool. No browser, no slot.  sh post_r6a.sh     (exit 0: every step as it must be)
# compose.py is not touched by the load, so no page is drawn here: the md5 of compose.py, rules.json and parts.json is the proof that no raster of a page changes.
A=/tmp/compose_tool_builder/r6a; L=/home/user/workspace/dk_compose; export DK_REPO=/home/user/workspace/tdr_r6 PYTHONDONTWRITEBYTECODE=1; BAD=0; mkdir -p $A/logs
step() { name=$1; want=$2; shift 2; "$@" > $A/logs/post_$name.log 2>&1; c=$?; grep -v '^    ' $A/logs/post_$name.log | tail -${TAIL:-1}; if [ $c = $want ]; then echo "$name: exit $c, as it must be"; else echo "$name: exit $c, NOT the $want it must be"; BAD=1; fi; }
echo "post_r6a, $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d')"; cd $L; md5sum compose.py lay.py rules.json parts/parts.json; cd $A
[ "$(md5sum $L/compose.py | cut -c1-32)" = 81d9ebdc95243f123d00176288e94449 ] && [ "$(md5sum $L/lay.py | cut -c1-32)" = 9af7567b502671e82ca07fb3445b0358 ] || { echo "compose.py or lay.py is not the one of release 6a"; BAD=1; }
echo "files of the tool with another md5 than before the load: $(diff $A/md5.before $A/md5.after | grep '^>' | cut -c37- | tr '\n' ' ')"
DK_NEW=$L step lay_guard 0 nice python3 -B lay_guard.py
# the tree the proof before the load ran on against live now: every file must be the same but README.md (so that proof holds for the live tool)
O=0; for f in $(cd $A/tree && find . -type f ! -path './out/*' | sort); do cmp -s "$A/tree/$f" "$L/$f" || { O=$((O+1)); echo "the tree of the proof before the load is not as live: $f"; }; done
if [ $O = 1 ] && ! cmp -s $A/tree/README.md $L/README.md; then echo "tree against live: README.md alone differs, as it must be"; else echo "tree against live: $O files differ, NOT README.md alone"; BAD=1; fi
cd $L; TAIL=2 step check_lay_quick 0 nice python3 -B proof/check_lay.py --quick; cd $A
rm -rf $A/lays4_again; LAYS4_OUT=$A/lays4_again LAYS4_TOOL=$L step remake_lays4 0 nice python3 -B remake_lays4.py
step cmp_lays4 0 nice python3 -B cmp_lays4.py $A/lays4_again
step replay_way3 0 nice python3 -B /tmp/compose_tool_builder/r6/lays4/replay_way3.py $A/lays4_again/bar.boss.track__199x16pt__k3.lay.json $A/lays4_again/bar.xp.track__932x17pt__k2.lay.json
rm -rf $A/lays4_again; echo "end $(TZ=America/Boise date '+%-I:%M:%S %p MT'); RESULT $([ $BAD = 0 ] && echo PASS || echo FAIL)"; exit $BAD
