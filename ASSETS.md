# Assets ledger

One row for each generated picture or sound that is kept (`kit/06-ASSETS.md`, The ledger of a generated asset): the file; the source pictures passed in, each by its key or its path; the prompt; the tool and its model; the date; the licence or the terms it was made under. For stage 2 the stores can ask for proof of rights, so a row also names the account and the plan it was made on (`kit/06-ASSETS.md`, Terms of the tools; `game-plan/STORES.md`, the line Rights of its checklist). The full recipe stands beside the asset, in `assets-src/<part>/RECIPE.md`.

How this file is kept:

- A row is added by the agent that keeps the picture, in the same commit as the picture and its recipe. Rows are only ever added at the end of the table `Pictures`. A picture that is dropped later keeps its row, and one new row says `dropped` with the date and why.
- `.gitattributes` merges this file by union, so rows added on two branches both stand after a merge. Nobody rewrites or sorts another owner's rows.
- A take that is not kept gets no row here; it is counted in the part's `RECIPE.md` (how many takes, why this one was kept).
- A working key or an item sheet (`references/working/`, `references/items/`) is a kept picture and gets its row. It is never a critic's target until Brandon approves it (`kit/06-ASSETS.md`).
- Never passed in as a reference (`kit/06-ASSETS.md`, Rejected directions; `references/approved/REJECTED.tsv`): `FX1`, `FX2` and `FX3` of Round 3, `MU1` to `MU4`, `UI6-1`, `UI4-2`, `UI1-1`, `UI1-2`, `UI5-4`, `LA9`, and the Blender test.
- On no picture that ships: a letter or a number, an old title word, the active danger colour on a body, weapon, prop, mutation or panel, another game's character, art or logo, a real person, a brand (`kit/06-ASSETS.md`, Forbidden content).
- The tool's file is kept as it comes: the file the picture tool hands over is committed unchanged beside what is made from it (`assets-src/<part>/original/`; for a reference, beside it in `references/working/`). Nothing is taken out of it, its metadata and the marks the tool puts on what it exports included. What is cut, trimmed, scaled or packed from it is a new file made by script, and the recipe names the original and its sha256 (Partner's ruling of Dec 3, 2026, 12:54 AM MT).
- The tripwire of takes: Brandon has stated no cap on takes and Partner sets none. A piece that has no kept picture after 12 takes stops there and goes to Partner in one line with the best take, before more are made for it (the same ruling). The takes of a piece, kept and not kept, are counted in its `RECIPE.md`, and every status gives the count.
- The account: the pictures are made in the workspaces of the build chat and of its agents. The account's name, its plan and whether it is a company's account stand in no file of this public repo (the same ruling). The cell reads `UNKNOWN, asked of Brandon on Dec 3, 2026`; Partner asks him once and names a private place for the answer. Nothing waits on it.
- A clear restriction in a tool's terms goes to Partner in one line with its address. The build does not rule on it and does not stop generating for it unless the terms forbid the use in so many words (the same ruling).

## Terms of the tools

Owed since Phase 0 (`kit/06-ASSETS.md`, Terms of the tools: tool, URL, date, rights for video and for the web). The tool is the workspace's picture generation (`generate_image`); the models it can call are listed by the workspace's own guide. Each row is STATED from the page named, read on the date named, with the page's own words; where no page says it, the cell reads UNKNOWN and says where it was looked for. A clear restriction is flagged under For Brandon to decide in `kit/PROGRESS.md` and holds no work.

| Tool | Model (the tool's name for it) | Maker | Terms read at | Read on | What the page says of who owns the output and of use for sale, on the web and in video | Label |
|---|---|---|---|---|---|---|
| `generate_image` | the workspace itself (Perplexity Computer) | Perplexity | UNKNOWN: not read yet | | | UNKNOWN |
| `generate_image` | `gpt_image_2_6_flare`, `gpt_image_2_6_sunburst` | OpenAI | UNKNOWN: not read yet | | | UNKNOWN |
| `generate_image` | `nano_banana_2_1`, `nano_banana_pro` | Google | UNKNOWN: not read yet | | | UNKNOWN |
| `generate_image` | any other model the tool lists | | UNKNOWN: not read yet | | | UNKNOWN |
| ElevenLabs (sound) | none called: no call is made until Brandon states a number | ElevenLabs | UNKNOWN: not read yet | | | UNKNOWN |

## Sounds

none (no ElevenLabs call is made until Brandon states a number; a supplied music file is taken in by `kit/06-ASSETS.md`, Music and sounds, and listed under Sound in `kit/PROGRESS.md`)

## Pictures

| File | Sources passed in | Prompt (whole, or the recipe's path that holds it whole) | Tool and model | Date (MT) | Terms (the row above) | Account and plan | Kept by |
|---|---|---|---|---|---|---|---|
