# Retired weapon-art registration gate

Original excerpts from `3e8d7a10c7fa1f5edaa19791425346c86171442f`, kept for history only. These are not working instructions.

## `src/world/effects/index.ts`

Lines 255–339:

```ts
/**
 * The painters of the knight's weapons for the scene's kind `shape` (kit/REQUESTS.md R24), a line a weapon:
 * look = the weapon's id of the data, in every form.
 */
/**
 * THE LOOKS THAT WAIT ON THE LEAD'S LOOK: built and tested (their lines stand in `weaponLines`, their tests run
 * on them, the dev page draws them for a sheet), and NOT handed to the game's register, by the lead's words of
 * Dec 6, 2026: 2:27 AM MT, the Pyre Nova, "No hand-in before a look of mine at the sheets"; 3:29 AM MT, "A thing
 * I said waits on a look of mine does not ride before that look". A name leaves this list when the lead has
 * looked; until then the game draws that look as it did before the painter was written.
 * AND THE STORM FALCONS, since Dec 9, 2026 (the lead, 3:57 AM MT, of the looks of the weapons that had no line:
 * "Each new look goes on the list of looks that wait on my look and rides in no round before it").
 * AND THE SAINT'S RAY, by the same order, since the same day (ray.ts).
 * AND THE IRON SNARES, by the same order, since the same day (snares.ts).
 * AND THE PLAGUE MIRE, since the same day (mire.ts; the lead, 9:11 AM MT: "plague_mire goes on the list of looks
 * that wait, so the game draws as today").
 * AND THE COMET FLAIL, by the order of 3:57 AM, since the same day (comet.ts).
 * AND THE CATHEDRAL OF DAWN, by the same order, since the same day (cathedral.ts).
 * THE STORM FALCONS HAVE LEFT IT, base and evolved together (the lead's ruling of Dec 9, 2026, 9:05 AM MT, row
 * O2275: "storm_falcons leaves the list base and evolved TOGETHER, in ONE sha of yours over the packers C, with
 * the test that holds it, and never before the pictures of the evolved bird stand in the common pack"): over
 * the packer's head 179327d9a7dac1ce9a6aa2e32ebc666600573517, whose common pack holds the Eagles' five frames
 * (tests/world/effects/falcons.test.ts holds both). His word on the look is given on the sheet of that sha.
 * THE SAINT'S RAY HAS LEFT IT, base and evolved together, by the lead's RULE 24 of Dec 9, 2026, 1:08 PM MT ("(1)
 * YOU DECIDE INSIDE YOUR OWN PIECE by the kit and the plan: looks inside your files"; "(4) ... A question of
 * yours still open with me that lies inside your piece: your own pick stands, build on it"): MY PICK, written in
 * work/reports/effects_painter.md. The common glint now rides the beam (tests/world/effects/ray-cast.test.ts).
 * THE PYRE NOVA HAS LEFT IT, base and evolved together, as built (the lead's fx20 of Dec 9, 2026, 1:51 PM MT:
 * "THE PYRE NOVA: my hold is lifted; your pick stands (it leaves the list as built, one sha with its test and a
 * sheet from the pack, after the Ray)"). Its two pictures, the one-sided flame and the Fireball's embers, stand
 * in the common pack (tests/world/effects/pyre.test.ts holds both). A working look, as every look of this list
 * that has left it: none is called finished before Brandon has approved the look sample (the same mail's guard).
 * THE WILD HUNT NEVER STOOD ON IT (RULE 24 (1), MY PICK, written in work/reports/effects_painter.md): every
 * picture it lays stood in the common pack before its painter was named (the falcon and its edge, the Thunder
 * Bell's crackle, the Longbow's arrow; tests/world/effects/hunt.test.ts holds it). A working look as the others.
 * THE IRON SNARES HAVE LEFT IT, base and the Maw of the Pit together (RULE 24 (1) and (4), MY PICK, written in
 * work/reports/effects_painter.md; my record of Dec 9, 1:41 PM (5): "Each look leaves the list in one sha with its
 * test and a sheet from the pack, as the Falcons did"): its two pictures, the trap and the Maw's jaws, stand in
 * the shared pack since the sheets builder's f7e6cb2c (tests/world/effects/snares.test.ts holds both), and the
 * scene lists its circles on the ground (src/scenes/level/kinds.ts, GROUND_SHAPE_LOOKS). The iron stays at the
 * plan's cap (game-plan/BALANCE-weapons.md l.1211 names the snares). A working look, as the others.
 * THE PLAGUE MIRE HAS LEFT IT, base and the Drowned Fen together (RULE 24 (1) and (4), MY PICK, written in
 * work/reports/effects_painter.md, as the Iron Snares left): its two pictures, the pool and the Fen's surface,
 * stand in the shared pack since the sheets builder's f7e6cb2c, and the scene lists its circles among the ground
 * looks, in the one capped layer (tests/world/effects/mire.test.ts holds both). The pool stays at the plan's cap
 * (game-plan/BALANCE-weapons.md l.1211 names the Plague Mire's pools). A working look, as the others.
 * THE COMET FLAIL HAS LEFT IT (RULE 24 (1) and (4), MY PICK, written in work/reports/effects_painter.md, as the
 * Plague Mire left): its ten pictures (the ball, its wreath and the tail's eight pieces) stand in the shared pack
 * since the sheets builder's f7e6cb2c, with the Flail's chain and the Fireball's own that it lays
 * (tests/world/effects/comet.test.ts holds both). The comet is no ground look (game-plan/BALANCE-weapons.md
 * l.1211 does not name it); inside a danger mark it is held down by the painter's word (l.1208). A working look,
 * as the others.
 * THE CATHEDRAL OF DAWN HAS LEFT IT (RULE 24 (1) and (4), MY PICK, written in work/reports/effects_painter.md, as
 * the Comet Flail left): its one picture, the smoke, stands in the shared pack since the sheets builder's
 * f7e6cb2c, and its beams are code alone (tests/world/effects/cathedral.test.ts holds both). The scene lists the
 * smoke's circle on the ground, in the one capped layer, and the beams' boxes over the bodies. The smoke stays at
 * the plan's cap (game-plan/BALANCE-weapons.md l.1211). A working look, as the others.
 * THE STORMWARD SNARES HAVE JOINED IT (RULE 24 (1), MY PICK, written in work/reports/effects_painter.md): its
 * bolt is told from a sprung snare by the rules' word `bolt` alone (WeaponShape.what, the contract builder's
 * 25420c13), which no shape says before the weapons builder's sha, and its snares lie on the ground by the
 * scene's row to come: until both stand, a bolt would be drawn as a sprung snare. The trap's frame stands in
 * the shared pack since the sheets builder's f7e6cb2c. It leaves in one sha with its test and a sheet
 * (tests/world/effects/stormward.test.ts holds the wait).
 * THE FROSTFIRE MAELSTROM HAS JOINED IT (RULE 24 (1), MY PICK, written in work/reports/effects_painter.md): its
 * two rings are one kind of shape on the same steps and are told apart by the rules' words `ice` and `fire`
 * alone (WeaponShape.what), which no shape says before the weapons builder's sha is main: until then its painter
 * would lay nothing and the scene's stand-in would be gone with it. And the ice ring's two frames
 * (`fx-horn/front-a`, `front-b`) stand in no pack before the sheets builder's next packing. It leaves in one
 * sha with its test and a sheet of the game's own rings (tests/world/effects/maelstrom.test.ts holds the wait).
 * THE STORMWARD SNARES HAVE LEFT IT (RULE 24 (1), MY PICK, written in work/reports/effects_painter.md; the
 * keeper's row O2557): both things it waited on stand on main since the landing of round B2 (817cc4b7, merged
 * under this tree): the rules write `bolt` on the bolt's circle (src/sim/weapons/stormward_snares.ts) and the
 * scene hands the word on the item and lays a snare that says none on the ground while it waits, over the
 * bodies once sprung (src/scenes/level/kinds.ts, GROUND_LOOKS_WHERE_NO_WORD, SNARES_SPRUNG_OVER_THE_BODIES).
 * Every picture it lays, the trap's and the Thunder Bell's, stands in the common pack
 * (tests/world/effects/stormward.test.ts holds the three). The Maelstrom's words `ice` and `fire` stand on main
 * with it; its ice ring's two frames do not, so it stays. A working look, as the others.
 * THE FROSTFIRE MAELSTROM HAS LEFT IT (RULE 24 (1), MY PICK, written in work/reports/effects_painter.md): both
 * things it waited on stand on main 57b00891, merged under this tree: the rules write `ice` and `fire` on its
 * two rings (src/sim/weapons/frostfire_maelstrom.ts) and the ice ring's two frames stand in the common pack
 * (public/assets/common/pack.json, `fx-horn/front-a` and `front-b`; tests/world/effects/maelstrom.test.ts holds
 * both). The scene lists the shatter's item where a painter answers the look, which is from this line on. The
 * list is empty; it stays for the next look that must wait. A working look, as the others.
 */
export const WAITS_ON_A_LOOK: readonly string[] = [];
```

