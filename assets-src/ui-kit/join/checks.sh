cd "$(git rev-parse --show-toplevel)"
export PYTHONDONTWRITEBYTECODE=1
M=${M:-/tmp/kit-join}; mkdir -p "$M"
{
for c in "node pipeline/art/ui_kit.mjs --check" "node pipeline/art/ui_kit.trim.mjs --check" "node pipeline/art/ui_kit.base_table.mjs --check" "node pipeline/art/ui_kit.no_run.mjs --check" "node pipeline/art/ui_kit.contrast.mjs --dead" "node pipeline/art/ui_kit.lossless.mjs --check" "node pipeline/assets-rows.mjs --check" "node tools/plan-values.mjs --check" "python3 tests/ui/fit/part-edges.py --check" "python3 assets-src/ui-kit/faces/inset.py --check"; do
  $c >$M/c.out 2>&1; echo "$? $c :: $(tail -1 $M/c.out | cut -c1-160)"
done
for d in badges bands bare crown ending faces flags floors fog forge grounds icon lands lettering lit lock narrow owed pieces point portraits redrawn rims road stall status tall title trim wells; do
  python3 assets-src/ui-kit/$d/make.py --check >$M/c.out 2>&1; echo "$? $d/make.py --check :: $(tail -1 $M/c.out | cut -c1-140)"
done
for h in assets-src/ui-kit-hand/panel.frame/make.py assets-src/ui-kit-hand/well.lined/make.py assets-src/ui-kit-hand/divider.plain/make.py assets-src/ui-ribbon-card/make.py; do
  python3 $h --check >$M/c.out 2>&1; echo "$? $h --check :: $(tail -1 $M/c.out | cut -c1-140)"
done
node tools/skips.mjs --check >$M/c.out 2>&1; echo "$? node tools/skips.mjs --check :: $(tail -1 $M/c.out | cut -c1-140)"
node src/app/doorways/picture-memory.mjs --check >$M/pm.out 2>&1; echo "$? picture-memory --check :: $(tail -1 $M/pm.out | cut -c1-200)"
npx tsc --noEmit >$M/tsc.out 2>&1; echo "$? tsc"
echo DONE
} > $M/checks.txt 2>&1
