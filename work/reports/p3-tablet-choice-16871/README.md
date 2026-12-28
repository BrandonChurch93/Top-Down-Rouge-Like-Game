# Sample still3: iPad Level up

The production replay reached `level_up/hand_standard` with 91 checkpoints matched.
This verifies the capture, not the look. The frame is a later choice on the
first run, not the first choice on a new save.

![Captured iPad frame at left beside approved UI3-1 at right](compare.png)

## Visible comparison

Both frames put a centered gold LEVEL UP above a dark equipment strip, painted
items, parchment, diamond rank marks and tools over a dimmed battlefield. The
Knight's Lance recurs, but here it is a new Holy weapon carrying Mutation,
not the reference's evolution-ready example.

The 4:3 iPad frame shows Whetstone, Knight's Lance and Iron Bulwark. UI3-1 is
wide and shows four examples. Three choices and the same frame for each are
intentional (LR9 and LR8, `game-plan/SCREENS-run.md`, Screen 4). The seal and
gold branches follow UI17-1. There are four round tools with counts or +48 XP
instead of the reference's three labeled bars (addendum 037, rule 5).

The cards are lighter and denser than UI3-1: parchment extends through the
whole face, with dark lettering instead of separate dark footers, and the
icons take less space beside the names. The lance name breaks onto two lines.
Both weapon cards repeat “New” in the tag and above the pips. All three cards
show partner information at rest; the lance also shows the mount line. A
12-slot strip spans the space below the title, and Level 23 is in the dim
upper-left HUD rather than a visible pill under the heading. Check those
details against addendum 037, rules 4, 6 and 7. A single still cannot establish
the entrance timing, long-press behavior or cause of a difference.

## Capture record

- Clean main `1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf`, original `config/showcase.json` → `units.sample.views.still3`.
- `judged/la1-1-none-seed-20261203-ipad.json`: LA1.1, firstRun true, clearedBefore false, Greatsword on Destrier. Native [2048 × 1536 frame](still3.png), 489.383 s, step 29363 before that step's pick, world tick 28607, state hash `e313abdd0cabfed6`.
- [Replay and frame record](views.json) and [comparison measurements](compare.png.json) contain the exact hashes. The comparison scales both images to a common height; the original is unchanged.

From the repository root, with the committed replay, packs, approved references,
and static JSON imports present (including body top and release metadata):

```sh
out=work/reports/p3-tablet-choice-16871
node tools/views.mjs sample --only still3 --out "$out"
node tools/compare.mjs --frame "$out/still3.png" --key UI3-1 --out "$out/compare.png"
```
