// A DEFEAT INSIDE A LORD'S RING: THE MOMENT, ITS WORDS, AND WHERE ITS NOTCHES STAND (the keeper's row O1789, the
// third red: floor reader 3's tests/app/defeat-lord-ring-heading.test.ts holds the words on the page and that the
// lord's picture is not a boss's; "WHERE the marks stand (the gates' shares) is NOT HELD HERE; it is the builder's
// test once the form stands". This is that test.)
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.105 (G7): "Defeat shows that name and exact remaining health bar,
// with phase marks if it was a lord." game-plan/GAME-PLAN-text.md l.324, l.325: `run.defeat.ring_heading` is
// `{boss}`; `run.defeat.ring_heading_lord` is `{boss}, Phase {phase} of {phases}`, "Lord, with its phase marks on
// the bar". game-plan/SCREENS-run.md l.870: "with both phase notches (`2/3` and `1/3`) and phase reached for a
// lord". game-plan/ENEMIES-lords.md l.38: "Put two notches on one bar at lord_three_phase_gate_first_share = two
// thirds and lord_three_phase_gate_second_share = one third of maximum health remaining".
//
// THE FORM: the planning's own moment of it (`defeat_lord_ring`, research/round7/compose/screens/defeat.py),
// carried, and its two files of the room under the save's banner (the build's, not approved), in every family and
// Text size. The road names it (src/ui/flow.ts, by `ringMoment` of src/ui/binders/results.ts).
//
// HELD, on the binder as the page calls it (each file with the rows' form of its own room, `BindContext.sibling`):
//   THE MOMENT: a fight with phases names the lord's moment, one with none the boss's; each is carried in every
//   room, family and Text size.
//   THE WORDS: in every file of the lord's ring, in each phase, the heading says the plan's row filled with the
//   lord's name, the phase the fight stands in and how many it has; a file of the boss's ring bound with that
//   fight says the same (the words follow the fight); a lord's file bound with a boss's fight says the boss's name
//   alone and shows no notch (a guard: no road lays it).
//   THE NOTCHES: as many as the fight has gates; each gate's share of the bar's well, where a fill of that share
//   would end as the page composes it, lies inside one notch and no other; every notch spans the track's height;
//   where the bar heads a list that scrolls, the list at rest cuts neither it nor a notch.
//   THE FILL: the share of the health left, as on a boss's bar.
//   THE ROOM OF THE WORDS: every land's lord, in his last phase, stands on the lines the heading's box holds, and
//   no word of it is wider than the box.
//   THE ROWS: with six weapons of the data the list of a lord's ring at Text 100 in the computer's and the iPad's
//   windows stands in no window the binder made, as a boss's (the lead's ruling of Dec 6, 2026, 5:37 AM MT, "the
//   ring's two boxes take their left edge and width from the standard file"; tests/ui/binders/
//   results-short-total.test.ts walks every list of six).
// No number of the game is typed: the phases and the gates are the data's (`lord_phases`, `gateHealth`), the
// names the catalogue's, the parts the carried files' own.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, quietField, SEED, toDefeat, WINDOW_NAMES } from '../../app/helpers';
import { settingNumber } from '../../../src/data/index';
import { gateHealth, lordSection } from '../../../src/sim/boss/lords/numbers';
import { buildData, levelId } from '../../../src/sim/contract/data';
import { addEnemy } from '../../../src/sim/contract/state';
import type { State } from '../../../src/sim/contract/index';
import { each, kids } from '../../../src/ui/bind';
import { NOTCH, RING_BAR, RING_FILL, RING_HEADING, RING_HEADING_LORD, RING_MOMENTS, ROWS_FORM, bind as bindResults, ringMoment } from '../../../src/ui/binders/results';
import { LANDS } from '../../../src/ui/binders/world_map';
import type { Item } from '../../../src/ui/compose';
import { COMMITTED, wellOf, type Piece } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, over, panesOf, widestPiece, widths } from '../../../src/ui/own-words';
import type { Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { FAMILIES, G2_READS_FILES_MS, ROOMS, TEXT_SIZES, calmOf, carried, composedOf, inRoomOf, said } from './g2-kit';
import type { Carried } from './g2-kit';

const SCREEN = 'defeat';
const WHOLE = 1;
const NEAR = 1e-6;
const [Y, W, H] = [1, 2, 3] as const;

const DATA = buildData();
/** The first land, the level of it whose row names the lord, the place of his fight there, and a level whose first fight is a boss's. */
const LAND = LANDS[0]!;
const LEVELS = LAND.levels.map((l) => levelId({ land: LAND.number, level: l.level }));
const LORD_LEVEL = LEVELS.find((id) => DATA.level(id).fights.some((f) => f.row.lord === true))!;
const LORD_FIGHT = DATA.level(LORD_LEVEL).fights.findIndex((f) => f.row.lord === true);
const BOSS_LEVEL = LEVELS.find((id) => DATA.level(id).fights.length > 0 && DATA.level(id).fights[0]!.row.lord !== true)!;
const LORD = lordSection(DATA, LAND.number).name;
/** Every land's lord, by the lords' own section of the data. */
const LORDS = LANDS.map((land) => lordSection(DATA, land.number).name);
/** How many phases a lord's fight has, and the share of his health each gate stands at, the first gate first. */
const PHASES = settingNumber('lord_phases');
const ENDS = Array.from({ length: PHASES }, (_, n) => gateHealth(WHOLE, n + 1, PHASES));
const GATES = ENDS.slice(0, -1);
/** A share of his health in the middle of a phase's band. */
const within = (phase: number): number => ((ENDS[phase - 2] ?? WHOLE) + ENDS[phase - 1]!) / 2;

type Ui = ReturnType<ReturnType<typeof makeCore>['ui']>;
interface Fallen { state: State; ui: Ui; card: string; share: number }
/**
 * A ride of a level on a quiet field, a fight of its row laid by hand with `share` of its health left and its
 * ring locked about the knight, then the knight's fall: the bed of tests/app/defeat-lord-ring-heading.test.ts
 * (floor reader 3's), laid as the lords' own module lays a fight (src/sim/boss/lords/frame.ts). `phase`: the
 * phase a lord's fight stands in; none is a boss's fight.
 */
function fallen(level: string, index: number, share: number, phase?: number): Fallen {
  const core = makeCore(WINDOW_NAMES[0]!, SEED, quietField);
  core.rideAt(level);
  core.step();
  const state = core.state()!;
  const fight = DATA.level(state.meta.start.level).fights[index]!;
  const card = phase === undefined ? fight.card : LORD;
  const maxHp = settingNumber('knight_health');
  const at = { x: state.rider.pos.x + state.view.w, y: state.rider.pos.y };
  const body = addEnemy(state, {
    body: fight.card, role: 'Boss', hpClass: phase === undefined ? 'Boss' : 'Lord', form: 'boss', owner: 'boss', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius: 0, hurtRadius: 0, hp: maxHp * share, maxHp, spawnTick: state.clock.tick, onScreenTick: state.clock.tick,
    targetable: false, contact: false, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
  state.boss = {
    fight: index, last: fight.last, card, enemyId: body.id, stage: 'fight', warningUntil: state.clock.tick,
    ring: { x: state.rider.pos.x, y: state.rider.pos.y, r: state.view.w + state.view.h, locked: true }, open: false, openUntil: state.clock.tick, own: {},
    ...(phase === undefined ? {} : { phase, phases: PHASES }),
  };
  toDefeat(core);
  expect(core.screen().id, 'Defeat stands').toBe(SCREEN);
  return { state: structuredClone(core.state()!), ui: core.ui(), card, share };
}

/** The carried files of a ring's moment, in every room. */
const filesOf = (all: Carried[], moment: string): Carried[] => all.filter((c) => calmOf(c.moment) === moment);
/** A file bound with a fall, as the page binds it: with the rows' form of its own room, family and Text size. */
function bound(c: Carried, all: Carried[], fall: Fallen): LayoutElement[] {
  const form = all.find((o) => o.moment === inRoomOf(c.moment, ROWS_FORM) && o.family === c.family && o.size === c.size)?.file ?? null;
  const elements = structuredClone(c.file.elements);
  bindResults(elements, { screen: SCREEN, state: structuredClone(fall.state), ui: fall.ui, file: c.file, sibling: (m: string) => (m === ROWS_FORM ? form : null) });
  return elements;
}
const byName = (elements: LayoutElement[], name: string): LayoutElement | undefined => [...each(elements)].find((el) => el.name === name);
const headingOf = (elements: LayoutElement[]): LayoutElement | undefined => [...each(elements)].find((el) => el.text_key === RING_HEADING || el.text_key === RING_HEADING_LORD);
const notchesOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => NOTCH.test(el.name));
/** The elements composed as the page composes them: with the kit's parts and the wells of its tracks. */
const itemsOf = (file: LayoutFile, elements: LayoutElement[]): Item[] => composedOf(file, elements, {
  cut: (part: string): boolean => COMMITTED.parts[part] !== undefined,
  well: (piece: Piece, rect: Rect): Rect => wellOf(COMMITTED, piece, rect),
}).items;
const ofPart = (items: Item[], part: string | undefined): Item[] => items.filter((item) => item.kind !== 'text' && item.piece?.part === part);

describe('Defeat inside a lord\'s ring: the moment, its words and its notches (exact rules l.105, G7; row O1789)', () => {
  let all: Carried[] = [];
  let lord: Fallen[] = [];
  let boss: Fallen;
  beforeAll(async () => {
    await widths();
    all = carried(SCREEN);
    lord = Array.from({ length: PHASES }, (_, n) => fallen(LORD_LEVEL, LORD_FIGHT, within(n + 1), n + 1));
    boss = fallen(BOSS_LEVEL, 0, within(PHASES));
  }, G2_READS_FILES_MS);

  it('the bed: the land has a lord\'s level and a boss\'s, the lord more than one phase, and as many gates as phases but one, each lower than the one before', () => {
    expect(LORD_LEVEL).toBeDefined();
    expect(BOSS_LEVEL).toBeDefined();
    expect(PHASES).toBeGreaterThan(WHOLE);
    expect(GATES.length).toBe(PHASES - WHOLE);
    GATES.forEach((gate, n) => { expect(gate).toBeLessThan(GATES[n - 1] ?? WHOLE); expect(gate).toBeGreaterThan(0); });
  });

  it('THE MOMENT: a fight with phases names the lord\'s moment and one with none the boss\'s; each is carried in every room, family and Text size', () => {
    for (const fall of lord) expect(ringMoment(fall.state)).toBe(RING_MOMENTS.lord);
    expect(ringMoment(boss.state)).toBe(RING_MOMENTS.boss);
    expect(RING_MOMENTS.lord).not.toBe(RING_MOMENTS.boss);
    for (const moment of Object.values(RING_MOMENTS)) {
      const files = filesOf(all, moment);
      expect(files.length, moment).toBe(ROOMS * FAMILIES.length * TEXT_SIZES.length);
      expect(new Set(files.map((c) => `${c.moment} ${c.family} ${c.size}`)).size, moment).toBe(files.length);
    }
  });

  it('THE WORDS AND THE FILL: every file of the lord\'s ring, in each phase, says the plan\'s row with the lord\'s name, the phase and the phases, and its fill is the share of the health left', () => {
    const files = filesOf(all, RING_MOMENTS.lord);
    expect(files.length).toBeGreaterThan(0);
    for (const c of files) lord.forEach((fall, n) => {
      const elements = bound(c, all, fall);
      const at = `${c.name}, phase ${n + 1}`;
      expect(said(headingOf(elements) ?? null), at).toBe(words(RING_HEADING_LORD, { boss: nameOf(LORD), phase: n + 1, phases: PHASES }));
      expect(headingOf(elements)!.hidden, at).not.toBe(true);
      expect(byName(elements, RING_FILL)!.amount, at).toBeCloseTo(fall.share);
    });
  });

  it('THE NOTCHES: as many as the gates; each gate\'s share of the bar\'s well, where a fill of that share ends as the page composes it, lies inside one notch and no other; every notch spans the track\'s height and none is cut by a list', () => {
    const files = filesOf(all, RING_MOMENTS.lord);
    const faults: string[] = [];
    for (const c of files) {
      const elements = bound(c, all, lord[lord.length - 1]!);
      const [bar, fill, notches] = [byName(elements, RING_BAR), byName(elements, RING_FILL), notchesOf(elements).filter((el) => el.hidden !== true)];
      expect(bar?.part, c.name).toBeDefined();
      expect(fill?.part, c.name).toBeDefined();
      expect(notches.length, c.name).toBe(GATES.length);
      expect(new Set(notches.map((el) => el.part)).size, c.name).toBe(WHOLE);
      // Where the bar heads a list that scrolls (the sideways phone under the save's banner), the list at rest cuts neither it nor a notch.
      for (const pane of panesOf(elements)) for (const k of kids(pane)) {
        if (k !== bar && !notches.includes(k)) continue;
        if (k.box![Y]! < -NEAR || k.box![Y]! + k.box![H]! > pane.box![H]! + NEAR) faults.push(`${c.name}: ${k.name} from ${k.box![Y]} to ${k.box![Y]! + k.box![H]!} is cut by its window ${pane.name}, ${pane.box![H]} high`);
      }
      // The well as the page composes it: the fill whole.
      fill!.amount = WHOLE;
      const items = itemsOf(c.file, elements);
      const [track, well, marks] = [ofPart(items, bar!.part)[0], ofPart(items, fill!.part)[0], ofPart(items, notches[0]!.part)];
      expect(track, `${c.name}: the track is drawn`).toBeDefined();
      expect(well, `${c.name}: the fill is drawn`).toBeDefined();
      expect(marks.length, `${c.name}: the notches drawn`).toBe(GATES.length);
      expect(well!.rect.width, c.name).toBeGreaterThan(0);
      expect(well!.rect.width, `${c.name}: the well is the track's own, inside it`).toBeLessThanOrEqual(track!.rect.width + NEAR);
      for (const gate of GATES) {
        const x = well!.rect.x + well!.rect.width * gate;
        const on = marks.filter((m) => m.rect.x - NEAR <= x && x <= m.rect.x + m.rect.width + NEAR);
        if (on.length !== WHOLE) faults.push(`${c.name}: the gate at ${gate.toFixed(4)} of the well (x ${x.toFixed(2)}) lies in ${on.length} notches (${marks.map((m) => `${m.rect.x.toFixed(2)} to ${(m.rect.x + m.rect.width).toFixed(2)}`).join('; ')})`);
      }
      for (const m of marks) if (m.rect.y > track!.rect.y + NEAR || m.rect.y + m.rect.height < track!.rect.y + track!.rect.height - NEAR) faults.push(`${c.name}: a notch from ${m.rect.y.toFixed(2)} to ${(m.rect.y + m.rect.height).toFixed(2)} does not span the track from ${track!.rect.y.toFixed(2)} to ${(track!.rect.y + track!.rect.height).toFixed(2)}`);
    }
    expect(faults).toEqual([]);
  });

  it('THE WORDS FOLLOW THE FIGHT: a file of the boss\'s ring bound with a lord\'s fight says the lord\'s row; a lord\'s file bound with a boss\'s fight says the boss\'s name alone and shows no notch', () => {
    const last = lord[lord.length - 1]!;
    for (const c of filesOf(all, RING_MOMENTS.boss)) {
      expect(said(headingOf(bound(c, all, last)) ?? null), c.name).toBe(words(RING_HEADING_LORD, { boss: nameOf(LORD), phase: PHASES, phases: PHASES }));
      const own = bound(c, all, boss);
      expect(said(headingOf(own) ?? null), c.name).toBe(words(RING_HEADING, { boss: nameOf(boss.card) }));
      expect(notchesOf(own).filter((el) => el.hidden !== true).length, c.name).toBe(0);
    }
    for (const c of filesOf(all, RING_MOMENTS.lord)) {
      const elements = bound(c, all, boss);
      expect(said(headingOf(elements) ?? null), c.name).toBe(words(RING_HEADING, { boss: nameOf(boss.card) }));
      expect(notchesOf(elements).filter((el) => el.hidden !== true).length, c.name).toBe(0);
      expect(ofPart(itemsOf(c.file, elements), notchesOf(elements)[0]!.part).length, c.name).toBe(0);
      expect(byName(elements, RING_FILL)!.amount, c.name).toBeCloseTo(boss.share);
    }
  });

  it('THE ROOM OF THE WORDS: every land\'s lord, in his last phase, stands on the lines the heading\'s box holds, and no word of it is wider than the box', () => {
    const faults: string[] = [];
    expect(new Set(LORDS).size).toBe(LANDS.length);
    for (const c of filesOf(all, RING_MOMENTS.lord)) {
      const heading = headingOf(c.file.elements)!;
      for (const name of LORDS) {
        const line = words(RING_HEADING_LORD, { boss: nameOf(name), phase: PHASES, phases: PHASES });
        const [need, piece] = [needOf(heading, c.file, line), widestPiece(heading, c.file, line)];
        expect(need, `${c.name}: ${line}`).not.toBeNull();
        if (need!.lines > (heading.lines ?? WHOLE) || need!.height > heading.box![H]! + NEAR) faults.push(`${c.name}: "${line}" asks ${need!.lines} lines, ${need!.height} high, in a box of ${heading.lines ?? WHOLE} lines, ${heading.box![H]} high`);
        if (piece !== null && over(piece, heading.box![W]!)) faults.push(`${c.name}: a word of "${line}" is ${piece.toFixed(2)} wide in a box of ${heading.box![W]}`);
      }
    }
    expect(faults).toEqual([]);
  });
});
