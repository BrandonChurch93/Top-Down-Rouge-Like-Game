// The bodies of land 7 that enter in a way of their own ask no shared entry sound, on the real loop of the
// land's levels: the Lantern Courtier steps through an arch of vines she grew, the Hollow Herald strides in
// over the ring on his stilts, the Giant Redcap Cutthroat and the Giant Gloam Hound come their own way, and
// none of them is heard breaking through the ring's wall.
//
// THE PLAN:
//   game-plan/SOUND.md l.150: "A body that steps in over the ring, or through a thing it grew, plays no
//     shared sound".
//   game-plan/SOUND.md l.584, the shared sound's own row: "at 3.0 s, the entry keys (1.0 s; giants 0.75 s),
//     for a body that comes through the wall and names no entry sound".
//   game-plan/sound/coverage.tsv, the plan's map of who uses a sound (the table of SOUND.md l.1940): the
//     `member` rows of that sound, those of this land among them, four marked "[its own]".
//   THE LEAD'S RULING of Dec 11, 2026, 11:36 PM MT (cm224 (4), Q2 of LAND-7 69): "l.150 RULES ... The ten
//     that the table of l.1940 marks as their own ... ask no B001 ... The pairing in the data is the data
//     builders cure, your failing test first."
//
// WHY THIS FILE: tests/sound/own-entry.test.ts holds the pairing of all ten marked bodies and what the
// counter fires at a made lock; this file holds the land's four where a player meets them, in every fight
// the data gives them, through their whole entry. MEASURED before this file stood (Dec 11, 2026, a copy of
// main e6621f0f, the bed's seeds): each of the four asks the shared sound on the tick its ring locks. The
// cure is not this file's: no file of src and none of the data is touched here.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand, and the map marks bodies of this land and leaves others of it unmarked.
//   (B) NOT IDLE: every member of the land has a fight; in every ride the ring locks, the body stands in the
//       fight from that tick and the entry is ridden through; a member the map does not mark asks the shared
//       sound once in its entry, on the tick its ring locks.
//   (C) ONE TEST A MARKED BODY (RED today for each): in no entry of it is a shared sound asked, on any tick.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (which sound is "shared", who is marked): as tests/sound/own-entry.test.ts, PICK 1 and PICK 2:
//       the sound the marked `member` rows of the map stand under, typed nowhere here; the card is the row's
//       words before the land in brackets.
//   PICK 2 (the entry's ticks): the kit's seconds of an entry of the body's kind (kitOf: the boss's, the
//       giant's), from the tick the ring locks, and one entry key over.
//   PICK 3 (l.584 "at 3.0 s", the second of the warning at which the ring locks: src/sim/boss): the unmarked
//       body's sound is looked for on the tick the ring locks, where the data pairs it today.
//
// NOT HELD, each said: which take of the shared sound a land plays; the marked bodies' own sounds at their
// entry keys (tests/lands/la7/entry-key-sounds.test.ts; the six of row O3296); another land's bodies
// (tests/sound/own-entry.test.ts holds their pairing).
//
// No number of the game is typed here: each is asked of the data, the plan or the map by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { kitOf } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { SoundCounter } from '../../../src/sound/index';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';
import { begin, hands } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { LAND_CODE, land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const ROOT = join(__dirname, '..', '..', '..');
const PLAN = readFileSync(join(ROOT, 'game-plan', 'SOUND.md'), 'utf8');
const MAP_FILE = 'game-plan/sound/coverage.tsv';

/** The map's mark of a body that enters in a way of its own, and the kind of a row that names who uses a sound. */
const MARK = '[its own]';
const MEMBER = 'member';
const RULE = 'A body that steps in over the ring, or through a thing it grew, plays no shared sound';
/** The lock's own tick, counted from the lock: the test's own count, no number of the game. */
const AT_LOCK = 0;
/** A row of the map names its land so. */
const TAG = ` (${LAND_CODE})`;

interface Member {
  card: string;
  cues: string[];
  marked: boolean;
  here: boolean;
}
const MEMBERS: Member[] = (() => {
  const lines = readFileSync(join(ROOT, MAP_FILE), 'utf8').split('\n').filter((l) => l.length > 0);
  const head = lines[0]!.split('\t');
  const at = (name: string): number => {
    const i = head.indexOf(name);
    if (i < 0) throw new Error(`${MAP_FILE} has no column "${name}"`);
    return i;
  };
  const [thing, kind, cueIds] = [at('thing'), at('kind'), at('cue_ids')];
  return lines.slice(1).map((l) => l.split('\t')).filter((c) => c[kind] === MEMBER).map((c) => ({
    card: c[thing]!.replace(/\s*\(LA\d+.*$/, ''),
    cues: c[cueIds]!.split(/[;,]/).map((s) => s.trim()).filter(Boolean),
    marked: c[thing]!.includes(MARK),
    here: c[thing]!.includes(TAG),
  }));
})();

/** The shared sounds: those the marked rows of the map stand under (PICK 1); and this land's members of them. */
const SHARED = [...new Set(MEMBERS.filter((m) => m.marked).flatMap((m) => m.cues))];
const HERE = MEMBERS.filter((m) => m.here && m.cues.some((cue) => SHARED.includes(cue)));
const OWN = HERE.filter((m) => m.marked);
const THROUGH = HERE.filter((m) => !m.marked);

const KIT = kitOf(data, land.number);
const KEY = ticksOf(data.number('boss_entry_key_s'));
/** PICK 2: the ticks of an entry, the giant's and the boss's. */
const ENTRY = { giant: ticksOf(KIT.giant.entryS), boss: ticksOf(KIT.breaker.entryS) };

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  card: string;
  strong: boolean;
  giant: boolean;
}
/** Every fight of the land's levels whose card is a member of a shared sound. */
const FIGHTS: Where[] = land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f, fight) => {
    const r = f.row as { strongerForm?: boolean; giantOf?: readonly string[] };
    if (!HERE.some((m) => m.card === f.card)) return [];
    return [{ level, fight, atS: f.atS, card: f.card, strong: r.strongerForm === true, giant: r.giantOf !== undefined }];
  });
});

