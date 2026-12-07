// THE SNAG'S ENDING, HANDED TO ITS PAINTER (the mapper's row O1898, the first of its two parts; the lead's
// order of Dec 7, 2026, 12:28 AM MT; src/scenes/level/patch-fades.ts).
// THE PLAN: game-plan/ENEMIES-behaviours.md l.543, the Briar Snag's Recovery, "0.30 s harmless fade".
// THE BED IS THE RULES' OWN: the enemies' module steps a state (tests/sim/enemies/driver.ts, makeBed) and
// the snag is laid by the rules' own hand (src/sim/enemies/landrule.ts, leaveSnag), so what is held is the
// snag the game lays and not a hazard shaped by this test.
// WHAT IS HELD:
//  - THE RULES, as the scene reads them: the snag is in the list to the tick before its `endAt` and in no
//    list from `endAt` on; the rest of its site is at least as long as the fade;
//  - while the rules list it: one item, the rules' `endAt` on it, no `keptUntil`;
//  - RED FIRST: from `endAt` on, for the ticks of the card's Recovery and no tick more, the scene lists the
//    patch ON, one item, where and as it stood in its last live picture, with the rules' `endAt` and with
//    `keptUntil` the first tick it is listed no more; then nothing, through the rest of its site and after;
//  - a snag the rules take off BEFORE its `endAt` (dropped: l.517) is listed no more at once (the PICK);
//  - a patch that slows on no card of the land rules ends as before: nothing is listed on;
//  - with the model's switch off BY NAME (SceneModel.patchFade) nothing is listed on: the list is as it was
//    before the row; the word of kinds.ts stands ON;
//  - reset() forgets a fade; a second tick() of the same tick (the world stands) changes nothing.
// Not a test of the view: the bed is laid at a view of 1 by name (VIEW_OF_ONE). Every number is read from the
// data or from the made state; the shares of a step and the distances in radii are the test's own.
import { describe, expect, it } from 'vitest';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard } from '../../../src/sim/contract/index';
import { landRuleAttack, views } from '../../../src/data/index';
import type { LandRuleAttackCard } from '../../../src/data/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { SNAG_CARRIERS, leaveSnag, snagRadius, snagTimes } from '../../../src/sim/enemies/landrule';
import { PATCH_FADE_LISTED } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { fadeTicksOf } from '../../../src/scenes/level/patch-fades';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from '../../sim/enemies/driver';
import type { Bed } from '../../sim/enemies/driver';
import { copy } from './run';

/** The shares of a step the pictures are read at: the test's own. */
const SHARES = [0, 1 / 2, 1] as const;
/** How many radii of the snag from the knight it is laid, and how many ticks are read past its site's rest: the test's own. */
const RADII_OFF = 6;
const TICKS_PAST = 8;
/** The rows a mark of the ground is listed in. */
const ROWS: readonly string[] = ['hazard', 'warning'];
/** The fields of an item that say where and how its patch stands: the same on the last live picture and on every picture of the fade. */
const STANDS = ['kind', 'look', 'form', 'mark', 'shape', 'x', 'y', 'size', 'size2', 'angle', 'arc', 'liveAt', 'endAt', 't', 'cut', 'seen', 'maker'] as const;

interface Made { bed: Bed; model: SceneModel; h: Hazard; fade: number; rest: number; tick(): void }

/** A bed of the rules with one snag laid by the rules' own hand, beside the knight, its carrier a view away. */
function made(): Made {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const r = snagRadius();
  const at = { x: bed.state.rider.pos.x + r * RADII_OFF, y: bed.state.rider.pos.y };
  const e = bed.put(bodyId(bed.data, 'LA2', SNAG_CARRIERS[0]!), 'regular', { x: at.x + bed.state.view.w, y: at.y });
  const h = leaveSnag(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, at);
  if (h === null) throw new Error('the rules laid no snag on the bed');
  const card = h.card;
  if (card === undefined || !(views.landRuleAttacks.order as readonly string[]).includes(card)) throw new Error(`the snag's card is no card of the land rules: ${String(card)}`);
  const recovery = landRuleAttack(card as LandRuleAttackCard).numbers.recovery_s;
  if (recovery === undefined) throw new Error(`the card "${card}" names no Recovery in the data`);
  const model = new SceneModel();
  let sent = bed.events.length;
  const tick = (): void => {
    model.tick(bed.state, bed.events.slice(sent));
    sent = bed.events.length;
  };
  tick();
  return { bed, model, h, fade: ticksOf(recovery), rest: bed.ctx.ticks(snagTimes().rest), tick };
}

const inRules = (m: Made, id: number): boolean => m.bed.state.hazards.some((h) => h.id === id && h.phase !== 'spent');
const itemsOf = (m: Made, id: number, share: number): DrawItem[] => copy(m.model.list(m.bed.state, share)).filter((o) => ROWS.includes(o.kind) && o.id === id);
const standsOf = (o: DrawItem): Record<string, unknown> => Object.fromEntries(STANDS.map((k) => [k, o[k]]));

