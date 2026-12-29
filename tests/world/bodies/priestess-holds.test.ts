import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { eliteNumber } from '../../../src/sim/enemies/elites';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeEliteBed, start } from '../../sim/enemies/elites/bed';
import { item, recorder } from '../marks/raster';

it('keeps the Sun-Priestess cast on the staff or palm as the tell cut arrives', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  const look = 'enemy_la4_sun_priestess', key = 'field-la4/' + look;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const paint = lookFor('enemy', look, 'namedElite')!;
  for (const standard of [true, false]) {
    const bed = makeEliteBed('Sun-Priestess');
    const card = standard ? 'Solar Standard, Sun-Priestess' : 'Sunburst Split-Orb, Sun-Priestess';
    const reach = eliteNumber(card, standard ? 'reach_L' : 'range_L');
    bed.rider(reach, 0);
    if (standard) bed.regular(reach/2, 0);
    start(bed, card);
    const act = bed.e.act!;
    const row = item('enemy', { look, form: 'namedElite', size: bed.e.radius, state: act.state,
      card: act.card, stateSince: act.since, until: act.until, angle: Math.atan2(act.dir.y, act.dir.x) });
    for (const loaded of [false, true]) {
      showSheet(pack, pack.frames[key + '_tell']!.sheet, loaded);
      const { sink, parts } = recorder(.01, act.until - 1);
      let anchor: { x: number; y: number } | undefined;
      sink.picture = (id, x, y, w, h, rot, _rgb, alpha, ax, ay, _add, _clip, bend) => {
        if (id !== (loaded ? key + '_tell' : key) || alpha <= 0) return;
        const hand = bend?.pins?.points.find(p => p.u === 1 && p.v === 0);
        const [col, line] = standard ? (loaded ? [108, 47] : [117, 49]) : (loaded ? [227, 71] : [229, 105]);
        const u = (col!/252 - ax! + (hand?.du ?? 0))*w, v = (line!/320 - ay! + (hand?.dv ?? 0))*h;
        const k = bend ? bendWeight(bend, v) : 0;
        anchor = { x: x + u*Math.cos(rot) - v*Math.sin(rot) + k*(bend?.dx ?? 0),
          y: y + u*Math.sin(rot) + v*Math.cos(rot) + k*(bend?.dy ?? 0) };
      };
      paint(row, sink);
      expect(anchor).toBeDefined();
      const cues = parts.filter(p => p.colour === 0xfff4bf || p.colour === 0xffdebb);
      expect(cues, card).toHaveLength(1);
      expect(cues[0]!.colour).toBe(standard ? 0xfff4bf : 0xffdebb);
      expect(cues[0]!.x).toBeCloseTo(anchor!.x, 4);
      expect(cues[0]!.y).toBeCloseTo(anchor!.y, 4);
    }
  }
});