/** An entry ridden: every count is of ticks after the ring's lock. */
interface Ride {
  w: Where;
  seed: number;
  /** The tick the ring locked; under 0: it never did. */
  lock: number;
  /** Whether the body stood in the fight on the lock's tick. */
  stood: boolean;
  /** The ticks ridden from the lock. */
  ridden: number;
  /** Each asking of a shared sound in those ticks. */
  asked: { cue: string; at: number }[];
}

function ride(w: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state: State = sim.state;
  const counter = new SoundCounter({ ...start, level: w.level, firstRun: false });
  counter.begin();
  const out: Ride = { w, seed, lock: -1, stood: false, ridden: 0, asked: [] };
  const span = (w.giant ? ENTRY.giant : ENTRY.boss) + KEY;
  for (let steps = 0; state.run.end === null && steps < cap && out.ridden < span; steps += 1) {
    hands(state, -1);
    const events: readonly SimEvent[] = sim.step(bed.inputs(state)).events;
    const tick = state.clock.tick;
    const fight = state.boss;
    for (const e of events) {
      const fired = counter.event(e);
      if (e.type === 'ringLocked' && e.fight === w.fight) {
        out.lock = tick;
        out.stood = fight !== null && fight.fight === w.fight && fight.stage === 'fight';
      }
      if (out.lock < 0) continue;
      for (const cue of fired) if (SHARED.includes(cue)) out.asked.push({ cue, at: tick - out.lock });
    }
    if (out.lock >= 0) out.ridden += 1;
  }
  return out;
}

const RIDES: Ride[] = [];
beforeAll(() => {
  for (const w of FIGHTS) for (const seed of BED_SEEDS) RIDES.push(ride(w, seed));
});
const entryOf = (r: Ride): number => (r.w.giant ? ENTRY.giant : ENTRY.boss);
const nameOf = (r: Ride): string => `${r.w.card}${r.w.strong ? ', stronger form' : ''}, ${r.w.level}, seed ${r.seed}`;
const said = (r: Ride): string => r.asked.map((a) => `${a.cue} on tick ${a.at}`).join(', ');

describe('the plan\'s words of a body of the land that enters in a way of its own', () => {
  it('(A) the rule stands; the map marks bodies of this land under the shared sound and leaves others of it unmarked', () => {
    expect(PLAN).toContain(RULE);
    expect(SHARED.length).toBeGreaterThan(0);
    expect(OWN.length).toBeGreaterThan(0);
    expect(THROUGH.length).toBeGreaterThan(0);
  });
});

describe('the entries of the land\'s members of the shared entry sound, on the real loop', () => {
  it('(B) not idle: every member has a fight; the ring locks, the body stands in the fight, the entry is ridden through; an unmarked member asks the shared sound once, on the tick its ring locks', () => {
    expect(RIDES.length).toBe(FIGHTS.length * BED_SEEDS.length);
    for (const m of HERE) expect(FIGHTS.filter((w) => w.card === m.card).length, m.card).toBeGreaterThan(0);
    for (const r of RIDES) {
      const what = nameOf(r);
      expect(r.lock, what).toBeGreaterThanOrEqual(0);
      expect(r.stood, what).toBe(true);
      expect(r.ridden, what).toBeGreaterThan(entryOf(r));
    }
    for (const m of THROUGH) {
      const want = m.cues.filter((cue) => SHARED.includes(cue)).map((cue) => `${cue} on tick ${AT_LOCK}`).join(', ');
      const wrong = RIDES.filter((r) => r.w.card === m.card && said(r) !== want).map((r) => `${nameOf(r)}: asked [${said(r)}], for [${want}]`);
      expect(wrong, m.card).toEqual([]);
    }
  });

  it.each(OWN)('(C) $card enters in a way of its own: no shared entry sound is asked in any entry of it', (m) => {
    const rides = RIDES.filter((r) => r.w.card === m.card);
    expect(rides.length).toBeGreaterThan(0);
    const wrong = rides.filter((r) => r.asked.length > 0).map((r) => `${nameOf(r)}: asked ${said(r)}`);
    expect(wrong).toEqual([]);
  });
});
