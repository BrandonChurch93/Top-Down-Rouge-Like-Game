import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { hitLA8 } from '../../../src/world/bodies/hit-la8';
import { paceLA8 } from '../../../src/world/bodies/pace-la8';
import { item } from '../marks/raster';

it('recoils only recruited ground events and helpers on their own walking cut', () => {
  for (const [form, look] of [['event', 'enemy_la8_marble_acolyte'], ['helper', 'enemy_la8_marble_praetor']] as const) {
    const base = item('enemy', { look, form });
    const recruit = { ...base, fieldRecruit: true };
    const draw = (actor: typeof base) => hitLA8(actor, 'field-la8/'+actor.look+'_stride', 1, 1, 0, .4);
    const hit = draw(recruit)!;
    expect(hit.dx).toBeLessThan(0);
    expect(hit).toEqual(draw({ ...base, form: 'regular' }));
    expect(draw(base)).toBeUndefined();
    for (const cue of [{ form: 'child' }, { heldSince: 0 }, { raiseRise: 0 }, { huntEntry: 0 },
      { splitterAge: 0 }, { pose: 'air' }, { look: 'enemy_la8_winged_sentinel' }]) {
      expect(draw({ ...recruit, ...cue })).toBeUndefined();
    }
  }
});

it('adds contact to Highdawn steps without folding the planted strip or grounding the Sentinel', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  for (const [name, tier, form, row] of [
    ['marble_acolyte', '', 'regular', 80],
    ['marble_praetor', '-tough', 'regular', 77],
    ['dawn_lancer', '-tough', 'regular', 58],
    ['judicator_of_the_gate', '-veteran', 'namedElite', 121],
    ['chime_caller', '', 'elite', 118],
    ['winged_sentinel', '', 'regular', 5],
    ['winged_sentinel', '-tough', 'regular', 13],
  ] as const) {
    const look = 'enemy_la8_' + name, base = 'field-la8' + tier + '/' + look;
    const wing = name === 'winged_sentinel';
    const key = base + (form === 'regular' && (!wing || tier) ? '_stride' : '');
    const { w, h, ay } = frames[key];
    const body = item('enemy', { look, form, speed: 1 });
    const hit = (p: number, face = 1) => hitLA8(body, key, face*w, h, 0, p)!;
    const first = hit(0), follow = hit(.4), end = hit(1);
    expect(bendWeight(first, row-ay*h)).toBe(1);
    expect(bendWeight(first, (wing ? 33 : h-6)-ay*h)).toBe(0);
    expect(hit(0, -1).dx).toBeCloseTo(-first.dx);
    expect(Math.hypot(end.dx, end.dy)).toBe(0);
    if (wing) {
      expect(first.dx).toBeGreaterThan(follow.dx);
      // Even at maximum downward flex, leave space between root and crest.
      expect(first.dy + (.062 + (9-row)/h)*h).toBeLessThan(first.from-first.to);
    } else {
      const step = paceLA8(body, key, w, h, 0, .16)!;
      expect(first.from).toBeCloseTo(step.from);
      expect(first.to).toBeCloseTo(step.to);
      expect(step.dy + follow.dy).toBeLessThan(first.from-first.to);
      expect(first.dx).toBeLessThan(0);
      if (name === 'marble_acolyte') expect(follow.dx).toBeGreaterThan(first.dx);
      else {
        expect(follow.dx).toBeLessThan(first.dx);
        if (form === 'regular') expect(first.dy).toBeGreaterThan(follow.dy);
        else expect(first.dy).toBeLessThan(follow.dy);
      }
    }
    expect(hitLA8(body, base+'_strike', w, h, 0, 0)).toBeUndefined();
    expect(hitLA8({ ...body, state: 'tell' }, key, w, h, 0, 0)).toBeUndefined();
  }
});
