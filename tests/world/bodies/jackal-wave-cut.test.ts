import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it.for([false, true])('loads both standing Jackal blades before the first LA4.1 dash (Reduce Motion: %s)', (quiet, { onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  const key = 'field-la4/enemy_la4_jackal_raider';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const run = made('LA4.1', null);
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  scene.setReduceMotion(quiet);
  const raider = put(run, 'enemy_la4_jackal_raider', { x: 3, y: 1 });
  let angle: number | undefined, strikes = 0, live = false, landed = false;
  let held: number[] | undefined;
  for (let i = 0; i < ctx.ticks(6); i++) {
    const events = step(run);
    scene.tick(state, events);
    if (events.some(e => e.type === 'riderHit' && e.from === raider.id && e.class === 'Hit')) landed = true;
    const now = state.clock.tick;
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === raider.id &&
      q.card === 'Cut-in, Pack Flanker' && (q.state === 'strike' || (q.state === 'tell' && (quiet || q.until === now + 1))));
    if (!row) continue;
    if (row.state === 'tell') angle = row.angle;
    if (angle === undefined) throw Error('Missing Cut-in windup');
    const c = Math.cos(angle), s = Math.sin(angle);
    const { sink } = recorder(0, now);
    let painted = false;
    sink.picture = (id, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _clip, bend) => {
      if (id !== key || !alpha) return;
      painted = true;
      if (quiet && row.state === 'strike') {
        expect(bend?.pins).toBeUndefined();
        if (row.liveBox) live = true;
        strikes++;
        return;
      }
      expect(bend?.pins, row.state).toBeDefined();
      const { uvs, positions } = recoilChart(bend!, w, h, rot, ax!, ay!);
      function travel(x: number, y: number) {
        for (let j = 0; j < uvs.length; j += 2) {
          if (uvs[j] !== Math.fround(x/192) || uvs[j+1] !== Math.fround(y/127)) continue;
          const u = (x/192 - ax!) * w, v = (y/127 - ay!) * h;
          const dx = positions[j]! - u*Math.cos(rot) + v*Math.sin(rot);
          const dy = positions[j+1]! - u*Math.sin(rot) - v*Math.cos(rot);
          return (dx*c + dy*s)/Math.abs(w);
        }
        throw Error('Missing scimitar tip');
      }
      const rear = travel(21, 90), front = travel(187, 105);
      if (row.state === 'tell') {
        if (quiet) {
          expect(state.hazards.some(h => h.ownerId === raider.id && h.mark)).toBe(false);
          held ??= [rear, front];
          expect(rear).toBeCloseTo(held[0]!, 5);
          expect(front).toBeCloseTo(held[1]!, 5);
        }
        expect(rear).toBeLessThan(-.04);
        expect(front).toBeLessThan(-.08);
      } else {
        expect(row.state).toBe('strike');
        if (row.liveBox) live = true;
        expect(front).toBeGreaterThan(.07);
        expect(rear).toBeGreaterThan(.03);
        strikes++;
      }
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    expect(painted).toBe(true);
    if (strikes && now + 1 === row.until) {
      expect({ live, landed }).toEqual({ live: true, landed: true });
      expect(strikes).toBe(row.until - row.stateSince!);
      return;
    }
  }
  throw Error('No completed Cut-in');
});
