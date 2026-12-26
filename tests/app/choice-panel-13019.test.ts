// Unlike the tablet banner, the upright heading sits inside the panel.
// Check the actual composition: fading that whole tree compounds the fades.
import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { momentData } from '../../src/app/hand-moment/data';
import { holds } from '../../src/app/hand-moment/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { DIM_LAYER, type Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { composed, presentHand, SEED, toHand } from './helpers';

const pieces = (page: Composed, part: string) => page.items.filter(i =>
  i.kind !== 'text' && i.piece?.part === part && i.alpha > 0);
const dim = (page: Composed) => page.items.flatMap(i =>
  i.kind === 'rect' && i[DIM_LAYER] && i.fill ? [i.alpha * i.fill.alpha] : []);
const letters = (page: Composed) => page.items.flatMap(i =>
  i.kind === 'text' && i.text === words('run.card.title') ? [i.alpha * i.color.alpha] : []);

it.each([
  { pct: 100, calm: false }, { pct: 125, calm: false }, { pct: 150, calm: false },
  { pct: 100, calm: true },
])('upright final pick: trim follows letters, panel follows dim (Text $pct, reduced $calm)', ({ pct, calm }) => {
  const c = createCore({ seed: SEED, handMoment: true, deviceReduceMotion: calm,
    window: { name: null, width: 393, height: 852, deviceScale: 1, touch: true,
      insets: { top: 0, right: 0, bottom: 0, left: 0 } } });
  c.setTextSize(pct);
  toHand(c);
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No hand');
  expect([c.layout().family, c.store.textSizePct(), c.options().reduceMotion, hand.cards[0]?.item, state.xp.handQueue])
    .toEqual(['upright_phone', pct, calm, 'knight_lance', []]);
  // toHand waits for the rules. The app also requires the entrance to end.
  const gate = () => [state.run.gateTick, state.clock.tick, hand.inputFrom, c.ui().handMoment?.name,
    c.ui().handMoment?.step, c.ui().handOpen];
  const before = gate();
  for (let left = ticksOf(momentData().inputOpensS); left && c.ui().handMoment?.name === 'entrance'; left--)
    expect(c.step()).toBe(true);
  expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  expect([hand.handNo, hand.op, c.ui().handMoment?.name, state.stats.cards]).toEqual([1, 1, 'rest', 0]);
  const rest = presentHand(c);
  expect(letters(rest)).toEqual([1]);
  expect(dim(rest)).toHaveLength(1);
  const shade = dim(rest)[0]!;
  expect(shade).toBeGreaterThan(0);
  const face = (p: Composed) => pieces(p, 'panel.frame').map(i => i.alpha);
  expect(face(rest)).toEqual([1]);
  // Exclude the HUD seal and any dividers below the heading.
  const { x, y } = pieces(rest, 'seal.star.wax')[0]!.rect;
  const ruleY = Math.min(...pieces(rest, 'divider.star').map(i => i.rect.y));
  const trim = (p: Composed) => [
    ...pieces(p, 'panel.crest'), ...pieces(p, 'seal.star.wax'),
    ...pieces(p, 'seal').filter(({ rect: r }) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height),
    ...pieces(p, 'divider.star').filter(i => i.rect.y === ruleY),
    ...pieces(p, 'divider.arm').filter(i => i.rect.y === ruleY),
  ].map(i => i.alpha);
  const original = trim(rest);
  expect(original).toHaveLength(7);
  const steps = holds(momentData(), calm).choice;
  // Tap at the centre of the bound row. A bare act lacks the finger's
  // contact and lift. On a one-open layout the first row is already open.
  const row = rest.controls.find(i => i.id === 'card:0' && i.enabled && !i.unseen)!;
  const xTap = row.hit.x + row.hit.width / 2, yTap = row.hit.y + row.hit.height / 2;
  const under = [...rest.controls].reverse().find(i => !i.unseen && xTap >= i.hit.x && yTap >= i.hit.y
    && xTap < i.hit.x + i.hit.width && yTap < i.hit.y + i.hit.height);
  expect(under).toBe(row);
  console.log('upright gate', JSON.stringify({ pct, calm, before, ready: gate(), xTap, yTap }));
  expect(c.ui().handOpen ?? 0).toBe(0);
  expect(c.handRest(row)).toBe(true);
  expect(c.handLift()).toBe('tap');
  expect(state.stats.cards).toBe(0);
  expect(c.act(row.id)).toBe('input');
  const wrongTrim: number[] = [], wrongFace: number[] = [];
  const samples = [];
  for (let step = 0; step < steps; step++) {
    expect(c.step()).toBe(true);
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', chosen: 0, step });
    const page = composed(c);
    const light = letters(page)[0] ?? 0;
    const alpha = trim(page), panel = face(page);
    const remaining = dim(page)[0]! / shade;
    if (alpha.length !== (light ? original.length : 0)
        || alpha.some((a, i) => Math.abs(a - original[i]! * light) > 1e-8)) wrongTrim.push(step);
    if (panel.length !== 1 || !(Math.abs(panel[0]! - remaining) < 1e-8)) wrongFace.push(step);
    if (!step || !light && samples.length === 1 || step === steps - 1)
      samples.push({ step, light, alpha, panel, remaining });
  }
  console.log('upright choice', JSON.stringify({ pct, calm, samples, wrongTrim, wrongFace }));
  expect(samples).toHaveLength(3);
  expect(samples[2]!.remaining).toBeLessThan(1);
  c.step();
  expect([c.screen().id, state.stats.cards, state.build.weapons[1]?.item]).toEqual(['hud', 1, 'knight_lance']);
  expect({ wrongTrim, wrongFace }).toEqual({ wrongTrim: [], wrongFace: [] });
});
