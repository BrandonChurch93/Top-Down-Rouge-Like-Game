// The Rookery Gargoyle (EN2-3; game-plan/ENEMIES-rosters.md, Land 1, 8. Rookery Gargoyle; the Flier and its Dive,
// game-plan/ENEMIES-behaviours.md l.434 to l.447, the column Flier of the clip table l.622 to l.629): its line of
// the register, the keys its part holds by the Flier's column, how they stand on their one canvas (a key of the
// ground on the foot line, a key of the flight where the body hangs), and what its painter lays through the
// Dive: on every tick a key the part holds, its outline frame and its shadow on the ground.
// The column's clips and the height over the shadow are held by tests/world/bodies/flier.test.ts.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { attackCard } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { drawnLengthL, flierClipTable } from '../../../src/world/bodies/plan';
import { PAINTED, bodyLines } from '../../../src/world/bodies/index';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME, regularBody, regularPainter } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const ROOKERY = { id: 'enemy_la1_rookery_gargoyle', part: 'body-la1-rookery-gargoyle', card: 'Dive, Flier' } as const;
const PART = `assets-src/${ROOKERY.part}`;
const read = <T>(file: string): T => JSON.parse(readFileSync(join(PART, file), 'utf8')) as T;

interface Part {
  part: string;
  size: { px: number; L: number; pick: string };
  anchor: [number, number];
  frames: { name: string; file: string; from: string; of?: [string, string] }[];
  looks: { kind: string; look: string; form: string; sets: Record<string, string[]> }[];
  /** THE BAKED EDGE (the lead's ruling of Dec 6, 2026, 12:49 AM MT; assets-src/body-common/bake.py; baked.test.ts): the key's frame is the key with its outline laid over it, and the part names no outline frame. */
  edge?: string;
}
interface Index {
  canvas: { width: number; height: number; footX: number; footY: number };
  keys: Record<string, { sheet: string; sheetSha256: string; box: [number, number, number, number]; set: string }>;
}
interface Spec { reference: { key: string; lengthPx: number }; sheets: Record<string, string[]>; set: Record<string, string> }

describe('the Rookery Gargoyle\'s line of the register', () => {
  it('is named for the pack of its land, in the three forms a regular comes in, on its own part', () => {
    expect(PAINTED.filter((b) => b.id === ROOKERY.id)).toEqual([{ id: ROOKERY.id, pack: 'la1', part: ROOKERY.part, forms: ['regular', 'event', 'helper'] }]);
    expect(bodyLines().filter((l) => l.look === ROOKERY.id).map((l) => [l.pack, l.form])).toEqual([['la1', 'regular'], ['la1', 'event'], ['la1', 'helper']]);
  });
});

