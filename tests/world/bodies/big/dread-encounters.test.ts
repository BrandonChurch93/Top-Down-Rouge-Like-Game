// The pose tests use wholePart, which also sees keys withheld from the packer. Exercise
// the real fights against only the frames the four source manifests actually ship.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { asWorldItem } from '../../../../src/scenes/level/kinds';
import { laidBodyBoxOf } from '../../../../src/scenes/level/body-box';
import { SceneModel } from '../../../../src/scenes/level/model';
import { buildModules, createSim } from '../../../../src/sim/index';
import { enemyById, ticksOf } from '../../../../src/sim/contract/index';
import { register, unregister } from '../../../../src/world/index';
import { BODIES } from '../../../../src/world/bodies/big/index';
import { BADGER_PART } from '../../../../src/world/bodies/big/badger';
import { QUARRELMASTER_PART } from '../../../../src/world/bodies/big/quarrelmaster';
import { STANDARD_PART } from '../../../../src/world/bodies/big/standard';
import { WARCHIEF_PART } from '../../../../src/world/bodies/big/warchief';
import { fightOf } from '../../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../../sim/integration/bed';

const cases = [
  ['Marksman', QUARRELMASTER_PART, 'bow', 'dreadbow'],
  ['Bombardier', BADGER_PART, 'entry', 'dreadentry'],
  ['Warlord', WARCHIEF_PART, 'entry', 'dreadentry'],
  ['Warlord', STANDARD_PART, 'stand', 'dreadstand'],
] as const;

// Before atlas trimming: the anchor and drawing scale are the part's; dimensions are the PNG's.
const frames = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
for (const part of [QUARRELMASTER_PART, BADGER_PART, WARCHIEF_PART, STANDARD_PART]) {
  const dir = `assets-src/${part}`;
  const manifest = JSON.parse(readFileSync(`${dir}/part.json`, 'utf8'));
  const unit = manifest.size.L / manifest.size.px;
  for (const frame of manifest.frames) {
    const png = readFileSync(`${dir}/${frame.file}`);
    const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
    const [x, y] = frame.anchor ?? manifest.anchor;
    frames.set(`${part}/${frame.name}`, { wL: w * unit, hL: h * unit, ax: x / w, ay: y / h });
  }
}

it.each(cases)('%s: the two scheduled LA1 encounters paint different equipment on %s', (role, part, plain, dread) => {
  for (const stronger of [false, true]) {
    const where = fightOf(role, stronger, 1);
    const row = data.level(where.level);
    const seed = BED_SEEDS[0];
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
    const state = sim.state;
    // As in the scene's Great Barrel ride: start one wave tick before the scheduled fight.
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
    state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
    const rider = new EveryTickRider(seed);
    const model = new SceneModel();
    const seen: string[] = [];
    for (let step = 0; step < ticksOf(row.lengthS) && !state.run.end; step++) {
      const events = sim.step(rider.inputs(state)).events;
      model.tick(state, events);
      const fight = state.boss;
      if (!fight) continue;
      const item = model.list(state, 0).find((i) => i.kind === 'enemy' && !i.windPart &&
        (part === STANDARD_PART ? i.form === 'part' && i.stand?.how === 'planted' : i.id === fight.enemyId));
      if (!item) continue;
      const line = BODIES.find((l) => l.look === item.look && l.form === item.form);
      expect(line, where.level).toBeDefined();
      const paint = line!.painter((key) => frames.get(key) ?? null);
      if (part === STANDARD_PART) {
        const asked: (number | undefined)[] = [];
        register('enemy', item.look, item.form, (it, sink) => {
          asked.push(it.picture);
          paint(it, sink);
        });
        try {
          expect(laidBodyBoxOf(state, enemyById(state, item.id)!, { left: 0, right: 0, top: 0, low: 0 })).not.toBeNull();
          expect(asked).toEqual([item.picture]);
        } finally {
          unregister('enemy', item.look, item.form);
        }
      }
      paint(asWorldItem(item), {
        now: state.clock.tick,
        add: () => { throw new Error('stand-in'); },
        picture: (key, _x, _y, _sx, _sy, _rot, _tint, alpha) => {
          if (alpha > 0 && key.startsWith(part + '/')) seen.push(key.slice(part.length + 1));
        },
      });
      if (seen.some((k) => k.startsWith(plain + '-') || k.startsWith(dread + '-'))) break;
      if (item.state !== 'entry' && seen.length) break;
    }
    expect(seen, where.level).toContainEqual(expect.stringMatching(new RegExp('^' + (stronger ? dread : plain) + '-')));
    expect(seen.some((k) => k.startsWith((stronger ? plain : dread) + '-'))).toBe(false);
  }
}, 60_000);
