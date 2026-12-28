// A layout can name the right part and its binder can set the right fraction, yet the composed
// phone picture can lose a layer, put the floor above the frame, or ask for a file unloaded during play.
// Check the draw list against the run's actual hold. This is a wiring check, not a look judgment.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { decodePng } from '../../pipeline/art/lib/png.mjs';
import { runnerGates } from '../../src/sim/boss/runner';
import { buildData, levelId, ticksOf, viewAtStart, viewOf } from '../../src/sim/contract/index';
import { bind } from '../../src/ui/binders/boss_bar';
import { dangerOnBorder } from '../../src/ui/border-danger';
import { compose, type Item } from '../../src/ui/compose';
import { bossMarkerForm, chestMarkerForm, CHEST_SOURCE, guideMarkers, markerSource } from '../../src/ui/edge-marker';
import { freshRunUi, runScreen } from '../../src/ui/flow';
import { barKindOf, hudRowShare, hudTopShare } from '../../src/ui/hud-top';
import { codeOf, COMMITTED, heldIn, lay, rampBands, wellOf } from '../../src/ui/kit-register';
import { layoutWindow, textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, windowOf } from '../app/helpers';
import { runState, stand } from './binders/boss_helpers';
import { RIDES_LOOP_MS } from './fit/patience';

const data = buildData();
const cut = (part: string) => COMMITTED.parts[part] !== undefined;
const PERCENT = 100;
const HALF = 2;
const checked = new Set<string>();

function fight(kind: 'runner' | 'dread') {
  for (const land of data.tables.levels) for (const level of land.levels) {
    const id = levelId({ land: land.number, level: level.level });
    const at = data.level(id).fights.findIndex((f) => barKindOf(f) === kind);
    if (at < 0) continue;
    const state = runState(id);
    const full = state.rider.maxHp;
    const body = stand(state, at, full / HALF, full);
    return { state, body };
  }
  throw new Error(`Missing fight: ${kind}`);
}

function piece(items: Item[], part: string) {
  const found = items.filter((item) => 'piece' in item && item.piece?.part === part);
  expect(found, part).toHaveLength(1);
  const item = found[0]!;
  if (!('piece' in item) || !item.piece) throw new Error(part);
  expect(item.alpha, part).toBeGreaterThan(0);
  expect(item.rect.width, part).toBeGreaterThan(0);
  expect(item.rect.height, part).toBeGreaterThan(0);
  return item;
}

