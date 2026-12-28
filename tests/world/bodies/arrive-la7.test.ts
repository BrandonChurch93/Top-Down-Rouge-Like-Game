import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { arriveLA7 } from '../../../src/world/bodies/arrive-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

function landing(body: string, p: number, props: Partial<WorldItem> = {}, tier = '', w = 1, rot = 0) {
  const look = 'enemy_la7_' + body;
  return arriveLA7(item('enemy', { look, form: 'regular', ...props }), 'field-la7' + tier + '/' + look, w, 1, rot, p);
}

it('catches the hound on its paws and lets the shield overtake its heel before bracing', () => {
  const dog = 'gloam_hound', knight = 'blackthorn_knight';
  expect(landing(dog, 0)!.dy).toBeLessThan(0);
  expect(landing(dog, 1 / 3)!.dy).toBeGreaterThan(landing(knight, 1 / 3)!.dy);
  expect(landing(knight, 1 / 3)!.dx).toBeGreaterThan(0);
  expect(landing(knight, 2 / 3)!.dx).toBeLessThan(0);
  const mirrored = landing(knight, 1 / 3, {}, '-tough', -1, Math.PI / 2)!;
  expect(mirrored.dy).toBeCloseTo(-landing(knight, 1 / 3)!.dx);
  expect(landing('will_o_wisp', 0)!.from).toBeLessThan(landing('will_o_wisp', 0)!.to);
  expect(landing('cap_blight_toadstool', 0)!.from).toBeGreaterThan(landing('cap_blight_toadstool', 0)!.to);
});

it('gives the court a fourth ready pose and hands off at the grace boundary', () => {
  for (const body of ['huntsman_of_the_glade', 'armillary_countess']) {
    const draw = (p: number) => landing(body, p, { form: 'namedElite' }, '-veteran');
    expect(draw(.75)).not.toEqual(draw(.5));
    expect(draw(.75)!.dx).not.toBe(0);
    expect(Math.hypot(draw(.999)!.dx, draw(.999)!.dy)).toBeLessThan(.00001);
    expect(draw(1)).toBeUndefined();
  }
});

it('plants ordinary Glade recruits without replacing the Queen’s Hunt or a rise', () => {
  for (const body of ['redcap_cutthroat', 'gloam_hound']) {
    const regular = landing(body, 1/3);
    expect(regular).toBeDefined();
    for (const form of ['helper', 'event']) {
      expect(landing(body, 1/3, { form })).toBeUndefined();
      expect(landing(body, 1/3, { form, fieldRecruit: true })).toEqual(regular);
    }
  }
  expect(landing('gloam_hound', .2, { form: 'boss', fieldRecruit: true })).toBeUndefined();
  for (const cue of [{ huntEntry: 0 }, { raiseRise: 0 }, { rallyRise: 0 }, { splitterAge: 0 }])
    expect(landing('gloam_hound', .2, { form: 'helper', fieldRecruit: true, ...cue })).toBeUndefined();
});

it('does not take over Hunt, Glamour, offspring, cards or motion-reduced arrivals', () => {
  const body = 'enemy_la7_gloam_hound';
  const glamour = { hazard: 4, body, x: 0, y: 0, stage: 1 as const, step: false };
  for (const props of [{ form: 'helper' }, { form: 'boss' }, { form: 'child' }, { glamour },
    { splitterAge: 0 }, { raiseRise: 0 }, { state: 'tell' }, { flags: FLAG.reduceMotion }]) {
    expect(landing('gloam_hound', .2, props)).toBeUndefined();
  }
  for (const name of ['gilded_hob', 'gorget_moth']) expect(landing(name, .2)).toBeUndefined();
});
