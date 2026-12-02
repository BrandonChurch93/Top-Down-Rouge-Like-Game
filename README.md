# Dusk Knight

Brandon Church's top-down roguelite. He picked the name on Nov 28, 2026, between about 4:05 and 4:08 PM MT; his words are in `PLAN.md`, under Name.

Older names still on files here: Rouge lite Game and Rougelite-Game, the two titles the reference chat has had, on that chat's files; and Top-Down Roguelike, the working title before the pick, on Project Planner's earlier files. `PLAN.md`, under Name, says where each stands. The repo itself is still named Top-Down-Rouge-Like-Game.

Stage: (Planning). Five reference rounds are done and the sixth, Round 6, was run; a second pass on its pictures still at fault follows. The game is still at the reference stage: no build kit is written, no build chat is started, and no part of the game is built yet.

- Round 4 ended with 143 of 143 tiles on 35 sheets (STATED by its README).
- The plan for the game was written on Nov 28, 2026, between about 5:20 and 9:11 PM MT, and is in `game-plan/`. It is Project Planner's recommendation.
- Round 5, which drew the plan (`prompts/07-round-5-the-plan-drawn.md`), is closed: 811 of 811 tiles on 216 sheets, 2,545 of 2,545 pictures (STATED by its README), drafts only.
- On Nov 29, 2026, Brandon asked Project Planner for its recommendations on the decisions Round 5 left. Project Planner wrote nine (`research/round6/ROUND5-DECISIONS.md`), and at about 3:48 PM MT he approved them as a whole. His words are in `PLAN.md`. He chose no detail: every detail is a PROPOSAL of Project Planner's, in rulings LR95 to LR221 of `game-plan/LEAD-RULINGS.md`. The rulings now run LR1 to LR477: LR222 to LR332, of Nov 30, 2026, up to 3:25 AM MT, are on the Round 6 run, the second pass and the interface kit, and LR333 to LR477, of the same day, 10:12 AM to 4:57 PM MT, are on the danger marks, the way out, the open questions of the screens, the title word and the kit. They are PROPOSALS of Project Planner's that Brandon has not seen, but for three that rest on words of his (`PLAN.md`, under Rulings LR333 to LR477).
- Round 6, the fixes, is written: section 11 of `references/SHEETS-PLAN.md`, with the detail files `references/ROUND6-*.md` and the list `references/ROUND6-ENTRIES.json` (842 entries; 185 sheets, 513 tiles, 607 pictures). Its prompt is `prompts/08-round-6-the-fixes.md`. It was run: at the reference chat's tenth landing (12:25 AM MT, Nov 30, 2026) all 842 entries had landed (STATED, its commit messages), and 1,129 pictures are shown, 932 as passes and 197 with a fault written on them (MEASURED by Project Planner). A second pass on the pictures still at fault follows (`PLAN.md`, under The reference chat's report on Round 6).
- A seventh round of work (`research/round7/`) is under way. It goes without the picture generator where that cannot hold a size or a word: every screen is composed by code from painted blank parts, painted art and words set in a real typeface (LR231). Brandon's words of Nov 30, 2026 are whole in `PLAN.md`, and what was decided for him that day waits for his look (`PLAN.md`, under Open, for Brandon).

## Read in this order

1. `PLAN.md`: what is being built, what Brandon has settled in his own words, and what is still open.
2. `game-plan/README.md`: the plan for the game in brief, what Brandon asked and where each answer is, and which file holds what.
3. `references/SHEETS-PLAN.md`: the plan of the reference sheets, by code; its section 9 holds Brandon's picks of Nov 28 and the sheets of Round 4, its section 10 the sheets of Round 5, and its section 11 the fixes of Round 6. `references/REFERENCE-PLAN.md` is the earlier plan for the rounds and says how they are delivered.
4. `research/open-items/OPEN-ITEMS.md`: what is still to figure out, with the updates of Nov 28 near the top. The last of them says which kinds of open item the game plan now answers.
5. `research/Top-Down Roguelike - Planning research.md`: the first research behind the numbers, with sources.

## Folders

| Folder | What it holds |
|---|---|
| `references/drafts/` | Every reference round, one folder per round. Read only once pushed |
| `references/approved/` | Only pictures Brandon has approved as final references. A pick that narrows a round is not that. Empty until he says which |
| `game-plan/` | The plan for the game, written Nov 28, 2026, and brought up to date on Nov 29, 2026, after Round 5 and on Nov 30, 2026, after rulings LR222 to LR477: rules, numbers, enemies and their attacks, bosses, lords, screens, words, settings, and a balance model with its check scripts. `game-plan/README.md` is the way in |
| `research/` | Planning research |
| `prompts/` | The prompts and notes written for this project's chats, kept for the record |
| `research/open-items/` | The list of everything still to figure out (`OPEN-ITEMS.md`), with the three audit lists it was assembled from |
| `research/round5/` | How the game plan was checked: the reviewers' reports, their scripts, the decision on what Round 5 draws, and the briefs the helpers were given. Kept for the record |
| `research/round6/` | How Round 5 was judged and Round 6 written: the nine recommendations (`ROUND5-DECISIONS.md`), the reviewers' reports behind rulings LR95 to LR221, the proofs and the tools. Its `README.md` is the way in. Kept for the record |
| `research/round7/` | How the Round 6 run was judged and the rulings from LR222 on were made: Project Planner's ruling files (`lead/`), the helpers' reports behind the rulings (`reports/`), and the compose tool with the lists of every screen and state (`compose/`, `compose/list/`). The work goes on |
| `research/names/` | The name check of Nov 28, 2026 (`NAME-CHECK.md`), made before Brandon picked the name: Dusk Knight and other names against stores, trademark registers and web addresses, with the three reviewers' notes. Not a legal clearance |

The build kit (`AGENTS.md` and `kit/`) is not here yet. It is written from `kit-template/` in the private repo `BrandonChurch93/studio-workflow` once Brandon has approved the references and settled what `PLAN.md` lists, under Open, for Brandon, as needed before the build kit is written.

Rules that govern every chat on this project: `HOUSE-RULES.md` and `shared/` in `BrandonChurch93/studio-workflow` (first read at commit b005e6f on Nov 27, 2026; read again at commit f3d58b2 on Nov 28, 2026, at 4:08 PM MT, and still at that commit at 9:08 PM MT, MEASURED).
