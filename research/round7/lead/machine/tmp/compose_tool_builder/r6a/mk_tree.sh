# Release 6a, before the load: a tree of real copies of the LIVE tool of this minute with one file changed, lay.py (the scratch one). sh mk_tree.sh
# Only art/ and k-measure/ (pictures and records, read only) are links. Nothing is written outside r6a/tree. Then every file of the tree but lay.py is compared with live.
set -e
A=/tmp/compose_tool_builder/r6a; L=/home/user/workspace/dk_compose; D=$A/tree
rm -rf $D; mkdir -p $D/out
for f in compose.py load_kit.py parts_json.py parts.template.json rules.json SCHEMA.md README.md make.py board.py styles.json; do cp -L $L/$f $D/$f; done
for d in fonts kit kit_pilot list proof dk; do cp -rL $L/$d $D/$d; done
mkdir $D/parts; for f in $L/parts/*; do case "$f" in *.before_*) ;; *) cp -rL "$f" $D/parts/;; esac; done
find $D -name __pycache__ -prune -exec rm -rf {} +
cp $A/lay.py $D/lay.py; ln -s $L/art $D/art; ln -s $L/k-measure $D/k-measure
N=0; O=0
for f in $(cd $D && find . -type f ! -path './out/*' | sort); do N=$((N+1)); if ! cmp -s "$D/$f" "$L/$f"; then O=$((O+1)); echo "not as live: $f"; fi; done
echo "tree: $N files, $O not as live (lay.py must be the one); links: $(find $D -type l | sed "s|$D/||" | sort | tr '\n' ' '); $(du -sh $D | cut -f1)"
[ "$O" = 1 ] && [ "$(md5sum $D/lay.py | cut -c1-32)" = 9af7567b502671e82ca07fb3445b0358 ]
