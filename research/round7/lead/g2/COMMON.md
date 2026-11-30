# Dusk Knight, Round 7, part G2: every screen composed by code. What every helper needs to know

From Project Planner (`/root`), Nov 30, 2026. Read this whole before your own task.

## The project in six lines
- Dusk Knight is a top-down roguelite for phone, iPad and computer. Vampire Survivors and Survivor.io are the baseline to meet or beat. The look is painted (dark iron, gold, parchment). The owner is Brandon; his bar, in his words (Nov 28, 2026): "I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience".
- This is planning, not the build. We are making the final reference picture of every screen, so the build chat has nothing to guess.
- The picture generator cannot hold a size, a word or an outline. So (ruling LR231) every screen is composed by code: painted blank kit parts, painted art, and words set in a real typeface, placed by a layout file in pt and checked by a tool.
- Four shapes: upright phone 393 by 852 pt (3 px per pt), sideways phone 852 by 393 pt (3 px per pt), iPad 1024 by 768 pt (2 px per pt), computer 1920 by 1080 px (1 px per pt, every size times 1.40).
- The plan is in the repo clone `/home/user/workspace/tdr_r6` (READ ONLY for you: never edit, commit, pull or push there): `game-plan/` (plan files), `references/` (pictures and their records), `PLAN.md`.
- Rulings are in `game-plan/LEAD-RULINGS.md` (LR1 to LR230) and, not yet in the repo, in `/home/user/workspace/dk_decisions/round7/lead/`: `DECISIONS-SECOND-PASS.md` (LR231 to LR237), `KIT-RULINGS.md` (LR238 to LR246, written there as `LR-K1` to `LR-K9`), and the screens rows `/home/user/workspace/dk_decisions/round7/rulings_drafter_screens/rows.md` (`LR-U1` to `LR-U23`).

## Where things live (the shared working folder, not a git repo)
`/home/user/workspace/dk_compose/`
- `compose.py`, `rules.json`, `styles.json`, `README.md`, `SCHEMA.md`, `proof/`: the tool. Owner: `/root/compose_tool_builder`.
- `dk/`: the layout library (Python). Owner: `/root/layout_library_builder`.
- `screens/`: one Python module per screen. Each layout writer owns the modules it is given.
- `parts/` with `parts.json`: the kit parts. Placeholders until the painted parts land. Owner: the tool builder.
- `art/` with `art_index.json`: where each piece of placed art is in the repo. Owner: `/root/art_indexer`.
- `list/`: the screen list. Owners: the two screen list builders.
- `kit/`: the kit order (copy of `kit_parts.json`, `KIT-PARTS.md`). Owner: `/root/kit_parts_lister`.
- `layouts/`: the layout files the modules write (JSON). `out/`: pictures and measures.
Edit only what you own. If you need a change in someone else's file, message its owner (and `/root` if it blocks you).

## Rules for everything you write
- Plain short words. No italics, no emojis, no exclamation points. Times in Mountain Time (`TZ=America/Boise date`).
- Label claims MEASURED (say by whom and on what), STATED (file and line, or a web page as a Markdown link with the site's name as anchor), UNKNOWN, or PROPOSAL (yours). Never present a guess as a fact. Never invent a limit and put it in Brandon's mouth.
- A word on a screen is never typed from memory: it comes from `game-plan/GAME-PLAN-text.md` by its key. A name comes from `game-plan/GAME-PLAN-catalogue.md`. A number comes from the plan file that owns it.
- Do not decide design questions the plan leaves open by yourself in silence: choose the best answer for the player, write it down as a PROPOSAL with one line of why, and list it in your report so the lead can rule.
- Disk is short (about 2.5 GB free for everyone). Write pictures as WebP or JPEG, not PNG, unless a tool needs PNG. Delete scratch files when done. Never copy the repo's pictures; point at them.
- Do not save memory, skills or automations. Do not mail anyone outside this team. Do not message Brandon.
- Report to `/root` by message when done, in the word limit your task gives, with the real time.

- Added 1:36 AM MT: `/home/user/workspace/dk_decisions/round7/lead/KIT-GAP-RULINGS.md` (G1 to G20: status icons, `button.warn` for End the run and Restart, `button.danger` by code, squares for Upgrades ranks, storage banner from `plate.row`, empty slot is `slot`, Heal card shows the Roast Haunch, Bestiary chips scroll sideways, no shrine arrows) and `RULINGS-ON-REPORTS.md` (R1 to R4). Where they differ from an earlier lead file, they are later and govern.
