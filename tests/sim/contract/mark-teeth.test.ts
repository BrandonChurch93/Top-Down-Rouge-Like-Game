// One word more of a hazard's printed footprint, `teeth` (T52; the lead's row of Dec 6, 2026, 5:23 AM MT,
// ruled on the marks' painter's sheets, MARKS 47b: "a lane hazard may say that teeth stand in it while its
// tell runs (Castellan Vane's Pike Wall: rows of pale teeth from the gap outward behind the fill; the strike
// wears none). Owed: the word, its place and its bounds in the contract ..., red first, with the guard that
// no maker but a lord's writes it yet"; the painter's line of 5:24 AM MT). The plan's line is the Pike
// Wall's Tell (game-plan/ENEMIES-lords.md). Its MAKER writes it in Hazard.mark.kind; the contract writes it
// on no hazard. teethStrays names what a hazard that says the word breaks of its bounds; the bed asks it of
// every hazard of every ride (tests/sim/integration/bed.ts, stateFaults); a scan holds that no file of the
// rules but a lord's names the word.
// No number is typed: each is read from the data, the state or the plan's own lines.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  DANGER_MARK_KINDS, HAZARD_MARK_KINDS, NEUTRAL_MARK_KINDS, addHazard, hashState, isDangerMarkKind, isNeutralMarkKind, makeFixture, teethStrays,
} from '../../../src/sim/contract/index';
import type { BossFight, Hazard, HazardMark, HazardMarkKind, State } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** His body's radius: the half width and the reach of a lane that is only a mark here. */
const BODY = settingNumber('rider_body_radius_L');
/** The word as a maker writes it, the word the Pike Wall's rows said before it, and the list's last word (T50). */
const WORD = 'teeth';
const BEFORE = 'stampede';
const LAST = 'chevrons';
const DANGER: readonly string[] = DANGER_MARK_KINDS;
const NEUTRAL: readonly string[] = NEUTRAL_MARK_KINDS;
const WORDS: readonly string[] = HAZARD_MARK_KINDS;
/** The folders of the rules that may name the word: the contract, which cuts it, and the lords, who write it. */
const MAY_NAME = ['src/sim/contract/', 'src/sim/boss/lords/'] as const;

type MarkShape = HazardMark['shape'];

/** The lane's two forms, and two shapes that are no lane, each a body long and wide from the rider's place. */
function shapesAt(state: State): { box: MarkShape; capsule: MarkShape; circle: MarkShape; ring: MarkShape } {
  const at = state.rider.pos;
  return {
    box: { kind: 'box', x: at.x + BODY, y: at.y, hx: BODY, hy: 0, w: BODY },
    capsule: { kind: 'capsule', x0: at.x, y0: at.y, x1: at.x + BODY + BODY, y1: at.y, r: BODY },
    circle: { kind: 'circle', x: at.x, y: at.y, r: BODY },
    ring: { kind: 'ring', x: at.x, y: at.y, rInner: BODY, rOuter: BODY + BODY },
  };
}

/** A hazard in its tell with a mark of the word and the shape given, laid by the owner given. Its attack is one name under every word: the word is the mark's alone. */
function lay(state: State, word: string, shape: MarkShape, owner: Hazard['owner'] = 'boss'): Hazard {
  const f = makeFixture();
  const tick = state.clock.tick;
  const h = addHazard(state, {
    ownerId: -1, owner, attack: 'laid', class: 'Heavy', phase: 'tell', shape: shapesAt(state).capsule as Hazard['shape'],
    liveAt: tick + f.ctx.ticks(BODY), endAt: tick + f.ctx.ticks(BODY), once: true, own: {},
  });
  h.mark = { kind: word as HazardMarkKind, shape, from: tick };
  return h;
}

/** A fight about the rider's place: a lord's (its phases written, the data's count) or a boss's (none). */
function fightOf(state: State, lord: boolean): BossFight {
  const at = state.rider.pos;
  const fight: BossFight = {
    fight: 0, last: false, card: 'none', enemyId: -1, stage: 'fight', warningUntil: state.clock.tick,
    ring: { x: at.x, y: at.y, r: BODY, locked: true }, open: false, openUntil: 0, own: {},
  };
  if (lord) { fight.phases = settingNumber('lord_phases'); fight.phase = fight.phases; }
  return fight;
}