Lines 641–645:

```ts
  // The knight's weapons, each on the shapes the rules lay for it (R24): in every form.
  // and what his mutations leave on the ground and in the air (kit/03-METHOD.md l.103), on their shapes.
  // A look that waits on the lead's look is not handed over (WAITS_ON_A_LOOK).
  const lines = [...weaponLines(frameInfo), ...mutationLines(frameInfo)].filter((l) => !WAITS_ON_A_LOOK.includes(l.look));
  for (const l of lines) {
```

## `src/scenes/level/standins.ts`

Lines 1–4:

```ts
// Every stand-in of a level's scene, each with a stable id, what it stands for and what ends it
// (kit/05-ARCHITECTURE.md, Placeholders). `standIns()` of the scene gives this list; the `standins` view
// lays the flag colour over every one; STAND-INS.md beside this file holds the same list for the lead to
// carry into parts/PARTS.json (tests/scenes/level/standins.test.ts holds the two equal).
```

Lines 51–81:

```ts
/**
 * The stand-ins that are FALLBACKS, by id, a line an id for a reader of this file (the register's state
 * `fallback`, pipeline/parts.mjs, STATES; the lead's row of Dec 6, 2026, 1:04 AM MT): a painter of src/world/
 * lays every case such a line can be laid for wherever its pack stands, so no player sees the line but
 * where that pack did not load, or on a page with no pack. Its words say FALLBACK_WORD in what ends it.
 * A line is named here only where a test holds it (tests/scenes/level/fallbacks.test.ts: with the painter
 * named as its pack names it, the stand-in lays no part and the id has left the scene's live list,
 * table.ts, standInIdsLeft). The scene's live list was true already; this is the word for a reader of the
 * file, who names no painter.
 * THE LOOK SAMPLE (the lead's sc44 of Dec 9, 2026, 1:51 PM MT: "if it is painted already and the register
 * lags, strike it from its stand-in list with the proof"; the effects' painter's ask of 1:56 PM; the lead's
 * sc45 of 2:08 PM: "for the effects painters four as your FALLBACKS means them"; his sc46 of 2:26 PM: "nine
 * rows", level.number and level.rider with them, by the look sample's keeper's measure of the page): the nine
 * lines after the ground's. The effects' painters of src/world/effects, the rider's of src/world/rider and
 * the field's digits of src/world/marks lay six of them in every level wherever the shared pack stands; the
 * marks' painters lay three with no pack at all (FALLBACKS_NO_PACK, below). The same test holds them.
 * "The word says who lays the part, not that its look is finished."
 * THE SHOTS (the effects' painter's yes of Dec 9, 2026, 3:10 PM MT: his line of src/world/effects/index.ts
 * names a painter for every shot of every look; the keeper's lend of the register's row, 3:10 PM): level.shot
 * with them, held by the same test.
 * THE WEAPONS' TRACE (the keeper's row O2752, Dec 10, 2026; tests/scenes/level/weapon-trace-fallback.test.ts):
 * level.weapon.trace with them, held by the same test: the effects' painters name a painter for every weapon's
 * shape and for the trace (src/world/effects/index.ts, installEffects; WAITS_ON_A_LOOK is empty).
 * THE HEALTH MARK (the keeper's row O534, Dec 11, 2026; tests/scenes/level/health-fallback.test.ts):
 * level.enemy.health with them, held by the same test: the field's painter is named for the kind `health` in
 * every look and form wherever the shared pack stands (src/world/marks/index.ts, installField). PICK: a
 * fallback kept, not a stand-in left, as level.ground is by the lead's ruling of Dec 6, 2026
 * (pipeline/parts.mjs, THE FALLBACKS): the scene's bar is drawn only where no pack is held, a test or a bare
 * page. The marks' painter was asked on Dec 11, 2026, 4:34 PM MT. To undo: the id off this list and the word
 * off its line, and the register's key back by its own command.
 */
```

