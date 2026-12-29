import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { attackCard } from '../../../src/data';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { regularBody, regularPainter } from '../../../src/world/bodies/regular';

it('burns down the planted Siege Sapper keg through W3 and hands off to the hot core at S1', () => {
  const look = 'enemy_la1_siege_sapper', part = 'body-la1-siege-sapper', card = 'Lit Fuse, Sapper';
  const pack = (name: string) => JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8')).frames;
  const common = pack('common'), land = pack('la1');
  const paint = regularPainter(regularBody(look, part), key => land[key] ?? common[key]);
  const times = attackCard('behaviours', card), end = ticksOf(times.tell_s!);
  const sparks: { y: number; width: number }[] = [];
  for (let now = 0; now <= end; now++) {
    const tell = now < end;
    const item = { kind: 'enemy', id: 1, x: 0, y: 0, facing: -1, look, form: 'regular', flags: 0,
      state: tell ? 'tell' : 'strike', card, since: tell ? 0 : end,
      until: tell ? end : end + ticksOf(times.strike_s!) } as WorldItem;
    const keys: string[] = [];
    paint(item, { now, add() {}, picture(key, _x, y, width) {
      keys.push(key);
      if (key === 'fx-steel/spark-1') sparks.push({ y, width });
    } });
    expect(keys.includes('fx-steel/spark-1')).toBe(keys.includes(part + '/windup-3'));
    if (!tell) expect(keys).toContain(part + '/strike-1');
  }
  expect(sparks.length).toBeGreaterThan(1);
  const last = sparks[sparks.length - 1]!;
  expect(last.y).toBeGreaterThan(sparks[0]!.y);
  expect(last.width).toBeLessThan(sparks[0]!.width);
});
