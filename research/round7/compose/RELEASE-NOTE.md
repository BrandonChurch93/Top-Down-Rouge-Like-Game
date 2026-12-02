# Release note

Project Planner, 11:06 AM MT, Wed Dec 2, 2026 (clock read). This is release 6a of the compose tool, the last of round 7. It replaces the copy taken at 6:51 AM MT, Tue Dec 1, 2026.

## What this copy is

- The tool's folder as released by the compose tool builder at 10:36 AM MT, Wed Dec 2, 2026: 73 files, with the hit check's result beside it in `proof/HIT-CHECK.txt` (`RESULT: pass`, exit code 0, STATED by that file).
- With it, laid from the working folder: the parts (`parts/`), the composed screens' sources (`screens/`), the lists (`list/`), the K measure (`k-measure/`), the layouts of round 4 (`layouts/`), the gallery (`gallery/`), the known items (`known/`, `KNOWN-ITEMS.md`, `KNOWN.tsv`), the stand-ins (`STAND-INS.md`), the look records (`look/`) and the lays (`lays-scratch-r6/`, `lays4/`). `README.md` of `research/round7/` gives the counts.

## The four files that decide what is drawn (MEASURED, md5, at the time above)

| File | md5 |
|---|---|
| `lay.py` | 9af7567b502671e82ca07fb3445b0358 |
| `compose.py` | 81d9ebdc95243f123d00176288e94449 |
| `rules.json` | f63baa0174641fa36d22ab18be06c710 |
| `parts/parts.json` | 8ada74b6805562dc0dee50dc68a34da3 |

## Round 4 was drawn with release 6, not 6a

- STATED by the compose tool builder (his note of release 6a, `research/round7/lead/machine/tmp/compose_tool_builder/r6a/README-6a.md`): one file changes between the two, `lay.py`, from md5 cd95ce620a126574a1780d1ecc5bc826 to 9af7567b502671e82ca07fb3445b0358; `compose.py`, `rules.json`, the parts and `SCHEMA.md` are not touched; `lay.py` writes records only, so no page, no picture and no result of a layout changes.
- His checks for that, STATED by the same note: the ten single lays laid again, 10 lays, 0 with another RGBA SHA-256; 84 quick calls of the lay check with the two versions side by side, 84 the same but for the record's own keys.
- So the pictures of round 4 under `gallery/` and the layouts under `layouts/` were made by release 6 and stand for 6a by that argument. They were not drawn again with 6a, so that they are the same is not MEASURED.

## What is not known

- The whole proof set was not run on this copy: UNKNOWN whether it passes here. The hit check alone was run on it.
- The tool is a planning tool: it drew the plan's screens from the kit's pictures so that they could be checked. What a build takes from it is the build kit's to say.
