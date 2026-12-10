// A lord's mark that is a preview yet (src/sim/contract/types.ts, HazardMark.preview: "shown as an outline
// only and cannot hurt yet ... its owner clears the key when the fill starts"): what the frame says of it
// (events.ts: 'preview' "when such an outline is first shown", 'tell' "when its fill starts") and what the
// way-out check counts of it (game-plan/ENEMIES-lords.md l.719: the later pair of R6 is shown from the first
// moment "so it does not close floor on the first beat"). The card that lays one is of land 8 (the second
// lords' agent's R6); here the frame's part is asked by hand. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Shape, SimEvent } from '../../../../src/sim/contract/index';
import { answerable, laid, lay, lordOf, lordOwn } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { marksOf, sayMarks } from '../../../../src/sim/boss/lords/beats';
import { enter, kit, lordBody, lordFixture, rideTo, warn } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A mark of the test's own in the state's list, a preview from its first tick. */
function previewed(f: LordFixture, id: number, phase: Hazard['phase']): Hazard {
  const shape: Shape = { kind: 'circle', x: 2, y: 3, r: 1 };
  const h: Hazard = {
    id, ownerId: lordBody(f).id, owner: 'boss', attack: 'a card', class: 'Hit', phase, shape, liveAt: 5, endAt: 9, once: true, own: {},
    mark: { kind: 'cone', shape, from: f.state.clock.tick, preview: true },
  };
  f.state.hazards.push(h);
  return h;
}

/** The beats said since `from`, as their words. */
const beatsSince = (f: LordFixture, from: number): string[] =>
  (f.ctx.events.slice(from) as SimEvent[]).map((e) => (e.type === 'attackBeat' ? `${e.hazard}|${e.beat}` : e.type === 'hazardEnded' ? `ended|${e.hit}` : e.type));

describe('the beats of a mark that is a preview first (events.ts: preview, then tell at its fill)', () => {
  it('it says preview when first shown and no tell; nothing while it stays an outline; its tell when the key is cleared; then its strike and its end, once each', () => {
    const f = lordFixture({ land: 1 });
    warn(f);
    const body = lordBody(f);
    const from = f.ctx.events.length;
    const look = (ids: number[]) => marksOf(f.state, ids, 'x', undefined, [], () => 'named by its code');
    const h = previewed(f, 910, 'tell');
    const none = look([]);
    const shown = look([910]);
    expect(shown[0]!.preview).toBe(true);
    sayMarks(f.state, f.ctx, body, none, shown, false);
    expect(beatsSince(f, from)).toEqual(['910|preview']);
    // It stays an outline over a look: nothing more is said.
    sayMarks(f.state, f.ctx, body, shown, look([910]), false);
    expect(beatsSince(f, from)).toEqual(['910|preview']);
    // Its card clears the key (the fill starts): the tell, once.
    delete h.mark!.preview;
    const filled = look([910]);
    expect(filled[0]!.preview).toBe(false);
    sayMarks(f.state, f.ctx, body, shown, filled, false);
    sayMarks(f.state, f.ctx, body, filled, look([910]), false);
    expect(beatsSince(f, from)).toEqual(['910|preview', '910|tell']);
    h.phase = 'live';
    const live = look([910]);
    sayMarks(f.state, f.ctx, body, filled, live, false);
    sayMarks(f.state, f.ctx, body, live, look([]), false);
    expect(beatsSince(f, from)).toEqual(['910|preview', '910|tell', '910|strike', 'ended|false']);
    // The beat carries the mark's own words and place.
    const first = f.ctx.events[from] as Extract<SimEvent, { type: 'attackBeat' }>;
    expect(first).toMatchObject({ type: 'attackBeat', id: body.id, hazard: 910, body: body.body, attack: 'a card', class: 'Hit', beat: 'preview', pos: { x: 2, y: 3 } });
  });

  it('the key set to false clears it as the key taken away does', () => {
    const f = lordFixture({ land: 1 });
    warn(f);
    const body = lordBody(f);
    const from = f.ctx.events.length;
    const look = (ids: number[]) => marksOf(f.state, ids, 'x', undefined, [], () => 'named by its code');
    const h = previewed(f, 911, 'tell');
    const shown = look([911]);
    sayMarks(f.state, f.ctx, body, look([]), shown, false);
    h.mark!.preview = false;
    sayMarks(f.state, f.ctx, body, shown, look([911]), false);
    expect(beatsSince(f, from)).toEqual(['911|preview', '911|tell']);
  });

  it('a preview whose key is cleared on the tick it goes live says its strike and no tell after it; one ended as an outline says its end and neither', () => {
    const f = lordFixture({ land: 1 });
    warn(f);
    const body = lordBody(f);
    const from = f.ctx.events.length;
    const look = (ids: number[]) => marksOf(f.state, ids, 'x', undefined, [], () => 'named by its code');
    const h = previewed(f, 912, 'tell');
    const shown = look([912]);
    sayMarks(f.state, f.ctx, body, look([]), shown, false);
    delete h.mark!.preview;
    h.phase = 'live';
    sayMarks(f.state, f.ctx, body, shown, look([912]), false);
    expect(beatsSince(f, from)).toEqual(['912|preview', '912|strike']);
    const at = f.ctx.events.length;
    previewed(f, 913, 'tell');
    const outline = look([913]);
    sayMarks(f.state, f.ctx, body, look([]), outline, false);
    // A gate, a death, a Rise again or the card's own end takes it out of the lists as an outline.
    sayMarks(f.state, f.ctx, body, outline, look([]), true);
    expect(beatsSince(f, at)).toEqual(['913|preview', 'ended|false']);
  });

  it('a mark that is no preview says what it said before: its tell when laid, no preview', () => {
    const f = lordFixture({ land: 1 });
    warn(f);
    const body = lordBody(f);
    const from = f.ctx.events.length;
    const look = (ids: number[]) => marksOf(f.state, ids, 'x', undefined, [], () => 'named by its code');
    const h = previewed(f, 914, 'tell');
    delete h.mark!.preview;
    const told = look([914]);
    sayMarks(f.state, f.ctx, body, look([]), told, false);
    sayMarks(f.state, f.ctx, body, told, look([914]), false);
    expect(beatsSince(f, from)).toEqual(['914|tell']);
  });
});

