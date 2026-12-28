// land2.test.ts checks the clips in isolation. Here a real level must load the sheet and
// register its painter; a missing pack or a painter falling back to a generic walk must fail.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { levels } from '../../../../src/data';
import { bodyLook } from '../../../../src/scenes/level/kinds';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { frame, install, leave, lookFor, SHARED } from '../../../../src/world';
import { kitOfLand } from '../../../../src/world/bodies/big/plan';

// Only the GPU and network boundaries are replaced. The game's level selection,
// group loader, texture table, registration, item interpretation and painters run together.
vi.mock('pixi.js', () => ({
  Assets: {
    load: async ({ src }: { src: string }) => {
      const bytes = readFileSync(join('public', src));
      if (bytes.length === 0) throw new Error(`Empty sheet: ${src}`);
      return { source: { autoGarbageCollect: true } };
    },
    unload: async () => {},
  },
  Rectangle: class {},
  Texture: class { destroy() {} },
}));

afterEach(() => {
  leave('la2');
  leave(SHARED);
  vi.unstubAllGlobals();
});

const g = kitOfLand(2).giant;
const cases = [
  ['Giant Dire Wolf', 'body-la2-giant-dire-wolf', [[g.cutin, 'cutin'], [g.pounce, 'pounce']]],
  ['Giant Briar Thrall', 'body-la2-giant-briar-thrall', [[g.hook, 'hook'], [g.warcry, 'cry']]],
  ['Giant Barkskin Treant', 'body-la2-giant-barkskin-treant', [[g.shove, 'shove'], [g.bulwark, 'slam']]],
] as const;
const FILE_MS = 60_000;

for (const [name, part, cards] of cases) {
  it(`Blackwood loads ${name} on its fight level and draws both attacks from its own sheet`, async () => {
    const level = levels.find(l => l.code === 'LA2')!.levels.find(l => l.fights.some(f => f.cardName === name))!;
    const look = bodyLook(name).id;
    vi.stubGlobal('document', {});
    vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(join('public', url))));
    const door = install();
    const id = `LA2.${level.level}`;
    expect(await door.enter(id)).toBe(true);
    const paint = lookFor('enemy', look, 'giant');
    expect(paint).not.toBeNull();
    const item: WorldItem = {
      kind: 'enemy', look, form: 'giant', id: 0, x: 0, y: 0, x2: 0, y2: 0,
      size: g.bodyR, size2: 0, angle: 0, arc: 0, facing: 1, t: 0, value: 1, flags: 0,
    };
    for (const [card, prefix] of cards) {
      for (const state of ['tell', 'strike'] as const) {
        const until = ticksOf(state === 'tell' ? card.tellS : card.strikeS!);
        const seen = new Set<string>();
        for (let now = 0; now < until; now++) {
          const laid: string[] = [];
          const sink: WorldSink = {
            now,
            add() { throw new Error('Unexpected stand-in shape'); },
            picture(key, _x, _y, width, height, _rotation, _tint, alpha) {
              if (key.startsWith(part + '/') && alpha > 0 && width !== 0 && height > 0) laid.push(key);
            },
          };
          const lanes = prefix === 'pounce' && state === 'strike' ? g.pounce.lanes : 1;
          for (let lane = 0; lane < lanes; lane++) {
            const run = lanes > 1 ? lane : undefined;
            paint!({ ...item, state, until, card: card.code, run }, sink);
            if (now === 0 && run !== undefined) {
              expect(laid).toContain(`${part}/pounce-strike-${run + 1}`);
              expect(laid).toContain(`${part}/edge-pounce-strike-${run + 1}`);
            }
          }
          expect(laid.length, `${prefix} ${state} tick ${now}`).toBeGreaterThan(0);
          for (const key of laid) {
            expect(frame(key), key).not.toBeNull();
            seen.add(key);
          }
        }
        const first = `${prefix}-${state}-1`;
        expect(seen).toContain(`${part}/${first}`);
        expect(seen).toContain(`${part}/edge-${first}`);
        if (state === 'tell') expect(seen).toContain(`${part}/${prefix}-tell-4`);
      }
    }
    door.leave(id);
    expect(lookFor('enemy', look, 'giant')).toBeNull();
  }, FILE_MS);
}
