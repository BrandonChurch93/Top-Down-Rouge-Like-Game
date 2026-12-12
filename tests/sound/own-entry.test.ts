// A boss or a giant that enters in a way of its own asks no shared entry sound: the plan's map marks such a
// body "[its own]", and the sound of the ring wall (the one shared entry sound the map sets them under) is
// not paired with the lock of its ring.
//
// THE PLAN:
//   game-plan/SOUND.md l.150: "46 come through the ring wall, 8 from above, 8 out of the ground, 10 in a way
//     of their own. Through the wall: one shared sound of 7 takes ... A body that steps in over the ring, or
//     through a thing it grew, plays no shared sound; two such bodies whose cards draw no prop at entry have
//     a short entry sound of their own".
//   game-plan/SOUND.md l.584, the shared sound's own row: "for a body that comes through the wall and names
//     no entry sound".
//   game-plan/sound/coverage.tsv, the plan's map of who uses a sound (the table of SOUND.md l.1940 is made
//     of it): the `member` rows of that sound, ten of them marked "[its own]".
//   THE LEAD'S RULING of Dec 11, 2026, 11:36 PM MT (cm224 (4), Q2 of LAND-7 69): "l.150 RULES: a body that
//     steps in over the ring, or through a thing it grew, plays no shared sound. The ten that the table of
//     l.1940 marks as their own ... ask no B001; the row of B001 itself, l.584, is for a body that comes
//     through the wall and names no entry sound. The pairing in the data is the data builders cure, your
//     failing test first."
//
// WHY THIS FILE: the entry is the second in which the knight first sees a boss. MEASURED before this file
// stood (Dec 11, 2026, main e6621f0f): the data's pairing (src/data/sound-triggers.json) holds the shared
// sound with the ring's lock of every member of the map, the ten marked among them, so each of the ten
// bursts through a wall it never touches (a Courtier who steps through an arch of vines is heard breaking
// mushrooms). The cure is not this file's: no file of src and none of the data is touched here.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: the sentence of l.150; the count of the marked rows is the plan's count of
//       the bodies that enter "in a way of their own"; every marked row names one sound, the same, whose own
//       row writes "names no entry sound".
//   (B) NOT IDLE: the map marks bodies; each is a card of a fight of the data; the shared sound is paired,
//       and a member the map does not mark keeps its line and is heard at its lock.
//   (C) ONE TEST A MARKED BODY (RED today for each): no line of the shared sound is keyed by its card, and
//       the lock of its ring, in every fight the data gives it, asks no shared sound.
//   (D) THE LINES of the shared sound are the unmarked members, each once: none more, none fewer.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (which sound is "shared"): the sound the marked rows of the map stand under (`cue_ids`), read
//       from the map, typed nowhere here. The sounds "from above" and "out of the ground" have no marked
//       member in the map, and are not read here.
//   PICK 2 (who is marked): a `member` row whose words hold the map's mark "[its own]"; its card is the
//       words before the land in brackets, as the maker of the pairing reads a member
//       (tests/sound/gen/pairing-gen.ts, `memberCards`).
//   PICK 3 (what "asks" is): what the game's own counter of the sound (SoundCounter) fires at the events
//       the rules send, the warning of the fight and then the lock of its ring, in the fight's own level.
//       Nothing is ridden: the land's four are held on the real loop in tests/lands/la7/own-entry.test.ts.
//
// NOT HELD, each said: the sounds of their own that the marked bodies do play at their entry keys (the six
// of land 7 that no number of the data names yet: row O3296; the five that have a number:
// tests/lands/la7/entry-key-sounds.test.ts); the takes of the shared sound by land; the lords.
//
// No number of the game is typed here: each is asked of the data, the plan or the map by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../src/data/index';
import { levelId } from '../../src/sim/contract/index';
import type { LevelId, SimEvent } from '../../src/sim/contract/index';
import { SoundCounter, pairing } from '../../src/sound/index';
import { data, start } from '../sim/integration/bed';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const ROOT = join(__dirname, '..', '..');
const PLAN = readFileSync(join(ROOT, 'game-plan', 'SOUND.md'), 'utf8');
const MAP_FILE = 'game-plan/sound/coverage.tsv';

/** The map's mark of a body that enters in a way of its own, and the kind of a row that names who uses a sound. */
const MARK = '[its own]';
const MEMBER = 'member';
/** The plan's sentence, and the words of the shared sound's own row. */
const RULE = 'A body that steps in over the ring, or through a thing it grew, plays no shared sound';
const ROW_WORDS = 'names no entry sound';
/** The role of a fight the sound sends by the lords' rows (src/sound/signals.ts). */
const LORD = 'lord';
/** One sound, one line: a count of the test's own, no number of the game. */
const ONCE = 1;
/** The tick of a made event: the test's own, no number of the game. */
const TICK = 0;

