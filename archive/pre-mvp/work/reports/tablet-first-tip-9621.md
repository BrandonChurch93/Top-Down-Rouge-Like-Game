# Keeping the charges instruction on the first tablet hand

On trial/phase2-9600 (a842822d), the first touch hand submitted both
instructions in landscape, including after a same-family resize. After
the turn to 768 × 1024 at Text 125, automatic pause and Resume, only
the choice instruction remained. The earlier submission still counted:
hand two did not repeat the lesson. The missing part was presentation,
not credit.

## Scope and fit

The binder now admits the enlarged upright layout for the settled first
deal on the reference-size turned tablet. It checks the live layout,
zero insets, 1× device scale, touch, first run, stock slots and offers,
open first card and resting presenter before using the measured portrait
pair. It does not apply the new spacing to the native phone path. No
change to the HUD, controls, input, animation, lesson credit, text,
data set or stored rides.

The two original 16-point bold captions grow to 20 points. At 24 points
per line, the top plate needs 24 + 4 = 28 points and the lower plate
48 + 6 = 54. The 6 comes from the first-size clearance. The two plates
stand at 213–241 and 614–668 in layout units before the gear pass. The
first badge starts at 243 and the last card ends at 612. The 455-point
span leaves about 3.85 points at each end between the heading and the
tools after the gear pass, above its 2-point minimum.

These are layout calculations, not a browser measurement. At 1024/790
pixels per layout point the composer shifts the two-line box down about
3.019 pixels to centre the capitals. Two points of lower padding fell
short by about 0.427 pixels. Three leave about 0.870 pixels. The test
keeps whole-box containment and checks the two-line midpoint from the
first capitals' top to the last baseline, as in words-by-capitals. It
also checks both told lines, complete wording, size, weight and unit
fit. The one-pixel midpoint tolerance stays the same. The single-line
check is unchanged.

## Native checks

The focused test submits the pair at 1024 × 768, resizes to 1000 × 750,
holds the first choice through the turn and checks that releasing it
does not pick. After Resume it checks three choices, four tools, hit
separation, twelve slots, equipped art, kills and both plates. A new tap
picks once, credits both instructions and leaves hand two without a plate.

Node 20.20.2, Vitest 5.1.2. From the checkout, with U the private parent
directory, each run used the following command. The arguments in place
of "$@" are whole files, in the order given below; RUN names the output.

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run "$@" \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$U/$RUN.json" \
  --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
```

- A: `tests/ui/tablet-first-tip-9621.test.ts`
- B: `tests/ui/turn-tablet-125.test.ts`
- C: `tests/ui/words-by-capitals.test.ts`

| RUN | Files | Result |
| --- | --- | --- |
| Red | A | Original test 7d05d707 on stock source: exit 1, only the first instruction at line 163. |
| Green | A B | First attempt, 52-point lower plate: exit 1, zero contained labels instead of one at line 147. Three controls passed. |
| RedI | A | Corrected ink check db5527d3 on that same attempt: exit 1 at the preserved containment check, now line 149. |
| GreenJ | A B C | Source ca131698: exit 0, 29/29 passed in three files, 9.18 s Vitest duration. No pending, skipped, todo, marked or snapshot cases. |

Separate guard stops were retained, not counted as tests. Earlier setup
guards stopped before testing. An adopted Git child exceeded its drain
limit after the original test commit and was killed; the commit, index
and worktree were independently revalidated. A later static file glob
was invalid. Two prelaunch counts expected 24 capital cases; a syntax
tree read verified 25 in five groups (5, 2, 8, 4, 6) before the final run.
Neither count refusal launched Vitest.

This is focused native evidence only. The browser sheet for the real
turn, pixel appearance, full suite and integration checks remain separate.
