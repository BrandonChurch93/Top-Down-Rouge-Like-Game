import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { copyOf } from '../../src/sim/enemies/glamour';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { SHADOW_FRAME } from '../../src/world/bodies/regular';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';

it('keeps the LA7.7 elite Wisp copy hollow while the ambush Changeling warns of Shell Snap', () => {
  for (const name of ['common', 'la7']) {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const data = buildData(), level = 'LA7.7';
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  // Start just before the ambush, skipping the earlier fight and overdue formations.
  state.fightsDone = [0];
  state.clock.wave = ctx.ticks(data.number('ev_ambush_first_s')) - 1;
  Object.assign(state.director.own['next'] as object, { ring: 390, stampede: 390 });
  let crossing = false, fan = false, snap = -1, firstLive = -1;
  for (let i = 0; i < ctx.ticks(5); ++i) {
    const { events } = sim.step();
    scene.tick(state, events);
    const rows = scene.list(state, 1);
    for (const e of state.enemies) {
      const wisp = e.form === 'elite' && e.body === 'enemy_la7_will_o_wisp';
      const copy = copyOf(state, e);
      if (wisp) {
        if (!copy && e.act?.state !== 'tell') continue;
      } else {
        if (e.form !== 'event' || e.body !== 'enemy_la7_glamour_changeling') continue;
        if (snap === -1 && e.act?.state === 'tell') {
          snap = e.id;
          firstLive = e.act.until;
        }
        if (e.id !== snap) continue;
      }
      const row = rows.find(q => q.kind === 'enemy' && q.id === e.id)!;
      const keys: string[] = [];
      let outline = 0, bent = false;
      fieldPainter(e.body)!(row, {
        now: state.clock.tick,
        add(_kind, _x, _y, _w, _h, _rot, colour) {
          if (colour === 0x86eee3 || colour === 0xe3fffa) outline++;
        },
        picture(key, ...args) { keys.push(key); bent ||= !!args[11]; },
      });
      if (copy) {
        expect(copy).toMatchObject({ raw: 0, effect: 'none', phase: 'tell' });
        expect(e.targetable).toBe(true);
        expect(rows.filter(q => q.kind === 'enemy' && q.look === e.body)).toHaveLength(1);
        expect(keys.filter(k => k === SHADOW_FRAME)).toHaveLength(1);
        expect(outline).toBeGreaterThan(0);
        if (row.glamour?.step) {
          expect(e.contact).toBe(false);
          crossing = true;
        }
      } else if (wisp) {
        expect(outline).toBe(0);
        expect(keys.some(k => k.endsWith(e.body + '_tell'))).toBe(true);
        fan = true;
      } else {
        expect(row.card).toBe('Shell Snap, Splitter');
        expect(bent).toBe(true);
        if (state.clock.tick < firstLive) {
          expect(keys.some(k => k.endsWith(e.body + '_tell'))).toBe(true);
        } else {
          expect(keys.some(k => k.endsWith(e.body + '_strike'))).toBe(true);
          expect(crossing && fan).toBe(true);
          return;
        }
      }
    }
  }
  throw Error('No live Shell Snap in the ambush');
}, 240_000);
