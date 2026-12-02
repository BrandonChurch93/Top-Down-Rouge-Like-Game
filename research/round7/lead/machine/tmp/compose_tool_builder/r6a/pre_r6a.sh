# Release 6a, the proof BEFORE the load, on the live tool of this minute. No browser, no slot, nothing written into live.  sh pre_r6a.sh   (exit 0: every step as it must be)
# It builds r6a/tree (live as it is, lay.py changed) and proves: the ten single lays keep their RGBA; the 84 calls of check_lay.py --quick give the same files
# and, less the six added keys, the same records as the live lay.py; check_lay.py --quick passes on the tree; the records of lays4 come out again.
A=/tmp/compose_tool_builder/r6a; L=/home/user/workspace/dk_compose; export DK_REPO=/home/user/workspace/tdr_r6 PYTHONDONTWRITEBYTECODE=1; BAD=0; mkdir -p $A/logs
step() { name=$1; want=$2; shift 2; "$@" > $A/logs/$name.log 2>&1; c=$?; grep -v '^    ' $A/logs/$name.log | tail -${TAIL:-1}; if [ $c = $want ]; then echo "$name: exit $c, as it must be"; else echo "$name: exit $c, NOT the $want it must be"; BAD=1; fi; }
echo "pre_r6a, $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d')"; cd $L; md5sum compose.py lay.py rules.json parts/parts.json load_kit.py parts_json.py dk/widgets.py dk/measure.py dk/strings.py; cd $A
TAIL=3 step mk_tree 0 sh mk_tree.sh
DK_NEW=$A/tree step lay_guard 0 nice python3 -B lay_guard.py
DK_OLD=$L DK_NEW=$A/tree TAIL=3 step cmp_lay_less_the_six_keys 0 nice python3 -B cmp_lay.py
DK_OLD=$L DK_NEW=$A/tree CMP_ALL=1 TAIL=3 step cmp_lay_the_six_keys_too 1 nice python3 -B cmp_lay.py
cd $A/tree; TAIL=2 step check_lay_quick_on_the_tree 0 nice python3 -B proof/check_lay.py --quick; cd $A
rm -rf $A/lays4_again; LAYS4_OUT=$A/lays4_again LAYS4_TOOL=$A/tree step remake_lays4 0 nice python3 -B remake_lays4.py
step cmp_lays4 0 nice python3 -B cmp_lays4.py $A/lays4_again
step replay_way3 0 nice python3 -B /tmp/compose_tool_builder/r6/lays4/replay_way3.py $A/lays4_again/bar.boss.track__199x16pt__k3.lay.json $A/lays4_again/bar.xp.track__932x17pt__k2.lay.json
rm -rf $A/lays4_again; echo "end $(TZ=America/Boise date '+%-I:%M:%S %p MT'); RESULT $([ $BAD = 0 ] && echo PASS || echo FAIL)"; exit $BAD