## `tests/scenes/level/fallbacks.test.ts`

Lines 1–23:

```ts
// The stand-ins that are FALLBACKS (the lead's row of Dec 6, 2026, 1:04 AM MT, on the mapper's read of the
// trial head: "standins.ts l.14 still lists level.ground, and its words end at the painted floor of LA1,
// which stands in the pack (floor-la1) and is answered by src/world/floors. So land 1 counts one stand-in
// that no player sees ... is that line still drawn on any page a player can reach, or only on a page with
// no pack? If only with no pack: word or mark the list so the count's tool (the mapper's) can tell a
// fallback from a stand-in").
// MEASURED here: with the floors' painter named for the grounds its pack names (src/world/floors,
// registerFloors: the same lands `paintFloors` names with the pack), the ground of every window of a level
// of the first land is the painter's, the stand-in lays no part of it and `level.ground` has left the
// scene's live list; with no painter named (a pack that did not load, a page with no pack) the stand-in
// lays it. So the line is drawn only where the pack does not stand: a fallback, and marked so by name.
// THE LOOK SAMPLE (the lead's sc44 of Dec 9, 2026, 1:51 PM MT: "if it is painted already and the register lags,
// strike it from its stand-in list with the proof (the test or the still)"; his sc46 of 2:26 PM: nine rows, "you
// lay the nine in your list and run npm run parts in your own head ... where my words of sc45 on lines of
// PARTS.json read otherwise, the tool wins"; "the word says who lays the part, not that its look is finished").
// The tool counts no line of the scene built (tests/tools/parts-rule.test.ts l.267 to l.270: no rule holds the
// kind), so the nine are fallbacks, and the three the marks lay with no pack at all are named so among them.
// MEASURED here: with the marks' painters named and no pack held, the ids that leave the live list of every land
// are the fallbacks the list names as asking no pack, and no other (the marks' painter's own proof is
// tests/world/marks/sample-standins.test.ts); with every painter that asks no land's pack named as the game
// names it (the floors', the marks', the field's, the effects' and the rider's over the committed shared pack),
// the ids that leave are the fallbacks and the one line named here as not yet said; with none named each is on
// the list.
```

