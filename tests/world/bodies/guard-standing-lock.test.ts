import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { eliteNumber } from '../../../src/sim/enemies/elites';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { bendWeight } from '../../../src/scenes/level/bend';
import { makeEliteBed, start } from '../../sim/enemies/elites/bed';
import { item, recorder } from '../marks/raster';

it('distinguishes the Guard’s lance seam and horn lock on the standing shell', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  const look = 'enemy_la4_obsidian_scarab_guard', key = 'field-la4/' + look;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const paint = lookFor('enemy', look, 'namedElite')!;
  for (const [name, col, line] of [['Obsidian Lance-Charge', 112, 52], ['Horn-Toss Fissure', 182, 63]] as const) {
    const bed = makeEliteBed('Obsidian Scarab-Guard');
    const card = name + ', Obsidian Scarab-Guard';
    bed.rider((eliteNumber(card, 'rangeFrom_L') + eliteNumber(card, 'range_L')) / 2, 0);
    start(bed, card);
    const act = bed.e.act!;
    expect(act.state).toBe('tell');
    const draw = (now: number, flags: number) => {
      const { sink, parts } = recorder(.01, now);
      let spot: { x: number; y: number } | undefined;
      sink.picture = (id, x, y, w, h, rot, _rgb, alpha, ax, ay, _add, _clip, bend) => {
        if (id !== key || alpha <= 0) return;
        const u = (col/320 - ax!) * w, v = (line/171 - ay!) * h;
        const k = bend ? bendWeight(bend, v) : 0;
        spot = { x: x + u*Math.cos(rot) - v*Math.sin(rot) + k*(bend?.dx ?? 0),
          y: y + u*Math.sin(rot) + v*Math.cos(rot) + k*(bend?.dy ?? 0) };
      };
      paint(item('enemy', { look, form: 'namedElite', size: bed.e.radius, state: act.state, card: act.card,
        stateSince: act.since, until: act.until, angle: Math.atan2(act.dir.y, act.dir.x), facing: -1, flags }), sink);
      expect(spot).toBeDefined();
      const cues = parts.filter(p => p.colour === 0x92fff1);
      expect(cues, name).toHaveLength(1);
      expect(cues[0]!.x).toBeCloseTo(spot!.x, 5);
      expect(cues[0]!.y).toBeCloseTo(spot!.y, 5);
      return cues[0]!.sx;
    };
    expect(draw(act.since, 0)).toBeLessThan(draw(act.until - 1, 0));
    expect(draw(act.since, FLAG.reduceMotion)).toBe(draw(act.until - 1, FLAG.reduceMotion));
  }
});
