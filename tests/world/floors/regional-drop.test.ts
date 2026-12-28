import { expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { paintRaised, paintRaisedFalling, paintRaisedFoot } from '../../../src/world/floors/raised';

function paint(dropLand: string, props: Partial<WorldItem> = {}) {
  const item: WorldItem = {
    ...blankItem(), kind: 'solid', look: 'barrier', what: 'block', dropLand,
    x: 2, y: 5, size: .65, ...props,
  };
  const strokes: { key: string; x: number; y: number; width: number; alpha: number }[] = [];
  function put(key: string, x: number, y: number, width: number, _h: number,
    _a: number, _colour: number, alpha: number) { strokes.push({ key, x, y, width, alpha }); }
  const draw = item.form === 'foot' ? paintRaisedFoot : item.form === 'falling' ? paintRaisedFalling : paintRaised;
  draw(item, { add: put, picture: put, now: 100 } as WorldSink);
  return strokes;
}

const air = { form: 'falling', state: 'falling' };
const gone = { brokenAt: 99, state: 'shattered' };
it.each(['LA3', 'LA4', 'LA5', 'LA6', 'LA7', 'LA8'])('%s: drops over a fixed, growing footprint', land => {
  const early = paint(land, { ...air, t: 0 });
  const late = paint(land, { ...air, t: 1 });
  expect(early.length).toBeGreaterThan(1);
  expect(late[0]!.y - early[0]!.y).toBeGreaterThan(2);
  expect(late.some(s => s.key.startsWith('walls-la1/'))).toBe(false);
  const foot = { ...air, form: 'foot' };
  const start = paint(land, { ...foot, t: 0 });
  const end = paint(land, { ...foot, t: 1 });
  expect(start[0]!.width).toBeLessThan(end[0]!.width);
  expect([...start, ...end].every(s => s.x === 2 && s.y === 5)).toBe(true);
  if (land !== 'LA7') expect(end).toEqual(paint(land, { form: 'foot' }));
});

it.each(['LA3', 'LA4', 'LA5', 'LA6', 'LA8'])('%s: solid, passing, and crumbling are distinct', land => {
  const solid = paint(land);
  expect(solid.length).toBeGreaterThan(1);
  expect(paint(land, { state: 'passing' }).every(s => s.alpha < .5)).toBe(true);
  const chips = paint(land, { ...gone, t: .95 });
  expect(chips.length).toBeGreaterThan(0);
  expect(chips.every(s => s.alpha <= .26)).toBe(true);
  expect(paint(land, { ...gone, t: 1 })).toEqual([]);
  expect(paint(land, { ...gone, t: .5, form: 'foot' })).toEqual([]);
});

it('turns the Glade dust ball over to the hanging cloud without a solid or debris', () => {
  expect(paint('LA7')).toEqual([]);
  expect(paint('LA7', { form: 'foot' })).toEqual([]);
  expect(paint('LA7', gone)).toEqual([]);
});

it('keeps the long Owl log exclusive to Blackwood', () => {
  const log = { ...air, x2: .45, t: 1 };
  expect(paint('LA2', log)).toEqual(paint('LA2', { x2: .45 }));
  expect(paint('LA2', log).length).toBeGreaterThan(0);
  expect(paint('LA1', log)).toEqual([]);
});
