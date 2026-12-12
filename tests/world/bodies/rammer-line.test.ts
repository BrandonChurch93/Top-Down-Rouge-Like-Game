// THE REGULAR BATTERING RAMMER'S LINE OF THE REGISTER (the lead's order of Dec 5, 2026, 3:44 AM MT: "the regular
// Battering Rammer is packed (81 frames) and still a disc: with the giants' painter by one mail settle whose line is
// missing; whoever's file it is builds it red first for T47"; settled with the giants' painter at 3:52 AM MT: the
// missing line is one row of PAINTED in src/world/bodies/index.ts, this folder's, beside the Ogre-Knight's). He is
// painted by the giants' painter (assets-src/body-la1-battering-rammer/: its folder, read here, never written but
// for top.json, by its yes); his line, and the painter that plays his keys, are this folder's. Until the line stands
// the game draws the scene's stand-in for him.
// What is held: his line, for the pack of his land, as a regular, on his own part; the Heavy row of the size table by
// his roster Size and his one card by the data; the Heavy column of the clip table against his keys as they are cut;
// that the painter, through every clip the rules can put him in, asks no frame his part.json does not name and every
// plain and outline frame of it; and the hold of his tell. No number of the game is typed here.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { num } from '../../../src/sim/enemies/reads';
import { PAINTED, bodyLines, deathBoxL } from '../../../src/world/bodies/index';
import { bodyOfPlan, codeMotionOfRegular, drawnLengthL, heavyClipTable, stepHz } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME, regularBody, regularPainter } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';
import { flashNameOf, withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const B = { id: 'enemy_la1_battering_rammer', part: 'body-la1-battering-rammer', name: 'Battering Rammer', role: 'Telegraphed Charger', className: 'Medium', gait: 'Walk', card: 'Ram, Telegraphed Charger' } as const;
const HEAVY = 'Heavy';
/** The lead's own word for a weak tell (Dec 5, 2026, 2:15 AM MT: "a tell that passes in 4 steps is weak whatever is painted"): the test's, no number of the game. */
const WEAK_STEPS = 4;

interface Part { part: string; pack: string; size: { px: number; L: number }; anchor: [number, number]; edge?: string; frames: { name: string; file: string }[]; looks: { kind: string; look: string; form: string; sets: Record<string, string[]> }[] }
const partOf = (): Part => JSON.parse(readFileSync(`assets-src/${B.part}/part.json`, 'utf8')) as Part;
/**
 * THE BAKED EDGE (the lead's ruling of Dec 6, 2026, 12:49 AM MT; assets-src/body-common/bake.py; the giants painter's
 * bake of b35ebd5a): the pack says the part's word of every frame of the part (src/world/sheets/pack.ts), and so does
 * a book of this file, as tests/world/bodies/sapper.test.ts's does. Read from part.json, never typed here.
 */
const said = (): { baked?: true } => (partOf().edge === 'baked' ? { baked: true } : {});
/** How many keys of each clip stand cut in his folder (`<clip>-<n>.png`). */
function cut(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const f of readdirSync(`assets-src/${B.part}/keys`)) {
    const m = /^([a-z]+)-\d+\.png$/.exec(f);
    if (m) out[m[1]!] = (out[m[1]!] ?? 0) + 1;
  }
  return out;
}
const item = (over: Record<string, unknown> = {}): WorldItem =>
  ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: B.id, form: 'regular', t: 0, value: 1, flags: 0, ...over }) as unknown as WorldItem;
/** A frame of his part the draw makes and no pack need hold (flash.ts): the guard of flash-out.test.ts holds that these leave part.json; not this test's. */
const makeable = (name: string): boolean => name.startsWith('flash-');

describe('the Battering Rammer\'s line of the register', () => {
  it('is named for the pack of his land, in the three forms a regular comes in, on his own part', () => {
    // his tougher form is the first further picture of the form `regular` (the giants' painter's part, f98d68dc; tougher.test.ts holds it against the packs)
    expect(PAINTED.filter((b) => b.id === B.id)).toEqual([{ id: B.id, pack: 'la1', part: B.part, forms: ['regular', 'event', 'helper'], further: [{ part: `${B.part}-tougher`, forms: ['regular'] }] }]);
    expect(bodyLines().filter((l) => l.look === B.id).map((l) => [l.pack, l.form])).toEqual([['la1', 'regular'], ['la1', 'event'], ['la1', 'helper']]);
  });

  it('stands on the part his painter names for that look, that form and that pack', () => {
    const part = partOf();
    expect(part.part).toBe(B.part);
    expect(part.pack).toBe(PAINTED.find((b) => b.id === B.id)?.pack);
    expect(part.looks.map((l) => [l.kind, l.look, l.form])).toEqual([['enemy', B.id, 'regular']]);
  });
});

