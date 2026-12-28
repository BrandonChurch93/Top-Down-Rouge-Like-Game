import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { stepHz } from '../../../src/sim/contract/ticks';
import { aimAt, muzzleAt, poseAt, riderPlan } from '../../../src/world/rider/index';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

it.each(['aurochs', 'giant_boar', 'gryphon', 'ninth', 'sabre_cat', 'war_bear', 'war_wolf', 'wingless_drake'])(
  'Frost Breath follows the painted %s snout on either facing', name => {
    const mountId = 'mount_' + name, plan = riderPlan();
    const checked = new Set<string>();
    for (const mode of ['gallop', 'halt', 'rear']) {
      for (let step = 0; step <= (mode === 'rear' ? plan.deathTicks : stepHz() * 3); step++) {
        const since = mode === 'rear' ? step : undefined;
        const now = since === undefined ? step : 300;
        const rider = item('rider', { x: 3, y: 4, mountId, speed: mode === 'halt' ? 0 : 5,
          ...(mode === 'rear' ? { state: 'down', stateSince: 300, flags: FLAG.down } : {}) });
        const pose = poseAt(rider, now, plan, undefined, since);
        if (checked.has(pose.state)) continue;
        checked.add(pose.state);
        const file = join(__dirname, '../../../assets-src', 'ride-' + mountId, 'keys', pose.state + '.png');
        const pic = decodePng(readFileSync(file));
        for (const facing of [1, -1] as const) {
          const it = { ...rider, facing };
          const m = muzzleAt(it, now, since, plan)!;
          expect(m.side).toBe(facing);
          // Undo the drawn mirror and turn, then read the actual alpha edge on the source canvas.
          const px = pose.pivot[0]!, py = pose.pivot[1]!;
          const dx = (m.x - rider.x) * facing - px, dy = m.y - rider.y - py;
          const u = Math.round(192 + 192 * (px + dx*Math.cos(pose.turn) + dy*Math.sin(pose.turn)));
          const v = Math.round(320 + 192 * (py - dx*Math.sin(pose.turn) + dy*Math.cos(pose.turn)));
          let edge = pic.width - 1;
          while (edge > 0 && pic.data[4*(v*pic.width + edge)+3]! <= 127) edge--;
          expect(u, pose.state).toBe(edge);
          if (since === undefined) {
            const aim = aimAt(it, now, { x: facing, y: 0 }, 'muzzle')!;
            expect(aim.x).toBeCloseTo(m.x);
            expect(aim.y).toBeCloseTo(m.y);
          }
        }
      }
    }
    expect(checked.size).toBe(10);
  }, 60_000);
