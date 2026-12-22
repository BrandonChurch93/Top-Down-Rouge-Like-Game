# Y2490 · Level Up tool edges

Base: `a6257726c2430ecd865cda8dd2437cd52e43b93e`. Pick (052): use the existing generator because the register already names each light copy and its base file. No new picture, layout or rule.

MEASURED · Python 3.14.8, Pillow 13.0.0. The register had 286 parts and all 268 distinct file/rim paths present among 290 UI files. The underlying check of `tests/ui/caps-on-plates.test.ts:556–558` ran directly, not through Vitest:

1. `python3 -I -B tests/ui/fit/part-edges.py --check` exited 1: `part-edges: src/ui/part-edges.json is not what the pictures give; run tests/ui/fit/part-edges.py`.
2. The same command without `--check` exited 0: `part-edges: 264 parts written`.
3. Repeating the check exited 0: `part-edges: 264 parts, as carried`.

MEASURED · `src/ui/part-edges.json` grew from 360029 to 363243 bytes. Each added `icon.tool.{banish,hold,reroll,skip}.light` row matches its 212 × 212 base byte for byte except the key. Removing only those four lines in memory recovered the original bytes, including all 260 previous rows. No change to game data or stored ride files.

UNKNOWN · Rendered and replay parity were not tested. Level Up uses light icons for Skip and unavailable tools. The composer can now read painted bounds instead of falling back to the box or skipping alignment. Compare tool placement, counts, caps and hit areas across shapes, text scales and tool states, including Cancel. Run the UI and replay checks on the integrated build.
