import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { hold } from '../../src/world/sheets/pack';
import { STEER_GRID, buildModules, createSim, ticksOf } from '../../src/sim/index';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { squareOwn } from '../../src/sim/boss/warlord-la8';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { register, unregister } from '../../src/world/index';
import { HOST_SQUARE, paintHostSquare } from '../../src/world/host-square';
import { recorder } from '../scenes/level/run';
import { BED_SEEDS, EveryTickRider, data, start } from '../sim/integration/bed';
import { fightOf } from '../sim/boss/role-helpers';

it('rides the painted door and releases the posted guards before the next attack', () => {
  const where = fightOf('Warlord', false, 8);
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
  const { state } = sim;
  state.fightsDone = row.fights.map((_, i) => i).filter(i => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(BED_SEEDS[0]);
  const model = new SceneModel();
  for (const pack of ['common', 'la8']) hold(JSON.parse(readFileSync('public/assets/'+pack+'/pack.json','utf8')));
  register('ring', HOST_SQUARE, '', paintHostSquare);
  try {
    let posted = false, brokeInTell = false, struck = false, openTicks = 0;
    let sawHaste = false;
    for (let i = 0; i < ticksOf(45) && !state.run.end; i++) {
      const inputs = rider.inputs(state);
      const fight = state.boss;
      if (fight?.stage === 'fight') {
        const sq = squareOwn(fight), role = warlordOwn(fight);
        const rows = model.list(state, 1);
        const floor = rows.find(r => r.look === HOST_SQUARE && !r.state);
        const posts = state.enemies.filter(e => !e.gone && e.post && e.post.x === e.pos.x && e.post.y === e.pos.y);
        expect(Boolean(floor)).toBe(sq.formed);
        if (floor) {
          const { sink, parts } = recorder();
          expect(layItem(floor, sink, undefined, false, state)).toBe(true);
          const shields = parts.filter(p => p.shape === 'disc' && p.colour === 0xffda83);
          expect(shields.length).toBe(posts.length);
          for (const guard of posts) expect(shields.some(p => Math.hypot(p.x - guard.pos.x, p.y - guard.pos.y) < 1e-6)).toBe(true);
          if (posts.length) posted = true;
          // Rally reaches the posted guards separately. Match the pale rim to
          // the guard's actual cut, not the socket or the Hierarch.
          if (role.attack === 'roar' && role.phase === 'strike') for (const guard of posts) {
            const body = rows.find(r => r.kind === 'enemy' && r.id === guard.id)!;
            const hasted = role.hasted.some(g => g.id === guard.id && g.until > state.clock.tick);
            const rims = new Set<string>();
            const pictures = new Set<string>();
            fieldPainter(body.look)!(body, { ...sink, now: state.clock.tick,
              picture(key) { pictures.add(key); },
              shapeOf(key, _x, _y, _w, _h, _rot, tint) { if (tint === 0xffefb2) rims.add(key); },
            });
            expect([...rims].some(key => key.includes(body.look) && pictures.has(key))).toBe(hasted);
            sawHaste ||= hasted;
          }
          // Wait for the first occupied post, skirt the closed rails and turn in
          // through the painted door. Use the floor's coordinates, not the role's.
          const a = floor.value*Math.PI/2, dx = Math.sin(a), dy = -Math.cos(a);
          const x = state.rider.pos.x - floor.x, y = state.rider.pos.y - floor.y;
          const u = x*dx+y*dy, v = y*dx-x*dy;
          const side = v < 0 ? -1 : 1, wide = floor.size + 1;
          const along = u < -floor.size ? -wide : wide;
          const across = u < floor.size && Math.abs(v) > .4 ? side*wide : 0;
          const du = (u < -floor.size && Math.abs(v) >= wide-.15 ? wide : Math.abs(v)<.4 && u>0 ? 0 : along) - u;
          const dv = across - v;
          const k = STEER_GRID / Math.max(.1, Math.hypot(du,dv));
          for (const input of inputs) if (input.type === 'steer') {
            input.x = posted ? Math.round((du*dx-dv*dy)*k) : 0;
            input.y = posted ? Math.round((du*dy+dv*dx)*k) : 0;
          }
        } else if (sq.broke >= 0) {
          const body = rows.find(r => r.kind === 'enemy' && r.id === fight.enemyId)!;
          const { sink, parts } = recorder();
          fieldPainter(body.look)!(body, { ...sink, now: state.clock.tick });
          const bands = parts.filter(p => p.shape === 'annulus');
          expect(state.enemies.some(e => e.post)).toBe(false);
          if (role.attack === 'reave' && role.phase === 'tell') {
            expect(fight.open).toBe(false);
            expect(body.astrolabe).toBeUndefined();
            brokeInTell = true;
          }
          if (role.attack === 'reave' && role.phase === 'strike') struck = true;
          if (fight.open && role.phase === 'beat') {
            expect(body.astrolabe?.phase).toBe('loose');
            expect(new Set(bands.map(p => p.rot)).size).toBe(3);
            openTicks++;
          }
          if (openTicks && role.phase === 'tell') {
            expect(sawHaste).toBe(true);
            expect(brokeInTell && struck).toBe(true);
            expect(openTicks).toBe(ticksOf(data.number('hierarch.broken_open_s')));
            expect(fight.open).toBe(false);
            expect(role.attack).toBe('call');
            expect(body.astrolabe?.phase).toBe('call');
            expect(bands.filter(p => p.colour === 0xffe397)).toHaveLength(1);
            return;
          }
        }
      }
      model.tick(state, sim.step(inputs).events);
    }
    throw Error('No follow-up attack');
  } finally { unregister('ring', HOST_SQUARE, ''); }
}, 60000);
