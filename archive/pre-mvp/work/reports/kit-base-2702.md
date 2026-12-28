# Level up tool pictures in the ride base

At `3f654a2ae7101eb1894ba84942689e0cc6e31921`, the UI pack and picture ledger already held nine PNGs for a ride. The table still listed the old WebPs among the pictures let go at a land's load: two count badges, three round buttons and the Banish, Hold, Reroll and Skip icons.

The unchanged maker, `node pipeline/art/ui_kit.base_table.mjs --check`, first exited 1 with “BASE-TABLE.md is not what the kit gives now”. I ran it once without flags. It kept all 135 earlier base rows intact and added the nine as `level_up (awaited)`, not drawn on the measured layouts. The table now accounts for 144 files and 59,544,868 decoded bytes, up 1,695,264 bytes in the accounting. No shipped file changed.

The same `--check` then exited 0. Stock Vitest 5.1.2 ran `tests/world/sheets/kit-base-when.test.ts` once: 10 ordinary passes, no skips, todos or failures. This was a sparse checkout, not a picture review or a full build. The approved pictures were not checked here.

Table SHA-256: `0076940202f785da31e96008c869fa5d67427949e7cb4974fcdb9ea8134c5b4f`.
