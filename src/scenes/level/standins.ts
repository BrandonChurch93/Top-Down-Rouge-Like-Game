// Every stand-in of a level's scene, each with a stable id, what it stands for and what ends it
// (kit/05-ARCHITECTURE.md, Placeholders). `standIns()` of the scene gives this list; the `standins` view
// lays the flag colour over every one; STAND-INS.md beside this file holds the same list for the lead to
// carry into parts/PARTS.json (tests/scenes/level/standins.test.ts holds the two equal).
import type { SceneStandIn } from '../../contracts/level-scene';
import { LAND_STAND_INS } from './lands';

export const STAND_IN = true as const;

/** The word a fallback's line says in what ends it (FALLBACKS, below). */
export const FALLBACK_WORD = 'FALLBACK';

const PAINTED = 'the painted part of src/world/ (the quality team) swaps in at this kind\'s row of src/scenes/level/table.ts';

/** The stand-ins of every level: each a line of this file. The floors of the lands after the first follow them (lands.ts). */
const OF_EVERY_LEVEL: readonly SceneStandIn[] = [
  { id: 'level.ground', what: 'the ground of Open Field: a flat field with a pattern of tufts and pebbles fixed to the world, endless, with no edge', endsWhen: `${FALLBACK_WORD}: ended by the painted floor of LA1 (src/world/floors), which lays the ground of every level of the first land wherever its pack stands; this line is drawn only where that pack does not stand` },
  { id: 'level.rider', what: 'the knight on his mount: a pale mount seen from the side, 1 L from rump to muzzle: a long barrel, a rising neck with a mane, a head with an ear, a tail, four legs apart with hooves, a rider with a blue cape, a helm and a lance, each mass on a dark rim, over a white ground ring of separated dashes, facing left or right', endsWhen: `${FALLBACK_WORD}: ended by the painted knight and mount of src/world/rider, laid in every level wherever the shared pack stands; this line is drawn only where that pack does not stand` },
  { id: 'level.enemy', what: 'each enemy body: one of five silhouettes by its role in the bestiary (upright with tusks, low with wings, round with a shield, wide with a club, a plain disc for roles of later lands), at the radius the rules give it, each mass on a dark rim so that two bodies side by side stay two, with a contact shadow; through a tell the rules write on a regular or an elite the body is drawn back along the locked aim off its shadow, a point in the colour of a warning growing ahead of it over the rider, and at the strike it is let go ahead of its place', endsWhen: `the painted body of each enemy; ${PAINTED}` },
  { id: 'level.enemy.form', what: 'the mark of a form under the body: a gold ring and three points for an elite, two rings and a banner for a named elite, an orange ring of six spikes for a giant, two violet rings of ten spikes for a boss (pale blue while it is open), a thin ring for a helper, a dashed ring for an event body', endsWhen: `the painted elite, giant and boss forms; ${PAINTED}` },
  { id: 'level.enemy.health', what: 'the health mark over an elite, a named elite, a giant and a boss: a dark bar with the share left', endsWhen: `${FALLBACK_WORD}: ended by the painted health mark of the field's painter (src/world/marks), laid wherever the shared pack stands; the scene's bar is kept for a page that holds no pack. The boss bar itself is the screens' and is no part of this` },
  { id: 'level.enemy.flash', what: 'a body hit a moment ago, drawn white (its own colours a little thinner where the flashes are reduced, as if not hit where they are off); a slowed body\'s blue ring of separated dashes; a stunned body\'s dashed mark; a frozen body\'s pale block over it, in the stun mark\'s place; an untargetable body drawn faint; a gold carrier\'s dot', endsWhen: `the painted bodies (the hit flash and the faint untargetable body are the body's painter's, from WorldItem.flags), and a painter of each status mark: the kind \`status\`, the looks \`slowed\`, \`stunned\`, \`gold\` and \`frozen\`, one item a fact right after its body (kit/REQUESTS.md R62). A look with no painter is laid by this stand-in, over a painted body too; ${PAINTED}` },
  { id: 'level.elite.going', what: 'an elite going off at a boss\'s warning: his body and form mark with no health mark, standing a moment, then going straight to the nearest edge of the view, with two gold points ahead of him the way he goes; the rules have taken him off the field already and nothing can hit him. The same two gold points for an elite that comes on through an edge of the view (a first arrival, a re-entry from far behind, a return after a middle boss), the way he comes: just inside that edge while he is outside it, then ahead of his body until his arrival is done', endsWhen: `the painted elite withdrawal, its gold departure cue (the kind \`ring\`, the look \`going\`) and the gold cue of an arrival (the look \`coming\`); ${PAINTED}` },
  { id: 'level.hazard', what: 'a hit shape of an enemy or a boss by its shape (circle, capsule, sector, ring) in two readings: the tell (a faint whole shape and a fill that grows as the tell runs) and the strike (the whole shape, bright), coloured by damage class', endsWhen: `${FALLBACK_WORD}: ended by the ground marks and strikes of src/world/marks in every level, which ask no pack and are named before any pack: in the game this line is laid nowhere; it is drawn only where no painter of the world is named (a test, a bare page)` },
  { id: 'level.warning', what: 'the warning of an event on the ground (a hazard that deals nothing): a pale lane with two edge lines and chevrons the way it runs (the stampede), a pale ring with its gap left open (the ring), a pale landing ring (the ambush, and each entry mark of a boss\'s call on the ring wall); the tell of a thing that will stand solid (a hazard whose effect is solid): the edge of its shape in separate pale pieces, no fill and no closed line; never in a hurt\'s colour', endsWhen: `${FALLBACK_WORD}: ended by the warning marks of the events of src/world/marks in every level, which ask no pack and are named before any pack: in the game this line is laid nowhere; it is drawn only where no painter of the world is named (a test, a bare page)` },
  { id: 'level.arena', what: 'the arena ring of a boss fight: in the warning the band alone at a third of its strength and no wall; locked, the band whole and the wall\'s line, which grows strong as the wall rises; the boss dead, the band alone, fading', endsWhen: `${FALLBACK_WORD}: ended by the arena ring of src/world/marks in every fight, which ask no pack and are named before any pack: in the game this line is laid nowhere; it is drawn only where no painter of the world is named (a test, a bare page)` },
  { id: 'level.shot', what: 'a shot of an enemy or a boss in flight: a bright head and a tail back to where it was', endsWhen: `${FALLBACK_WORD}: ended by the painted shots of src/world/effects, which names a painter for every shot of every look, laid in every level wherever the shared pack stands; this line is drawn only where that pack does not stand` },
  { id: 'level.gem', what: 'experience gems: a diamond by tier (cyan small, violet middle, emerald large) on a dark edge', endsWhen: `the painted gems (PA3); ${PAINTED}` },
  { id: 'level.coin', what: 'loose gold: a coin, a pouch or a purse by the amount it holds', endsWhen: `the painted coin and pouch (PA4); ${PAINTED}` },
  { id: 'level.pickup', what: 'pickups: the Roast Haunch, the Rallying Horn, the Powder Keg and the Stillwater Phial, each a few shapes in a pale ring of separated dashes', endsWhen: `the painted pickups (PA4); ${PAINTED}` },
  { id: 'level.chest', what: 'a chest on the ground: a banded box, bronze from an elite, gold in a ring of separated dashes from a boss, dark red from a caught Runner (the war chest), in a ring of dashes when touched', endsWhen: `the painted chest (PA4); ${PAINTED}` },
  { id: 'level.solid.small', what: 'a Small solid prop (a pillar, a rune stone, a stump): a stone disc to the radius the rules stop a ground body at, with a dark rim, a pale top and a dark dot on it', endsWhen: `the painted props of the land's prop sheet; ${PAINTED}` },
  { id: 'level.solid.medium', what: 'a Medium solid prop (a tower, a shrine, a boulder): the same stone disc at its larger radius, with a ring on its top', endsWhen: `the painted props of the land's prop sheet; ${PAINTED}` },
  { id: 'level.solid.long', what: 'a Long solid prop (a ruined wall, a fallen log): a stone capsule along its spine to the depth the rules hold, with a dark line along its top. With it, drawn as one: the wall of a walled map (a Walled Courtyard, a Bridge), laid from state.field.bounds along each bound and outside its inner face, as deep as a window can show past the face (the depth of the top strip more on the top side, half the surplus where the window is larger than the map) and one such stretch more, whether or not the field lays the walls as solids (a wall of the field on such a map is not drawn a second time); and a solid of the class wall where the state holds no bounds; and a gate in a wall (a solid of the class gate): that wall with a dark opening on its middle, escape_gate_width_L along the wall and the solid\'s depth across, and pale bars across the opening', endsWhen: `the painted props of the land's prop sheet; ${PAINTED}` },
  { id: 'level.prop', what: 'breakable props: a crate with two boards (standard), a barrel with the haunch\'s mark (food)', endsWhen: `the painted breakables of LA1; ${PAINTED}` },
  { id: 'level.weapon.trace', what: 'a weapon\'s hit as the events give it: a short fading line from the rider\'s place to the hit, coloured by the weapon\'s slot. With it, the place a weapon hits as the rules\' list of shapes holds it (a circle, a lane, a sector, a ring, a box), in the same colour, where the weapons write that list: a shape that lies on the ground (a trail, a smoke) washed faint over its whole area, under the bodies; every other shape by a thin line along its edge alone, with no fill, over the bodies. The two stand for every weapon\'s swing, shot and area', endsWhen: `${FALLBACK_WORD}: ended by the painted weapon effects of src/world/effects, laid wherever a painter answers the weapon's look; this line is drawn only where none answers` },
  { id: 'level.weapon.spark', what: 'a small white cross at the place of each hit on an enemy; at a hit that took the Smite bonus (the look `smite`, kit/REQUESTS.md R76) the cross and an upright cross over it, pale gold', endsWhen: `${FALLBACK_WORD}: ended by the painted hit effects of src/world/effects, laid at every hit wherever the shared pack stands; this line is drawn only where that pack does not stand` },
  { id: 'level.guard.spark', what: 'a shield spark at a hit a guard halved: a small steel-blue upright cross in a ring of separated dashes, in place of the white cross and of the body\'s flash', endsWhen: `${FALLBACK_WORD}: ended by the painted shield spark of src/world/effects, laid at every halved hit wherever the shared pack stands; this line is drawn only where that pack does not stand` },
  { id: 'level.burst', what: 'a ring of separated dashes that opens and fades where an enemy died', endsWhen: `${FALLBACK_WORD}: ended by the painted death effects of src/world/effects, laid for every body of every land wherever the shared pack stands; this line is drawn only where that pack does not stand` },
  { id: 'level.ring', what: 'a thin ring of separated dashes that opens and fades at a pickup taken, a chest dropped, and round the rider when he is healed, revived (on the floor, under every body and under him) or earns a level (on the floor, under every mark and every body) (none at his hit: the hurt is drawn on the knight\'s own picture)', endsWhen: `${FALLBACK_WORD}: ended by the painted pickup, chest, heal, revive, level and dust effects of src/world/effects, laid in every level wherever the shared pack stands; this line is drawn only where that pack does not stand` },
  { id: 'level.number', what: 'damage numbers: digits of seven strokes drawn by code (no typeface; the one a stem with a flag and a foot), rising and fading; a big hit (a crit, a Smite hit, an evolved hit, a boss hit) larger and gold, the others smaller and light', endsWhen: `${FALLBACK_WORD}: ended by the painted digits of the interface kit (src/world/marks, the field), laid in every level wherever the shared pack stands; this line is drawn only where that pack does not stand` },
];

