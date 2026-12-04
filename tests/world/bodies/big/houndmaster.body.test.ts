// The Houndmaster's body (src/world/bodies/big/houndmaster.ts, named.ts, elite.ts): his clips are the plan's and his
// two cards' as the rules play them, the pose is arithmetic on the tick, the painter is the named elite's, and
// every frame it can ask for is a frame of his part. His keys' own files are held by houndmaster.test.ts.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { settingNumber } from '../../../../src/data/index';
import { buildData } from '../../../../src/sim/contract/data';
import { stepHz as rulesHz, ticksOf } from '../../../../src/sim/contract/ticks';
import { bodyDef } from '../../../../src/sim/enemies/bodies';
import { cardsOfElite } from '../../../../src/sim/enemies/elites/index';
import { FLAG } from '../../../../src/world/index';
import { bodyOfPlan, codeMotionOfRegular, drawnLengthL, edgeAndShadow, stepHz } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { BODIES, CAPTAIN_PART, HOUNDMASTER_PART, LINES, TOPS, WAITING, bigTopL, captainBody, elitePainter, elitePoseAt, houndmasterBody, partTopL } from '../../../../src/world/bodies/big/index';
import { bigLineColour, eliteClipTable, eliteShadowShare, partKeys } from '../../../../src/world/bodies/big/plan';

/** The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT). A time of the test runner, no number of the game. */
const FILE_MS = 60_000;
const body = houndmasterBody();
const P = HOUNDMASTER_PART;
const C = body.clips;
/** His cards as the rules play them (src/sim/enemies/elites/cards.ts), by the name the plan's card gives him. */
const cards = cardsOfElite(ticksOf, rulesHz(), 'Houndmaster');
const m = codeMotionOfRegular();
const at = (over: Record<string, unknown> = {}) => ({ id: 0, ...over });

describe('the Houndmaster\'s clips', () => {
  it('counts the keys the plan\'s clip table gives an elite and times them by the plan', () => {
    const t = eliteClipTable(), hz = stepHz();
    expect(C.move.starts).toHaveLength(t.moveKeys);
    expect(C.idle.starts).toHaveLength(t.idleKeys);
    expect(C.arrival.starts).toHaveLength(t.arrivalKeys);
    expect(C.hit.starts).toHaveLength(t.hitKeys);
    expect(C.death.starts).toHaveLength(t.deathKeys);
    for (const a of C.attacks) {
      expect(a.tell.starts, a.prefix).toHaveLength(t.tellKeys);
      expect(a.strike.starts, a.prefix).toHaveLength(t.strikeKeys);
      expect(a.recovery.starts, a.prefix).toHaveLength(t.recoveryKeys);
    }
    expect(C.move.ticks).toBeCloseTo((t.moveKeys * hz) / t.movePoseRate[bodyOfPlan(body.id).gait], 9);
    expect(C.idle.ticks).toBeCloseTo((t.idleKeys * hz) / t.idlePoseRate, 9);
    expect(C.arrival.ticks).toBe(ticksOf(settingNumber('arrival_grace_s')));
    expect(C.hit.ticks).toBe(ticksOf(t.hitS));
    expect(C.death.ticks).toBe(ticksOf(t.deathS));
  });

  it('holds one attack for each card of the rules, in the rules\' order, on the card\'s own times: the Kennel Call and the Chain-Collar Lash', () => {
    expect(cards.map((c) => c.form)).toEqual(['summon', 'lash']);
    expect(C.attacks).toHaveLength(cards.length);
    cards.forEach((card, k) => {
      const a = C.attacks[k]!;
      expect(a.names).toEqual([card.name, card.heading]);
      expect(card.acts).toHaveLength(1);
      expect(a.tell.ticks).toBe(card.acts[0]!.tell);
      expect(a.strike.ticks).toBe(card.acts[0]!.strike);
      expect(a.recovery.ticks).toBe(card.recovery);
      // the last key of a tell shows from the plan's share of it (ENEMIES-animation.md l.52)
      expect(a.tell.starts[a.tell.starts.length - 1]).toBeLessThan(a.tell.ticks);
    });
    expect(C.attacks.map((a) => a.prefix)).toEqual(['kennel', 'lash']);
    expect(C.attacks.map((a) => a.names[0])).toEqual(['Kennel Call', 'Chain-Collar Lash']);
  });

  it('is sized and shadowed by the plan and the data, and is not the Captain\'s', () => {
    const def = bodyDef(buildData(), body.id, 'namedElite');
    expect(body.id).toBe(partKeys(P).look);
    expect(body.radiusL).toBe(def.radius);
    expect(body.shadowShare).toBe(eliteShadowShare());
    expect(body.shadowShare).toBeCloseTo(Math.max(1, drawnLengthL('Elite') / edgeAndShadow().shadowWL), 12);
    expect(body.rimDarkRgb).toBe(bigLineColour('elite_rim_dark_rgb'));
    // red control: the Captain's reading of a card finds no keys of his in this part, and says so
    expect(() => captainBody(P)).toThrow(/holds no keys for the card/);
    expect(() => houndmasterBody(CAPTAIN_PART)).toThrow(/holds no keys for the card/);
  });
});

