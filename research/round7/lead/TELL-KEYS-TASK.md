# Task: entries for the tell keys three strips lack (Nov 30, 2026, 2:10 AM MT)

From Project Planner (`/root`). The reference chat is waiting on this; be exact and quick.

## What is wrong
The moving previews are judged by `game-plan/ENEMIES-animation.md`, section 11. Its line 1 reads: `Tell keys at the times of section 4, within one frame.` The reference chat reports (mail of 2:02 AM MT, `/home/user/workspace/dk_decisions/round7/lead/mail/REF-CHAT-0202.md`, under PREVIEW TICKS) three true line 1 faults, where a strip has no picture for keys its card names:

- `AT1-3` (Briar Thrall, Thrall Hook): warning keys W1 to W3. The Round 6 README says `AT1-3 has one tell key` (`references/drafts/round-6/README.md` line 448).
- `AT22-5` (Rime Javelineer): W1 and W2.
- `AT28-5` (Huntsman of the Glade, Glamour Spear-Vault): W1 to W3 and four strike keys.

Nothing is drawn until entries exist. Write them.

## Where things are
Repo worktree (read only, do not write in it): `/home/user/workspace/tdr_r6` (branch at origin/main `e420dff`). Pictures are not on disk; read one with `git -C /home/user/workspace/tdr_r6 show "origin/main:<path>" > /tmp/x.png` and look at it. Keep downloads small; the disk has about 2 GB free.

- The cards: `game-plan/ENEMIES-behaviours.md` (the attack's own section: When, Tell, Wind-up, Strike, Recovery, Frames to draw), `game-plan/ENEMIES-elites.md` (Glamour Spear-Vault), `game-plan/ENEMIES-animation.md` section 4 (how a clip is built from the card's times: which keys, at what times).
- The strips as drawn: Round 5 pictures under `references/drafts/` (find the three sheets with `git ls-tree -r --name-only origin/main | grep -E "AT1-3|AT22-5|AT28-5"`), their caption tables, and the Round 6 entries that follow them: `references/ROUND6-strips-AT1-AT29.md` (AT93-3 follows AT1-3; AT114-3 follows AT22-5; AT119-2 follows AT28-5) and `references/ROUND6-ENTRIES.json` (842 rows; copy the field names of a row with `"group": "strips"`).
- Rulings in force: `game-plan/LEAD-RULINGS.md` (LR160 to LR162 mark paint and harmless marks, LR184 danger colours, LR229 tests, LR230 flat ground) and the strips drafter's second-pass rows in `/home/user/workspace/dk_decisions/round7/rulings_drafter_strips/` (marks laid by code, their tolerance; harmless cues).

## What to write
For each strip, first a short table: every key the card and section 4 ask for (tell, wind-up W keys, strike S keys, recovery), its time, and which existing moment shows it or `none`. Then one entry per missing key (or one entry covering a run of keys when they are one drawing job), in the fields of `ROUND6-ENTRIES.json`: new, sheet, file, follows, name, group, action, pictures, pass_in, change, keep, test, source, cause, evidence, plate, after.

Rules for the entries:
1. Paint and numbers are split (LR229 (5)). The generator paints the body's pose only. The mark, its size, its moving front and any caption are laid by code on the moment or on a flat plate, at the card's numbers.
2. Way (LR229 (4)): a new moment is an edit with the nearest existing moment of the same strip handed in (for floor, view and scale) and the body's passed cut-out handed in (for the look). Name both pass-ins exactly. Where the body changed in Round 6, hand in the Round 6 body and say so.
3. Each pose is described from the card's own words for that key (quote them), in plain terms a painter can follow: where the weight is, where each limb and the weapon are, what differs from the key before and after. A key must not read as another attack's wind-up, and no recovery key may move back toward the last tell pose (section 11, line 7).
4. Each test line names its tool or measure, a tolerance, and its proof (LR229 (1)): what it reads on the existing moment (must show the fault or the difference) and on a dummy. Where a proof cannot be run today, write `proof owed` and what would prove it.
5. Number new sheets in the free numbers after the highest AT number in use; say how you found it. If a key is better made by code from pictures that exist (for example a mark front or a hold), say `by code` and why.
6. Put no limit, count or size in an entry that the card or a ruling does not state. Label claims MEASURED (by whom, on what), STATED (file and line) or UNKNOWN.

## Output
Your own folder `/home/user/workspace/dk_decisions/round7/faults_strips_a/tell_keys/`: `ENTRIES.md` (the three tables and the entries in the style of `ROUND6-strips-AT1-AT29.md`) and `rows.json` (the same entries as rows). Do not write anywhere else. Report to `/root` in under 200 words: how many entries and pictures per strip, what is by code, what you could not settle. Real time from `TZ=America/Boise date`. Plain words, no italics, no emojis, no exclamation points.
