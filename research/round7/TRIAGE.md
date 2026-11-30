# Triage of the Round 6 pictures shown with a fault

Read `/home/user/workspace/dk_decisions/round7/BRIEF.md` first.

Round 6 allows one take and one retake. A picture that fails its entry's test twice is shown with the fault written on it ("terminal"). At 11:31 PM MT, Nov 29, 135 pictures are terminal. They cannot stay that way: these are the references the game will be built from. Project Planner must write the next round's entries for them, and wants each one diagnosed first so the next attempt is a different, better attempt and not the same call again.

Your slice is the file named in your message, under `/home/user/workspace/dk_decisions/round7/slices/`. Each line is one terminal picture as the Round 6 README lists it.

## For each picture in your slice

1. Read its entry: `cd /home/user/workspace/tdr_r6 && python3 research/round6/tools/entry.py <code>` (a Round 6 code such as EN96 or UI58, or the Round 5 code it follows). Note the way (draw again, edit, add moment, by code), the Change, the Keep and the Test.
2. Read what was tried: `/home/user/workspace/r6_drafts/references/drafts/round-6/prompts/<PIC>_t<N>.txt` for each take, and the picture's lines in `README.md` and `LANDED.json` in the same folder.
3. Open the takes (`clean/` in that folder; names contain the picture code, later takes end in `take <N>`) and the Round 5 tile it follows (stamped jpg in `/home/user/workspace/tdr/references/drafts/round-5/`, or the clean original by `clean_copy.py`). Look at them at the size a player sees (a phone screen is 1179 px wide at 3 px per pt; a body in a run is about 1 to 3 L tall at 96.4 px per L on the upright phone). Say what you see in one or two plain sentences.
4. Where the fault is a number, check the number if a tool in `research/round6/tools/` gives it in under a minute. Otherwise mark it STATED from the README.
5. Classify the cause, one letter:
   - A. The test is wrong: it measures the wrong thing, has no tolerance, contradicts another line of the entry, or the tool is broken. Say what the right test is.
   - B. A miss by a hair that reads right to the eye at game size (say the margin in percent of the line).
   - C. The picture is wrong and the way was wrong for the job: the generator cannot hit it with these pass-ins and words. Say the different way that would: other pass-ins, edit instead of draw again or the reverse, a by-code step (recolour, scale a part, re-set a text line, crop, paste a part from another take), splitting one change into two steps, or composing the picture by code from parts.
   - D. The entry asks for something the plan or another entry contradicts, or that cannot exist. Say which lines.
   - E. Only Brandon can decide (a matter of taste on one of his picks).
   - F. The picture is wrong, the way was right, and a further take with sharper words would likely pass. Give the words.
6. Write the proposed next step in one line, as an instruction a painter or a script could follow, with its test.

Also answer for your slice as a whole: which two or three causes account for most of it, and what single change of method would have avoided most of these faults.

## Output

- `/home/user/workspace/dk_decisions/round7/<your task name>/faults.jsonl`: one JSON object per picture with keys `pic`, `entry` (the Round 6 code and the tile it follows), `way`, `fault` (short), `saw` (what you saw), `checked` (MEASURED number or STATED), `class` (A to F), `why`, `next` (the proposed next step), `test` (its test), `sure` (high, medium, low).
- `/home/user/workspace/dk_decisions/round7/<your task name>/notes.md`: the answers for the slice as a whole and anything odd.
- Then one message to `/root`, under 400 words: counts by class; the two or three main causes; the one change of method; the three pictures you are least sure of; the path of your files.

If time is short, do every picture briefly rather than a few in depth. Work the list in order and say where you stopped.
