// Detached outer composition. Test only the three measured frame rectangles;
// never draw the file's sample contents in place of a dealt card.
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import { releaseHand } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { healthVars } from '../../src/ui/bind';
import { iconWidth } from '../../src/ui/beside';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindGeneratedRead } from '../../src/ui/binders/g2/hand-read';
import { spaceHandTools } from '../../src/ui/binders/g2/hand-spacing';
import { bindGeneratedTitle } from '../../src/ui/binders/g2/hand-title';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

beforeAll(async () => { await widths(); });
type Core = ReturnType<typeof makeCore>;
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const wait = settingNumber('level_up_long_press_s');
const ink = (items: Item[]) => items.flatMap(i =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 ? [i.text] : []);
const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);

function opening() {
  const c = makeCore('phoneSideways');
  c.setTextSize(150);
  c.setRideDevice('touch');
  toHand(c);
  const file: LayoutFile = JSON.parse(readFileSync(
    'src/ui/laid/level_up/hand_standard_sideways_phone_t150.json', 'utf8'));
  return { c, file };
}

function frame(c: Core, file: LayoutFile) {
  const state = c.state()!, ui = c.ui();
  const hosts = structuredClone(file.elements);
  const lessons = bindGeneratedLesson(hosts, file, state, ui);
  const faces = bindGeneratedFace(hosts, file, state, ui);
  bindGeneratedHud(hosts, file, state, ui);
  const spaced = spaceHandTools(hosts, file, state, ui, finger, c.layout());
  if (spaced.status !== 'bound') throw new Error(spaced.reason);
  const title = bindGeneratedTitle(spaced.elements, file, state, ui);
  if (!title.ok) throw new Error(title.reason);
  const base = title.elements.slice();
  const on = base.slice();
  bindGeneratedRead(on, file, state, ui);
  return { lessons, faces, base, on };
}

function draw(c: Core, file: LayoutFile) {
  const state = c.state()!, layout = c.layout();
  const saved = structuredClone({ state, file, layout });
  const facts = JSON.stringify(c.ui());
  const { lessons, faces, base, on } = frame(c, file);
  const opts: ComposeOptions = { words, nameOf, overScene: true, deviceScale: c.window().deviceScale,
    cut: part => COMMITTED.parts[part] !== undefined, well: (piece, box) => wellOf(COMMITTED, piece, box),
    iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h), shut: c.shut };
  function render(list: LayoutElement[]) {
    let at = 0;
    const elements = list.map(e => e.role !== 'row' ? e
      : { ...e, name: 'card ' + saidBy(faces[at++].title), children: undefined });
    return compose({ ...file, elements }, layout, opts);
  }
  const page = render(on), bare = render(base);
  expect({ state, file, layout }).toEqual(saved);
  expect(JSON.stringify(c.ui())).toEqual(facts);
  return { page, bare, faces, lessons, on };
}

it('Holding Reroll at largest type keeps the third dealt frame clear above the home bar', () => {
  const { c, file } = opening(), first = draw(c, file);
  const saved = structuredClone(c.state());
  const button = first.page.controls.find(b => b.id === 'run.card.tool_reroll')!;
  expect(button.enabled).toBe(true);
  const { hit, id, enabled } = button, pointer = 1, watch = new TapWatch();
  const end = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  expect(c.handRest(button)).toBe(true);
  watch.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment, ...end, along: undefined });
  c.handRested(wait);
  expect(c.ui().handDetail).toEqual({ tool: button.name });
  const held = draw(c, file), help = held.page.items.slice(held.bare.items.length);
  const cards = held.page.controls.filter(b => b.id.startsWith('card:'));
  expect(cards).toHaveLength(3);
  const k = c.layout().pxPerUnit, clear = inputs.rule.rows_clear_pt * k;
  const cover = help[0].rect, third = cards[2].drawn;
  expect(gap(cover, third), 'Reroll clearance in pixels: ' + JSON.stringify({ cover, third, k }))
    .toBeGreaterThanOrEqual(clear);
  expect(ink(help).join(' ')).toBe(words('menu.remap.reroll') + ' ' + words('run.card.help_reroll'));
  expect(held.page.controls).toEqual(first.page.controls);
  expect(held.bare).toEqual(first.page);
  expect(held.page.items.slice(0, held.bare.items.length)).toEqual(held.bare.items);
  for (const b of held.page.controls) {
    expect(gap(b.drawn, cover)).toBeGreaterThanOrEqual(clear);
    expect(gap(b.hit, cover)).toBeGreaterThanOrEqual(clear);
  }
  const seen = ink(held.page.items);
  expect(seen).toContain(words('run.hud.health', healthVars(c.state()!.rider)));
  expect(seen).toContain(words('run.card.title'));
  expect(held.lessons.map(e => e.text_key)).toEqual([FIRST_CARD]);
  expect(seen.filter(t => t === words(FIRST_CARD))).toHaveLength(1);
  expect(held.faces).toEqual(first.faces);
  expect(held.faces.some(f => f.mount)).toBe(true);
  expect(releaseHand(c, watch, { pointer, id, enabled }, pointer, true, wait, () => button, end)).toBeNull();
  expect(c.ui().handDetail).toBeNull();
  expect(draw(c, file).page).toEqual(first.page);
  expect(c.state()).toEqual(saved);
});
