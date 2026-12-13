// THE WORD NO SCENE READS: a false figure's `until` (row O3072; the lead's cm262 (2) of Dec 13, 2026, 11:52 AM
// MT: "KEPT AS BUILT, NO CURE ... ONE test alone that holds the condition itself, that no file under
// src/scenes reads that word; red in its own words the day a reader is built, and saying there what is owed
// then (the cure, with the stored rides renewed in the same round). How it holds it is your pick.").
//
// THE WORD: BossFigure.until (src/sim/contract/types.ts: "`since` and `until` its first tick and the tick it
// ends"), written for each of the Gloaming Queen's copies by src/sim/boss/lords/queen.ts, showFigures.
// THE FINDING IT STANDS ON (work/reports/land-7.md, LAND-7 34, "FINDING, not cured"): on the first tick of
// G8's open recovery each copy's `until` among the fight's figures still says the plain recovery's end; the
// tick after it says the open recovery's. One tick the word is late. The plan gives a copy no end a player
// reads (game-plan/ENEMIES-lords.md l.576 "No floor art, shadow decal, impact cue or sound comes from either
// copy"), and src/scenes/level/row-figures.ts says in its own pick (4) that the picture's item carries no
// tick and no word of the figure. So no player sees the late tick, as long as nothing under src/scenes reads
// the word. That "as long as" is what this file holds.
//
// HOW IT IS HELD. PICK (cm262 (2) leaves the way to this seat; no line of the plan settles it; to undo: this
// file is deleted, nothing else moves):
//  (a) A TRAP ON THE WORD. In a made state every false figure of the fight is a Proxy that counts each read
//      of each of its keys by name. The scene's model is run over that state as a picture is made: its tick,
//      then its list at each share of a step. The reads of `until` are looked for at none. A copy of a whole
//      figure reads every key and so counts: the trap cannot follow a copy.
//  (b) THE TEXT OF THE DOOR (the scene builder's way, his mail of Dec 13, 2026, 11:59 AM MT: "Scan instead
//      every file under src/scenes that names either word, and ask that none reads until; then a new reader
//      of mine is held by the condition itself"): every file under src/scenes that names lordFiguresOf or
//      BossFigure holds the word `until` in no line of code, comments taken off. ONE file is left out by
//      name, src/scenes/level/model.ts: it names the door and holds the `until` of other bags (a weapon's
//      shape, a roll, a ground), so its text cannot say it; the trap of (a) rides it instead. It must itself
//      name the door, else the trap rides a file that is the door no more.
//  THE TRAP'S OWN TEETH, in the same test: the scene read the SAME objects (their `x` is read and each is laid
//  in the picture at its place), and the trap counts the test's own read of `until`.
//
// NOT HELD, and said here so that nobody takes it for held: a read of state.boss.figures in a file that names
// neither word of the door, on a road the model's tick and list do not ride (a dev page's own script, a
// painter handed the state by a cast); a read in model.ts on a road its tick and its list do not ride. A
// read of a row's figures (Hazard.figures) is another key and another type and is not looked at. The comments
// are taken off by a plain rule (from `//` to the line's end, from `/*` to `*/`), so a `//` inside a string
// hides the rest of its line and a `/*` inside one hides the text to the next `*/`.
//
// Every number is read from the made state; the shares of a step and the made figure's life of one tick are
// the test's own. No number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { BossFigure, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf } from '../../scenes/level/run';
import { LA7_READ_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const SCENES = join(ROOT, 'src', 'scenes');
/** The shares of a step at which the picture is asked: the test's own. */
const SHARES = [0, 1 / 2, 1] as const;
/** How long the made figure lives, in ticks: the test's own. */
const LIFE = 1;
/** The test's own word for which figure it is (the scene reads none of it). */
const WORD = 'a trapped copy of the test';
/** The one file of the door whose text cannot say it (it holds the `until` of other bags): the trap rides it. */
const TRAP_RIDES = 'src/scenes/level/model.ts';
const DOOR_NAMES = /\b(?:lordFiguresOf|BossFigure)\b/;
const THE_WORD = /\buntil\b/;

/** What is owed the day this file turns red (the lead's cm262 (2)). */
const OWED =
  'ROW O3072 IS OPEN AGAIN: a file under src/scenes reads a false figure\'s `until`. That word is one tick late on the first tick of the Queen\'s G8 open recovery '
  + '(work/reports/land-7.md, LAND-7 34), and it was kept as built only because no scene read it. OWED NOW, in one round: the cure in src/sim/boss/lords/queen.ts '
  + '(a failing test first), with the stored rides renewed in the same round, since the cure moves the state on that tick.';
const IN_THE_TEXT =
  'A file under src/scenes that names lordFiguresOf or BossFigure holds the word `until` in a line of code. If it is a false figure\'s: ' + OWED
  + ' If it is the `until` of another bag: put that file\'s road under the trap of this test and leave it out here by name, as src/scenes/level/model.ts is.';
const NO_DOOR =
  'src/scenes/level/model.ts names neither lordFiguresOf nor BossFigure any more: the trap of this test rides a file that is the door of the false figures no more. '
  + 'Find where the scene reads BossFight.figures now and lay the trap there.';

interface Trapped { figure: BossFigure; plain: BossFigure; reads: Map<string, number> }

/** A figure whose every read is counted by the key's name. */
function trapped(plain: BossFigure): Trapped {
  const reads = new Map<string, number>();
  const figure = new Proxy(plain, {
    get(target, key, receiver): unknown {
      if (typeof key === 'string') reads.set(key, (reads.get(key) ?? 0) + 1);
      return Reflect.get(target, key, receiver);
    },
  });
  return { figure, plain, reads };
}

const readsOf = (t: Trapped, key: keyof BossFigure): number => t.reads.get(key) ?? 0;

interface Made { state: State; model: SceneModel; traps: Trapped[] }
let painted: { look: string; form: string }[] = [];

afterEach(() => {
  for (const p of painted) unregister('enemy', p.look, p.form);
  painted = [];
});

/**
 * The dev scene's fight (as tests/scenes/level/lord-figures.test.ts makes it) with ONE trapped figure of the
 * lord's own body at the lord's own place, facing as the rider does, living from the state's tick for LIFE; its
 * id the next after the bodies'; a painter named for its look so that the scene lays it.
 */
function made(): Made {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE).state;
  const fight = state.boss;
  if (!fight) throw new Error('the demo scene has no fight');
  const lord = state.enemies.find((e) => e.id === fight.enemyId);
  if (!lord) throw new Error('the demo scene has no body of the fight');
  state.hazards = [];
  const tick = state.clock.tick;
  const next = state.enemies.reduce((n, e) => Math.max(n, e.id), 0) + 1;
  const traps = [trapped({ id: next, kind: WORD, body: lord.body, x: lord.pos.x, y: lord.pos.y, facing: state.rider.facing, since: tick, until: tick + LIFE })];
  fight.figures = traps.map((t) => t.figure);
  const look = bodyLook(lord.body).id;
  register('enemy', look, lord.form, (it, s) => { s.add('disc', it.x, it.y, it.size, it.size, 0, 0xffffff, 1); });
  painted.push({ look, form: lord.form });
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, traps };
}