/**
 * Every stand-in of the scene: the lines above, then the floor of each land after the first, in the plan's
 * order (lands.ts, LAND_STAND_INS: `level.ground.<the land's code>`). The register's reader takes the ids in
 * this same order (pipeline/parts.mjs, sceneStandIns).
 */
export const STAND_INS: readonly SceneStandIn[] = /* @__PURE__ */ (() => [...OF_EVERY_LEVEL, ...LAND_STAND_INS])();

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
export const FALLBACKS: readonly string[] = [
  'level.ground',
  'level.rider',
  'level.hazard',
  'level.warning',
  'level.arena',
  'level.shot',
  'level.weapon.trace',
  'level.weapon.spark',
  'level.guard.spark',
  'level.burst',
  'level.ring',
  'level.number',
  'level.enemy.health',
];

/**
 * The fallbacks whose painter asks NO PACK at all, by id, a line an id. THE LOOK SAMPLE (the marks' painter's
 * ask of Dec 9, 2026, 2:05 PM MT and his proof, tests/world/marks/sample-standins.test.ts; the lead's sc45 of
 * 2:08 PM and sc46 of 2:26 PM: "the tool wins"). The marks' painters are code alone and are named before any
 * pack (src/world/marks, installMarks), so in the game these lines are laid nowhere; they are drawn only where
 * no painter of the world is named, a test or a bare page. The register counts no line of the scene built
 * (tests/tools/parts-rule.test.ts l.267 to l.270: no rule holds the kind), so they are fallbacks by its word,
 * and named apart here. Held by tests/scenes/level/fallbacks.test.ts: with the marks' painters named and no
 * pack held, the ids that leave the list of every land are these and no other.
 * PICK (the form is the scene's, by the marks' painter's ask): a list of its own inside FALLBACKS. To undo:
 * this list gone and its heading of STAND-INS.md; the three stay fallbacks.
 */
