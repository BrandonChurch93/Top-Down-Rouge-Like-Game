// The Heavy column of the plan's clip table (game-plan/ENEMIES-behaviours.md, The animation set, the column
// `Heavy (1.4x moves use planted weight)`) and the body that plays it, the Ogre-Knight (EN1-3): the counts
// against the keys as they are cut (assets-src/body-la1-ogre-knight/keys/), the rates and times against the
// table's own words, the body's row of the size table by its roster Size (game-plan/BALANCE-feel.md l.244,
// LR200), and the two faults the giants' painter found (O1143): a roster body whose Stats write its speed
// under `gait`, and a big elite's veteran ring over its top.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { attackCard, enemyAttackNumber, settingNumber, views } from '../../../src/data/index';
import behaviours from '../../../src/data/plan-tables/ENEMIES-behaviours.json';
import feel from '../../../src/data/plan-tables/BALANCE-feel.json';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { clipsOf, poseAt } from '../../../src/world/bodies/clip';
import { GAITS, bodyOfPlan, cardTicks, drawnLengthL, heavyClipTable, regularClipTable, stepHz } from '../../../src/world/bodies/plan';
import { PAINTED, bodyLines } from '../../../src/world/bodies/index';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME, eliteLines, regularBody, regularPainter, veteranBit } from '../../../src/world/bodies/regular';
import { topOfLine } from '../../../src/world/bodies/top';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const OGRE = { id: 'enemy_la1_ogre_knight', part: 'body-la1-ogre-knight', role: 'Heavy Shieldbearer', card: 'Shield Shove, Heavy Shieldbearer' } as const;
const HEAVY = 'Heavy';
const COLUMN = 'Heavy (1.4x moves use planted weight)';

/** The cell of the clip table's Heavy column whose row begins with `row`, as the data carries the plan's words. */
function words(row: string): string {
  const t = behaviours.tables.find((x) => x.header.includes(COLUMN))!;
  return t.rows.find((r) => r[0]!.startsWith(row))![t.header.indexOf(COLUMN)]!;
}
/** How many keys of each clip stand cut in the Ogre-Knight's folder (`<clip>-<n>.png`). */
function cut(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const f of readdirSync(`assets-src/${OGRE.part}/keys`)) {
    const m = /^([a-z]+)-\d+\.png$/.exec(f);
    if (m) out[m[1]!] = (out[m[1]!] ?? 0) + 1;
  }
  return out;
}

describe('the Heavy column of the clip table', () => {
  const t = heavyClipTable();

  it('counts the keys as the Ogre-Knight\'s are cut, clip by clip', () => {
    expect({ move: t.moveKeys, idle: t.idleKeys, arrival: t.arrivalKeys, windup: t.tellKeys, strike: t.strikeKeys, recovery: t.recoveryKeys, hit: t.hitKeys, death: t.deathKeys }).toEqual(cut());
  });

  it('reads its rates and times from the column\'s own words', () => {
    expect(words('Move')).toContain(`${t.moveKeys} frames, ${t.movePoseRate.Slow} frames/s at Slow, ${t.movePoseRate.Walk} at Walk.`);
    expect(words('Idle')).toContain(`${t.idleKeys} at ${t.idlePoseRate} frames/s`);
    expect(words('Arrival')).toContain(`${t.arrivalKeys} over \`arrival_grace_s\``);
    expect(t.arrivalS).toBe(settingNumber('arrival_grace_s'));
    expect(words('Wind-up')).toContain(`${t.tellKeys} / ${t.strikeKeys} / ${t.recoveryKeys} from its own card`);
    expect(words('Hit')).toContain(`${t.hitKeys} over ${t.hitS.toFixed(2)} s`);
    expect(words('Death')).toContain(`${t.deathKeys} over ${t.deathS.toFixed(2)} s`);
  });

  it('gives a rate for the gaits the column writes and for no other (red control: the regular\'s gives all four)', () => {
    expect(GAITS.filter((g) => t.movePoseRate[g] !== undefined)).toEqual(['Slow', 'Walk']);
    expect(GAITS.filter((g) => regularClipTable().movePoseRate[g] !== undefined)).toEqual([...GAITS]);
    expect(t.moveKeys).toBeGreaterThan(regularClipTable().moveKeys);
  });

  it('refuses a body whose gait the column does not write', () => {
    const hound = bodyOfPlan('enemy_la1_gargoyle_hound');
    expect(hound.gait).toBe('Run');
    expect(() => clipsOf(hound, t)).toThrow(/Run/);
    expect(() => clipsOf(bodyOfPlan(OGRE.id), t)).not.toThrow();
  });
});