for (const phone of ['phoneUpright', 'phoneSideways']) {
  const win = windowOf(phone);
  const frame = layoutWindow(win);
  const held = new Set(heldIn(COMMITTED, 'run', frame.family, null, null));
  const how = { overScene: true, nameOf, words, deviceScale: win.deviceScale, cut, well: wellOf.bind(null, COMMITTED) };
  function picture(items: Item[], part: string) {
    const item = piece(items, part);
    const laid = lay(COMMITTED, item.piece, item.rect);
    if (laid.kind === 'stand_in' || laid.kind === 'tiles') throw new Error(part);
    expect(held.has(laid.address), laid.address).toBe(true);
    if (!checked.has(laid.address)) {
      const { data: rgba } = decodePng(readFileSync(new URL(`../../public/${laid.address}`, import.meta.url)), part);
      expect(rgba.some((value: number, i: number) => i % 4 === 3 && value > 0), part).toBe(true);
      checked.add(laid.address);
    }
    return item;
  }
  function bar({ state }: ReturnType<typeof fight>, scale: number) {
    const ui = freshRunUi();
    const { id, moment } = runScreen(state, ui);
    expect(id).toBe('boss_bar');
    const file = layoutFile(id, moment!, frame.family, scale);
    const elements = structuredClone(file.elements);
    bind(elements, { screen: id, state, ui, file });
    return compose({ ...file, elements }, frame, how).items;
  }

  it(`${phone}: at half health the Dread floor stays behind the band and shows beyond the fill`, () => {
    const dread = fight('dread');
    for (const scale of textScales()) {
      const items = bar(dread, scale);
      const floor = picture(items, 'bar.boss.dread.floor');
      const band = picture(items, 'bar.boss.dread');
      expect(items.indexOf(floor)).toBeLessThan(items.indexOf(band));
      const fill = items.find((i) => 'well' in i && i.well?.piece.part === 'bar.boss.dread');
      if (!fill || fill.kind === 'text') throw new Error('Dread fill missing');
      expect(fill.rect.width).toBeGreaterThan(0);
      expect(fill.rect.x + fill.rect.width).toBeLessThan(floor.rect.x + floor.rect.width);
    }
  }, RIDES_LOOP_MS);

  it(`${phone}: the paused steel ramp shrinks in the escape well, not the health well`, () => {
    const runner = fight('runner');
    runner.body.targetable = false;
    const whole = ticksOf(data.number('runner.escape_s'));
    for (const scale of textScales()) {
      runner.state.boss!.escapeLeft = whole;
      const full = piece(bar(runner, scale), 'bar.fill.steel');
      runner.state.boss!.escapeLeft = whole / HALF;
      const items = bar(runner, scale);
      picture(items, 'bar.escape.track');
      const fill = piece(items, 'bar.fill.steel');
      expect(fill.well?.piece.part).toBe('bar.escape.track');
      expect(fill.rect.width).toBeCloseTo(full.rect.width / HALF);
      const ramp = codeOf(COMMITTED, fill.piece)?.row;
      if (ramp?.kind !== 'ramp') throw new Error('Missing paused ramp');
      expect(new Set(rampBands(ramp, fill.rect).map((b) => b.color)).size).toBeGreaterThan(1);
    }
  }, RIDES_LOOP_MS);

  it(`${phone}: the off-screen boss and both exits keep their own pictures and guide arrows during play`, () => {
    const { state, body } = fight('runner');
    const gates = runnerGates();
    const source = markerSource(state)!;
    for (const scale of textScales()) {
      state.view = viewAtStart(viewOf(win.width / win.height, data, hudTopShare(frame, scale * PERCENT, 'runner')));
      const { x, y, w, h } = state.view;
      body.pos = { x: x + w, y };
      // In portrait a centred ring can put one exit in sight. Put its axis at the
      // right edge there so both gate centres are outside the safe rectangle.
      state.boss!.ring = { x: w < h ? x + w / HALF : x, y, r: data.number('boss_arena_radius_runner_L'), locked: true, gates };
      const file = layoutFile(source.id, source.moment, frame.family, scale);
      const form = bossMarkerForm(file)!;
      const row = hudRowShare(frame, scale * PERCENT);
      const danger = dangerOnBorder(form, state, frame, true, row);
      expect(danger.length).toBeGreaterThan(gates.length);
      const marks = danger.map((el) => compose({ ...file, elements: [el] }, frame, how).items);
      const exits = marks.filter((items) => items.some((i) => 'piece' in i && i.piece?.part === 'icon.gate'));
      expect(exits).toHaveLength(gates.length);
      expect(exits.length).toBeGreaterThan(0);
      for (const items of exits) {
        picture(items, 'icon.gate');
        picture(items, 'icon.guide_arrow');
      }
      picture(marks.at(-1)!, 'icon.boss_skull');
      picture(marks.at(-1)!, 'icon.guide_arrow');
      // Reuse the same off-screen body as an elite: no boss plate or second arrow.
      const chest = chestMarkerForm(layoutFile(CHEST_SOURCE.id, CHEST_SOURCE.moment, frame.family, scale));
      const elite = { ...state, boss: null, enemies: [{ ...body, form: 'elite' as const }] };
      const gold = guideMarkers({ chest, elite: form }, elite, frame, row, [], cut);
      const items = compose({ ...file, elements: gold }, frame, how).items;
      expect(items).toHaveLength(1);
      picture(items, 'icon.guide_arrow.elite');
    }
  }, RIDES_LOOP_MS);
}
