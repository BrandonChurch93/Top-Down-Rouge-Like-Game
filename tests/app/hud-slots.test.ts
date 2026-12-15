// The build's slots on the HUD (src/ui/bind.ts, bindHud): an owned slot shows its picture's plate and its rank
// pips, as many filled as its rank; an empty slot shows nothing; the pieces that tell a ready evolution are
// hidden. And the boss's name on its plate (src/ui/binders/boss_bar.ts): set in the middle of its box.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { relics, weapons } from '../../src/data/index';
import { bindHud } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { readdirSync } from 'node:fs';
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

// A build that holds more than the composed file filled (the lead's sight of Dec 3, 2026, 7:45 AM MT: under the
// giant's bar only the first slot carried pips): every slot the file has is held here, each at its own rank,
// and each shows the parts of a slot the file filled, under its own name, with the held thing's picture.
describe('a held slot the composed file left empty', () => {
  const each = function* (els: LayoutElement[]): Generator<LayoutElement> { for (const el of els) { yield el; if (el.children) yield* each(el.children); } };
  const ids = { weapon: Object.keys(weapons), relic: Object.keys(relics.items) };
  const stem = (path: string): string => path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.'));
  for (const screen of ['hud', 'boss_bar']) {
    const moments = [...new Set(readdirSync(new URL(`../../src/ui/layouts/${screen}/`, import.meta.url)).map((f) => FAMILIES.reduce((name, family) => name.replace(new RegExp(`_${family}(_t\\d+)?\\.json$`), ''), f)))];
    it(`${screen}: in every file each held slot shows its picture and its rank, as the file's filled slot shows them`, () => {
      const core = makeCore();
      core.act('menu.title.ride');
      core.step();
      const state = structuredClone(core.state()!);
      const first = state.build.weapons[0]!;
      let files = 0;
      for (const moment of moments) for (const family of FAMILIES) for (const scale of textScales()) {
        const file = layoutFile(screen, moment, family, scale);
        const before = [...each(file.elements)].filter((el) => SLOT.test(el.name));
        const form = before.find((el) => (el.children ?? []).length > 0)!;
        const formPips = form.children!.filter((c) => / rank pip /.test(c.name));
        expect(formPips.length, moment).toBeGreaterThan(0);
        // Every slot of the file is held: the first ids of the data, at ranks that climb and wrap at the pips' count.
        for (const word of ['weapon', 'relic'] as const) {
          const places = before.filter((el) => el.name.startsWith(word)).length;
          state.build[`${word}s`] = ids[word].slice(0, places).map((item, i) => ({ ...structuredClone(first), item, rank: (i % formPips.length) + 1 }));
          expect(state.build[`${word}s`].length, `${moment} ${word}`).toBe(places);
        }
        const elements = structuredClone(file.elements);
        bindHud(elements, state);
        const slots = [...each(elements)].filter((el) => SLOT.test(el.name));
        expect(slots.length).toBe(before.length);
        for (const el of slots) {
          const [, word, n] = SLOT.exec(el.name)!;
          const held = state.build[`${word as 'weapon' | 'relic'}s`][Number(n) - 1]!;
          const where = `${screen}/${moment} ${family} ${scale} ${el.name}`;
          const parts = shown(el);
          expect(parts.every((c) => c.name.startsWith(`${el.name} `)), where).toBe(true);
          // The file's own pieces at the file's own places: nothing drawn anew.
          expect(parts.map((c) => c.box), where).toEqual(form.children!.map((c) => c.box));
          expect(parts.map((c) => c.part), where).toEqual(form.children!.map((c) => c.part));
          const pictures = parts.filter((c) => c.picture !== undefined);
          expect(pictures.length, where).toBeGreaterThan(0);
          for (const c of pictures) expect(stem(c.picture!), where).toBe(held.item);
          const pips = parts.filter((c) => / rank pip /.test(c.name));
          expect(pips.length, where).toBe(formPips.length);
          expect(pips.filter((p) => p.state!.includes('filled')).length, where).toBe(held.rank);
          expect(pips.filter((p) => p.state!.includes('empty')).length, where).toBe(formPips.length - held.rank);
        }
        files += 1;
      }
      expect(files, `${screen}: the files asked are over nought`).toBeGreaterThan(0); // row O4144: the count asked against the product of its own loops could not fall
    });
  }
});