describe('a Briar Snag that ran out is listed on through its harmless fade (O1898)', () => {
  it('the card names the fade in the data, and the rest of the site is no shorter', () => {
    const m = made();
    expect(m.fade).toBeGreaterThan(0);
    expect(fadeTicksOf(m.h)).toBe(m.fade);
    expect(m.rest).toBeGreaterThanOrEqual(m.fade);
  }, RIDE_LIMIT_MS);

  it('RED FIRST: listed by the rules to the tick before its endAt; then listed on by the scene for the fade, as it last stood, with endAt and keptUntil; then no more', () => {
    const m = made();
    const { h, bed } = m;
    const endAt = h.endAt;
    const until = endAt + m.fade;
    const last = endAt + m.rest + TICKS_PAST;
    let lastLive: Record<string, unknown> | null = null;
    let firstGone = -1;
    let listedOn = 0;
    // A bound of its own: the ticks from now to past the site's rest, counted from the state.
    for (let i = bed.state.clock.tick; i < last; i++) {
      bed.step();
      m.tick();
      const now = bed.state.clock.tick;
      const listed = inRules(m, h.id);
      if (!listed && firstGone < 0) firstGone = now;
      for (const share of SHARES) {
        const what = `tick ${now} (endAt ${endAt}, the fade to ${until}), the picture at ${share}`;
        const of = itemsOf(m, h.id, share);
        if (listed) {
          expect(of.length, what).toBe(1);
          expect(of[0]!.endAt, what).toBe(endAt);
          expect(of[0]!.keptUntil, what).toBeUndefined();
          if (share === SHARES[SHARES.length - 1]) lastLive = standsOf(of[0]!);
        } else if (now < until) {
          expect(of.length, `${what}: the patch is listed on`).toBe(1);
          expect(standsOf(of[0]!), `${what}: as it last stood`).toEqual(lastLive);
          expect(of[0]!.keptUntil, what).toBe(until);
          listedOn += share === SHARES[0] ? 1 : 0;
        } else {
          expect(of.length, `${what}: the fade is over`).toBe(0);
        }
      }
    }
    expect(firstGone, 'the rules: the state of the tick endAt is the first without the snag').toBe(endAt);
    expect(lastLive, 'the snag was seen live').not.toBeNull();
    expect(lastLive!['form']).toBe('live');
    expect(listedOn, 'the ticks it is listed on are the ticks of the card\'s Recovery').toBe(m.fade);
  }, RIDE_LIMIT_MS);

  for (const phase of ['tell', 'live'] as const) {
    it(`a snag the rules take off in its ${phase}, before its endAt, is listed no more from that tick (the PICK: dropped, no fade)`, () => {
      const m = made();
      const { h, bed } = m;
      const stop = phase === 'tell' ? h.liveAt - 1 : h.endAt - 1;
      for (let i = bed.state.clock.tick; i < stop; i++) {
        bed.step();
        m.tick();
      }
      expect(inRules(m, h.id)).toBe(true);
      expect(bed.state.hazards.find((x) => x.id === h.id)!.phase).toBe(phase);
      expect(itemsOf(m, h.id, 0).length).toBe(1);
      bed.state.hazards = bed.state.hazards.filter((x) => x.id !== h.id);
      m.tick();
      for (const share of SHARES) expect(itemsOf(m, h.id, share).length, `the picture at ${share}`).toBe(0);
    }, RIDE_LIMIT_MS);
  }

  it('a patch that slows on no card of the land rules ends as before: nothing is listed on', () => {
    const m = made();
    const { h, bed } = m;
    const { card: _card, ...rest } = h;
    void _card;
    const plain = addHazard(bed.state, { ...rest, shape: { ...h.shape }, mark: { ...h.mark!, shape: { ...h.mark!.shape } }, own: {} });
    expect(fadeTicksOf(plain)).toBe(0);
    for (let i = bed.state.clock.tick; i < h.endAt - 1; i++) {
      bed.step();
      m.tick();
    }
    expect(itemsOf(m, plain.id, 0).length).toBe(1);
    bed.step();
    m.tick();
    expect(inRules(m, plain.id)).toBe(false);
    expect(itemsOf(m, plain.id, 0).length, 'the plain patch').toBe(0);
    expect(itemsOf(m, h.id, 0).length, 'the snag beside it').toBe(1);
  }, RIDE_LIMIT_MS);

  it('with the switch off by name nothing is listed on, and on again the fade stands; the word stands ON', () => {
    expect(PATCH_FADE_LISTED).toBe(true);
    const m = made();
    expect(m.model.patchFade).toBe(PATCH_FADE_LISTED);
    const { h, bed } = m;
    for (let i = bed.state.clock.tick; i < h.endAt; i++) {
      bed.step();
      m.tick();
    }
    expect(inRules(m, h.id)).toBe(false);
    m.model.patchFade = false;
    for (const share of SHARES) expect(itemsOf(m, h.id, share).length, `off, the picture at ${share}`).toBe(0);
    m.model.patchFade = true;
    for (const share of SHARES) expect(itemsOf(m, h.id, share).length, `on, the picture at ${share}`).toBe(1);
  }, RIDE_LIMIT_MS);

  it('reset() forgets a fade; a second tick() of the same tick changes nothing', () => {
    const m = made();
    const { h, bed } = m;
    for (let i = bed.state.clock.tick; i < h.endAt; i++) {
      bed.step();
      m.tick();
    }
    expect(inRules(m, h.id)).toBe(false);
    const first = itemsOf(m, h.id, 0);
    expect(first.length).toBe(1);
    m.model.tick(bed.state, []);
    expect(itemsOf(m, h.id, 0)).toEqual(first);
    m.model.reset();
    m.model.tick(bed.state, []);
    expect(itemsOf(m, h.id, 0).length).toBe(0);
  }, RIDE_LIMIT_MS);
});
