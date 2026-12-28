// The Land view's binder: the level the app rides, from the data. Every expectation is read from the data
// (the level's row, the settings, the plan's own table of featured events) or from the layout as carried.
import '../fit/limit-files';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { levels, planTable, rosters, settingNumber } from '../../../src/data/index';
import { buildData, firstRideStart, stepHz } from '../../../src/sim/contract/index';
import { bind, featuredKey, featuredVars, firstClearReward, press, screens, sealControl, show, shownLevel, viewOf } from '../../../src/ui/binders/land_view';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { NO_VALUE, clockText, count, each, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';

const FAMILIES = ['computer', 'ipad', 'upright_phone', 'sideways_phone'] as const;
const TEXT_SIZES = ['', '_t125', '_t150'] as const;
const MOMENTS = ['level_open', 'level_cleared'] as const;
const layout = (moment: string, family: string = FAMILIES[0], size = ''): LayoutFile =>
  JSON.parse(readFileSync(new URL(`../../../src/ui/layouts/land_view/${moment}_${family}${size}.json`, import.meta.url), 'utf8')) as LayoutFile;
const boundOf = (file: LayoutFile): LayoutElement[] => {
  const elements = structuredClone(file.elements);
  bind(elements, { screen: 'land_view', state: null, ui: freshRunUi(), file });
  return elements;
};
const shown = (elements: LayoutElement[], name: string): string => {
  const el = named(elements, name)!;
  return el.text_key === undefined ? el.text! : words(el.text_key, el.vars);
};
const seen = (elements: LayoutElement[]): LayoutElement[] => {
  const out: LayoutElement[] = [];
  const walk = (list: LayoutElement[]): void => { for (const el of list) { if (el.hidden === true) continue; out.push(el); if (el.children) walk(el.children); } };
  walk(elements);
  return out;
};
const every = (): { moment: string; family: string; size: string }[] =>
  MOMENTS.flatMap((moment) => FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => ({ moment, family, size }))));

