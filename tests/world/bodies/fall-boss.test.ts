import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bossLethalCut } from '../../../src/world/bodies/fall-boss';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

const pack = (land: number) => JSON.parse(readFileSync('public/assets/la' + land + '/pack.json', 'utf8')) as PackJson;

it('keeps the release at death, not after six ticks or across a missing Dread cut', () => {
  const book = pack(2), base = 'field-la2/enemy_la2_wolfmother_thane';
  const boss = item('enemy', { form: 'boss', diedIn: 'recovery', stateSince: 10, deadAt: 15, until: 30 });
  const dread = base.replace('/', '-dread/') + '_strike';
  hold(book);
  try {
    expect(bossLethalCut({ ...boss, picture: 2 }, base)).toBe(dread);
    drop({ ...book, frames: { [dread]: book.frames[dread]! } });
    expect(bossLethalCut(boss, base)).toBe(base + '_strike');
    expect(bossLethalCut({ ...boss, deadAt: 16 }, base)).toBeUndefined();
    expect(bossLethalCut({ ...boss, picture: 2 }, base)).toBeUndefined();
    expect(bossLethalCut({ ...boss, flags: FLAG.open }, base)).toBeUndefined();
    expect(bossLethalCut({ ...boss, diedIn: 'tell', until: 14 }, base)).toBeUndefined();
  } finally { drop(book); }
});

it('preserves each Dread Twin role once, including an already resolved Hammer', () => {
  const book = pack(6), base = 'field-la6/enemy_la6_twin_forge_wardens';
  const tier = base.replace('/', '-dread/');
  const boss = item('enemy', { form: 'boss', picture: 2, diedIn: 'tell', deadAt: 30 });
  hold(book);
  try {
    expect(bossLethalCut(boss, base)).toBe(tier + '_cannon_tell');
    const hammer = { ...boss, form: 'part', diedIn: 'slam' };
    expect(bossLethalCut(hammer, tier + '_hammer')).toBe(tier + '_hammer_strike');
  } finally { drop(book); }
});