export const FALLBACKS_NO_PACK: readonly string[] = [
  'level.hazard',
  'level.warning',
  'level.arena',
];

/**
 * The stand-ins that are FALLBACKS IN ONE LAND, a land's code a line (the keeper's ask of Dec 9, 2026, 4:06 PM
 * MT, his row O2369; the register reads this list from the file's text as it reads FALLBACKS,
 * pipeline/parts.mjs, FALLBACKS_BY_LAND: a state by land, `scene_stand_in:<id>@<land>`): the ids a painter
 * lays in EVERY level of that land wherever that land's pack stands. A line that left only some levels of a
 * land is not named; a land with no committed pack has no line; an id of FALLBACKS is not named again.
 * Held by tests/scenes/level/fallbacks-by-land.test.ts: with the painters of no land's pack named and then
 * those of the land's own committed pack, standing whole, the ids that leave the land's list (table.ts,
 * standInIdsLeft) by the pack are these and no other, and each has left every level of the land.
 * THE FIRST LAND (public/assets/la1/pack.json): its bodies with their forms, their flash and the going of an
 * elite, and the props, gems, coins, pickups and chests its pack lists. Later grounds need their own
 * installed painter and verified base sheets (tests/tools/parts-ground.test.ts), not just a land pack.
 * "The word says who lays the part, not that its look is finished" (the lead's sc46 of Dec 9, 2:26 PM MT).
 * PICK (the keeper names one id as his example, level.enemy.flash; the measure gives 9): the list is what the
 * measure gives. To undo: an id off the line; the test is then red on it.
 */