describe('the Battering Rammer\'s body', () => {
  const plan = bodyOfPlan(B.id);
  const body = regularBody(B.id, B.part);
  const t = heavyClipTable();

  it('has his role, his class, his gait, the Heavy row of the size table by his roster Size, and his one card by the data', () => {
    expect(plan).toMatchObject({ name: B.name, role: B.role, className: B.className, gait: B.gait, heavy: true, drawnClass: HEAVY, cards: [B.card] });
  });

  it('is drawn at the Heavy row\'s length, as his part is cut for', () => {
    expect(body.drawnL).toBe(drawnLengthL(HEAVY));
    expect(partOf().size.L).toBe(body.drawnL);
    expect(body.elite).toBe(false);
  });

  it('plays the Heavy column of the clip table, whose counts are his keys as they are cut, his walk at his own gait\'s rate', () => {
    expect({ move: t.moveKeys, idle: t.idleKeys, arrival: t.arrivalKeys, windup: t.tellKeys, strike: t.strikeKeys, recovery: t.recoveryKeys, hit: t.hitKeys, death: t.deathKeys }).toEqual(cut());
    const sets = partOf().looks[0]!.sets;
    expect(Object.fromEntries(Object.entries(sets).map(([clip, keys]) => [clip, keys.length]))).toEqual(cut());
    expect(body.clips.move.ticks).toBeCloseTo((t.moveKeys * stepHz()) / t.movePoseRate[B.gait]!, 9);
    expect(body.clips.planted).toBe(true);
  });

  it('times his card by the seconds the rules run it by', () => {
    const a = body.clips.attacks.get(B.card)!;
    expect([...body.clips.attacks.keys()]).toEqual([B.card]);
    expect([a.times.tell, a.times.strike, a.times.recovery]).toEqual((['tell_s', 'strike_s', 'recovery_s'] as const).map((name) => ticksOf(num(B.card, name))));
    expect(a.strike.starts.length).toBe(t.strikeKeys);
    expect(a.recovery.starts.length).toBe(t.recoveryKeys);
  });

  it('asks, through every clip the rules can put him in, only frames his part.json names, and every plain and outline frame of it', () => {
    const part = partOf();
    const named = new Set(part.frames.map((f) => `${B.part}/${f.name}`));
    const asked = new Set<string>();
    const missing = new Set<string>();
    // a book that knows the part's frames alone: what it is asked and does not hold is written down
    const book: FrameBook = (name) => {
      if (name === SHADOW_FRAME) return { wL: 1, hL: 1, ax: 1 / 2, ay: 1 / 2 };
      // what is not this part's (the common ice's pieces, asked to know whether they stand) is not held here
      if (!name.startsWith(`${B.part}/`)) return null;
      if (!named.has(name)) { missing.add(name); return null; }
      asked.add(name);
      return { wL: 1, hL: 1, ax: 1 / 2, ay: 1, ...said() };
    };
    const paint = regularPainter(body, book);
    const laid: string[] = [];
    const sinkAt = (now: number): WorldSink => withWord({ now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame) => { laid.push(frame); } });
    const a = body.clips.attacks.get(B.card)!;
    const c = body.clips;
    // the walk and the idle, each through its whole loop
    for (let now = 0; now < Math.ceil(c.move.ticks); now++) paint(item(), sinkAt(now));
    for (let now = 0; now < Math.ceil(c.idle.ticks); now++) paint(item({ speed: 0 }), sinkAt(now));
    // the card's three parts, each from its first tick to its last (R7: state, until, card)
    for (const [state, ticks] of [['tell', a.times.tell], ['strike', a.times.strike], ['recover', a.times.recovery]] as const) {
      for (let now = 0; now < ticks; now++) paint(item({ state, until: ticks, card: B.card }), sinkAt(now));
    }
    // a hit, under the flash; the arrival and the death by their own times
    for (let now = 0; now < c.hit.ticks; now++) paint(item({ flags: FLAG.flash, hitAt: 0 }), sinkAt(now));
    for (let now = 0; now < c.arrival.ticks; now++) paint(item({ since: 0 }), sinkAt(now));
    for (let now = 0; now <= c.death.ticks; now++) paint(item({ deadAt: 0 }), sinkAt(now));
    expect([...missing]).toEqual([]);
    // a baked part is ONE picture a draw: no `edge-` frame is laid, and its part.json names none
    if (part.edge === 'baked') expect([laid.filter((f) => f.includes('/edge-')), [...named].filter((n) => n.includes('/edge-'))]).toEqual([[], []]);
    // every plain and outline frame the part names for the pack is asked at least once: no key lies in the pack unread
    expect([...named].filter((n) => !asked.has(n) && !makeable(n.slice(B.part.length + 1)))).toEqual([]);
    // and a hit's flash is made at the draw from the plain frame (flash.ts): written down under its flash name, never asked of the book
    expect([...asked].filter((n) => makeable(n.slice(B.part.length + 1)))).toEqual([]);
    expect(laid).toContain(flashNameOf(`${B.part}/hit-1`));
  });

  // THE TELL'S HOLD (the lead, Dec 5, 2026, 2:15 AM MT; game-plan/ENEMIES-animation.md l.46 to l.48: "The last key, the
  // wound-up pose the rider reads the strike from, is reached at 0.8 T and held to T"; game-plan/ENEMIES-behaviours.md
  // l.207: "W3 holds a taut line, no creeping"). MEASURED by the painter itself, a step of the rules at a time.
  it('shows a key of his wind-up at every step of the tell, the first at its first step, the last held from the plan\'s share of it to the charge', () => {
    const named = new Set(partOf().frames.map((f) => `${B.part}/${f.name}`));
    const book: FrameBook = (name) => (name === SHADOW_FRAME ? { wL: 1, hL: 1, ax: 1 / 2, ay: 1 / 2 } : named.has(name) ? { wL: 1, hL: 1, ax: 1 / 2, ay: 1, ...said() } : null);
    const paint = regularPainter(body, book);
    const a = body.clips.attacks.get(B.card)!;
    const m = codeMotionOfRegular();
    const keys = t.tellKeys;
    const steps: number[] = [];
    for (let now = 0; now < a.times.tell; now++) {
      const laid: string[] = [];
      paint(item({ state: 'tell', until: a.times.tell, card: B.card }), withWord({ now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame) => { laid.push(frame); } }));
      const whole = laid.filter((f) => /\/[a-z]+-\d+$/.test(f) && !f.includes('/edge-') && !f.includes('/flash-'));
      expect(whole.map((f) => f.replace(/-\d+$/, ''))).toEqual([`${B.part}/windup`]);
      steps.push(Number(/-(\d+)$/.exec(whole[0]!)![1]));
    }
    const held = (k: number): number => steps.filter((s) => s === k).length;
    expect(steps[0]).toBe(1);
    expect(steps).toEqual([...steps].sort((x, y) => x - y));
    expect(new Set(steps).size).toBe(keys);
    const reached = Math.ceil(m.tellLastKeyShare * a.times.tell);
    expect(steps.indexOf(keys)).toBe(reached);
    expect(held(keys)).toBe(a.times.tell - reached);
    expect(Math.abs(held(keys) / stepHz() - (1 - m.tellLastKeyShare) * num(B.card, 'tell_s'))).toBeLessThan(1 / stepHz());
    expect(held(keys)).toBeGreaterThan(WEAK_STEPS);
    if (process.env.BODIES_SAY) console.log(`MEASURED ${B.name}, "${B.card}": the tell ${a.times.tell} steps (${num(B.card, 'tell_s')} s at ${stepHz()} steps a second); ${Array.from({ length: keys }, (_, k) => `W${k + 1} ${held(k + 1)} steps (${(held(k + 1) / stepHz()).toFixed(3)} s)`).join(', ')}; W${keys} reached at step ${reached}`);
  });

  it('says the box of his death, once his frames stand', () => {
    const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 1 / 2, ay: 1 });
    const box = deathBoxL(B.id, 'regular', every);
    expect(box).not.toBeNull();
    expect(box!.ticks).toBe(body.clips.death.ticks);
  });
});
