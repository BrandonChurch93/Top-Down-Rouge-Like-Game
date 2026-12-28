import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { cryptStrike } from '../../../src/world/marks/strike-crypt';
import { at, enter, lordFixture, rideTo, tick, toPhase, untilStep, view } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { reader, recorder, sidesOf } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48, true, 1 / 96);

function draw(mark: WorldItem, now: number, rider = false) {
  const { sink, parts } = recorder(0, now);
  const card = cardOf(mark);
  if (rider) sink.riderBox = () => ({ x0: card.x - .18, x1: card.x + .18, y0: card.y - .6, y1: card.y + .6 });
  cryptStrike(mark, card, sink, n, w);
  return parts;
}

it.each(['D4', 'D6'])('%s strikes only in the active Pharaoh disk', code => {
  const f = lordFixture({ land: 4 });
  const body = enter(f);
  if (code === 'D6') {
    toPhase(f, 2);
    const angle = view(f).gate + Math.PI + Math.PI / 6;
    toTell(f, code, () => rideTo(f, at(body.pos, angle, 2)));
  } else toTell(f, code, () => inRange(f));
  const model = new SceneModel();
  const ground = () => {
    model.tick(f.state, []);
    return model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === code && !i.edges && !i.line) as WorldItem[];
  };
  const tells = ground();
  expect(tells).toHaveLength(code === 'D4' ? 1 : 2);
  for (const mark of tells) expect(draw(mark, f.state.clock.tick)).toHaveLength(0);
  untilStep(f, 'strike', code);
  const far = f.ctx.ticks(.35);
  const end = f.ctx.ticks(code === 'D4' ? .5 : .65);
  for (let t = 0; t < end; t++, tick(f)) {
    const now = f.state.clock.tick;
    const visible = ground().map(mark => ({ mark, parts: draw(mark, now) })).filter(row => row.parts.length);
    const beat = code === 'D4' ? (t < f.ctx.ticks(.38) ? 1 : 0) : t < f.ctx.ticks(.30) ? 1 : t >= far ? 2 : 0;
    expect(visible.length, `tick +${t}`).toBe(beat ? 1 : 0);
    for (const { mark, parts } of visible) {
      const card = cardOf(mark);
      expect(mark.strikeBeat ?? 1).toBe(beat);
      const corners = parts.flatMap(p => sidesOf(p).sides);
      expect(Math.max(...corners.map(p => Math.hypot(p.ax - card.x, p.ay - card.y)))).toBeLessThan(card.r);
      if (t !== (beat === 1 ? 0 : far)) continue;
      const final = draw(mark, now + 6);
      expect(draw({ ...mark, flags: mark.flags | REDUCE_MOTION_BIT }, now)).toEqual(final);
      if (code === 'D6') {
        const top = Math.min(...corners.map(p => p.ay));
        expect(Math.min(...final.map(p => p.y))).toBeLessThan(top - .3);
      } else {
        const tooth = card.x + .4 * card.r, gap = card.y + .1 * card.r;
        expect(reader(parts)(tooth, gap)).toBe(0);
        expect(reader(final)(tooth, gap)).toBeGreaterThan(0);
      }
      const clipped = draw(mark, now, true);
      expect(clipped.length).toBeGreaterThan(0);
      const ink = reader(clipped);
      for (const x of [-.15, 0, .15]) {
        for (let y = -.55; y < .6; y += .05) expect(ink(card.x + x, card.y + y)).toBe(0);
      }
      expect(draw({ ...mark, seen: 'spent' }, now)).toHaveLength(0);
      expect(draw({ ...mark, lordMark: undefined }, now)).toHaveLength(0);
    }
  }
});
