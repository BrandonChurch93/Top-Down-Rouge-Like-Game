# The O902 strip: a giant's warning through the lock, after the cure (never to land)

Dec 6, 2026, 11:20 PM MT. The rider and field builder (B), by the lead's order of 10:49 PM. A side branch over
e414482adf0949440ea5960d9315bfaa6eec7840; these files alone are new; nothing here is for main.

- `o902-strip-computer-slide.jpg`, `o902-strip-phone-upright-slide.jpg`: the faint ring slides off a prop.
- `o902-strip-computer-open.jpg`, `o902-strip-phone-upright-open.jpg`: no prop in reach, the ring stands on him.
- `*.proof.json`: the script's own record of each strip (the sha256 of every picture, the equal neighbours:
  none, the figures written on the strip).
- `o902-strip.py`: the script. `o902-strip-ride.ts.txt`: the throwaway ride (a vitest file when copied into
  tests/sim/rider/ as `zz-strip-ride.test.ts`; never committed as a test).

HOW (MEASURED, each run by me on the tree of e414482a, 11:03 to 11:19 PM MT)
1. The ride: the judged start of LA1.1 of the window (judged/la1-1-none-seed-20261202-<window>.json; the seed
   20261203's file for the two rides of that seed), the bed's rider (EveryTickRider) on every step, kept alive,
   to 60 steps past the first lock; `sim.replay()` and a row a step (the knight, the drawn ring, the view).
2. The pictures: `npm run view -- --replay <ride> --tick <the warning's first step> --clip 3.6 --fps 10
   --keep-frames --no-still --window wide|phoneUpright`: the game's own page, headless, in software; 36
   pictures, every sixth step, to 30 steps past the lock. No film is kept.
3. The strip: `python3 o902-strip.py <frames> <rows> <out.jpg> <cols> <cell width> <title>`; it ends with 1
   where two neighbours are equal. All four ended with 0: 35 of 35 pairs differ in each.

THE FIGURES ARE THE RIDE'S OWN ROWS (STATED: no test holds them): "picture" is the move of the view's middle
over the ground in one step, in px of the window; "knight on glass" is the move of his place in the window in
one step, in px; "ring ... off him" is the drawn ring's middle from his place, in L.