describe('the Rookery Gargoyle\'s keys', () => {
  const part = read<Part>('part.json'), index = read<Index>('keys/index.json'), spec = read<Spec>('keys.json');
  const set = part.looks[0]!.sets;

  it('is the body of the data, cut at the Light row\'s length along the side its approved figure is measured on', () => {
    expect(part.part).toBe(ROOKERY.part);
    expect(part.looks).toHaveLength(1);
    expect(part.looks[0]).toMatchObject({ kind: 'enemy', look: ROOKERY.id, form: 'regular' });
    expect(part.size.L).toBe(drawnLengthL('Light'));
    expect(part.size.px).toBe(spec.reference.lengthPx);
    expect(part.size.pick).toMatch(/BALANCE-feel\.md l\.\d+/);
  });

  it('holds the Flier column\'s count of keys for each clip, and no idle key: the idle is flown on the wingbeats', () => {
    const t = flierClipTable();
    expect(set.move).toHaveLength(t.moveKeys);
    expect(t.idleReusesMove).toBe(true);
    expect(set.idle).toBeUndefined();
    expect(Object.keys(index.keys).filter((k) => k.startsWith('idle-'))).toEqual([]);
    expect([set.arrival!.length, set.windup!.length, set.strike!.length, set.recovery!.length, set.hit!.length, set.death!.length])
      .toEqual([t.arrivalKeys, t.tellKeys, t.strikeKeys, t.recoveryKeys, t.hitKeys, t.deathKeys]);
    // a set's keys are numbered from 1 in order, and every key of the index stands in one set
    for (const [clip, names] of Object.entries(set)) expect(names).toEqual(names.map((_, k) => `${clip}-${k + 1}`));
    expect(Object.values(set).flat().sort()).toEqual(Object.keys(index.keys).sort());
  });

  it('names a file that exists for every frame: ONE frame a key, the key with its outline baked into it, made of the key\'s file and its outline\'s; its flash a file of no pack', () => {
    const names = part.frames.map((f) => f.name);
    expect(new Set(names).size).toBe(names.length);
    for (const f of part.frames) expect(existsSync(join(PART, f.file)), f.file).toBe(true);
    expect(part.edge).toBe('baked');
    expect(names.slice().sort()).toEqual(Object.keys(index.keys).sort());
    for (const f of part.frames) {
      expect(names, f.name).not.toContain(`edge-${f.name}`);
      expect(names, f.name).not.toContain(`flash-${f.name}`);
      expect([f.file, f.of], f.name).toEqual([`baked/${f.name}.png`, [`keys/${f.name}.png`, `edge/${f.name}.png`]]);
      for (const made of [...f.of!, `flash/${f.name}.png`]) expect(existsSync(join(PART, made)), made).toBe(true);
    }
  });

  it('cuts every key from a sheet of the tool that stands untouched beside it, and says so on its frame', () => {
    const seen = new Map<string, string>();
    for (const [name, key] of Object.entries(index.keys)) {
      let sha = seen.get(key.sheet);
      if (sha === undefined) {
        sha = createHash('sha256').update(readFileSync(join(PART, key.sheet))).digest('hex');
        seen.set(key.sheet, sha);
      }
      expect(sha, `${name} of ${key.sheet}`).toBe(key.sheetSha256);
    }
    expect([...seen.keys()].sort()).toEqual(Object.keys(spec.sheets).map((s) => `original/${s}`).sort());
    for (const f of part.frames) expect(f.from, f.name).toBe(index.keys[f.name.replace(/^edge-/, '')]!.sheet);
  });

  it('stands every key on one canvas: a key of the ground with its lowest paint on the foot line, a key of the flight where its body hangs, none cut by the canvas', () => {
    const { width, height, footX, footY } = index.canvas;
    expect(part.anchor).toEqual([footX, footY]);
    expect(footY).toBeLessThan(height);
    for (const [name, key] of Object.entries(index.keys)) {
      const [x, y, w, h] = key.box;
      expect(key.set, name).toBe(spec.set[name]);
      expect(['hang', 'air', 'ground'], name).toContain(key.set);
      expect(x, name).toBeGreaterThan(0);
      expect(y, name).toBeGreaterThan(0);
      expect(x + w, name).toBeLessThan(width);
      expect(y + h, name).toBeLessThan(height);
      expect(footX, name).toBeGreaterThan(x);
      expect(footX, name).toBeLessThan(x + w);
      if (key.set === 'ground') expect(y + h, name).toBe(footY);
      // in flight the body's paint lies round the foot line of the approved pose: it reaches above it, and a tail
      // or a wing may hang under it
      else expect(y, name).toBeLessThan(footY);
    }
  });

  it('sets on the ground the keys the Flier stands or lies in (S2, S3, R1, R2, the death\'s last) and in the air every other: the height over the shadow is the code\'s (clip.ts, flightOf)', () => {
    const ground = Object.entries(index.keys).filter(([, k]) => k.set === 'ground').map(([n]) => n).sort();
    const t = flierClipTable();
    // PICK (game-plan/ENEMIES-behaviours.md l.443 to l.444: `S2 feet spread touch`, `S3 tips sweep past and tuck`,
    // `R1 low on all limbs`, `R2 spreads wings or tail`, `R3 kicks away`; l.629: the body settles at its own
    // ground point): the keys from the touch to the kick, and the settled body
    expect(ground).toEqual(['death-' + t.deathKeys, 'recovery-1', 'recovery-2', 'strike-2', 'strike-3'].sort());
    for (const n of set.move!) expect(index.keys[n]!.set, n).toBe('hang');
  });
});