export const FALLBACKS_BY_LAND: Readonly<Record<string, readonly string[]>> = {
  LA1: ['level.prop', 'level.gem', 'level.coin', 'level.pickup', 'level.chest', 'level.enemy', 'level.enemy.form', 'level.enemy.flash', 'level.elite.going'],
  LA2: ['level.ground.LA2'],
};

/** The list as the text of STAND-INS.md, which the lead carries into parts/PARTS.json. */
export function standInsMarkdown(): string {
  const lines = [
    '# The stand-ins of a level\'s scene',
    '',
    'Every picture of `src/scenes/level/` is stand-in art drawn by code. This is the list `standIns()` gives,',
    'held equal to `standins.ts` by `tests/scenes/level/standins.test.ts`. It is for `parts/PARTS.json`.',
    'The `standins` view lays the flag colour (`STAND_IN_FLAG_COLOUR` of `standin-style.ts`) over every one and frames the canvas in it.',
    '',
    '| id | what it stands for | what ends it |',
    '| --- | --- | --- |',
    ...STAND_INS.map((s) => `| \`${s.id}\` | ${s.what} | ${s.endsWhen} |`),
    '',
    '## Fallbacks',
    '',
    'A stand-in a painter of `src/world/` answers for wholly wherever its pack stands (`FALLBACKS` of `standins.ts`,',
    'held by `tests/scenes/level/fallbacks.test.ts`): drawn only where that pack does not stand. For the register\'s state `fallback`.',
    'The word says who lays the part, not that its look is finished.',
    '',
    ...FALLBACKS.map((id) => `- \`${id}\``),
    '',
    '## Fallbacks that ask no pack',
    '',
    'A fallback whose painter is code alone and is named before any pack (`FALLBACKS_NO_PACK` of `standins.ts`, held by the same test):',
    'in the game it is laid nowhere, and it is drawn only where no painter of the world is named.',
    '',
    ...FALLBACKS_NO_PACK.map((id) => `- \`${id}\``),
    '',
    '## Fallbacks in one land',
    '',
    'A stand-in a painter answers for in every level of one land wherever that land\'s pack stands (`FALLBACKS_BY_LAND` of `standins.ts`,',
    'held by `tests/scenes/level/fallbacks-by-land.test.ts`); in every other land it is a stand-in still. For the register\'s state by land.',
    '',
    ...Object.entries(FALLBACKS_BY_LAND).map(([land, ids]) => `- ${land}: ${ids.map((id) => `\`${id}\``).join(', ')}`),
    '',
  ];
  return lines.join('\n');
}