describe('a body\'s row of the size table (BALANCE-feel.md l.244, LR200)', () => {
  const tier = (name: string): string => {
    const t = feel.tables.find((x) => x.header.includes('Drawn length (L)'))!;
    return t.rows.find((r) => r[0] === name)![t.header.indexOf('Size tier')]!;
  };

  it('gives the Ogre-Knight the Heavy row by his roster Size, and his role, gait and card', () => {
    const b = bodyOfPlan(OGRE.id);
    expect(b).toMatchObject({ role: OGRE.role, className: HEAVY, gait: 'Slow', heavy: true, drawnClass: HEAVY, cards: [OGRE.card] });
    expect(b.size).toBe(tier(HEAVY));
  });

  it('gives a 1.4x regular of another health class the Heavy row too, and reads a speed the roster writes under `gait` (O1143)', () => {
    const rammer = bodyOfPlan('enemy_la1_battering_rammer');
    expect(rammer).toMatchObject({ className: 'Medium', gait: 'Walk', heavy: true, drawnClass: HEAVY });
    expect(rammer.size).toBe(tier(HEAVY));
    expect(bodyOfPlan('enemy_la1_carrion_crow_swarm')).toMatchObject({ className: 'Fodder', gait: 'Run', heavy: false, drawnClass: 'Fodder' });
  });

  it('leaves a 1x regular on its health class\'s row (red control)', () => {
    expect(bodyOfPlan('enemy_la1_boar_raider')).toMatchObject({ className: 'Fodder', heavy: false, drawnClass: 'Fodder' });
    expect(bodyOfPlan('enemy_la1_gargoyle_hound')).toMatchObject({ className: 'Light', heavy: false, drawnClass: 'Light' });
    expect(tier('Fodder')).not.toBe(tier(HEAVY));
  });
});

