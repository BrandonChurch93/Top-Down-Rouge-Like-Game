// O126: the lords' neutral entry marks stand on the contract's hazard that hurts nobody (CONTRACT 3, H4:
// `Hazard.effect: 'none'`, "a mark on the ground only (a spawn circle, an entry circle ...)"; R71: the mark
// kind 'spot', "a neutral broken circle where a body will stand"), and no longer in the fight's bag alone.
// The plan: game-plan/ENEMIES-lords.md l.41 (a helper's entry is marked and "non-damaging"), l.32 (FX6:
// "V6/W4/G4 are broken neutral entry cues"), and the Tell and the Strike of each calling card.
// What a test expects is the plan's own line (plan-lords.ts) or the contract's word.
import { describe, expect, it, vi } from 'vitest';
import { isNeutralMarkKind, neutralMarkStrays } from '../../../../src/sim/contract/index';
import type { Hazard } from '../../../../src/sim/contract/index';
import { enter, events, hazards, lordBody, lordFixture, neutrals, own, rideTo, tick, toGate, toPhase, untilStep, view } from './helpers';
import type { LordFixture } from './helpers';
import { take } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The three calling cards of the eight lords (FX6, l.32), each with its land. */
const CALLS = [
  { land: 1, code: 'V6', heading: 'V6. To the Gate, Castellan Vane' },
  { land: 2, code: 'W4', heading: 'W4. Call the Hunt, The Horned Warden' },
  { land: 7, code: 'G4', heading: 'G4. Loose the Pale Hunt, The Gloaming Queen' },
];

/** The name on a card, which its hazards carry (Hazard.attack). */
const nameOf = (heading: string): string => /^\w+\. (.+), /.exec(heading)![1]!;

/** The fight at the first tick of a calling card's tell (each is a card of Phase II). */
function toCall(land: number, code: string, rider = false): LordFixture {
  const f = lordFixture({ land, rider });
  enter(f);
  toPhase(f, 2);
  untilStep(f, 'tell', code);
  return f;
}

/** A hazard as its tick left it: the fields a later tick may change. */
const stood = (h: Hazard): { id: number; phase: Hazard['phase'] } => ({ id: h.id, phase: h.phase });