type Rows = Record<string, Record<string, string | number | null>>;

interface Member {
  /** The card: the row's words before the land in brackets (PICK 2). */
  card: string;
  cues: string[];
  marked: boolean;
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
  }));
})();

/** The marked bodies, and the sounds they stand under in the map (PICK 1). */
const OWN = MEMBERS.filter((m) => m.marked);
const SHARED = [...new Set(OWN.flatMap((m) => m.cues))];
/** The members of those sounds that the map does not mark. */
const THROUGH = MEMBERS.filter((m) => !m.marked && m.cues.some((cue) => SHARED.includes(cue)));

interface Where {
  level: LevelId;
  fight: number;
  card: string;
}
/** Every fight of the data that is no lord's. */
const FIGHTS: Where[] = data.tables.levels.flatMap((land) => land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f, fight) => ((f.row as { role?: string }).role === LORD ? [] : [{ level, fight, card: f.card }]));
}));

/** The shared sounds the game's counter fires at the lock of a fight's ring, after its warning (PICK 3). */
function atLock(w: Where): string[] {
  const counter = new SoundCounter({ ...start, level: w.level, firstRun: false });
  counter.begin();
  const warning: SimEvent = { type: 'bossWarning', fight: w.fight, card: w.card, tick: TICK };
  const lock: SimEvent = { type: 'ringLocked', fight: w.fight, tick: TICK };
  counter.event(warning);
  return counter.event(lock).filter((cue) => SHARED.includes(cue));
}
const nameOf = (w: Where): string => `${w.card}, ${w.level}, fight ${w.fight}`;

describe('the plan\'s words of a body that enters in a way of its own', () => {
  it('(A) the rule stands; the map marks as many bodies as the plan counts; they stand under one sound, whose row is for a body that names no entry sound', () => {
    expect(PLAN).toContain(RULE);
    expect(PLAN).toContain(`${OWN.length} in a way of their own`);
    expect(SHARED.length).toBe(ONCE);
    for (const m of OWN) expect(m.cues, m.card).toEqual(SHARED);
    for (const cue of SHARED) expect(String((soundCues as Rows)[cue]!['plays_when']), cue).toContain(ROW_WORDS);
  });
});

describe('the shared entry sound and the bodies the map marks as their own', () => {
  it('(B) not idle: the map marks bodies, each a card of a fight of the data; the shared sound is paired; a member the map does not mark keeps its line and is heard at its lock', () => {
    expect(OWN.length).toBeGreaterThan(0);
    expect(new Set(OWN.map((m) => m.card)).size).toBe(OWN.length);
    for (const m of OWN) expect(FIGHTS.filter((w) => w.card === m.card).length, m.card).toBeGreaterThan(0);
    expect(THROUGH.length).toBeGreaterThan(0);
    let heard = 0;
    for (const cue of SHARED) {
      const lines = pairing[cue] ?? [];
      expect(lines.length, cue).toBeGreaterThan(0);
      for (const m of THROUGH.filter((x) => x.cues.includes(cue))) {
        expect(lines.filter((line) => line.key === m.card).length, `${cue}: ${m.card}`).toBe(ONCE);
        for (const w of FIGHTS.filter((x) => x.card === m.card)) {
          expect(atLock(w), nameOf(w)).toContain(cue);
          heard += 1;
        }
      }
    }
    expect(heard).toBeGreaterThan(0);
  });

  it.each(OWN)('(C) $card enters in a way of its own: no line of the shared sound is keyed by its card, and the lock of its ring asks no shared sound', (m) => {
    const keyed = SHARED.flatMap((cue) => (pairing[cue] ?? []).filter((line) => line.key === m.card).map((line) => `${cue}: ${line.trigger} ${line.key}`));
    expect(keyed).toEqual([]);
    const fights = FIGHTS.filter((w) => w.card === m.card);
    expect(fights.length).toBeGreaterThan(0);
    const wrong = fights.filter((w) => atLock(w).length > 0).map((w) => `${nameOf(w)}: asked ${atLock(w).join(', ')}`);
    expect(wrong).toEqual([]);
  });

  it('(D) the lines of the shared sound are the unmarked members, each once: none more, none fewer', () => {
    for (const cue of SHARED) {
      const want = THROUGH.filter((m) => m.cues.includes(cue)).map((m) => m.card).sort();
      expect((pairing[cue] ?? []).map((line) => line.key).sort(), cue).toEqual(want);
    }
  });
});