/** The comment that stands over a line of a file, as one run of words. */
function sentenceOver(file: string, line: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line \`${line}\` in ${file}`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The numbers of the plan's lines of a file that hold every one of these words. */
function planLines(file: string, ...words: string[]): number[] {
  return fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n')
    .map((text, i) => ({ text, line: i + 1 })).filter((row) => words.every((word) => row.text.includes(word))).map((row) => row.line);
}

/** Every .ts file under a folder of the tree, by its path from the root; the folders read are counted, so the walk has an end. */
function filesUnder(folder: string): string[] {
  const out: string[] = [];
  const open = [folder];
  for (let read = 0; read < open.length; read += 1) {
    for (const entry of fs.readdirSync(path.join(ROOT, open[read]!), { withFileTypes: true })) {
      const at = `${open[read]}/${entry.name}`;
      if (entry.isDirectory()) open.push(at);
      else if (entry.name.endsWith('.ts')) out.push(at);
    }
  }
  return out.sort();
}

/** True when a text names the word as a word of code: between two quotes of one kind. */
function namesWord(text: string): boolean {
  return ['\'', '"', '`'].some((quote) => text.includes(`${quote}${WORD}${quote}`));
}

describe('`teeth`: the word of a lane in whose tell teeth stand, written by its maker', () => {
  it('is a word of the rules\' list, once, among the danger families and not among the neutral ones', () => {
    expect(WORDS.filter((w) => w === WORD).length).toBe(1);
    expect([DANGER.includes(WORD), NEUTRAL.includes(WORD)]).toEqual([true, false]);
    expect([isDangerMarkKind(WORD as HazardMarkKind), isNeutralMarkKind(WORD as HazardMarkKind)]).toEqual([true, false]);
  });

  it('stands right behind `stampede`, the word it is written in place of, and the last word of the list stays the last', () => {
    expect(DANGER.indexOf(BEFORE)).toBeGreaterThan(-1);
    expect(DANGER.indexOf(WORD)).toBe(DANGER.indexOf(BEFORE) + [BEFORE].length);
    expect(DANGER[DANGER.length - 1]).toBe(LAST);
  });

  it('the word is state: a lane that says `stampede` and one that says `teeth` hash two ways', () => {
    const hashes = [BEFORE, WORD].map((word) => {
      const { state } = makeFixture();
      state.boss = fightOf(state, true);
      lay(state, word, shapesAt(state).box);
      return hashState(state);
    });
    expect(new Set(hashes).size).toBe(hashes.length);
  });

  it('the sentence beside the list names the plan\'s line, what the word says, the way the teeth run, who writes it and its bounds', () => {
    const said = sentenceOver('src/sim/contract/types.ts', 'export const DANGER_MARK_KINDS = ');
    const line = planLines('game-plan/ENEMIES-lords.md', 'Stampede lane silhouette in two segments', 'short iron teeth ticking upward inside it');
    expect(line.length, 'the plan\'s line of the Pike Wall\'s tell').toBe(1);
    expect(said).toContain(`game-plan/ENEMIES-lords.md l.${line[0]}`);
    for (const bound of [
      '\'teeth\': a lane in whose tell teeth stand',
      'short iron teeth ticking upward inside it',
      'It says the dress of the TELL and neither a count nor a look',
      'from its first end (a box\'s middle less its half vector, a capsule\'s x0, y0) to its far end',
      'The strike wears none',
      'Its MAKER writes it in place of the lane\'s own word (\'stampede\' on the Pike Wall\'s two rows)',
      'a lane without it is the lane it was',
      'the mark\'s shape is a lane, a box or a capsule',
      'Hazard.owner \'boss\'',
      'in a lord\'s fight (BossFight.phases written)',
      'No maker but a lord\'s writes it yet',
      'teethStrays',
      'WRITER of \'teeth\':',
    ]) expect(said, bound).toContain(bound);
  });
});

describe('teethStrays: what a hazard that says `teeth` breaks of the word\'s bounds', () => {
  it('a lord\'s lane, its mark a box, breaks nothing', () => {
    const { state } = makeFixture();
    expect(teethStrays(lay(state, WORD, shapesAt(state).box), fightOf(state, true))).toEqual([]);
  });

  it('a lord\'s lane, its mark a capsule, breaks nothing', () => {
    const { state } = makeFixture();
    expect(teethStrays(lay(state, WORD, shapesAt(state).capsule), fightOf(state, true))).toEqual([]);
  });

  it('the word stays through the strike: the same lane on a live tick breaks nothing', () => {
    const { state } = makeFixture();
    const h = lay(state, WORD, shapesAt(state).box);
    h.phase = 'live';
    expect(teethStrays(h, fightOf(state, true))).toEqual([]);
  });

  it.each(['circle', 'ring'] as const)('a mark whose shape is a %s is named: no lane', (kind) => {
    const { state } = makeFixture();
    const faults = teethStrays(lay(state, WORD, shapesAt(state)[kind]), fightOf(state, true));
    expect(faults.length).toBe([kind].length);
    expect(faults[0]).toContain(kind);
    expect(faults[0]).toContain('lane');
  });

  it('a lane that is not the boss module\'s is named, even in a lord\'s fight: no maker but a lord\'s', () => {
    const { state } = makeFixture();
    const owner = 'enemies';
    const faults = teethStrays(lay(state, WORD, shapesAt(state).box, owner), fightOf(state, true));
    expect(faults.length).toBe([owner].length);
    expect(faults[0]).toContain(owner);
    expect(faults[0]).toContain('lord');
  });

  it('a lane of the boss module with no fight standing is named', () => {
    const { state } = makeFixture();
    const faults = teethStrays(lay(state, WORD, shapesAt(state).box), null);
    expect(faults.length).toBe([null].length);
    expect(faults[0]).toContain('lord');
  });

  it('a lane of the boss module in a fight that is no lord\'s (no phases written) is named', () => {
    const { state } = makeFixture();
    const faults = teethStrays(lay(state, WORD, shapesAt(state).box), fightOf(state, false));
    expect(faults.length).toBe([false].length);
    expect(faults[0]).toContain('lord');
  });

  it('a hazard of another word, or of no mark, breaks nothing wherever it stands', () => {
    const { state } = makeFixture();
    const other = WORDS.filter((w) => w !== WORD);
    expect(other.length).toBeGreaterThan(0);
    for (const word of other) expect([word, teethStrays(lay(state, word, shapesAt(state).circle, 'enemies'), null)]).toEqual([word, []]);
    const bare = lay(state, WORD, shapesAt(state).circle, 'enemies');
    delete bare.mark;
    expect(teethStrays(bare, null)).toEqual([]);
  });
});

describe('the guard: no maker but a lord\'s names the word', () => {
  it('the reading bites: a line that writes the word is named, by any of the three quotes, and a line that says it in plain words is not', () => {
    expect(['\'', '"', '`'].map((q) => namesWord(`mark: { kind: ${q}${WORD}${q} }`))).toEqual([true, true, true]);
    expect(namesWord(`// W4 ${WORD} and tightened tail`)).toBe(false);
    expect(namesWord(`mark: { kind: '${BEFORE}' }`)).toBe(false);
  });

  it('the contract names it, and no file of src/sim outside the contract\'s folder and the lords\' does', () => {
    const files = filesUnder('src/sim');
    expect(files.length).toBeGreaterThan(0);
    const naming = files.filter((file) => namesWord(fs.readFileSync(path.join(ROOT, file), 'utf8')));
    expect(naming).toContain('src/sim/contract/types.ts');
    expect(naming.filter((file) => !MAY_NAME.some((folder) => file.startsWith(folder)))).toEqual([]);
  });

  it('the bed asks the rule of every hazard of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/for \(const hazard of state\.hazards\) for \(const fault of teethStrays\(hazard, state\.boss\)\)/);
  });
});