describe('what the Rookery Gargoyle\'s painter lays', () => {
  /** The frames of its part as the pack would hold them (part.json), and the shared shadow; no other name. */
  const book = (): FrameBook => {
    const part = read<Part>('part.json');
    const held = new Set([SHADOW_FRAME, ...part.frames.map((f) => `${ROOKERY.part}/${f.name}`)]);
    // the pack says the part's word of every frame of the part (src/world/sheets/pack.ts, PackFrame.baked)
    return (name) => (held.has(name) ? { wL: 1, hL: 1, ax: 1 / 2, ay: 1, ...(name !== SHADOW_FRAME && part.edge === 'baked' ? { baked: true } : {}) } : null);
  };
  const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: ROOKERY.id, form: 'regular', t: 0, value: 1, flags: 0, ...over } as unknown as WorldItem);
  const laidAt = (over: Partial<WorldItem>, now: number): string[] => {
    const laid: string[] = [];
    regularPainter(regularBody(ROOKERY.id, ROOKERY.part), book())(item(over), { now, picture: (name: string) => { laid.push(name); } } as unknown as WorldSink);
    return laid;
  };
  const card = attackCard('behaviours', ROOKERY.card);
  const steps = [['tell', ticksOf(card.tell_s!), 'windup'], ['strike', ticksOf(card.strike_s!), 'strike'], ['recover', ticksOf(card.recovery_s!), 'recovery']] as const;

  it.each(steps)('lays on every tick of the Dive\'s %s its shadow and then ONE picture, a key its part holds (its outline is baked into it); all the clip\'s keys in order', (state, ticks, clip) => {
    const t = flierClipTable();
    const keys: string[] = [];
    for (let now = 0; now < ticks; now++) {
      const laid = laidAt({ state, since: 0, until: ticks, card: ROOKERY.card } as Partial<WorldItem>, now);
      expect(laid, `tick ${now}`).toHaveLength(2);
      expect(laid[0]).toBe(SHADOW_FRAME);
      expect(laid[1]).toMatch(new RegExp(`^${ROOKERY.part}/${clip}-\\d$`));
      if (keys[keys.length - 1] !== laid[1]) keys.push(laid[1]!);
    }
    const count = clip === 'windup' ? t.tellKeys : clip === 'strike' ? t.strikeKeys : t.recoveryKeys;
    expect(keys).toEqual(Array.from({ length: count }, (_, k) => `${ROOKERY.part}/${clip}-${k + 1}`));
  });

  it('flies and idles on the six wingbeats, each of them laid over a turn of the wings', () => {
    const t = flierClipTable();
    const seen = new Set<string>();
    for (let now = 0; now < ticksOf(1); now++) {
      const laid = laidAt({ speed: 1 } as Partial<WorldItem>, now);
      expect(laid, `tick ${now}`).toHaveLength(2);
      expect(laid[1]).toMatch(new RegExp(`^${ROOKERY.part}/move-\\d$`));
      seen.add(laid[1]!);
    }
    expect([...seen].sort()).toEqual(Array.from({ length: t.moveKeys }, (_, k) => `${ROOKERY.part}/move-${k + 1}`));
    for (let now = 0; now < ticksOf(1); now++) expect(laidAt({ speed: 0 } as Partial<WorldItem>, now)[1], `idle, tick ${now}`).toMatch(new RegExp(`^${ROOKERY.part}/move-\\d$`));
  });
});