Lines 46–46:

```ts
/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
```

Lines 75–90:

```ts
/**
 * The lines that leave with these painters too and are not yet said: none now. The health mark
 * (level.enemy.health) was the first held here (the lead's sc46: nine rows; it is the field's with the digits);
 * it has left this list for FALLBACKS of standins.ts (the keeper's row O534, Dec 11, 2026;
 * tests/scenes/level/health-fallback.test.ts holds it there). The shots left it before (the effects' painter's
 * yes of Dec 9, 2026, 3:10 PM MT).
 *
 * The weapons' trace (level.weapon.trace) was the second, from the join 932aadc73663e2912df2035289db7c95cc6d1c49
 * on (the landing builder's lb66 of Dec 10, 2026, 11:24 AM MT): the effects' painter's line there names a painter
 * for the two fusions that waited on a look (stormward_snares, frostfire_maelstrom; on main 57b00891
 * src/world/effects/index.ts, WAITS_ON_A_LOOK), so every case of the id has a painter where the shared pack
 * stands. MEASURED on main: those two cases alone stay open; at the join: none. It was held here because that
 * round took no line of src; it has left this list for FALLBACKS of standins.ts (the keeper's row O2752, Dec 10,
 * 2026; tests/scenes/level/weapon-trace-fallback.test.ts holds it there).
 */
const NOT_YET_SAID: readonly string[] = [];
```

Lines 187–187:

```ts
  it('every painter that asks no land\'s pack named as the game names it: the ids that leave the list of every land are the fallbacks and the lines not yet said, and no other', () => {
```

Lines 196–198:

```ts
    const said = [...FALLBACKS, ...NOT_YET_SAID];
    expect(new Set(said).size).toBe(said.length);
    SCOPES.forEach((at, i) => expect(left(before, after, i), at ?? 'any land').toEqual(said.filter((id) => before[i]!.has(id)).sort()));
```

## `tests/world/effects/cathedral.test.ts`

Lines 7–10:

```ts
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the five fusions, the Comet Flail first, then the Cathedral of Dawn
// ... the look BUILT as your line on your own head ..., a failing test first for each rule the look must hold"; the
// rules he names: BALANCE-weapons.md l.1208 ("... and all six fusions" hold their brightness down inside a danger
// mark), l.1209 (brightness), l.1211 (the cap of a ground effect: "Censer smoke"), l.1212 (never the danger colour).
```

Lines 33–33:

```ts
// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
```

Lines 187–195:

```ts
// THE CATHEDRAL OF DAWN HAS LEFT THE LIST OF LOOKS THAT WAIT (the lead's RULE 24 of Dec 9, 2026, 1:08 PM MT: "(1)
// YOU DECIDE INSIDE YOUR OWN PIECE by the kit and the plan: looks inside your files"; "(4) ... A question of yours
// still open with me that lies inside your piece: your own pick stands, build on it"; my record of 1:41 PM (5):
// "Each look leaves the list in one sha with its test and a sheet from the pack, as the Falcons did"). Its one
// frame, the smoke, stands in the shared pack since the sheets builder's f7e6cb2c; the beams are code alone. The
// scene lists the smoke's circle on the ground, under the bodies and under the ground looks' one cap, and the
// beams' boxes over the bodies (the clause THE SMOKE LIES ON THE GROUND, above). The smoke stays at the plan's cap
// (l.1211 names the Censer's smoke, and "From the Censer: smoke" is this one). A WORKING LOOK under the guard of
// the lead's fx20 (1:51 PM MT), never a finished one.
```

Lines 202–203:

```ts
  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT (one painter for every form, for the common pack): the game\'s register is handed the look\'s painter, it says the word of a look held down inside a danger mark (l.1208, "and all six fusions"), and it lays in every state of the smoke and of the star what this file\'s clauses measure: the smoke one picture and never the smoke of code, a beam parts of code and no picture', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(CATHEDRAL_LOOK);
```