describe('the way out and a preview (ENEMIES-lords.md l.719: it closes no floor until its fill)', () => {
  function bed(): { f: LordFixture; c: CardCtx; card: LordCard } {
    const f = lordFixture({ land: 1 });
    const body = enter(f);
    const fight = f.state.boss!;
    const lord = lordOf(f.ctx, f.land);
    const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord };
    const card = lord.cards[lord.section.fallback]!;
    const ring = fight.ring!;
    // The lord at one side, the rider at the other: the body shuts nothing of the rider's ground.
    body.pos = { x: ring.x, y: ring.y - ring.r / 2 };
    body.prev = { ...body.pos };
    rideTo(f, { x: ring.x, y: ring.y + ring.r / 2 });
    return { f, c, card };
  }

  it('a card whose one mark lies over all the ground the rider can reach is answerable while the mark is a preview, and not once its key is cleared', () => {
    const { c, card } = bed();
    expect(laid(c)).toEqual([]);
    const ring = c.fight.ring!;
    const all: Shape = { kind: 'circle', x: ring.x, y: ring.y, r: ring.r + ring.r };
    const strikeAt = c.state.clock.tick + c.ctx.ticks(card.tellS);
    const h = lay(c, card, all, strikeAt, 1);
    expect(laid(c).map((x) => x.id)).toEqual([h.id]);
    // As the card laid it, a filled mark: no way out.
    expect(answerable(c, card)).toBe(false);
    h.mark = { kind: 'cone', shape: all, from: c.state.clock.tick, preview: true };
    expect(answerable(c, card)).toBe(true);
    delete h.mark.preview;
    expect(answerable(c, card)).toBe(false);
  });

  it('a preview beside a filled mark: the filled one alone is counted', () => {
    const { c, card } = bed();
    const ring = c.fight.ring!;
    const rider = c.state.rider.pos;
    const all: Shape = { kind: 'circle', x: ring.x, y: ring.y, r: ring.r + ring.r };
    // A filled mark far from the rider, at the lord's side of the ring.
    const far: Shape = { kind: 'circle', x: c.body.pos.x, y: c.body.pos.y, r: c.kit.safeGapL };
    const strikeAt = c.state.clock.tick + c.ctx.ticks(card.tellS);
    lay(c, card, far, strikeAt, 1);
    const outline = lay(c, card, all, strikeAt, 1);
    outline.mark = { kind: 'cone', shape: all, from: c.state.clock.tick, preview: true };
    expect(answerable(c, card)).toBe(true);
    // The same two with the filled one where the rider stands and over all he can reach: no way out, preview or not.
    const { c: c2, card: card2 } = bed();
    const filled = lay(c2, card2, all, strikeAt, 1);
    const small: Shape = { kind: 'circle', x: rider.x, y: rider.y, r: c2.kit.safeGapL };
    const o2 = lay(c2, card2, small, strikeAt, 1);
    o2.mark = { kind: 'cone', shape: small, from: c2.state.clock.tick, preview: true };
    expect(filled.mark?.preview).not.toBe(true);
    expect(answerable(c2, card2)).toBe(false);
  });
});
