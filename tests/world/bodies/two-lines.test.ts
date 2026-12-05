// THE BRIGAND CROSSBOWMAN'S AND THE WARHORN HERALD'S LINES OF THE REGISTER (the mapper's row O1183; the lead's
// word of Dec 5, 2026, 12:18 AM MT: "both lines of src/world/bodies/index.ts red first as one rev; the knights
// painter turns its two part.json.offer into part.json with no makeable flash frame named"). Both bodies are
// painted by the knight's painter (assets-src/body-la1-brigand-crossbowman/, assets-src/body-la1-warhorn-herald/:
// its folders, read here, never written); their lines, and the painter that plays their keys, are this folder's.
// Until the lines stand the game draws the scene's stand-in for both (first met at Level 2 and at Level 4:
// game-plan/ENEMIES-rosters.md, Land 1, 4. Brigand Crossbowman and 6. Warhorn Herald).
// What is held: the line of each, for the pack of its land, as a regular, on its own part; its row of the size
// table and its card by the data; the regular's column of the clip table against the keys as they are cut; and
// that the painter, through every clip the rules can put the body in, asks no frame its part.json does not name.
// No number of the game is typed here.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { num } from '../../../src/sim/enemies/reads';
import { PAINTED, bodyLines, deathBoxL } from '../../../src/world/bodies/index';
import { bodyOfPlan, drawnLengthL, regularClipTable } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME, regularBody, regularPainter } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';
import { flashNameOf, withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const TWO = [
  { id: 'enemy_la1_brigand_crossbowman', part: 'body-la1-brigand-crossbowman', name: 'Brigand Crossbowman', role: 'Skirmisher', className: 'Light', card: 'Single Bolt, Skirmisher' },
  { id: 'enemy_la1_warhorn_herald', part: 'body-la1-warhorn-herald', name: 'Warhorn Herald', role: 'War Banner', className: 'Medium', card: 'Rally, War Banner' },
] as const;

interface Part { part: string; pack: string; size: { px: number; L: number }; anchor: [number, number]; frames: { name: string; file: string }[]; looks: { kind: string; look: string; form: string; sets: Record<string, string[]> }[] }
const partOf = (part: string): Part => JSON.parse(readFileSync(`assets-src/${part}/part.json`, 'utf8')) as Part;
/** How many keys of each clip stand cut in a part's folder (`<clip>-<n>.png`). */
function cut(part: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const f of readdirSync(`assets-src/${part}/keys`)) {
    const m = /^([a-z]+)-\d+\.png$/.exec(f);
    if (m) out[m[1]!] = (out[m[1]!] ?? 0) + 1;
  }
  return out;
}
const item = (look: string, over: Record<string, unknown> = {}): WorldItem =>
  ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form: 'regular', t: 0, value: 1, flags: 0, ...over }) as unknown as WorldItem;