## `tests/world/effects/comet.test.ts`

Lines 7–8:

```ts
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the five fusions, the Comet Flail first ... the look BUILT as your
// line on your own head ..., a failing test first for each rule the look must hold"; the rules he names:
```

Lines 31–31:

```ts
// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
```

Lines 154–161:

```ts
// THE COMET FLAIL HAS LEFT THE LIST OF LOOKS THAT WAIT (the lead's RULE 24 of Dec 9, 2026, 1:08 PM MT: "(1) YOU
// DECIDE INSIDE YOUR OWN PIECE by the kit and the plan: looks inside your files"; "(4) ... A question of yours
// still open with me that lies inside your piece: your own pick stands, build on it"; my record of 1:41 PM (5):
// "Each look leaves the list in one sha with its test and a sheet from the pack, as the Falcons did"). Its ten
// frames stand in the shared pack since the sheets builder's f7e6cb2c, with the Flail's chain and the Fireball's
// three. The comet is no ground look (l.1211 does not name it): the scene lays it where it lays a weapon's own
// shape, and holds it down inside a danger mark by the painter's word (l.1208). A WORKING LOOK under the guard of
// the lead's fx20 (1:51 PM MT), never a finished one.
```

Lines 171–172:

```ts
  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT (one painter for every form, for the common pack): the game\'s register is handed the look\'s painter, it says the word of a look held down inside a danger mark (l.1208, "and all six fusions"), and it lays in every state of the ball and of its fireball what this file\'s clauses measure, the ball a picture and never the ball of code', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(COMET_LOOK);
```

## `tests/world/effects/falcons.test.ts`

Lines 5–8:

```ts
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the look BUILT as your line on your own head ..., a failing
// test first for each rule the look must hold"; the rules he names: BALANCE-weapons.md l.1208 to l.1211 (held
// down inside a danger mark and near a drawn missile), l.1212 (never the danger colour); "Each new look goes on
// the list of looks that wait on my look and rides in no round before it".
```

Lines 40–40:

```ts
// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
```

Lines 151–155:

```ts
  // THE LEAD'S RULING of Dec 9, 2026, 9:05 AM MT, row O2275: "storm_falcons leaves the list base and evolved
  // TOGETHER, in ONE sha of yours over the packers C, with the test that holds it, and never before the pictures
  // of the evolved bird stand in the common pack." The packer's head is his D of 12:24 PM MT
  // (179327d9a7dac1ce9a6aa2e32ebc666600573517), merged under this one. His word on the look is given on the sheet
  // of the game's own stills that comes with this sha, and not before.
```

Lines 156–157:

```ts
  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT, base and evolved together: the game\'s register is handed the look\'s painter for every form and the evolved form\'s own, both for the common pack', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(FALCON_LOOK);
```

## `tests/world/effects/held-by.test.ts`

Lines 11–11:

```ts
//  1. THE DRIVE: every line `installEffects` names, and the two weapons held out of the register, is handed a
```

Lines 35–35:

```ts
// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
```

Lines 92–97:

```ts
  // the weapons held out of the register until their looks are shown: they are named for their parts all the same
  for (const l of [...weaponLines(book), ...mutationLines(book)]) {
    if (!WAITS_ON_A_LOOK.includes(l.look)) continue;
    lines.push({ name: `shape ${l.look} *`, kind: 'shape', look: l.look, form: '*', painter: l.painter });
    for (const [form, painter] of Object.entries(l.forms ?? {})) lines.push({ name: `shape ${l.look} ${form}`, kind: 'shape', look: l.look, form, painter });
  }
```

## `tests/world/effects/hunt.test.ts`

Lines 7–9:

```ts
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the look BUILT as your line on your own head ..., a failing test
// first for each rule the look must hold"; the rules he names: BALANCE-weapons.md l.1208 to l.1211 (held down
// inside a danger mark: "and all six fusions"), l.1212 (never the danger colour).
```

Lines 13–13:

```ts
// A WORKING LOOK under the guard of the lead's fx20 (Dec 9, 2026, 1:51 PM MT), never a finished one.
```

Lines 33–33:

```ts
// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
```

Lines 160–161:

```ts
  it('IS IN THE GAME\'S REGISTER, not on the list of looks that wait (every picture of it stands in the common pack already): the register is handed the look\'s one painter for every form, for the common pack, and it lays what this file\'s clauses measure', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(HUNT_LOOK);
```

## `tests/world/effects/maelstrom.test.ts`

Lines 6–6:

```ts
// spreads"; the lead's order of Dec 9, 2026, 3:57 AM MT: the look built red first, one sha a weapon).
```

Lines 30–30:

```ts
// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
```

Lines 384–389:

```ts
// THE FROSTFIRE MAELSTROM HAS LEFT THE LIST OF LOOKS THAT WAIT (the lead's RULE 24 of Dec 9, 2026, 1:08 PM MT, (1);
// his fx55 of Dec 10, 6:46 AM MT: "NEXT stands by your own order"). It waited on two things, and both stand on
// main 57b00891, merged under this tree: the rules' words `ice` and `fire` on its two rings
// (src/sim/weapons/frostfire_maelstrom.ts; the scene hands the word on the item as it is) and the ice ring's two
// frames in the common pack (public/assets/common/pack.json: `fx-horn/front-a`, `front-b`). A WORKING LOOK under
// the guard of the lead's fx20, never a finished one.
```

Lines 410–411:

```ts
  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT (RED before the build: the list held it and the register was handed no line): the game\'s register is handed the look\'s one painter for every form, for the common pack, with the word of a look held down inside a danger mark (l.1208), and it lays for each ring and for the shatter what the look\'s own line lays', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(MAELSTROM_LOOK);
```

Lines 427–427:

```ts
  it('THE TWO THINGS IT WAITED ON STAND ON THIS TREE: the rules write the two words this painter reads on the two rings, and the two halves of the ice stand in the common pack', () => {
```

## `tests/world/effects/mire.test.ts`

Lines 6–14:

```ts
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the look BUILT as your line on your own head ..., a failing test
// first for each rule the look must hold"; the rules he names: BALANCE-weapons.md l.1208 (the Plague Mire IS named
// among the weapons held down inside a danger mark), l.1209 (brightness), l.1211 (the cap of a ground effect names
// "Plague Mire pools"), l.1212 (never the danger colour).
// HIS RULING of Dec 9, 2026, 9:11 AM MT on the join (l.955, w_mire_join_evolved, "touching pools draw one outline
// (rule): joining is a look only; ticks stay per pool"): "no drawn line; the Fens soft-edged pools in the one capped
// ground layer run together as one stain ... TWO CONDITIONS ... (a) where two Fen pools touch or lie over one another
// no rim, no lens and no darker patch is seen inside the stain, and nothing stands over the cap of l.1211 (0.35);
// (b) the base pool keeps its own rim, so that two base pools on one spot (l.953) read as two pools."
```

Lines 34–34:

```ts
// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
```

Lines 206–213:

```ts
// THE PLAGUE MIRE HAS LEFT THE LIST OF LOOKS THAT WAIT, base and the Drowned Fen together (the lead's RULE 24 of
// Dec 9, 2026, 1:08 PM MT: "(1) YOU DECIDE INSIDE YOUR OWN PIECE by the kit and the plan: looks inside your
// files"; "(4) ... A question of yours still open with me that lies inside your piece: your own pick stands, build
// on it"; my record of 1:41 PM (5): "Each look leaves the list in one sha with its test and a sheet from the
// pack, as the Falcons did"). Its two frames stand in the shared pack since the sheets builder's f7e6cb2c, and the
// scene lists its circles among the ground looks (the clause HANDED BY THE SCENE, below). The pool stays at the
// plan's cap (l.1211 names the Plague Mire's pools). A WORKING LOOK under the guard of the lead's fx20 (1:51 PM
// MT), never a finished one.
```

Lines 218–219:

```ts
  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT, base and evolved together (one painter for every form, for the common pack): the game\'s register is handed the look\'s painter, it says the word of a look held down inside a danger mark (l.1208), and it lays in every state of both forms what this file\'s clauses measure, a picture each and never the pool of code', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(MIRE_LOOK);
```

## `tests/world/effects/pyre.test.ts`

Lines 2–3:

```ts
// expanding ring of orange fire."; the lead's order of Dec 6, 2026, 12:30 AM MT: on a sheet first, then built
// red first; his cure (d) of 1:53 AM MT: the flame leans outward, the seam toward the inner side). What the
```

Lines 25–25:

```ts
// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
```

Lines 120–122:

```ts
// THE PYRE NOVA HAS LEFT THE LIST OF LOOKS THAT WAIT (the lead's fx20 of Dec 9, 2026, 1:51 PM MT: "THE PYRE
// NOVA: my hold is lifted; your pick stands (it leaves the list as built, one sha with its test and a sheet from
// the pack, after the Ray)"). A working look under the guard of the same mail, never a finished one.
```

Lines 128–129:

```ts
  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT, base and evolved together (one painter for every form, for the common pack): the game\'s register is handed the look\'s painter, and it lays what this file\'s clauses measure', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(PYRE_LOOK);
```

## `tests/world/effects/ray.test.ts`

Lines 6–9:

```ts
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the look BUILT as your line on your own head ..., a failing
// test first for each rule the look must hold"; the rules he names: BALANCE-weapons.md l.1208 to l.1211 (held
// down inside a danger mark and near a drawn missile; l.1208 names "Saint's Ray" whole), l.1212 (never the
// danger colour); "Each new look goes on the list of looks that wait on my look and rides in no round before it".
```

