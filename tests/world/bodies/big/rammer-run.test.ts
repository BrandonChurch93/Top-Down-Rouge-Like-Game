// THE REGULAR BATTERING RAMMER'S RUN IS HIS RAM'S STRIKE (row R100 of kit/REQUESTS.md, this seat's of Dec 4, 2026: "a
// body's item says that the body runs, apart from its walk, so that a painter can lay a run's keys"; the contract
// builder's answer of Dec 11, 2026, 1:44 AM MT: "no new key is needed; the item already tells it ... a Battering
// Rammer runs only in the strike of its Ram. His item says `state` 'strike' with `card` 'Ram, Telegraphed Charger'
// ... `state` absent or 'move' is the walk; 'tell' and 'recover', he stands. Lay the run's keys by the two words
// together and by no speed: the item tells none").
// His keys are this seat's (assets-src/body-la1-battering-rammer/); his line and the painter that plays them are the
// bodies builder's (src/world/bodies/index.ts, regular.ts, clip.ts), read here and never written. The plan gives his
// run no clip of its own: his card's `Frames to draw: 3 / 3 / 3` (game-plan/ENEMIES-behaviours.md l.208), the strike's
// three "S1 kicks loose ground behind the heels, S2 stretches weight behind the leading edge, S3 drops its rear limbs
// to brake" (l.207). What is held: that the two words alone lay those three keys through the whole run, each in its
// turn, whatever speed the item says or does not say; that no key of the walk shows in the run; and that he shows no
// key of the walk in his tell and his recovery (he stands). No number of the game is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { SHADOW_FRAME, regularBody, regularPainter } from '../../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from '../limit';
import { withWord } from '../made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const B = { id: 'enemy_la1_battering_rammer', part: 'body-la1-battering-rammer', card: 'Ram, Telegraphed Charger' } as const;
/** The lead's own word for a weak tell (Dec 5, 2026, 2:15 AM MT: "a tell that passes in 4 steps is weak whatever is painted"), held here of a run's key too: the test's, no number of the game. */
const WEAK_STEPS = 4;
/** Speeds an item may say in L a second, and none: the test's own, to show that none of them changes the key. */
const SPEEDS: readonly (number | undefined)[] = [undefined, 0, 1, 5];

interface Part { edge?: string; frames: { name: string }[]; looks: { sets: Record<string, string[]> }[] }
const part = JSON.parse(readFileSync(`assets-src/${B.part}/part.json`, 'utf8')) as Part;
const named = new Set(part.frames.map((f) => `${B.part}/${f.name}`));
const book: FrameBook = (name) => (name === SHADOW_FRAME ? { wL: 1, hL: 1, ax: 1 / 2, ay: 1 / 2 } : named.has(name) ? { wL: 1, hL: 1, ax: 1 / 2, ay: 1, ...(part.edge === 'baked' ? { baked: true as const } : {}) } : null);
const item = (over: Record<string, unknown> = {}): WorldItem =>
  ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: B.id, form: 'regular', t: 0, value: 1, flags: 0, ...over }) as unknown as WorldItem;

const body = regularBody(B.id, B.part);
const paint = regularPainter(body, book);
const a = body.clips.attacks.get(B.card)!;
/** The body's keys the painter lays for an item at a tick: `<clip>-<n>` (no shadow, no flash, no edge). */
function keysAt(over: Record<string, unknown>, now: number): string[] {
  const laid: string[] = [];
  paint(item(over), withWord({ now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame: string) => { laid.push(frame); } } as unknown as WorldSink));
  return laid.filter((f) => f.startsWith(`${B.part}/`) && /\/[a-z]+-\d+$/.test(f) && !f.includes('/edge-') && !f.includes('/flash-')).map((f) => f.slice(B.part.length + 1));
}
/** A state of his card from its first tick to its last, one key a tick: the keys' names in order. */
function through(state: 'tell' | 'strike' | 'recover', ticks: number, speed: number | undefined): string[] {
  const out: string[] = [];
  for (let now = 0; now < ticks; now++) {
    const keys = keysAt({ state, stateSince: 0, until: ticks, card: B.card, ...(speed === undefined ? {} : { speed }) }, now);
    expect(keys).toHaveLength(1);
    out.push(keys[0]!);
  }
  return out;
}

describe('the regular Battering Rammer\'s run (R100): the strike of his Ram, by `state` and `card` and by no speed', () => {
  const strike = part.looks[0]!.sets.strike!;

  it('lays his three strike keys through the whole run, each in its turn from the first, none shorter than a weak key', () => {
    const run = through('strike', a.times.strike, undefined);
    expect(run[0]).toBe(strike[0]);
    expect(run[run.length - 1]).toBe(strike[strike.length - 1]);
    // each key once, in the part's order, with no way back
    expect(run.filter((k, i) => i === 0 || k !== run[i - 1])).toEqual(strike);
    for (const k of strike) expect(run.filter((x) => x === k).length).toBeGreaterThan(WEAK_STEPS);
    if (process.env.BODIES_SAY) console.log(`MEASURED the regular Battering Rammer's run: ${a.times.strike} steps; ${strike.map((k) => `${k} ${run.filter((x) => x === k).length} steps`).join(', ')}`);
  });

  it('lays the same key at every step whatever speed the item says, and where it says none', () => {
    const none = through('strike', a.times.strike, undefined);
    for (const speed of SPEEDS) expect(through('strike', a.times.strike, speed)).toEqual(none);
  });

  it('shows no key of his walk in the run, and none in his tell and his recovery: there he stands', () => {
    for (const speed of SPEEDS) {
      expect(new Set(through('tell', a.times.tell, speed).map((k) => k.replace(/-\d+$/, '')))).toEqual(new Set(['windup']));
      expect(new Set(through('strike', a.times.strike, speed).map((k) => k.replace(/-\d+$/, '')))).toEqual(new Set(['strike']));
      expect(new Set(through('recover', a.times.recovery, speed).map((k) => k.replace(/-\d+$/, '')))).toEqual(new Set(['recovery']));
    }
  });

  it('walks where the item says no state or `move`: the walk\'s keys, not the run\'s', () => {
    for (const over of [{}, { state: 'move' }]) {
      const walk = new Set<string>();
      for (let now = 0; now < Math.ceil(body.clips.move.ticks); now++) for (const k of keysAt(over, now)) walk.add(k.replace(/-\d+$/, ''));
      expect(walk).toEqual(new Set(['move']));
    }
  });
});
