// The build's slots on the HUD (src/ui/bind.ts, bindHud): an owned slot shows its picture's plate and its rank
// pips, as many filled as its rank; an empty slot shows nothing; the pieces that tell a ready evolution are
// hidden. And the boss's name on its plate (src/ui/binders/boss_bar.ts): set in the middle of its box.
import { describe, expect, it } from 'vitest';
import { bound } from '../../src/ui/bound';
import type { LayoutElement } from '../../src/ui/layouts';
import { composed, layoutFile, makeCore, WINDOW_NAMES } from './helpers';
import showcase from '../../config/showcase.json';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SLOT = /^(weapon|relic) slot (\d+)$/;
const shown = (el: LayoutElement): LayoutElement[] => (el.children ?? []).filter((c) => c.hidden !== true);

describe('the build\'s slots on the HUD', () => {
  for (const window of WINDOWS) {
    it(`${window}: an owned slot shows its plate and its rank pips; an empty one nothing; no ready piece shows`, () => {
      const core = makeCore(window);
      core.act('menu.title.ride');
      core.step();
      const state = core.state()!;
      const lay = core.layout();
      const laid = bound('hud', layoutFile('hud', 'hud_wave', lay.family), state, core.ui(), true);
      const slots = laid.elements.filter((el) => SLOT.test(el.name));
      expect(slots.length).toBeGreaterThan(0);
      let owned = 0;
      for (const el of slots) {
        const [, word, n] = SLOT.exec(el.name)!;
        const held = (word === 'weapon' ? state.build.weapons : state.build.relics)[Number(n) - 1];
        if (held === undefined) { expect(shown(el)).toEqual([]); continue; }
        owned += 1;
        const pips = shown(el).filter((c) => / rank pip /.test(c.name));
        expect(pips.length).toBeGreaterThan(0);
        expect(pips.filter((p) => p.state!.includes('filled')).length).toBe(Math.min(held.rank, pips.length));
        expect(shown(el).some((c) => c.picture !== undefined)).toBe(true);
      }
      // The knight rides out with a weapon: one slot at the least is owned.
      expect(owned).toBeGreaterThan(0);
      expect(owned).toBe(state.build.weapons.length + state.build.relics.length);
      for (const el of laid.elements) if (/ slot \d+ ready /.test(el.name)) expect(el.hidden).toBe(true);
      // Drawn: more stands inside an owned slot than its own face.
      const done = composed(core);
      expect(done.items.length).toBeGreaterThan(slots.length);
    });

    it(`${window}: the boss's name is set in the middle of its box, whose middle is its plate's`, () => {
      const core = makeCore(window);
      core.act('menu.title.ride');
      core.step();
      const state = core.state()!;
      const body = state.enemies[0];
      state.boss = { fight: 0, last: false, card: '', enemyId: body?.id ?? 0, stage: 'fight', warningUntil: state.run.gateTick, ring: null, open: false, openUntil: state.run.gateTick, own: {} };
      const lay = core.layout();
      const laid = bound('boss_bar', layoutFile('boss_bar', 'bar_giant', lay.family), state, core.ui(), true);
      const name = laid.elements.find((el) => el.text_key === 'run.boss.bar_name')!;
      const plate = laid.elements.find((el) => el.name === 'boss name plate')!;
      expect(name.valign).toBe('middle');
      // A screen opened from outside at a fixed moment is its file as it stands: the sample's name is not moved.
      const file = layoutFile('boss_bar', 'bar_giant', lay.family);
      expect(bound('boss_bar', file, null, core.ui(), false)).toBe(file);
      expect(file.elements.find((el) => el.text_key === 'run.boss.bar_name')!.valign).toBeUndefined();
      const HALF = 2;
      const UNIT = 1; // a design unit: the composer's own rounding
      expect(Math.abs(name.box![1]! + name.box![3]! / HALF - (plate.box![1]! + plate.box![3]! / HALF))).toBeLessThan(UNIT);
    });
  }
});
