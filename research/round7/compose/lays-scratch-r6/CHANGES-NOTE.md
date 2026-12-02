# The ten lay records made again: what changed against main at fd26dcc9

- MEASURED by the compose tool builder with `lays3_finish.py` on the records of this folder against `git show fd26dcc9:research/round7/compose/lays-scratch-r6/<record>`.
- Rasters with another RGBA SHA-256: 0 of 10.
- Fields that differ, by top key: `cases` 32, `made_from` 14, `run` 40, `tool` 30. Each one is a row of `FIELD-CHANGES.tsv`.
- Cases: 12 in the ten records; 6 have another near or far edge after rounding. Each is a row of `CHANGES.tsv`: record, case id, old near, old far, new near, new far, in device px, as `cases[]` names them (`origin_px.after_rounding`, `far_edge_px.after_rounding`). A case id is its place in the record's `cases[]` with its module, layout and element. Cases that could not be matched one to one with main's: 0.
- The edges are read from the model, not from the drawn page: `lay.py` works them out from the box (each edge to the nearest whole point of the page, a half goes up, then times the device px per pt). No page was drawn by Chromium for these records. The rule itself was MEASURED on two pictures of round 3 (the words are in each case's `rounding_is`).
