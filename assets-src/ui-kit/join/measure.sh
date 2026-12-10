# The kit's measure of ONE head, ALONE (nothing beside it on the machine). About 27 minutes.
# Run from the repo: M=/tmp/kit-join bash assets-src/ui-kit/join/measure.sh ; the outcome lies in $M, done when $M/done is there.
cd "$(git rev-parse --show-toplevel)"
export PYTHONDONTWRITEBYTECODE=1
M=${M:-/tmp/kit-join}; rm -rf "$M"; mkdir -p "$M"; export M
git rev-parse HEAD > $M/sha.txt
TZ=America/Boise date +'%-I:%M %p' > $M/start.txt
df -m . | tail -1 > $M/df_start.txt
bash assets-src/ui-kit/join/checks.sh
npm run -s marks >$M/marks.out 2>$M/marks.err; echo "$? marks :: $(tail -1 $M/marks.out | cut -c1-600)" > $M/more.txt
npx vitest run tests/engine-math.test.ts tests/no-clock.test.ts > $M/quick.log 2>&1; echo "exit $?" >> $M/quick.log
npx vitest run tests/tools/parts > $M/parts.log 2>&1; echo "exit $?" >> $M/parts.log
npm run -s parts -- --check > $M/parts_check.log 2>&1; echo "exit $?" >> $M/parts_check.log
npx vitest run tests/world/kit > $M/kit.log 2>&1; echo "exit $?" >> $M/kit.log
{ TZ=America/Boise date +"%-I:%M %p"; npm run -s build; echo "exit $?"; TZ=America/Boise date +"%-I:%M %p"; } > $M/build.log 2>&1
npx vitest run $(cat assets-src/ui-kit/join/others.txt) > $M/others.log 2>&1; echo "exit $?" >> $M/others.log
TZ=America/Boise date +"%-I:%M %p" > $M/end.txt
df -m . | tail -1 > $M/df_end.txt
git rev-parse HEAD >> $M/sha.txt; git status --short >> $M/sha.txt
find . -name __pycache__ -not -path './node_modules/*' -not -path './.git/*' >> $M/sha.txt
touch $M/done
