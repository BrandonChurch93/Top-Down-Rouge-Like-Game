import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { blankItem } from '../../../src/scenes/level/kinds';
import { layItem } from '../../../src/scenes/level/table';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { bodyRadiusL } from '../../../src/world/bodies/plan';
import { drop, hold, holdGroup, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { recorder } from '../../scenes/level/run';

function checkBody(look: string, base: string) {
  const rest = Object.assign(blankItem(), { kind: 'enemy' as const, look, form: 'boss', size: bodyRadiusL('Lord'), id: 1 });
  return (pose: Partial<typeof rest>, key: string, stem = base) => {
    for (const facing of [-1, 1] as const) {
      const { sink, pictures } = recorder();
      layItem({ ...rest, ...pose, facing }, Object.assign(sink, { now: 10, pointL: .02 }));
      const cut = pictures.find(p => p.frame === stem + key);
      expect(cut, stem + key).toBeDefined();
      expect(cut!.sx * facing).toBeGreaterThan(0);
      expect(cut!.alpha).toBeGreaterThan(0);
    }
  };
}

it('keeps the Warden and his current attack visible across a standing-sheet loss and restore', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const look = 'enemy_la2_the_horned_warden', base = 'field-la2/' + look;
  const sheet = pack.frames[base]!.sheet;
  const body = checkBody(look, base);
  hold(pack, []);
  try {
    body({}, '');
    showSheet(pack, sheet, false);
    body({}, '_phase2');
    body({ state: 'tell', card: 'W1' }, '_tell');
    body({ state: 'strike', card: 'W1' }, '_strike');
    body({ picture: 2, state: 'tell', card: 'W4' }, '_phase2_tell');
    body({ picture: 3 }, '_phase3');
    body({ picture: 3, state: 'strike', card: 'W6' }, '_phase3_strike');
    body({ deadAt: 10 }, '_fall');
    // Their attack and fall cuts are still present, but neither is a standing pose.
    expect(fieldPainter('enemy_la2_dire_wolf')).toBeNull();
    expect(fieldPainter('enemy_la2_wolfmother_thane')).toBeNull();
    holdGroup(pack, 'lord-finale');
    body({ flags: FLAG.open }, '_open');
    body({ deadAt: 10 }, '_k6', 'finale-la2/' + look);
    showSheet(pack, sheet, true);
    body({}, '');
    body({ picture: 2, state: 'tell', card: 'W4' }, '_phase2_tell');
  } finally { drop(pack); }
});

it('keeps the Archon painted when his standing sheet is absent, then returns to it', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const look = 'enemy_la8_the_dawn_archon', base = 'field-la8/' + look;
  const sheet = pack.frames[base]!.sheet;
  const body = checkBody(look, base);
  hold({ ...pack, frames: Object.fromEntries(Object.entries(pack.frames).filter(([, f]) => f.sheet !== sheet)) }, []);
  try {
    body({}, '_phase2');
    body({ state: 'tell', card: 'R1' }, '_tell');
    body({ state: 'strike', card: 'R1' }, '_strike');
    body({ flags: FLAG.open }, '_phase2');
    body({ picture: 3, state: 'strike', card: 'R6' }, '_phase3_strike');
    body({ deadAt: 10 }, '_fall');
    holdGroup(pack, 'lord-finale');
    body({ flags: FLAG.open }, '_open');
    body({ deadAt: 10 }, '_k6', 'finale-la8/' + look);
    drop(pack);
    hold({ ...pack, frames: { [base + '_fall']: pack.frames[base + '_fall']! } });
    body({ deadAt: 10 }, '_fall');
    hold(pack, []);
    body({}, '');
  } finally { drop(pack); }
});
