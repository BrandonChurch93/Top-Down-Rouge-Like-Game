# Requests

A change one team needs in the other team's folders (`kit/shared/quality-bar.md`, rules 47 and 48; `kit/05-ARCHITECTURE.md`, Folders). Neither team edits the other's folders. The team that needs a change mails the lead one line for this file; the lead writes the row, passes it on to the folder's owner, and keeps its state. The lead builds nothing (rule 49).

How a row reads: its number; who asks; whose folder; the files; what is asked; what it blocks; its state. The states:

- `open`: logged, not ordered yet.
- `ordered <date>`: mailed to the owner, with the word its answer carries.
- `in <rev>`: built on the owner's branch, STATED by the owner.
- `on main <rev>`: merged after the lead's trial.
- `declined`: with the reason and what is done in its place.

The first six are the look-sample mapper's, from `work/SAMPLE-MAP.md`, section 3.3 (on `main` since Dec 3, 2026, 12:23 AM MT). MEASURED by it on `main` at 5e0d6de6: the level scene has no way to draw a picture; `PartSink.add` takes shape names only.

| # | From | To | Files | What is asked | Blocks | State |
|---|---|---|---|---|---|---|
| R1 | quality team (every owner of `src/world/`) | the scene agent | `src/scenes/level/table.ts`, `view.ts`, `kinds.ts` and their tests | The picture seam. `PartSink` gains a picture part (a texture frame by name, x, y, scale x and y, rotation, tint, alpha, anchor), drawn with pooled sprites. Each row asks a register of `src/world/` for `(kind, look, form)` before it lays its stand-in, so a part with no picture still draws and still flags itself. `standIns()` stays true to what is drawn. With nothing registered the level draws exactly as today. | the floor, every body, the rider, the props and pickups (packages P3, P4, P5, P10) | ordered Dec 3, 2026, 12:50 AM MT, as `SEAM <rev>` on `agent/seam-pictures` |
| R2 | the light and grade owner | the scene agent; the contract's line by the lead's order | `src/scenes/level/view.ts`, `src/contracts/level-scene.ts` | Three layers the light pass can take apart (the field and props; the bodies and effects; after the light: marks, shots, the outline, numbers), and the diagnostic names `albedo`, `light`, `marks`, `edges` in `setDiagnostic`. | the light pass and the grade (P6) | open (ordered with the light owner's start) |
| R3 | the effects owner | the contract agent, the weapons agent, the scene agent | `src/sim/contract/`, the scene's model | The casts of the rider's weapons reach the scene: weapon id, form, rank, the hit shape, the start and end tick, the shots in flight (`src/scenes/level/STAND-INS.md` l.25 says it is owed). | the weapons' painted effects (P11); the stand-in `level.weapon.trace` stays until then | ordered Dec 3, 2026, 12:47 AM MT, as an ask of `CONTRACT 3` (kept by the mapper in `work/CONTRACT-3-ASKS.md`) |
| R4 | the effects owner | the enemies agent, the scene agent | the scene's model, `src/sim/contract/` if the state lacks it | A body's shown statuses (bleed, burn, chill, frozen, rot, shock, smite, slow) reach the scene's model as flags or a small list on the `enemy` item. | the status marks (P14) | ordered Dec 3, 2026, 12:47 AM MT, as an ask of `CONTRACT 3` |
| R5 | the interface kit owner | the screens agent | `src/ui/paint.ts` | Draw a nine-slice kit part from `public/assets/ui/` by the part name the layout already carries; load Vollkorn from a committed file. | the painted HUD and screens (P13) | open (ordered with the interface kit owner's start) |
| R6 | every owner (each proof) | the capture agent, with the scene agent | `src/capture/`, `tools/`, `src/scenes/level/dev/still.mjs` | One command that draws the real level from a committed replay at a given tick in a named window to a PNG, in the four windows, and a clip of N seconds; and the word whether `src/scenes/level/dev/still.mjs` already does it. | every still and clip a quality owner must send | ordered Dec 3, 2026, 12:50 AM MT, as `VIEW <rev>` |
