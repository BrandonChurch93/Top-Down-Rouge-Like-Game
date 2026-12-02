# Release 6 into the live tool, on the lead's word only. sh load_r6.sh   (no browser; the proofs after it go through the slot)
set -e; R=/tmp/compose_tool_builder/r6; L=/home/user/workspace/dk_compose; B=$R/back_live; mkdir -p $B/proof
FILES="compose.py lay.py load_kit.py parts_json.py parts.template.json rules.json SCHEMA.md README.md proof/check_r6.py proof/check_lay.py proof/check_break.py"
for f in $FILES; do [ -L $L/$f ] && { echo "a link in live: $f"; exit 1; }; [ -L $R/dkb/$f ] && { echo "a link in scratch: $f"; exit 1; }; done
for f in $FILES; do [ -f $L/$f ] && cp -p $L/$f $B/$f; done; cp -p $L/parts/parts.json $B/parts.json
for f in $FILES; do cp $R/dkb/$f $L/$f; done
python3 -B $R/hand_rows.py --repo /home/user/workspace/tdr_r6 --parts $L/parts
python3 -B $R/rows2.py --parts $L/parts
cd $L; md5sum $FILES parts/parts.json; TZ=America/Boise date '+%-I:%M:%S %p'
