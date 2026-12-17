// The painter of a regular painted body: what it lays, in which order, and that it lays nothing it has no frame for.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG, lookFor } from '../../../src/world/index';
import { bodyLines, installBodies, PAINTED } from '../../../src/world/bodies/index';
import { codeMotionOfRegular, drawnLengthL, edgeAndShadow, eliteClipTable, eliteRim, lineColour, lineInData, lineNumber, LINES_IN_DATA, LINES_OF_PROSE, regularClipTable, veteranRing } from '../../../src/world/bodies/plan';
import { enemyAttackNumber, settingNumber, settingWord } from '../../../src/data/index';
import { attackOf } from '../../../src/world/bodies/clip';
import { mixRgb, regularBody, regularPainter, SHADOW_FRAME, veteranBit } from '../../../src/world/bodies/regular';
import { planTable } from '../../../src/data/plan-tables';
import type { FrameBook } from '../../../src/world/bodies/regular';
// the numbers the plan gives on a line of prose are the plan's still (the same reading as `--check`)
import { read } from '../../../src/world/bodies/plan-lines.mjs';
import kept from '../../../src/world/bodies/plan-lines.json';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const BOAR = PAINTED[0]!;
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: 0, ...over });
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined };
function sink(now: number): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  // the sink has the word `shapeOf`: a made flash is written down under its flash frame's name (./made.ts)
  return { laid, sink: withWord({ now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay }); } }) };
}
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });

describe('the painter of a regular painted body', () => {
  const body = regularBody(BOAR.id, BOAR.part);

  it('lays the shadow, the key and the outline pair in that order, on the body\'s place', () => {
    const s = sink(0);
    regularPainter(body, every)(item(), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${BOAR.part}/move-1`, `${BOAR.part}/edge-move-1`]);
    for (const l of s.laid) expect([l.x, l.y]).toEqual([3, 4]);
    const look = edgeAndShadow();
    expect(s.laid[0]).toMatchObject({ tint: look.shadowRgb, alpha: look.shadowAlpha, rot: 0 });
    // the shadow is no wider than the body is long
    expect(s.laid[0]!.sx).toBeCloseTo(Math.min(1, drawnLengthL('Fodder') / look.shadowWL), 9);
  });

  it('mirrors by the facing and leans the other way with it', () => {
    const right = sink(5), left = sink(5);
    regularPainter(body, every)(item(), right.sink);
    regularPainter(body, every)(item({ facing: -1 }), left.sink);
    expect(left.laid[1]!.sx).toBe(-right.laid[1]!.sx);
    expect(left.laid[1]!.rot).toBe(-right.laid[1]!.rot);
    expect(left.laid[1]!.sy).toBe(right.laid[1]!.sy);
  });

  it('squashes the height alone, within the plan\'s limit', () => {
    const m = codeMotionOfRegular();
    for (let now = 0; now < 120; now++) {
      const s = sink(now);
      regularPainter(body, every)(item(), s.sink);
      expect(Math.abs(s.laid[1]!.sx)).toBe(1);
      expect(Math.abs(s.laid[1]!.sy / 2 - 1)).toBeLessThanOrEqual(m.squashShare + 1e-12);
    }
  });

  it('lays the flash over the body while the item flashes, and fades a body that cannot be aimed at', () => {
    const s = sink(0);
    regularPainter(body, every)(item({ flags: FLAG.flash | FLAG.untargetable }), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${BOAR.part}/move-1`, `${BOAR.part}/edge-move-1`, `${BOAR.part}/flash-move-1`]);
    expect(s.laid[1]!.alpha).toBeLessThan(1);
  });

  it('shows the attack the item says: R7\'s state, until and card', () => {
    const s = sink(100);
    regularPainter(body, every)({ ...item(), state: 'strike', until: 106, card: 'Hook, Swarmer' } as WorldItem, s.sink);
    expect(s.laid[1]!.frame).toBe(`${BOAR.part}/strike-1`);
  });

  it('lays nothing where the sheets hold no frame of the key', () => {
    const s = sink(0);
    regularPainter(body, () => null)(item(), s.sink);
    expect(s.laid).toEqual([]);
  });

  it('gives the same parts for the same moment', () => {
    const a = sink(77.25), b = sink(77.25);
    regularPainter(body, every)(item(), a.sink);
    regularPainter(body, every)(item(), b.sink);
    expect(a.laid).toEqual(b.laid);
  });

  it('names its painter for the pack that holds its frames, and nothing while no pack can stand', () => {
    const named: string[] = [];
    // the bodies' lines; the two lines a pack more are the ice of the scene's `frozen` item (frozen.test.ts) and its thaw (thaw.test.ts)
    const packs = new Set(bodyLines().map((l) => l.pack)).size;
    expect(installBodies({ paint: (pack, kind, look, form) => { if (kind === 'enemy') named.push(`${pack} ${kind} ${look} ${form}`); }, frameInfo: every })).toBe(bodyLines().length + 2 * packs);
    // each body in each form it comes in at the regular's size (work/SAMPLE-MAP.md l.41, l.43); then the big bodies' own lines
    // (every painted regular in the three forms since Dec 5, 2026: forms.test.ts)
    expect(named.slice(0, 11)).toEqual([
      'la1 enemy enemy_la1_boar_raider regular', 'la1 enemy enemy_la1_boar_raider event', 'la1 enemy enemy_la1_boar_raider helper',
      'la1 enemy enemy_la1_gargoyle_hound regular', 'la1 enemy enemy_la1_gargoyle_hound event', 'la1 enemy enemy_la1_gargoyle_hound helper',
      // the Ogre-Knight, a Heavy regular (EN1-3), from his own part
      'la1 enemy enemy_la1_ogre_knight regular', 'la1 enemy enemy_la1_ogre_knight event', 'la1 enemy enemy_la1_ogre_knight helper',
      // the elite of each (work/SAMPLE-MAP.md l.42, l.44), from its own part
      'la1 enemy enemy_la1_boar_raider elite', 'la1 enemy enemy_la1_gargoyle_hound elite',
    ]);
    expect(named).toEqual(bodyLines().map((l) => `${l.pack} enemy ${l.look} ${l.form}`));
    expect(installBodies({})).toBe(0);
    // every other body stays a stand-in
    expect(lookFor('enemy', 'enemy_la1_camp_looter', 'regular')).toBeNull();
  });

  it('lays the elite rim round an elite, under the body: the dark line\'s ring, then the gold, each the plan\'s colour and reach', () => {
    const ELITE = PAINTED.find((b) => b.elite && b.id === BOAR.id)!;
    const elite = regularBody(ELITE.id, ELITE.part, true);
    const s = sink(0);
    regularPainter(elite, every)(item({ form: 'elite' }), s.sink);
    const rim = eliteRim(), look = edgeAndShadow();
    const key = `${ELITE.part}/move-1`, shape = `${ELITE.part}/flash-move-1`;
    const frames = s.laid.map((l) => l.frame);
    expect(frames[0]).toBe(SHADOW_FRAME);
    expect(frames.slice(-2)).toEqual([key, `${ELITE.part}/edge-move-1`]);
    const rings = s.laid.slice(1, -2);
    expect(rings.length % 2).toBe(0);
    expect(rings.length).toBeGreaterThanOrEqual(16);
    expect(rings.every((l) => l.frame === shape && l.alpha === 1)).toBe(true);
    const dark = rings.slice(0, rings.length / 2), gold = rings.slice(rings.length / 2);
    expect(new Set(dark.map((l) => l.tint))).toEqual(new Set([rim.darkRgb]));
    expect(new Set(gold.map((l) => l.tint))).toEqual(new Set([rim.goldRgb]));
    // the gold begins where the outline pair's dark edge ends, the dark line outside the gold
    for (const l of gold) expect(Math.hypot(l.x - 3, l.y - 4)).toBeCloseTo(look.darkOutsideL + rim.goldL, 9);
    for (const l of dark) expect(Math.hypot(l.x - 3, l.y - 4)).toBeCloseTo(look.darkOutsideL + rim.goldL + rim.darkL, 9);
    // LR175's two lines on its desktop proof: the px of the line over the px a L of a body of the Elite's length
    const pxPerL = kept.values.elite_rim_proof_desktop_px.value / drawnLengthL('Elite');
    expect(rim.goldL).toBeCloseTo(kept.values.elite_rim_gold_px.value / pxPerL, 12);
    expect(rim.darkL).toBeCloseTo(kept.values.elite_rim_dark_px.value / pxPerL, 12);
    // the shadow keeps the plan's width under a body longer than it
    expect(s.laid[0]!.sx).toBe(1);
    // a regular wears no rim; a fading elite wears none
    const plain = sink(0);
    regularPainter(body, every)(item(), plain.sink);
    expect(plain.laid.some((l) => l.frame.includes('/flash-'))).toBe(false);
    const fading = sink(0);
    regularPainter(elite, every)(item({ form: 'elite', flags: FLAG.untargetable }), fading.sink);
    expect(fading.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, key, `${ELITE.part}/edge-move-1`]);
  });

  it('plays an elite\'s own death: the plan\'s keys over the plan\'s time, the rim gone dark before the body goes', () => {
    const ELITE = PAINTED.find((b) => b.elite && b.id === BOAR.id)!;
    const elite = regularBody(ELITE.id, ELITE.part, true);
    // the row Death of the plan's table of clips, the column Elite, as it stands in src/data
    const t = planTable('ENEMIES-behaviours').tables.find((x) => x.header[0] === 'Clip' && x.header.includes('Elite'))!;
    const words = /^(\d+) over ([\d.]+) s/.exec(t.rows.find((r) => r[0] === 'Death')![t.header.indexOf('Elite')]!)!;
    const death = elite.clips.death, table = eliteClipTable(), regular = regularClipTable();
    expect([table.deathKeys, table.deathS]).toEqual([Number(words[1]), Number(words[2])]);
    expect(table.deathKeys).toBeGreaterThan(regular.deathKeys);
    expect(death.starts).toHaveLength(table.deathKeys);
    expect(death.ticks).toBeGreaterThan(body.clips.death.ticks);
    // every clip of an elite is counted and timed by the column Elite of the same table, as it stands in src/data
    const cellOf = (row: string): string => t.rows.find((r) => r[0]!.startsWith(row))![t.header.indexOf('Elite')]!;
    const lead = (row: string): number => Number(/^(\d+)/.exec(cellOf(row))![1]);
    expect([table.moveKeys, table.idleKeys, table.arrivalKeys, table.hitKeys]).toEqual([lead('Move'), lead('Idle'), lead('Arrival'), lead('Hit')]);
    expect([table.tellKeys, table.strikeKeys, table.recoveryKeys]).toEqual(cellOf('Wind-up').split(',')[0]!.split('/').map((n) => Number(n.trim())));
    const rate = (gait: string): number => Number(new RegExp(`(\\d+)(?: frames/s at)? ${gait}`).exec(cellOf('Move'))![1]);
    expect(table.movePoseRate).toEqual({ Slow: rate('Slow'), Walk: rate('Walk'), Run: rate('Run'), Sprint: rate('Sprint') });
    expect(table.idlePoseRate).toBe(Number(/at (\d+) frames\/s/.exec(cellOf('Idle'))![1]));
    expect(table.hitS).toBe(Number(/over ([\d.]+) s/.exec(cellOf('Hit'))![1]));
    expect(table.arrivalS).toBe(regular.arrivalS);
    expect(table.moveKeys).toBeGreaterThan(regular.moveKeys);
    // and its attack by the cards of its role's elite, found by the heading, by the bare name, or by no word at all
    const own = [...elite.clips.attacks.keys()][0]!;
    expect(own).toMatch(/, elite /);
    expect(attackOf(elite.clips, own.split(',')[0])).toBe(elite.clips.attacks.get(own));
    expect(attackOf(elite.clips, '')).toBe(elite.clips.attacks.get(own));
    expect(attackOf(elite.clips, undefined)).toBe(elite.clips.attacks.get(own));
    expect(elite.clips.attacks.get(own)!.windup.starts).toHaveLength(table.tellKeys);
    expect(elite.clips.attacks.get(own)!.times.tell).toBe(Math.ceil(enemyAttackNumber(own as Parameters<typeof enemyAttackNumber>[0], 'tell_s') * settingNumber('sim_step_hz') - 1e-9));
    const rim = eliteRim(), look = edgeAndShadow(), DEAD = 100, last = death.starts[death.starts.length - 1]!, tail = death.ticks - last;
    const at = (t0: number): { key: string; golds: number[]; darks: number[]; count: number; alpha: number; reach: number } => {
      const s = sink(DEAD + t0);
      regularPainter(elite, every)(item({ form: 'elite', deadAt: DEAD } as Partial<WorldItem>), s.sink);
      const rings = s.laid.filter((l) => l.frame.includes('/flash-'));
      const key = s.laid.find((l) => l.frame.startsWith(`${ELITE.part}/death-`))!;
      // the rim's outermost reach about the body's place (the item of this test stands at 3, 4)
      const reach = Math.max(0, ...rings.map((l) => Math.hypot(l.x - 3, l.y - 4)));
      return { key: key.frame, golds: [...new Set(rings.slice(rings.length / 2).map((l) => l.tint))], darks: [...new Set(rings.slice(0, rings.length / 2).map((l) => l.tint))], count: rings.length, alpha: key.alpha, reach };
    };
    // THE DYING ELITE'S RIM IS THE LIVING ELITE'S, LINE FOR LINE, UNTIL THE LAST KEY: the gold is read above as the second half of the rim's
    // shapes, so the dark line's colour and the count of the shapes were asked by no clause; here both, at the start of every key
    const living = sink(0);
    regularPainter(elite, every)(item({ form: 'elite' }), living.sink);
    const worn = living.laid.filter((l) => l.frame.includes('/flash-')).length;
    const dying = death.starts.map((start) => at(start));
    expect(dying.map((d) => d.darks)).toEqual(dying.map(() => [rim.darkRgb]));
    expect(dying.map((d) => d.count)).toEqual(dying.map(() => worn));
    // the four keys in turn, the rim gold and the body whole until the last key
    death.starts.forEach((start, k) => {
      const seen = at(start);
      expect(seen.key).toBe(`${ELITE.part}/death-${k + 1}`);
      expect(seen.golds).toEqual([rim.goldRgb]);
      expect(seen.alpha).toBe(1);
    });
    // the last key's first half: the body whole, the gold on its way to the dark line's colour, dark at the half
    const quarter = at(last + tail / 4);
    expect(quarter.alpha).toBe(1);
    expect(quarter.golds).toHaveLength(1);
    expect(quarter.golds[0]).not.toBe(rim.goldRgb);
    expect(quarter.golds[0]).not.toBe(rim.darkRgb);
    expect(at(last + tail / 2).golds).toEqual([rim.darkRgb]);
    expect(at(last + tail / 2).alpha).toBe(1);
    // as it darkens the rim draws in: whole at the key's start, less at the quarter, at the body's own dark edge at the half
    const whole = at(last).reach;
    expect(whole).toBeCloseTo(look.darkOutsideL + rim.goldL + rim.darkL, 9);
    expect(quarter.reach).toBeLessThan(whole);
    expect(quarter.reach).toBeGreaterThan(look.darkOutsideL);
    expect(at(last + tail / 2).reach).toBeCloseTo(look.darkOutsideL, 9);
    // the second half: the body goes, and wears no rim while it does; nothing of it is left at the end
    const going = at(last + (tail * 3) / 4);
    expect(going.golds).toEqual([]);
    expect(going.alpha).toBeGreaterThan(0);
    expect(going.alpha).toBeLessThan(1);
    // at the clip's own end nothing of it is laid at all: not a frame at no opacity (the lead, Dec 7, 2026, 9:35 PM MT;
    // dead-spent.test.ts), and the tick before it the last key is still laid
    expect(at(death.ticks - 1).key).toBe(`${ELITE.part}/death-${death.starts.length}`);
    const spent = sink(DEAD + death.ticks);
    regularPainter(elite, every)(item({ form: 'elite', deadAt: DEAD } as Partial<WorldItem>), spent.sink);
    expect(spent.laid).toEqual([]);
    // a regular's death has no such half: it fades over its whole last key
    expect(body.clips.rimGoesDark).toBe(false);
    expect(mixRgb(rim.goldRgb, rim.darkRgb, 0)).toBe(rim.goldRgb);
    expect(mixRgb(rim.goldRgb, rim.darkRgb, 1)).toBe(rim.darkRgb);
  });

  it('lays the veteran ring outside the elite rim: light inside, dark outside, the plan\'s colours and px (LR202)', () => {
    const ELITE = PAINTED.find((b) => b.elite && b.id === BOAR.id)!;
    const veteran = regularBody(ELITE.id, ELITE.part, true, true);
    const s = sink(0);
    regularPainter(veteran, every)(item({ form: 'elite' }), s.sink);
    const rim = eliteRim(), ring = veteranRing(), look = edgeAndShadow();
    const rings = s.laid.filter((l) => l.frame.includes('/flash-'));
    expect(rings.length % 4).toBe(0);
    const n = rings.length / 4;
    const reach = (from: number): number[] => rings.slice(from * n, (from + 1) * n).map((l) => Math.hypot(l.x - 3, l.y - 4));
    const tints = (from: number): number[] => [...new Set(rings.slice(from * n, (from + 1) * n).map((l) => l.tint))];
    // from the farthest in: the ring's dark, the ring's light, the rim's dark, the rim's gold
    expect([tints(0), tints(1), tints(2), tints(3)]).toEqual([[ring.darkRgb], [ring.lightRgb], [rim.darkRgb], [rim.goldRgb]]);
    const rimR = look.darkOutsideL + rim.goldL + rim.darkL;
    for (const r of reach(3)) expect(r).toBeCloseTo(look.darkOutsideL + rim.goldL, 9);
    for (const r of reach(2)) expect(r).toBeCloseTo(rimR, 9);
    for (const r of reach(1)) expect(r).toBeCloseTo(rimR + ring.lightL, 9);
    for (const r of reach(0)) expect(r).toBeCloseTo(rimR + ring.lightL + ring.darkL, 9);
    // LR202's px on the upright phone, where LR175 measures a body of the Elite's length
    const pxPerL = kept.values.elite_rim_proof_phone_px.value / drawnLengthL('Elite');
    expect(ring.lightL * pxPerL).toBeCloseTo(kept.values.veteran_ring_light_px.value, 12);
    expect(ring.darkL * pxPerL).toBeCloseTo(kept.values.veteran_ring_dark_px.value, 12);
    expect(ring.fromLevel).toBe(settingNumber('elite_veteran_from_level'));
    // where the sink gives the length of a device pixel (R11), every line is its stated count of whole device px
    const PIXEL_L = 1 / 64, px = sink(0);
    regularPainter(veteran, every)(item({ form: 'elite' }), { ...px.sink, pixelL: PIXEL_L } as WorldSink);
    const inPx = px.laid.filter((l) => l.frame.includes('/flash-')).map((l) => (Math.hypot(l.x - 3, l.y - 4) - look.darkOutsideL) / PIXEL_L);
    const counts = [rim.goldPx + rim.darkPx + ring.lightPx + ring.darkPx, rim.goldPx + rim.darkPx + ring.lightPx, rim.goldPx + rim.darkPx, rim.goldPx];
    counts.forEach((count, k) => { for (const got of inPx.slice(k * n, (k + 1) * n)) expect(got).toBeCloseTo(count, 9); });
    expect([rim.goldPx, rim.darkPx, ring.lightPx, ring.darkPx]).toEqual([kept.values.elite_rim_gold_px.value, kept.values.elite_rim_dark_px.value, kept.values.veteran_ring_light_px.value, kept.values.veteran_ring_dark_px.value]);
    // an elite that is no veteran wears the rim alone; a regular cannot be a veteran
    const plain = sink(0);
    regularPainter(regularBody(ELITE.id, ELITE.part, true), every)(item({ form: 'elite' }), plain.sink);
    expect(plain.laid.filter((l) => l.frame.includes('/flash-'))).toHaveLength(n * 2);
    expect(regularBody(BOAR.id, BOAR.part, false, true).veteran).toBe(false);
    // no line of the register is a veteran's until the seam says which body is one
    // (the lines of this folder's own bodies: the big bodies' folder adds its own after them, index.ts)
    const own = bodyLines().filter((l) => PAINTED.some((b) => b.id === l.look && b.forms.includes(l.form)));
    expect(own.length).toBe(PAINTED.reduce((sum, b) => sum + b.forms.length, 0));
  });

  it('wears the veteran ring by the item\'s bit, read by its name, at the plan\'s px in a window of any width (LR202, R46; BUILD-46, 12 (b))', () => {
    const ELITE = PAINTED.find((b) => b.elite && b.id === BOAR.id)!;
    const elite = regularBody(ELITE.id, ELITE.part, true);
    const rim = eliteRim(), ring = veteranRing(), look = edgeAndShadow();
    const flashes = (laid: Laid[]): Laid[] => laid.filter((l) => l.frame.includes('/flash-'));
    // the bit is the world's own, by its name: none while the world's FLAG does not carry it
    expect(veteranBit()).toBe((FLAG as { readonly veteran?: number }).veteran ?? 0);
    // a bit no flag of the world holds stands for it here, so the test runs before and after the name lands
    const held = [veteranBit(), ...Object.values(FLAG as unknown as Record<string, number>)];
    const bit = 2 * Math.max(...held);
    for (const one of held) expect(one & bit).toBe(0);
    const paint = regularPainter(elite, every, 0, bit);
    const plain = sink(0), vet = sink(0), other = sink(0);
    paint(item({ form: 'elite' }), plain.sink);
    paint(item({ form: 'elite', flags: bit }), vet.sink);
    paint(item({ form: 'elite', flags: FLAG.carriesGold | FLAG.leaving }), other.sink);
    const n = flashes(plain.laid).length / 2;
    expect(n).toBeGreaterThan(0);
    expect(flashes(vet.laid)).toHaveLength(n * 4);
    expect(flashes(other.laid)).toHaveLength(n * 2);
    expect([...new Set(flashes(vet.laid).slice(0, n * 2).map((l) => l.tint))]).toEqual([ring.darkRgb, ring.lightRgb]);
    // with no bit to read, no item is a veteran; a regular wears no ring whatever its item says
    const none = sink(0), regular = sink(0);
    regularPainter(elite, every, 0, 0)(item({ form: 'elite', flags: bit }), none.sink);
    regularPainter(body, every, 0, bit)(item({ flags: bit }), regular.sink);
    expect(flashes(none.laid)).toHaveLength(n * 2);
    expect(flashes(regular.laid)).toHaveLength(0);
    // a veteran that fades wears neither line (as the rim)
    const fading = sink(0);
    paint(item({ form: 'elite', flags: bit | FLAG.untargetable }), fading.sink);
    expect(flashes(fading.laid)).toHaveLength(0);
    // the ring's px in a window: the plan's own count whatever the window's width (BUILD-46, 12 (b): the rim's own widths in every window)
    const PIXEL_L = 1 / 64;
    const reachPx = (widthPx: number | undefined): number[] => {
      const s = sink(0);
      paint(item({ form: 'elite', flags: bit }), { ...s.sink, pixelL: PIXEL_L, ...(widthPx === undefined ? {} : { widthPx }) } as WorldSink);
      const got = flashes(s.laid).map((l) => (Math.hypot(l.x - 3, l.y - 4) - look.darkOutsideL) / PIXEL_L);
      return [0, 1, 2, 3].map((k) => Math.round(got[k * n]! * 1e9) / 1e9);
    };
    const rimPx = rim.goldPx + rim.darkPx, phone = lineNumber('veteran_ring_phone_width_px');
    const want = [rimPx + ring.lightPx + ring.darkPx, rimPx + ring.lightPx, rimPx, rim.goldPx];
    expect(reachPx(undefined)).toEqual(want);
    for (const w of [phone, phone * 2, phone * 2 + 1, Math.round(phone / 2), Math.round(phone * 1.5)]) expect(reachPx(w), String(w)).toEqual(want);
  });

  it('moves an elite\'s head as a layer of its own between keys: eased by the tick, no farther than the squash limit, the same in a replay', () => {
    const ELITE = PAINTED.find((b) => b.elite && b.id === BOAR.id)!;
    const elite = regularBody(ELITE.id, ELITE.part, true);
    expect(elite.clips.layered).toBe(true);
    expect(body.clips.layered).toBe(false);
    // a book whose heads stand `step` L farther along the facing with each key of a clip, and as far down
    const HEAD = { wL: 0.4, hL: 0.5 };
    const book = (step: number): FrameBook => (name) => {
      const m = /\/(?:flash-)?head-[a-z]+-(\d+)$/.exec(name);
      return m ? { ...HEAD, ax: 0.5 - (Number(m[1]) * step) / HEAD.wL, ay: 0.5 - (Number(m[1]) * step) / HEAD.hL } : { wL: 1, hL: 2, ax: 0.5, ay: 0.9 };
    };
    const move = elite.clips.move, half = (move.starts[0]! + move.starts[1]!) / 2;
    const p = (n: string): string => `${ELITE.part}/${n}`;
    const capL = drawnLengthL('Elite') * codeMotionOfRegular().squashShare;
    const near = capL / 4;
    // on the tick a key begins the head stands in its key: the whole key, as a body with no layer
    const rest = sink(0);
    regularPainter(elite, book(near))(item({ form: 'elite' }), rest.sink);
    expect(rest.laid.slice(-2).map((l) => l.frame)).toEqual([p('move-1'), p('edge-move-1')]);
    expect(rest.laid.some((l) => l.frame.includes('head-'))).toBe(false);
    // half way through the key: what stays, then the head over it, moved (each holds its share of the outline pair)
    const mid = sink(half);
    regularPainter(elite, book(near))(item({ form: 'elite' }), mid.sink);
    expect(mid.laid.slice(-2).map((l) => l.frame)).toEqual([p('nohead-move-1'), p('head-move-1')]);
    const rings = mid.laid.slice(1, -2);
    expect(rings.length).toBeGreaterThanOrEqual(32);
    rings.forEach((l, i) => expect(l.frame).toBe(i % 2 === 0 ? p('flash-nohead-move-1') : p('flash-head-move-1')));
    const moved = (laid: Laid[], frame: string): [number, number] => {
      const l = laid.filter((x) => x.frame === frame).at(-1)!, home = book(near)(frame)!;
      // the head moves by its anchor: the shift in L of the picture's own space
      return [(home.ax - l.ax!) * home.wL, (home.ay - l.ay!) * home.hL];
    };
    // `ease-in-out` is half gone at half the time; the way is the whole way to the next key's head
    // (to the 6th place: the easing is found by bisection, clip.ts)
    for (const f of ['head-move-1', 'flash-head-move-1']) {
      expect(moved(mid.laid, p(f))[0], f).toBeCloseTo(near / 2, 6);
      expect(moved(mid.laid, p(f))[1], f).toBeCloseTo(near / 2, 6);
    }
    for (const l of mid.laid.slice(-2)) expect([l.x, l.y, l.alpha]).toEqual([3, 4, 1]);
    expect(moved(mid.laid, p('nohead-move-1'))).toEqual([0, 0]);
    // it only goes forward within a key, and arrives where the next key's head stands
    let before = 0;
    for (let t = move.starts[0]!; t < move.starts[1]!; t += (move.starts[1]! - move.starts[0]!) / 16) {
      const s = sink(t);
      regularPainter(elite, book(near))(item({ form: 'elite' }), s.sink);
      const at = t === move.starts[0]! ? 0 : moved(s.laid, p('head-move-1'))[0];
      expect(at).toBeGreaterThanOrEqual(before);
      expect(at).toBeLessThanOrEqual(near + 1e-12);
      before = at;
    }
    expect(before).toBeGreaterThan(near * 0.9);
    // a head that would go farther than the limit goes the limit's length and no more
    for (const share of [1 / 4, 1 / 2, 15 / 16]) {
      const far = sink(move.starts[0]! + (move.starts[1]! - move.starts[0]!) * share);
      regularPainter(elite, book(capL * 4))(item({ form: 'elite' }), far.sink);
      const l = far.laid.filter((x) => x.frame === p('head-move-1')).at(-1)!, home = book(capL * 4)(p('head-move-1'))!;
      const went = Math.hypot((home.ax - l.ax!) * home.wL, (home.ay - l.ay!) * home.hL);
      expect(went).toBeLessThanOrEqual(capL + 1e-12);
      if (share === 1 / 2) expect(went).toBeCloseTo(capL / 2, 6);
    }
    // the same moment lays the same parts, live or in a replay; a mirrored body mirrors the head with it
    const again = sink(half), left = sink(half);
    regularPainter(elite, book(near))(item({ form: 'elite' }), again.sink);
    regularPainter(elite, book(near))(item({ form: 'elite', facing: -1 }), left.sink);
    expect(again.laid).toEqual(mid.laid);
    expect(left.laid.at(-1)!.sx).toBe(-mid.laid.at(-1)!.sx);
    expect(left.laid.at(-1)!.ax).toBe(mid.laid.at(-1)!.ax);
    // a fading body is drawn whole, and so is a body of a part with no head of its own
    const fading = sink(half);
    regularPainter(elite, book(near))(item({ form: 'elite', flags: FLAG.untargetable }), fading.sink);
    expect(fading.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, p('move-1'), p('edge-move-1')]);
    const none = sink(half);
    regularPainter(elite, (name) => (name.includes('head-') ? null : { wL: 1, hL: 2, ax: 0.5, ay: 0.9 }))(item({ form: 'elite' }), none.sink);
    expect(none.laid.slice(-2).map((l) => l.frame)).toEqual([p('move-1'), p('edge-move-1')]);
    // a hit's flash covers both layers
    const flash = sink(half);
    regularPainter(elite, book(near))(item({ form: 'elite', flags: FLAG.flash }), flash.sink);
    expect(flash.laid.slice(-2).map((l) => l.frame)).toEqual([p('flash-nohead-move-1'), p('flash-head-move-1')]);
    // AND IT IS LAID ONCE: the last two pictures alone are asked above, so a hit laid twice was seen by no clause; a hit elite lays the
    // shapes of its rim as at the same moment not hit, and the hit's two, one a layer
    expect(flash.laid.filter((l) => l.frame.includes('/flash-'))).toHaveLength(rings.length + 2);
    // the last key of a tell is held and left by a cut: the head stands in it (ENEMIES-animation.md l.50, l.55)
    const card = [...elite.clips.attacks.values()][0]!;
    const hold = sink(card.times.tell - 1);
    regularPainter(elite, book(near))(item({ form: 'elite', ...({ state: 'tell', until: card.times.tell } as object) }), hold.sink);
    expect(hold.laid.some((l) => l.frame.includes('head-'))).toBe(false);
  });

  it('reads the plan\'s lines as they stand in game-plan/ today', () => {
    expect((read() as { values: unknown }).values).toEqual(kept.values);
  });

  it('reads from src/data every line the plan gives in prose (DV16, DV31; O173), and the scripts\' copy of them says the same', () => {
    expect([...LINES_IN_DATA, ...LINES_OF_PROSE].sort()).toEqual(Object.keys(kept.values).sort());
    // TODAY: no line stands in the plan's prose alone (the lords' six and the crows' three are settings since
    // DV74, Dec 6, 2026); a line that does goes red here on the day the data names it, and is moved to LINES_IN_DATA.
    for (const name of LINES_OF_PROSE) {
      expect(lineInData(name), `${name} is named by src/data now: move it to LINES_IN_DATA`).toBe(false);
      expect(lineNumber(name), name).toBe(kept.values[name].value);
    }
    for (const name of LINES_IN_DATA) {
      const line = kept.values[name].value;
      if (typeof line === 'string') {
        expect(settingWord(name).toLowerCase(), name).toBe(line.toLowerCase());
        expect(lineColour(name), name).toBe(parseInt(line.slice(1), 16));
      } else {
        expect(settingNumber(name), name).toBe(line);
        expect(lineNumber(name), name).toBe(line);
      }
    }
  });
});