describe.each(CALLS)('$code: its entry marks are hazards that hurt nobody (O126)', ({ land, code, heading }) => {
  const [radius] = take(heading, 'Tell', '^Two neutral spawn marks of radius NUM L');

  it('at the tell each entry mark is a hazard of the lord with the effect `none`, a circle of the card\'s radius under the neutral mark `spot`, told from the tell\'s first tick to the strike\'s first', () => {
    const f = toCall(land, code);
    const o = own(f);
    expect(o.from).toBe(f.state.clock.tick);
    const marks = neutrals(f);
    expect(marks).toHaveLength(2);
    for (const h of marks) {
      expect(h).toMatchObject({ owner: 'boss', ownerId: lordBody(f).id, attack: nameOf(heading), card: code, phase: 'tell', effect: 'none', raw: 0, once: false });
      expect(h.shape).toMatchObject({ kind: 'circle', r: radius });
      expect(h.mark).toEqual({ kind: 'spot', shape: h.shape, from: o.from });
      expect(isNeutralMarkKind(h.mark!.kind)).toBe(true);
      expect(neutralMarkStrays(h)).toBe(false);
      expect(h.tellAt).toBe(o.from);
      expect(h.liveAt).toBe(o.until);
      expect(h.endAt).toBe(o.until + o.strikeTicks);
    }
    // No danger mark stands, and none is in the list of the card's marks that hurt (the way out, the beats).
    expect(hazards(f)).toEqual([]);
    expect(o.hazards).toEqual([]);
    // The view names the same marks, each by its hazard.
    expect(view(f).marks.map((m) => ({ id: m.id, card: m.card, kind: m.kind, x: m.x, y: m.y, r: m.r })))
      .toEqual(marks.map((h) => ({ id: h.id, card: code, kind: 'entry', x: (h.shape as { x: number }).x, y: (h.shape as { y: number }).y, r: radius })));
  });

  it('the marks stand through the strike, live from its first tick, with the helpers stepping out at their middles, and are spent on the tick the strike ends', () => {
    const f = toCall(land, code);
    const marks = neutrals(f);
    const before = f.calls.spawned.length;
    untilStep(f, 'strike', code);
    expect(f.state.clock.tick).toBe(marks[0]!.liveAt);
    expect(neutrals(f).map(stood)).toEqual(marks.map((h) => ({ id: h.id, phase: 'live' })));
    expect(f.calls.spawned.slice(before).map((s) => s.pos)).toEqual(marks.map((h) => ({ x: (h.shape as { x: number }).x, y: (h.shape as { y: number }).y })));
    while (own(f).step === 'strike') {
      expect(neutrals(f).map(stood)).toEqual(marks.map((h) => ({ id: h.id, phase: 'live' })));
      tick(f);
    }
    expect(f.state.clock.tick).toBe(marks[0]!.endAt);
    expect(neutrals(f)).toEqual([]);
    expect(f.state.hazards.filter((h) => marks.some((m) => m.id === h.id) && h.phase !== 'spent')).toEqual([]);
    expect(view(f).marks).toEqual([]);
  });

  it('a rider who stands in an entry mark through the tell and the strike takes no hit of it (the real rider\'s step)', () => {
    const f = toCall(land, code, true);
    const [mark] = neutrals(f);
    const at = { x: (mark!.shape as { x: number }).x, y: (mark!.shape as { y: number }).y };
    const hp = f.state.rider.hp;
    let stoodIn = 0;
    while (own(f).card === code && (own(f).step === 'tell' || own(f).step === 'strike')) {
      rideTo(f, at);
      if (neutrals(f).some((h) => h.id === mark!.id)) stoodIn += 1;
      tick(f);
    }
    expect(stoodIn).toBe(mark!.endAt - mark!.tellAt!);
    expect(events(f, 'riderHit').filter((e) => e.attack === nameOf(heading))).toEqual([]);
    expect(f.state.rider.hp).toBe(hp);
  });

  it('the beats say the card once, off his body and with the class `none`: no beat and no `hazardEnded` is said of an entry mark', () => {
    const f = toCall(land, code);
    const ids = neutrals(f).map((h) => h.id);
    const from = f.ctx.events.length;
    while (own(f).card === code && own(f).step !== 'rest') tick(f);
    const said = f.ctx.events.slice(from);
    const beats = [...events(f, 'attackBeat')].filter((e) => e.attack === nameOf(heading));
    expect(beats.filter((e) => e.beat === 'tell')).toHaveLength(1);
    for (const e of beats) expect(e).toMatchObject({ hazard: -1, class: 'none' });
    expect(beats.some((e) => ids.includes(e.hazard))).toBe(false);
    expect(said.filter((e) => e.type === 'hazardEnded' && e.attack === nameOf(heading))).toEqual([]);
  });

  it('a gate reached in the tell ends the marks with every other mark of his: none stands in the break', () => {
    const f = toCall(land, code);
    const ids = neutrals(f).map((h) => h.id);
    expect(ids).toHaveLength(2);
    tick(f);
    toGate(f);
    expect(own(f).step).toBe('break');
    expect(neutrals(f)).toEqual([]);
    expect(f.state.hazards.filter((h) => ids.includes(h.id) && h.phase !== 'spent')).toEqual([]);
    expect(view(f).marks).toEqual([]);
  });

  it('a Rise again in the tell clears the marks with every attack in flight (l.43): none stands in his rest', () => {
    const f = toCall(land, code);
    const ids = neutrals(f).map((h) => h.id);
    expect(ids).toHaveLength(2);
    tick(f);
    f.modules.boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(own(f).step).toBe('rest');
    expect(neutrals(f)).toEqual([]);
    expect(f.state.hazards.filter((h) => ids.includes(h.id) && h.phase !== 'spent')).toEqual([]);
    expect(view(f).marks).toEqual([]);
  });
});