/** A file's text without its comments: from `//` to the line's end, from `/*` to `*\/`. */
const codeOf = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

/** Every file under a folder, by its path from the repo's root, with `/` between its parts. */
function filesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const at = join(dir, e.name);
    if (e.isDirectory()) out.push(...filesUnder(at));
    else if (e.isFile()) out.push(relative(ROOT, at).split(sep).join('/'));
  }
  return out.sort();
}

describe('no file under src/scenes reads a false figure\'s `until` (row O3072; the lead\'s cm262 (2); the Queen\'s copies)', () => {
  it('the scene\'s model, run over a fight whose figures count their reads, lays each figure and reads its `until` not once', () => {
    const m = made();
    const lists: (readonly DrawItem[])[] = SHARES.map((share) => m.model.list(m.state, share));
    expect(m.traps.length).toBeGreaterThan(0);
    for (const t of m.traps) {
      // THE WORD: read by nothing of the scene, on its tick and at every share of a step.
      expect(readsOf(t, 'until'), OWED).toBe(0);
      // THE TRAP'S OWN TEETH: the scene read THIS object and laid it, and the trap counts a read of the word.
      expect(readsOf(t, 'x'), 'the scene read the trapped figure itself').toBeGreaterThan(0);
      for (const list of lists) {
        expect(list.filter((o) => o.kind === 'enemy' && o.pale !== undefined && o.x === t.plain.x && o.y === t.plain.y).length, 'the trapped figure is laid in the picture, once').toBe(1);
      }
      const before = readsOf(t, 'until');
      expect(t.figure.until).toBe(t.plain.until);
      expect(readsOf(t, 'until'), 'the trap counts a read of the word').toBe(before + 1);
    }
  }, LA7_READ_MS);

  it('every file under src/scenes that names the door of a false figure (lordFiguresOf, BossFigure) holds the word `until` in no line of code; model.ts alone is left to the trap', () => {
    // THE CLAUSE'S OWN TEETH: the word is seen in a line of code and not in a comment.
    expect(THE_WORD.test(codeOf('const end = f.until;'))).toBe(true);
    expect(THE_WORD.test(codeOf('const at = f.x; // not its until\n/* nor\n its until */ const y = f.y;'))).toBe(false);
    const naming = filesUnder(SCENES).filter((f) => DOOR_NAMES.test(readFileSync(join(ROOT, f), 'utf8')));
    expect(naming, NO_DOOR).toContain(TRAP_RIDES);
    const byText = naming.filter((f) => f !== TRAP_RIDES);
    expect(byText.length).toBeGreaterThan(0);
    expect(byText.filter((f) => THE_WORD.test(codeOf(readFileSync(join(ROOT, f), 'utf8')))), IN_THE_TEXT).toEqual([]);
  }, LA7_READ_MS);
});
