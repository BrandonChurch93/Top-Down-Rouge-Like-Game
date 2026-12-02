# The pack pages, laid out (task for `packs_layout_writer`)

From Project Planner (`/root`, the lead), 4:59 PM MT, Tue Dec 1, 2026 (clock read). You are a new layout writer beside nineteen others. They are in the last pass of their screens; you start two screens from nothing. You answer to me only, by message to `/root`.

All paths are under `/home/user/workspace/dk_decisions/round7/` unless they start with a slash. The compose tool is `/home/user/workspace/dk_compose`.

## What this is

Dusk Knight is a top-down roguelite for phones, tablets and computers, planned in full before it is built. Every screen is composed from the painted kit by a module of the compose tool, on four shapes (upright phone, sideways phone, iPad, computer) and at three Text sizes (100%, 125%, 150%), and written into the plan as rules a builder can follow without the pictures.

Brandon Church owns the game. His words on the pack pages, Dec 1, 2026, about 3:58 PM MT: "Let's go ahead and plan to add in those purchasable pages where users can actually buy packs so they're already built and ready again. We won't be including that in the showcase, but as soon as the showcase is approved, we need those there so we can start creating and adding that content". His bar, Nov 28, 2026: "Make sure if you have to make a decision you really think about it. You do research and do what our competitors do. I think I explained the bar last time that I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually." The competitors are Vampire Survivors and Survivor.io.

## Read first, whole

1. `lead/integrate3/rulings_out/P2C-184.md` and `P2C-185.md`: the ruling you lay out. Every letter of both.
2. `lead/integrate3/ENDGAME.md` and `lead/integrate3/CLOSE-TASK.md`: what finished means, the labels, the form of `look/RULES.md`, of a row, of an edit and of a reading.
3. `lead/integrate3/PART-B-TASK.md`: the list under For every writer, and step 4 of the second half (open your pictures yourself). `lead/integrate3/PART-B2-START.md` and `PART-B2-TWO-PASSES.md`: how a count and a render are run today.
4. The compose tool: `/home/user/workspace/dk_compose/README.md` and `SCHEMA.md`. The nearest neighbour, to read as a pattern and not to change: `screens/store.py`, `screens/buy_confirm.py`, `screens/main_menu.py`, and `out/store/look/RULES.md`.
5. Rulings that are rules for every screen, in `lead/integrate3/rulings_out/`: P2C-147 and P2C-153 whole; P2C-141 (e) with P2C-151 (c) (the window rule); P2C-168 (b); P2C-174 (quotation marks hold Brandon's words alone; a page's words and your own stand in code marks); P2C-183 (a), (d), (f), (g).
6. The research behind the ruling: `menu_practice_reader/packs/PACKS-COMPETITORS.md` (pictures in `packs/pics/`) and `ads_and_purchases_researcher/packs/PACKS-STORE-RULES.md`.

## What you build

Two screens, as two modules of the compose tool: the list (`packs`) and a pack's page (`pack_page`). Every piece comes from the kit as it is loaded; you ask for no new kit piece. The header is the Store's with Back and the title and without the wallet. The legend is the Store's. The one gold `main` button is the price. Words come from the text file by key (P2C-184 (l)); the keys are being added by `/root/text_tools_builder`: mail it each key's room (style and width on each shape) as soon as you have them, and until its file carries them use the values of P2C-184 (l) letter for letter.

The sample packs are P2C-185 (b), letter for letter. Take their things from what the Store's module already shows, and their pictures from paintings already under `/home/user/workspace/dk_compose/art/`, each with the word SAMPLE across it. Do not change the Store, the catalogue or any other writer's module.

Moments of the list: three packs (A with its price, B owned, the long one); prices not yet read; the store not reached; after `RESTORE PURCHASES`, each of the three answers on a notice.

Moments of a pack's page: every state of P2C-184 (f) that changes what stands on the page, 1 to 10, each as its own moment; with a tile in focus and its preview, where you take the preview.

What is yours to propose, with numbers, where the ruling leaves room: how the list's cards stand on each shape; where the page's picture, the list of things and the action place stand on each shape; whether the thing in focus takes the Store's preview or stands as its tile alone, on each shape; where a notice stands; what the list shows in a card's price place while the store is not reached. At most two arrangements for a question. The rules that are not open: the action place is in view at rest on every shape at every Text size (P2C-153 (b)); a pack's picture is shown whole; nothing on these pages wears a timer, a badge, a struck price or a `NEW` mark; a card never starts a purchase; a controller and a keyboard reach everything, Back leaves, and the first focus is never the price.

## Order of work

1. Read. Then lay both screens out and count without the browser (`nice`), at the three Text sizes on the four shapes.
2. Draw eight pictures first, at 100%: the list with three packs and Sample Pack A's page with its price, on the four shapes. For these eight you may use the priority lane: `DK_PRIORITY=1 bash /home/user/workspace/dk_decisions/round7/lead/g2/slot.sh <command>`. Open them yourself, full size. Mail me their paths and what you would change, under 200 words, ugly parts first. Stop there and wait: I look and answer.
3. On my answer: every moment at 100% on the four shapes, the fullest moment of each screen at 150% on the four shapes, 125% where 150% shows a fault, through the ordinary slot (`bash /home/user/workspace/dk_decisions/round7/lead/g2/slot.sh <command>`), waited on detached from your shell. Pictures in place under `/home/user/workspace/dk_compose/out/packs/` and `out/pack_page/`, as webp.
4. The closing files, in the form of `CLOSE-TASK.md`: `out/<screen>/look/RULES.md` for each screen; in your folder `packs_layout_writer/close/`: `row.md` (the row LR517), `edits.json` (your edits to `game-plan/SCREENS-menus.md` in the assembled copy `/tmp/dk_integrate/`, read only; checked with `python3 lead/integrate3/check_edits.py`), and `READING.md`.
5. One report to `/root`, under 200 words, ugly parts first, with the counts, the pictures opened, the stand-ins and the paths.

## House rules of this work

- Label what you claim: MEASURED (you measured or saw it yourself, say how), STATED (a page or a file says it; name it), UNKNOWN. A proposal of yours is a PROPOSAL.
- Never type a time without reading the clock in the same command: `TZ=America/Boise date '+%-I:%M %p'`. Times are Mountain Time.
- No long dashes. No emojis. Plain words. Quotation marks hold Brandon's words alone, with the date.
- The tool can pass a picture that is wrong. Open what you draw.
- The machine has four cores and is full; the disk has about 1,100 MB free. Count with `nice`, keep scratch under `/tmp/packs_layout_writer/` small, delete it after your report, and write one line in `lead/DISK-NOTES.md` for what you deleted.
- A kit load (load 2) goes live at about 5:30 PM MT today and a library stamp follows it; I name the minute. Do not render across that minute. If a count of yours changes after it, say so.
- You decide nothing for Brandon. What is his to decide goes to me in your report.
- Do not message the user, and do not push to GitHub. I push.