Lines 27–27:

```ts
// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
```

Lines 104–108:

```ts
  // THE LEAD'S RULE 24 of Dec 9, 2026, 1:08 PM MT: "(1) YOU DECIDE INSIDE YOUR OWN PIECE by the kit and the plan:
  // looks inside your files ... do not wait for my word and do not mail me a step or a look." "(4) ... A question
  // of yours still open with me that lies inside your piece: your own pick stands, build on it." MY PICK (the
  // report's entry of Dec 9, 2026, 1:41 PM MT, (3)): the Saint's Ray leaves the list, base and evolved together,
  // with the two cures below. This test measures the beam without its packed glint (see ray-cast).
```

Lines 109–110:

```ts
  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT, base and evolved together (one painter for every form): the game\'s register is handed the look\'s painter, and it lays what this file\'s clauses measure', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(RAY_LOOK);
```

## `tests/world/effects/snares.test.ts`

Lines 7–11:

```ts
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the look BUILT as your line on your own head ..., a failing test
// first for each rule the look must hold"; the rules he names: BALANCE-weapons.md l.1208 to l.1211 (l.1211:
// "ground effects (Censer smoke, Plague Mire pools, snares, Fireball scorch) never draw above this opacity
// anywhere, so a ground danger mark under them reads"; l.1208 does NOT name the Iron Snares), l.1212 (never the
// danger colour); "Each new look goes on the list of looks that wait on my look and rides in no round before it".
```

Lines 36–36:

```ts
// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
```

Lines 202–208:

```ts
// THE IRON SNARES HAVE LEFT THE LIST OF LOOKS THAT WAIT, base and the Maw of the Pit together (the lead's RULE 24
// of Dec 9, 2026, 1:08 PM MT: "(1) YOU DECIDE INSIDE YOUR OWN PIECE by the kit and the plan: looks inside your
// files"; "(4) ... A question of yours still open with me that lies inside your piece: your own pick stands, build
// on it"; my record of 1:41 PM (5): "Each look leaves the list in one sha with its test and a sheet from the
// pack, as the Falcons did"). The two parts stand in the shared pack since the sheets builder's f7e6cb2c. The
// iron stays at the plan's cap (l.1211 names the snares: the cap is the plan's, not mine). A WORKING LOOK under
// the guard of the lead's fx20 (1:51 PM MT), never a finished one.
```

Lines 213–214:

```ts
  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT, base and evolved together (one painter for every form, for the common pack): the game\'s register is handed the look\'s painter, it does not say the word of a look held down in a mark, and it lays in every state of both forms what this file\'s clauses measure', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(SNARE_LOOK);
```

## `tests/world/effects/stormward.test.ts`

Lines 6–8:

```ts
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the look BUILT as your line on your own head ..., a failing test
// first for each rule the look must hold"; the rules he names: BALANCE-weapons.md l.1208 to l.1211 (held down
// inside a danger mark: "and all six fusions"; the ground's cap), l.1212 (never the danger colour).
```

Lines 12–16:

```ts
// apart by the contract's word on a shape for which of a weapon's shapes it is (the lead's fx23 of Dec 9, 2026,
// 2:33 PM MT: "A word on a weapons shape for which of its shapes it is, absent on every other shape, read by no
// rule, carried by the scene to the item as it is"; the item's `what`), which the weapons builder says as `bolt`
// on the bolt's circle and on no snare (his mail of 3:20 PM MT), "by no guess from a size or a place".
// A WORKING LOOK under the guard of the lead's fx20 (Dec 9, 2026, 1:51 PM MT), never a finished one.
```

Lines 31–31:

```ts
// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
```

Lines 126–132:

```ts
// THE STORMWARD SNARES HAVE LEFT THE LIST OF LOOKS THAT WAIT (the lead's RULE 24 of Dec 9, 2026, 1:08 PM MT, (1);
// his FX41 of Dec 10, 12:05 AM MT: "your pick among your open rows"; the keeper's row O2557). They waited on two
// things, and both stand on main since the landing of round B2 (817cc4b7, merged under this tree): the rules'
// word `bolt` on the bolt's circle (src/sim/weapons/stormward_snares.ts; the scene hands it on the item as it is)
// and the scene's row that lays a snare with no word on the ground (src/scenes/level/kinds.ts,
// GROUND_LOOKS_WHERE_NO_WORD; a sprung one over the bodies, SNARES_SPRUNG_OVER_THE_BODIES). A WORKING LOOK under
// the guard of the lead's fx20, never a finished one.
```

Lines 142–143:

```ts
  it('HAVE LEFT THE LIST OF THE LOOKS THAT WAIT (RED before the build: the list held them and the register was handed no line): the game\'s register is handed the look\'s one painter for every form, for the common pack, with the word of a look held down inside a danger mark (l.1208), and it lays in every state of a snare and of a bolt what this file\'s clauses measure', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(STORMWARD_SNARES);
```

Lines 159–159:

```ts
  it('THE TWO THINGS IT WAITED ON STAND ON THIS TREE: the rules write the word this painter reads on the bolt\'s circle, and the scene lays a waiting snare of the look that says no word on the ground, a sprung one and a bolt over the bodies', () => {
```

## `tests/world/effects/weapons.test.ts`

Lines 14–14:

```ts
// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
```

Lines 42–42:

```ts
  it('each is named by a weapon id or a fusion id of the data, once: the ten weapons of the look sample that lay a shape, the Pyre Nova and the Rune Stones (the lead\'s order of Dec 6, 2026, 12:30 AM MT), the Cinder Hatchets and the Rime Glaive (his ruling of 4:30 AM MT), the Unbroken Charge (O961), the Storm Falcons, the Saint\'s Ray, the Iron Snares, the Comet Flail, the Cathedral of Dawn and The Wild Hunt (his order of Dec 9, 2026, 3:57 AM MT)', () => {
```

Lines 283–283:

```ts
    const handed = [...weaponLines(none), ...mutationLines(none)].filter((l) => !WAITS_ON_A_LOOK.includes(l.look));
```

Lines 304–330:

```ts
  it('a look whose sheets wait on the lead\'s look is built and tested and NOT in the game\'s register (the lead, Dec 6, 2026, 2:27 and 3:29 AM MT: the Pyre Nova; Dec 9, 2026, 3:57 AM MT: the Storm Falcons, the Saint\'s Ray and the Iron Snares; 9:11 AM MT: the Plague Mire; 3:57 AM MT, the fusions: the Comet Flail and the Cathedral of Dawn); every other line is', () => {
    const got0 = named();
    // the Storm Falcons have left it, base and evolved together (the lead, Dec 9, 2026, 9:05 AM MT, row O2275; tests/world/effects/falcons.test.ts)
    // the Saint's Ray has left it, base and evolved together (my pick by the lead's Rule 24 of Dec 9, 2026, 1:08 PM MT; tests/world/effects/ray.test.ts)
    // the Pyre Nova has left it, base and evolved together (the lead's fx20 of Dec 9, 2026, 1:51 PM MT: "my hold is lifted; your pick stands"; tests/world/effects/pyre.test.ts)
    // the Iron Snares have left it, base and the Maw of the Pit together (my pick by the lead's Rule 24; the two parts in the shared pack since f7e6cb2c; tests/world/effects/snares.test.ts)
    // the Stormward Snares joined it and have left it: the word `bolt` of the rules and the scene's ground row stand on main since round B2 (817cc4b7; tests/world/effects/stormward.test.ts)
    // the Plague Mire has left it, base and the Drowned Fen together (my pick by the lead's Rule 24; the part's two frames in the shared pack since f7e6cb2c; tests/world/effects/mire.test.ts)
    // the Comet Flail has left it (my pick by the lead's Rule 24; its ten frames in the shared pack since f7e6cb2c; tests/world/effects/comet.test.ts)
    // the Cathedral of Dawn has left it (my pick by the lead's Rule 24; its one frame in the shared pack since f7e6cb2c; tests/world/effects/cathedral.test.ts)
    // the Frostfire Maelstrom joined it and has left it: the words `ice` and `fire` of the rules and its ice's two frames in the shared pack stand on main 57b00891 (tests/world/effects/maelstrom.test.ts)
    expect([...WAITS_ON_A_LOOK]).toEqual([]);
    expect(got0.has('shape|frostfire_maelstrom')).toBe(true);
    expect(got0.has('shape|stormward_snares')).toBe(true);
    expect(got0.has('shape|cathedral_of_dawn')).toBe(true);
    expect(got0.has('shape|comet_flail')).toBe(true);
    expect(got0.has('shape|pyre_nova')).toBe(true);
    expect(got0.has('shape|plague_mire')).toBe(true);
    expect(got0.has('shape|iron_snares')).toBe(true);
    expect(got0.has('shape|saints_ray')).toBe(true);
    expect(got0.has('shape|storm_falcons')).toBe(true);
    expect(got0.has('shape|storm_falcons|evolved')).toBe(true);
    const got = got0;
    for (const l of [...weaponLines(none), ...mutationLines(none)]) expect(got.has(`shape|${l.look}`), l.look).toBe(!WAITS_ON_A_LOOK.includes(l.look));
    expect(got.has('shape|rune_stones')).toBe(true);
    for (const look of WAITS_ON_A_LOOK) expect(weaponLines(none).filter((l) => l.look === look).length, look).toBe(1);
  });
```