for (const B of TWO) {
  describe(`the ${B.name}'s line of the register`, () => {
    it('is named for the pack of his land, as a regular, on his own part', () => {
      expect(PAINTED.filter((b) => b.id === B.id)).toEqual([{ id: B.id, pack: 'la1', part: B.part, forms: ['regular'] }]);
      expect(bodyLines().filter((l) => l.look === B.id).map((l) => [l.pack, l.form])).toEqual([['la1', 'regular']]);
    });

    it('stands on the part his painter names for that look, that form and that pack', () => {
      const part = partOf(B.part);
      expect(part.part).toBe(B.part);
      expect(part.pack).toBe(PAINTED.find((b) => b.id === B.id)?.pack);
      expect(part.looks.map((l) => [l.kind, l.look, l.form])).toEqual([['enemy', B.id, 'regular']]);
    });
  });

  describe(`the ${B.name}'s body`, () => {
    const plan = bodyOfPlan(B.id);
    const body = regularBody(B.id, B.part);
    const t = regularClipTable();

    it('has his role, his class, his 1x row of the size table and his one card by the data', () => {
      expect(plan).toMatchObject({ name: B.name, role: B.role, className: B.className, heavy: false, drawnClass: B.className, cards: [B.card] });
    });

    it('is drawn at his class\'s length, as his part is cut for', () => {
      expect(body.drawnL).toBe(drawnLengthL(B.className));
      expect(partOf(B.part).size.L).toBe(body.drawnL);
      expect(body.elite).toBe(false);
    });

    it('plays the regular\'s column of the clip table, whose counts are his keys as they are cut', () => {
      expect({ move: t.moveKeys, idle: t.idleKeys, arrival: t.arrivalKeys, windup: t.tellKeys, strike: t.strikeKeys, recovery: t.recoveryKeys, hit: t.hitKeys, death: t.deathKeys }).toEqual(cut(B.part));
      const sets = partOf(B.part).looks[0]!.sets;
      expect(Object.fromEntries(Object.entries(sets).map(([clip, keys]) => [clip, keys.length]))).toEqual(cut(B.part));
    });

    it('times his card by the seconds the rules run it by', () => {
      const a = body.clips.attacks.get(B.card)!;
      expect([...body.clips.attacks.keys()]).toEqual([B.card]);
      expect([a.times.tell, a.times.strike, a.times.recovery]).toEqual((['tell_s', 'strike_s', 'recovery_s'] as const).map((name) => ticksOf(num(B.card, name))));
      expect(a.strike.starts.length).toBe(t.strikeKeys);
      expect(a.recovery.starts.length).toBe(t.recoveryKeys);
    });

    it('asks, through every clip the rules can put him in, only frames his part.json names, and every key of it', () => {
      const part = partOf(B.part);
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
        return { wL: 1, hL: 1, ax: 1 / 2, ay: 1 };
      };
      const paint = regularPainter(body, book);
      const laid: string[] = [];
      const sinkAt = (now: number): WorldSink => withWord({ now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame) => { laid.push(frame); } });
      const a = body.clips.attacks.get(B.card)!;
      const c = body.clips;
      // the walk and the idle, each through its whole loop
      for (let now = 0; now < Math.ceil(c.move.ticks); now++) paint(item(B.id), sinkAt(now));
      for (let now = 0; now < Math.ceil(c.idle.ticks); now++) paint(item(B.id, { speed: 0 }), sinkAt(now));
      // the card's three parts, each from its first tick to its last (R7: state, until, card)
      for (const [state, ticks] of [['tell', a.times.tell], ['strike', a.times.strike], ['recover', a.times.recovery]] as const) {
        for (let now = 0; now < ticks; now++) paint(item(B.id, { state, until: ticks, card: B.card }), sinkAt(now));
      }
      // a hit, under the flash; the arrival and the death by their own times
      for (let now = 0; now < c.hit.ticks; now++) paint(item(B.id, { flags: FLAG.flash, hitAt: 0 }), sinkAt(now));
      for (let now = 0; now < c.arrival.ticks; now++) paint(item(B.id, { since: 0 }), sinkAt(now));
      for (let now = 0; now <= c.death.ticks; now++) paint(item(B.id, { deadAt: 0 }), sinkAt(now));
      expect([...missing]).toEqual([]);
      // every frame the part names for the pack is asked at least once: no key lies in the pack unread
      expect([...named].filter((n) => !asked.has(n))).toEqual([]);
      // and a hit's flash is made at the draw from the plain frame (flash.ts): written down under its flash name, never asked of the book
      expect(laid.some((f) => f.startsWith(`${B.part}/flash-`))).toBe(true);
      expect(laid).toContain(flashNameOf(`${B.part}/hit-1`));
    });

    it('says the box of his death, once his frames stand', () => {
      const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 1 / 2, ay: 1 });
      const box = deathBoxL(B.id, 'regular', every);
      expect(box).not.toBeNull();
      expect(box!.ticks).toBe(body.clips.death.ticks);
    });
  });
}