describe('the Houndmaster\'s pose', () => {
  it('runs his six keys in order and stands in his idle', () => {
    const seen: string[] = [];
    for (let now = 0; now < Math.ceil(C.move.ticks); now++) { const f = elitePoseAt(C, at(), now).frame; if (seen[seen.length - 1] !== f) seen.push(f); }
    expect(seen).toEqual(C.move.starts.map((_, k) => `move-${k + 1}`));
    expect(elitePoseAt(C, at({ speed: 0 }), 0).clip).toBe('idle');
  });

  it('plays each card by the state, the tick it ends and the card\'s place or name', () => {
    cards.forEach((card, k) => {
      const a = C.attacks[k]!;
      for (const by of [k, card.name, card.heading]) {
        const frames = (state: string, ticks: number): string[] => {
          const out: string[] = [];
          for (let now = 0; now < ticks; now++) { const f = elitePoseAt(C, at({ state, until: ticks, card: by }), now).frame; if (out[out.length - 1] !== f) out.push(f); }
          return out;
        };
        expect(frames('tell', a.tell.ticks)).toEqual(a.tell.starts.map((_, n) => `${a.prefix}-tell-${n + 1}`));
        expect(frames('strike', a.strike.ticks)).toEqual(a.strike.starts.map((_, n) => `${a.prefix}-strike-${n + 1}`).slice(0, a.strike.ticks));
        expect(frames('recover', a.recovery.ticks)).toEqual(a.recovery.starts.map((_, n) => `${a.prefix}-recovery-${n + 1}`));
      }
    });
  });

  it('asks, at every tick of every state, for a frame his part holds with its outline pair, its flash and its rim, within the plan\'s two limits', () => {
    const part = JSON.parse(readFileSync(`assets-src/${P}/part.json`, 'utf8')) as { frames: { name: string }[] };
    const held = new Set(part.frames.map((f) => f.name));
    const states: Record<string, unknown>[] = [{}, { speed: 0 }, { since: 0 }, { hitAt: 3 }, { deadAt: 2 }];
    C.attacks.forEach((_, k) => { for (const state of ['tell', 'strike', 'recover']) { states.push({ state, until: 120, card: k }); states.push({ state, until: 120, card: k, hitAt: 100 }); } });
    const asked = new Set<string>();
    for (const s of states) for (let now = 0; now < 130; now += 0.5) {
      const p = elitePoseAt(C, at(s), now);
      asked.add(p.frame);
      expect(Math.abs(p.squash), JSON.stringify(s)).toBeLessThanOrEqual(m.squashShare + 1e-12);
      expect(Math.abs(p.tilt), JSON.stringify(s)).toBeLessThanOrEqual(m.tiltRad + 1e-12);
      expect(elitePoseAt(C, at(s), now)).toEqual(p);
    }
    for (const f of asked) for (const pre of ['', 'edge-', 'flash-', 'rim-']) expect(held.has(`${pre}${f}`), `${pre}${f}`).toBe(true);
    // and every key of the part is asked for by some moment: none is painted for nothing
    const keys = part.frames.map((f) => f.name).filter((n) => !/^(edge|flash|rim)-/.test(n));
    expect([...asked].sort()).toEqual(keys.sort());
  }, FILE_MS);
});

describe('the Houndmaster\'s painter and his line', () => {
  const item = (over: Partial<WorldItem> & Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'namedElite', t: 0, value: 1, flags: 0, ...over } as WorldItem);
  type Laid = { frame: string; x: number; y: number };
  function sink(now: number): { laid: Laid[]; sink: WorldSink } {
    const laid: Laid[] = [];
    return { laid, sink: { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame, x, y) => { laid.push({ frame, x, y }); } } as WorldSink };
  }
  const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });

  it('lays the shadow, the key, the outline pair and the rim, in that order, on his place; the flash over all on a hit', () => {
    const s = sink(0);
    elitePainter(body, every)(item(), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${P}/move-1`, `${P}/edge-move-1`, `${P}/rim-move-1`]);
    for (const l of s.laid) expect([l.x, l.y]).toEqual([3, 4]);
    const lash = C.attacks[1]!, h = sink(0);
    elitePainter(body, every)(item({ state: 'strike', until: lash.strike.ticks, card: lash.names[0]!, flags: FLAG.flash }), h.sink);
    expect(h.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${P}/lash-strike-1`, `${P}/edge-lash-strike-1`, `${P}/rim-lash-strike-1`, `${P}/flash-lash-strike-1`]);
    // no frame of the lash's long chain or of a hound: the painter lays his own keys and nothing else
    for (const l of h.laid) expect(l.frame === SHADOW_FRAME || l.frame.startsWith(`${P}/`), l.frame).toBe(true);
  });

  it('stands in the big bodies\' list once, on his part\'s pack, look and form, with a top of his own', () => {
    const keys = partKeys(P);
    const lines = LINES.filter((b) => b.look === keys.look);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ pack: keys.pack, look: 'enemy_la1_houndmaster', form: 'namedElite' });
    const s = sink(0);
    lines[0]!.painter(every)(item(), s.sink);
    expect(s.laid[1]!.frame).toBe(`${P}/move-1`);
    expect(partTopL(P)).toBeGreaterThan(drawnLengthL('Elite'));
    // while he waits for his pack (WAITING, src/world/bodies/big/index.ts) the game names no line and asks no
    // top of him: the scene's stand-in shows, as before his painter was written
    const waiting = WAITING.some((w) => w.look === keys.look && w.form === keys.form);
    expect(BODIES.filter((b) => b.look === keys.look)).toHaveLength(waiting ? 0 : 1);
    expect(TOPS.filter((t) => t.look === keys.look && t.form === keys.form)).toHaveLength(waiting ? 0 : 1);
    expect(bigTopL(keys.look, keys.form)).toBe(waiting ? undefined : partTopL(P));
  });
});