describe('the binder of the Land view', () => {
  it('keeps the frontier marker in place while showing the saved beast and starter only for their own level', () => {
    const run = { land: 'LA1', level: 1, clock: 180, weapons: [{ id: 'greatsword', rank: 2 }], relics: [],
      mount: 'mount_giant_boar', starter: 'spiked_flail' };
    const cloth = 'horse_cloth_pine_leaves';
    const account = { ...emptyKept(), run, look: { 'Horse Cloth': cloth }, loadout: { starter: 'longbow', mount: 'mount_war_bear' } };
    const view = viewOf(account);
    const marker = (v: typeof view) => {
      const elements = layout('level_open').elements;
      show(elements, v);
      return elements.find(el => el.name.startsWith('knight marker'))!;
    };
    const original = marker(viewOf(emptyKept()));
    const equipped = { part: 'picture.mount_war_bear', starter: 'longbow', wears: cloth, box: original.box };
    expect(marker(view)).toMatchObject({ part: 'picture.mount_giant_boar', starter: 'spiked_flail', wears: cloth, box: original.box });
    const next = press(view, sealControl(2));
    if (next?.kind !== 'stay') throw Error('Expected the level panel to stay open');
    expect(marker(next.view)).toMatchObject(equipped);
    expect(marker(viewOf({ ...account, run: null }, view))).toMatchObject(equipped);
    expect(marker(viewOf(account, { land: 'LA2', level: 1 }))).toMatchObject(equipped);
    const legacy = { ...run, starter: undefined };
    expect(marker(viewOf({ ...account, run: legacy })).starter).toBe('greatsword');
    const evolved = { ...legacy, weapons: [{ id: 'evolved_slot', rank: 5 }] };
    expect(marker(viewOf({ ...account, run: evolved })).starter).toBeUndefined();
    expect(account.loadout.mount).toBe('mount_war_bear');
  });

  const level = shownLevel();
  const land = levels.find((l) => l.number === level.land)!;

  it('is found by its file, and shows the level the app rides: the first ride\'s', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(level.id).toBe(firstRideStart(buildData()).level);
  });

  it('the panel: the land, the level, each boss with its time, the length, the first-clear reward, in every moment, family and text size', () => {
    for (const { moment, family, size } of every()) {
      const file = layout(moment, family, size);
      const elements = boundOf(file);
      expect(shown(elements, 'screen title')).toBe(words('menu.map.land_name', { land_caps: land.name.toUpperCase() }));
      expect(shown(elements, 'level panel head word')).toBe(words('menu.land.level', { level: level.level }));
      expect(shown(elements, 'wallet')).toBe(NO_VALUE);
      const rows = seen(elements).filter((el) => /^boss \d+$/.test(el.name));
      const clocks = seen(elements).filter((el) => /^boss \d+ clock$/.test(el.name));
      expect(rows.map((el) => words(el.text_key!, el.vars))).toEqual(level.fights.map((f) => f.card));
      expect(clocks.map((el) => words(el.text_key!, el.vars))).toEqual(level.fights.map((f) => clockText(f.atS * stepHz())));
      expect(shown(elements, 'length')).toBe(words('menu.land.length', { clock: clockText(level.lengthS * stepHz()) }));
      const reward = named(elements, 'first clear reward');
      // The cleared moment's panel holds no reward and no featured event, as carried.
      expect(reward === null).toBe(named(file.elements, 'first clear reward') === null);
      if (reward !== null) expect(shown(elements, 'first clear reward')).toBe(words('menu.land.first_clear_value', { amount: count(settingNumber('first_clear_bonus')) }));
      const event = named(elements, 'featured event');
      if (event !== null) { expect(event.hidden).not.toBe(true); expect(event.text_key).toBe(featuredKey(level)); }
    }
  });

  it('the lane: the seal of the level to win is the current one, those past it locked under fog, those before it cleared; the ring on the shown level and the knight on the level to win', () => {
    const centre = (el: LayoutElement): number[] => [el.box![0]! + el.box![2]! / 2, el.box![1]! + el.box![3]! / 2];
    for (const { moment, family, size } of every()) {
      const file = layout(moment, family, size);
      const sample = new Map(file.elements.filter((el) => /^seal \d+$/.test(el.name)).map((el) => [Number(el.name.split(' ')[1]), el]));
      const sampleNow = [...sample].find(([, el]) => el.children === undefined)!;
      const state = { cleared: sample.get(sampleNow[0] - 1)!.state, current: sampleNow[1].state, locked: sample.get(sampleNow[0] + 1)!.state };
      const frontier = named(file.elements, 'cleared') === null ? level.level : level.level + 1;
      const elements = boundOf(file);
      const seals = new Map(elements.filter((el) => /^seal \d+$/.test(el.name)).map((el) => [Number(el.name.split(' ')[1]), el]));
      expect(seals.size).toBe(sample.size);
      expect(seals.size).toBe(land.levels.length);
      for (const [n, seal] of seals) {
        expect(seal.state).toBe(n < frontier ? state.cleared : n === frontier ? state.current : state.locked);
        // A seal keeps its place by its middle: its size is its look's (the lead's ruling of Dec 7, 2026, 10:47 PM MT;
        // tests/ui/binders/land_view-seals.test.ts holds the sizes). This line held the whole box until then.
        centre(seal).forEach((v, i) => expect(v).toBeCloseTo(centre(sample.get(n)!)[i]!));
        // Its number is its own, on itself or on its number child.
        const number = seal.text ?? seal.children!.find((k) => / number$/.test(k.name))!.text;
        expect(number).toBe(String(n));
        // Its look is the sample's of that state: the same children but the number and the badge.
        const model = [...sample.values()].find((el) => el.state === seal.state)!;
        const kinds = (el: LayoutElement): string[] => (el.children ?? []).filter((k) => !/ badge$/.test(k.name)).map((k) => k.icon ?? 'number');
        expect(kinds(seal)).toEqual(kinds(model));
        // A badge stays on its seal.
        const badge = (el: LayoutElement): (string | undefined)[] => (el.children ?? []).filter((k) => / badge$/.test(k.name)).map((k) => k.icon);
        expect(badge(seal)).toEqual(badge(sample.get(n)!));
        // Fog over a locked seal only.
        const fog = seen(elements).filter((el) => el.name === `fog patch (seal ${n})`);
        expect(fog.length).toBe(n > frontier ? 1 : 0);
      }
      const ring = elements.find((el) => el.name.startsWith('selected ring'))!;
      expect(ring.name).toBe(`selected ring (seal ${level.level})`);
      const off = (a: number[], b: number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!);
      const sampleRing = file.elements.find((el) => el.name.startsWith('selected ring'))!;
      const sampleRingSeal = sample.get(Number(sampleRing.name.match(/seal (\d+)/)![1]))!;
      expect(off(centre(ring), centre(seals.get(level.level)!))).toBeCloseTo(off(centre(sampleRing), centre(sampleRingSeal)));
      // The knight stands by the seal to win as he stood by the sample's current seal.
      for (const el of elements.filter((k) => k.name.startsWith('knight '))) {
        const was = file.elements.find((k) => k.name === el.name)!;
        const d = (a: LayoutElement, b: LayoutElement): number[] => [centre(a)[0]! - centre(b)[0]!, centre(a)[1]! - centre(b)[1]!];
        const got = d(el, seals.get(frontier)!);
        const want = d(was, sampleNow[1]);
        expect(got[0]).toBeCloseTo(want[0]!);
        expect(got[1]).toBeCloseTo(want[1]!);
      }
      // The way is travelled up to the level to win and ahead past it.
      const ways = [...each(elements)].filter((el) => /^way \d+ to \d+/.test(el.name));
      const sampleWays = [...each(file.elements)].filter((el) => /^way \d+ to \d+/.test(el.name));
      const end = (el: LayoutElement): number => Number(el.name.match(/to (\d+)/)![1]);
      const travelled = sampleWays.find((w) => end(w) <= sampleNow[0])!.state;
      const ahead = sampleWays.find((w) => end(w) > sampleNow[0])!.state;
      expect(travelled).not.toBe(ahead);
      for (const w of ways) expect(w.state).toBe(end(w) <= frontier ? travelled : ahead);
    }
  });

  it('the featured event of every level of every land is read from the plan\'s table, with the Gold runner only where the land holds a Plunderer', () => {
    const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.some((h) => h.startsWith('Featured event')))!;
    const data = buildData();
    const keys = new Set<string>();
    for (const l of levels) {
      const code = l.code ?? `LA${l.number}`;
      const plunderer = rosters.find((r) => r.number === l.number)!.bodies.some((b) => b.fields['Behaviour']?.raw.startsWith('Plunderer'));
      for (const row of l.levels) {
        const lv = data.level(`${code}.${row.level}` as Parameters<typeof data.level>[0]);
        const text = String(table.rows.find((r) => Number(r[0]) === row.level)![table.header.length - 1]);
        const key = featuredKey(lv);
        if (key !== null) { keys.add(key); expect(words(key).startsWith('[')).toBe(false); expect(words(key, featuredVars(lv))).not.toContain('{'); }
        // The land's own clause of the row decides where there is one.
        const clause = text.includes(`in ${code} `) ? text.slice(text.indexOf(`in ${code} `)).split(/[;)]/)[0]! : null;
        if (clause !== null && clause.includes('no featured event')) expect(key).toBeNull();
        else if (clause !== null && clause.includes(words('menu.land.event_crow_sweep'))) expect(key).toBe('menu.land.event_crow_sweep');
        else if (text.startsWith(words('menu.land.event_gold_runner'))) expect(key).toBe(plunderer ? 'menu.land.event_gold_runner' : 'menu.land.event_new_foes');
        // An event whose words hold a blank is known by its words up to the mark before it (the land rule's, O1867).
        else if (key !== null && key !== 'menu.land.event_new_foes') expect(text.toLowerCase()).toContain(words(key).split(/[:{]/)[0]!.trim().toLowerCase());
      }
    }
    // Both readings of the Gold runner's row are met in the data (kit/addenda/004, rule 5).
    const withRunner = levels.filter((l) => rosters.find((r) => r.number === l.number)!.bodies.some((b) => b.fields['Behaviour']?.raw.startsWith('Plunderer')));
    expect(withRunner.length).toBeGreaterThan(0);
    expect(withRunner.length).toBeLessThan(levels.length);
    expect(keys.has('menu.land.event_gold_runner')).toBe(true);
    expect(keys.has('menu.land.event_lord')).toBe(true);
  });

  it('the first-clear reward is the setting times the land\'s gold factor, the lord\'s on a lord\'s level', () => {
    const data = buildData();
    for (const l of levels) {
      const code = l.code ?? `LA${l.number}`;
      for (const row of l.levels) {
        const lv = data.level(`${code}.${row.level}` as Parameters<typeof data.level>[0]);
        const lord = row.fights.some((f) => f.lord === true);
        const factor = 1 + settingNumber('land_gold_step') * (l.number - 1);
        expect(firstClearReward(lv)).toBe(Math.floor(settingNumber(lord ? 'lord_first_clear_bonus' : 'first_clear_bonus') * factor));
      }
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = layout('level_open');
    const before = JSON.stringify(file);
    expect(bound('land_view', file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound('land_view', file, null, freshRunUi(), false)).toBe(file);
  });
});
