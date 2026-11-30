# Task for the text tools builder (Nov 30, 2026, about 1:25 AM MT)

Read `/home/user/workspace/dk_decisions/round7/lead/g2/COMMON.md` first. You own two files in `/home/user/workspace/dk_compose/dk/`: `strings.py` and `measure.py` (and their tests in `dk/tests/`). The tool builder (`/root/compose_tool_builder`) and the library builder (`/root/layout_library_builder`) both call them, so write the two interfaces below FIRST (stubs that work, within 10 minutes), message both of them that the names are fixed, then fill them in.

## `dk/strings.py`: every word a screen shows comes from the plan
- Source: `game-plan/GAME-PLAN-text.md` in the repo (root from the environment variable `DK_REPO`, default `/home/user/workspace/tdr_r6`). Tables have the columns Key, Text, Status, Room, Fills. Room is width in pt / font size in pt / most lines, on the upright phone (section 1 of that file).
- `get(key)` returns a dict: `text`, `room` (three numbers or None), `status`, `line` (line number in the file). A key that is not there raises an error that names the key.
- `fill(key, **vars)` returns the words with every `{placeholder}` filled; a placeholder left unfilled raises. Plural strings of the form `{n, plural, one {...} other {...}}` pick the right form.
- `longest(key)` fills each placeholder with its longest value from the placeholder table in section 2 of that file (for fit checks).
- `find(text)` returns the keys whose text equals the words given (so a writer can find a key from words on a painted reference).
- `names`: the same for named things in `game-plan/GAME-PLAN-catalogue.md` if its tables allow (id to name); say what you could not parse.
- Test: every key in the file loads; print the count and any row you could not parse, with its line.

## `dk/measure.py`: how wide and how tall words really are
- `width(text, style, size)`, `wrap(text, style, size, width)` giving the lines, and `fit(text, style, size, width, lines)` giving true or false, for the styles in `/home/user/workspace/dk_compose/styles.json` (fonts in `/home/user/workspace/dk_compose/fonts/`, variable fonts: use the weight and letter spacing the style names, and the features `lnum` and `tnum`).
- It must agree with what the tool renders in Chromium to within 1 pt on a line's width. Prove it on 30 strings of different lengths, styles and sizes against the tool's own measures (the tool writes each text's measured width to its measures file; read `README.md` there). Say the largest difference you MEASURED.
- A command line: `python3 -m dk.measure --fit-all` checks every key in the text file against its room on the upright phone with the real typeface (the plan's own length model is a first gate only; this replaces it) and writes `/home/user/workspace/dk_compose/list/text_fit.md`: each key that does not fit its room at 100%, and which one-line labels wrap at 125% and 150%.

## Report
Message `/root` in under 200 words: counts, what is MEASURED, the keys that do not fit, anything you could not parse. Real time from `TZ=America/Boise date`.
