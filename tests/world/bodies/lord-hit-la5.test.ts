import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem } from '../../../src/scenes/level/kinds';
import { lordHitLA5 } from '../../../src/world/bodies/lord-hit-la5';
import { FLAG } from '../../../src/world/sheets/words';

const { frames } = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));

it.each([[1, 86, 151], [2, 103, 136], [3, 119, 165]] as const)(
  'phase %i recoils above the committed staff and settles without shifting the hem', (picture, tell, strike) => {
    const row = { ...blankItem(), kind: 'enemy' as const, look: 'enemy_la5_the_winter_sovereign', picture };
    const base = 'field-la5/' + row.look + (picture === 1 ? '' : '_phase' + picture);
    for (const form of ['boss', 'lord']) for (const state of ['rest', 'tell', 'strike', 'open']) {
      const key = state === 'rest' ? base : base + '_' + state;
      const { w, h, ay } = frames[key];
      const item = { ...row, form, state, flags: state === 'open' ? FLAG.open : 0 };
      const draw = (p: number, face = 1) => lordHitLA5(item, key, face*w, h, 0, p)!;
      const kick = draw(0);
      expect(kick.dx).toBeLessThan(0);
      expect(draw(0, -1).dx).toBeCloseTo(-kick.dx);
      expect(bendWeight(kick, (state === 'tell' ? tell : state === 'strike' ? strike : 190) - ay*h)).toBe(0);
      expect(draw(1/3).dx).toBeGreaterThan(0);
      expect(draw(2/3).dx).toBeLessThan(draw(1/3).dx);
      expect(Math.hypot(draw(.9999).dx, draw(.9999).dy)).toBeLessThan(.001);
      expect(draw(1)).toBeUndefined();
    }
    for (const skip of [{ state: 'entry' }, { state: 'break' }, { state: 'dying' }, { deadAt: 0 },
      { pale: 0 }, { flags: FLAG.stunned }, { flags: FLAG.untargetable }, { flags: FLAG.reduceMotion },
      { picture: picture === 1 ? 2 : 1 }])
      expect(lordHitLA5({ ...row, form: 'boss', ...skip }, base, 1, 1, 0, .1)).toBeUndefined();
  });