describe('the Ogre-Knight\'s body', () => {
  const body = regularBody(OGRE.id, OGRE.part);
  const t = heavyClipTable(), hz = stepHz();

  it('is drawn at the Heavy row\'s length, as his part is cut for', () => {
    expect(body.drawnL).toBe(drawnLengthL(HEAVY));
    expect(body.elite).toBe(false);
    const file = `assets-src/${OGRE.part}/part.json`;
    if (existsSync(file)) expect((JSON.parse(readFileSync(file, 'utf8')) as { size: { L: number } }).size.L).toBe(body.drawnL);
  });

  it('plays the Heavy column: the walk at the Slow rate, the idle, the arrival, the hit and the death by its times', () => {
    const c = body.clips;
    expect(c.move.starts.length).toBe(t.moveKeys);
    expect(c.move.ticks).toBeCloseTo((t.moveKeys * hz) / t.movePoseRate.Slow!, 9);
    expect(c.move.ticks).not.toBeCloseTo((regularClipTable().moveKeys * hz) / regularClipTable().movePoseRate.Slow, 9);
    expect(c.idle.starts.length).toBe(t.idleKeys);
    expect(c.idle.ticks).toBeCloseTo((t.idleKeys * hz) / t.idlePoseRate, 9);
    expect(c.arrival.starts.length).toBe(t.arrivalKeys);
    expect(c.hit.starts.length).toBe(t.hitKeys);
    expect(c.hit.ticks).toBe(ticksOf(t.hitS));
    expect(c.death.starts.length).toBe(t.deathKeys);
    expect(c.death.ticks).toBe(ticksOf(t.deathS));
  });

  it('walks with planted weight: the code adds no bob to a Heavy\'s walk, his keys carry it (red control: a Fodder bobs)', () => {
    const heavy = regularBody(OGRE.id, OGRE.part).clips, fodder = regularBody('enemy_la1_boar_raider', 'body-la1-boar-raider').clips;
    expect(heavy.planted).toBe(true);
    expect(fodder.planted).toBe(false);
    const swing = (clips: typeof heavy): number => {
      let low = 0, high = 0;
      for (let t = 0; t < clips.move.ticks; t++) { const p = poseAt(clips, { id: 0 }, t); low = Math.min(low, p.squash); high = Math.max(high, p.squash); }
      return high - low;
    };
    expect(swing(heavy)).toBe(0);
    expect(swing(fodder)).toBeGreaterThan(0);
    // the lean toward where he goes stays, and the idle's breath
    expect(poseAt(heavy, { id: 0 }, 0).tilt).toBe(poseAt(fodder, { id: 0 }, 0).tilt);
    expect(poseAt(heavy, { id: 0, speed: 0 }, heavy.idle.ticks / 4).squash).toBeGreaterThan(0);
  });

  it('times Shield Shove by its card of src/data, three keys a part', () => {
    const a = body.clips.attacks.get(OGRE.card)!;
    expect([...body.clips.attacks.keys()]).toEqual([OGRE.card]);
    const card = attackCard('behaviours', OGRE.card);
    expect(a.times.tell).toBe(ticksOf(card.tell_s!));
    expect(a.times.strike).toBe(ticksOf(card.strike_s!));
    expect(a.times.recovery).toBe(ticksOf(card.recovery_s!));
    expect(a.windup.starts.length).toBeGreaterThanOrEqual(t.tellKeys);
    expect(a.strike.starts.length).toBe(t.strikeKeys);
    expect(a.recovery.starts.length).toBe(t.recoveryKeys);
  });
});

describe('the Ogre-Knight\'s line of the register', () => {
  it('is named for the pack of his land, in the three forms a regular comes in, on his own part', () => {
    const lines = PAINTED.filter((b) => b.id === OGRE.id);
    // his own line as before, and after it his elite's on the elite's own part (the lead's word of Dec 5, 2026,
    // 4:45 AM MT; tests/world/bodies/keys.test.ts holds that part)
    expect(lines).toEqual([
      { id: OGRE.id, pack: 'la1', part: OGRE.part, forms: ['regular', 'event', 'helper'] },
      { id: OGRE.id, pack: 'la1', part: `${OGRE.part}-elite`, forms: ['elite'], elite: true },
    ]);
    expect(bodyLines().filter((l) => l.look === OGRE.id).map((l) => [l.pack, l.form])).toEqual([['la1', 'regular'], ['la1', 'event'], ['la1', 'helper'], ['la1', 'elite']]);
  });

  it('lays his key of the moment, his outline pair over it and his shadow under it, and nothing of an elite', () => {
    const laid: string[] = [];
    const every: FrameBook = () => ({ wL: 1, hL: 1, ax: 1 / 2, ay: 1 });
    const sink = { now: 0, picture: (name: string) => { laid.push(name); } } as unknown as WorldSink;
    const item = { kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: OGRE.id, form: 'regular', t: 0, value: 1, flags: 0 } as unknown as WorldItem;
    regularPainter(regularBody(OGRE.id, OGRE.part), every)(item, sink);
    expect(laid).toEqual([SHADOW_FRAME, `${OGRE.part}/move-1`, `${OGRE.part}/edge-move-1`]);
  });
});

describe('a card\'s times', () => {
  it('says the same by the data\'s attack cards as by the view, wherever both hold the card', () => {
    let both = 0;
    for (const heading of views.enemyAttacks.order) {
      let card;
      try { card = attackCard('behaviours', heading); } catch { continue; }
      both++;
      expect(card.tell_s, heading).toBe(enemyAttackNumber(heading, 'tell_s'));
      expect(card.strike_s, heading).toBe(enemyAttackNumber(heading, 'strike_s'));
      expect(card.recovery_s, heading).toBe(enemyAttackNumber(heading, 'recovery_s'));
      expect(cardTicks(heading).tell, heading).toBe(ticksOf(card.tell_s!));
    }
    expect(both).toBeGreaterThan(0);
  });

  it('refuses a card that does not give all three, and a card the data does not hold', () => {
    expect(() => cardTicks('Split, Splitter on death')).toThrow(/tell, a strike and a recovery/);
    expect(() => cardTicks('No Such Card, Nobody')).toThrow(/no attack card/);
  });

  it('gives the painted regulars the cards they had (red control: the view\'s own)', () => {
    expect(bodyOfPlan('enemy_la1_boar_raider').cards).toEqual(['Hook, Swarmer']);
    expect(bodyOfPlan('enemy_la1_boar_raider', true).cards).toEqual(['Raking Pair, elite Swarmer', 'Hook, Swarmer']);
    expect(bodyOfPlan('enemy_la1_gargoyle_hound', true).cards).toEqual(['Crossing Pair, elite Pack Flanker', 'Cut-in, Pack Flanker']);
  });
});

describe('a big body\'s top with the veteran ring (O1143)', () => {
  const item = (over: Record<string, unknown> = {}): WorldItem =>
    ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: 'a', form: 'elite', t: 0, value: 1, flags: 0, ...over }) as WorldItem;
  const sink = (more: Record<string, unknown> = {}): WorldSink => ({ now: 0, ...more }) as unknown as WorldSink;
  const lines = eliteLines(), bit = veteranBit();
  const TOP = 2, PIXEL_L = 1 / 64;

  it('adds the ring\'s reach past the painted rim on a line that wears it, where the item says veteran', () => {
    expect(bit).not.toBe(0);
    const line = { look: 'a', form: 'elite', topL: TOP, ring: true } as const;
    const pastPx = lines.ring[0]!.px - lines.rim[0]!.px, pastL = lines.ring[0]!.l - lines.rim[0]!.l;
    expect(pastPx).toBeGreaterThan(0);
    expect(topOfLine(line, item({ flags: bit }), sink({ pixelL: PIXEL_L }))).toBeCloseTo(TOP + pastPx * PIXEL_L, 12);
    expect(topOfLine(line, item({ flags: bit }), sink())).toBeCloseTo(TOP + pastL, 12);
    expect(topOfLine(line, item(), sink({ pixelL: PIXEL_L }))).toBe(TOP);
  });

  it('adds nothing on a line that wears no ring, whatever the item says (red control: a giant)', () => {
    expect(topOfLine({ look: 'a', form: 'giant', topL: TOP }, item({ flags: bit, form: 'giant' }), sink({ pixelL: PIXEL_L }))).toBe(TOP);
  });

  it('draws a body the rules made larger larger by that share, where the line gives the radius its keys were painted for', () => {
    const line = { look: 'a', form: 'elite', topL: TOP, ring: true, radiusL: 1 / 2 } as const;
    const pastPx = lines.ring[0]!.px - lines.rim[0]!.px, pastL = lines.ring[0]!.l - lines.rim[0]!.l;
    expect(topOfLine(line, item({ size: 1 }), sink())).toBe(TOP * 2);
    // the ring's lines are whole device px whatever the body's size; in L they grow with it
    expect(topOfLine(line, item({ size: 1, flags: bit }), sink({ pixelL: PIXEL_L }))).toBeCloseTo(TOP * 2 + pastPx * PIXEL_L, 12);
    expect(topOfLine(line, item({ size: 1, flags: bit }), sink())).toBeCloseTo(TOP * 2 + pastL * 2, 12);
    expect(topOfLine(line, item({ size: 0 }), sink())).toBe(TOP);
  });
});
