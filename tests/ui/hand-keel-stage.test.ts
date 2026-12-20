// One detached generated frame, NOT the carried rail. Only the actual finger
// and the open deal supply the read. A compose isn't a kit or a submission.
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { handLimit, makeCore, toHand, windowOf } from '../app/helpers';
import { releaseHand } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { healthVars } from '../../src/ui/bind';
import { iconWidth } from '../../src/ui/beside';
import { bindGeneratedCredit, type CreditStamp } from '../../src/ui/binders/g2/hand-credit';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindQuotedTools } from '../../src/ui/binders/g2/hand-quote';
import { bindGeneratedRead } from '../../src/ui/binders/g2/hand-read';
import { planHandSeam } from '../../src/ui/binders/g2/hand-seam';
import { bindGeneratedTitle } from '../../src/ui/binders/g2/hand-title';
import { handCards, handParts } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { words, nameOf } from '../../src/ui/words';

beforeAll(async () => { await widths(); });
type Core = ReturnType<typeof makeCore>;
const source = (): LayoutFile => JSON.parse(readFileSync(
  'src/ui/laid/level_up/hand_standard_sideways_phone.json', 'utf8'));
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const wait = settingNumber('level_up_long_press_s');
const ink = (items: Item[]) => items.flatMap(i =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 ? [i.text] : []);
const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);
function stamp(c: Core, source: LayoutFile): CreditStamp {
  const state = c.state()!, h = state.run.overlay, f = c.ui().handMoment;
  if (h?.kind !== 'hand') throw new Error('Expected an earned hand');
  return { ride: state, window: c.layout(), screen: c.screen().id, moment: c.screen().moment,
    source, scale: source.text_scale, handNo: h.handNo, op: h.op, cards: h.cards.slice(),
    before: f?.before ?? null, by: f?.by ?? null, chosen: f?.chosen ?? null,
    frame: f?.name ?? null, step: f?.step ?? null, steps: f?.steps ?? null, swap: f?.parts.swap ?? null };
}
function options(c: Core): ComposeOptions {
  return { overScene: c.state() !== null, deviceScale: c.window().deviceScale, words, nameOf, scroll: {},
    cut: part => COMMITTED.parts[part] !== undefined, well: (piece, box) => wellOf(COMMITTED, piece, box),
    iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h), shut: c.shut };
}

// Stock wiring. Without a resting plan the original indexed anchors suffice
// to measure the wing, not to claim the sample depicts the offered items.
function start(c: Core, file: LayoutFile) {
  return (now: CreditStamp, opts: ComposeOptions) => {
    const elements = structuredClone(file.elements), state = c.state()!, ui = c.ui(), lay = c.layout();
    const plan = planHandSeam(structuredClone(file.elements), file, state, ui);
    const credit = bindGeneratedCredit(elements, file, state, ui, now, lay);
    const faces = bindGeneratedFace(elements, file, state, ui);
    if (plan) faces.forEach((f, i) => { elements[elements.indexOf(f.row)] = plan.rows[i]; });
    bindGeneratedHud(elements, file, state, ui);
    if (bindQuotedTools(elements, file, state, ui, finger).status !== 'bound') return null;
    const title = bindGeneratedTitle(elements, file, state, ui);
    if (!title.ok) return null;
    const on = handParts(title.elements, ui.handMoment?.parts, false, ui.handMoment);
    const base = compose({ ...file, elements: on }, lay, opts);
    bindGeneratedRead(on, file, state, ui);
    return { on, credit, base, faces };
  };
}

function open() {
  const c = makeCore('phoneSideways'), file = source();
  c.setRideDevice('touch');
  toHand(c);
  const state = c.state()!, saved = structuredClone({ state, file });
  const bind = start(c, file);
  function draw() {
    const now = stamp(c, file), opts = options(c), lay = c.layout(), facts = JSON.stringify(c.ui());
    const { on, credit, base, faces } = bind(now, opts)!;
    const laid = { ...file, elements: on };
    const key = JSON.stringify([c.screen(), false, lay, c.store.textSizePct(), {}, c.saveStands(), on]);
    // This generated source cannot take the carried submission route. Keep
    // the candidate seal private; no kit, renderer, save or positive receipt.
    expect(c.prepareHand(file, laid)).toBeNull();
    const page = compose(laid, lay, opts);
    const submitted = credit.seal(on, page);
    expect({ state, file }).toEqual(saved);
    expect(JSON.stringify(c.ui())).toBe(facts);
    return { on, now, credit, page, base, key, faces, submitted };
  }
  return { c, file, saved, draw };
}

it('Holding an earned Reroll leaves the third choice and its words in sight', () => {
  const { c, draw, saved, file } = open(), first = draw();
  const button = first.page.controls.find(b => b.id === 'run.card.tool_reroll')!;
  expect(button.enabled).toBe(true);
  const { hit, id, enabled } = button, pointer = 1, watch = new TapWatch();
  const end = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  expect(c.handRest(button)).toBe(true);
  watch.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment, ...end, along: undefined });
  c.handRested(wait);
  expect(c.ui().handDetail).toEqual({ tool: button.name });
  const held = draw(), help = held.page.items.slice(held.base.items.length);
  const cards = held.page.controls.filter(b => b.id.startsWith('card:'));
  expect(cards).toHaveLength(3);
  expect(ink(help).join(' ')).toContain(words('run.card.help_reroll'));
  const k = c.layout().pxPerUnit, margin = inputs.rule.rows_clear_pt * k;
  const cover = help[0].rect, third = cards[2].drawn;
  expect(gap(cover, third), 'Reroll clearance in pixels: ' + JSON.stringify({ cover, third }))
    .toBeGreaterThanOrEqual(margin);
  expect(ink(help).join(' ')).toBe(words('menu.remap.reroll') + ' ' + words('run.card.help_reroll'));
  expect(held.key).not.toBe(first.key);
  expect(held.page.controls).toEqual(first.page.controls);
  expect(held.base).toEqual(first.page);
  expect(held.page.items.slice(0, held.base.items.length)).toEqual(held.base.items);
  for (const b of held.page.controls) {
    expect(gap(b.drawn, cover)).toBeGreaterThanOrEqual(margin);
    expect(gap(b.hit, cover)).toBeGreaterThanOrEqual(margin);
  }
  for (const i of held.base.items) {
    if (i.kind === 'rect' && !i.piece && !i.stroke && i.fill && !i.rect.x && !i.rect.y &&
        i.rect.width === c.layout().widthPx && i.rect.height === c.layout().heightPx) continue;
    if (i.alpha > 0) expect(gap(i.rect, cover)).toBeGreaterThanOrEqual(margin);
  }
  const seen = ink(held.page.items);
  expect(seen).toContain(words('run.hud.health', healthVars(c.state()!.rider)));
  expect(seen).toContain(words('run.card.title'));
  expect(held.credit.refs.map(r => r.text_key)).toEqual([FIRST_CARD]);
  expect(held.credit.refs[0]).not.toBe(first.credit.refs[0]);
  expect(seen.filter(t => t === words(FIRST_CARD))).toHaveLength(1);
  expect(held.page.depths?.filter(d => d.name === held.credit.refs[0].depth)).toHaveLength(1);
  const rows = handCards(held.on);
  expect(rows).toEqual(handCards(first.on));
  expect(held.faces.some(f => f.mount)).toBe(true);
  for (const [i, f] of held.faces.entries()) {
    const wanted = [f.kind, f.title, f.effect, ...f.tags, ...f.evo ? [f.evo] : [], ...f.mount ? [f.mount.gains] : []];
    expect(ink(compose({ ...file, elements: [rows[i]] }, c.layout(), options(c)).items).sort())
      .toEqual(wanted.map(e => saidBy(e)).sort());
    for (const e of wanted) expect(seen).toContain(saidBy(e));
  }
  const tools = held.on.filter(e => e.kind === 'tool');
  expect(tools).toHaveLength(4);
  for (const tool of tools) expect(seen).toContain(saidBy(tool.children!.at(-1)!));
  expect(releaseHand(c, watch, { pointer, id, enabled }, pointer, true, wait, () => button, end)).toBeNull();
  expect(c.ui().handDetail).toBeNull();
  const after = draw();
  expect(after.key).toBe(first.key);
  expect(after.page).toEqual(first.page);
  expect({ state: c.state(), file }).toEqual(saved);
  c.setWindow(windowOf('phoneSideways'));
  for (let i = 0; i < handLimit() && c.layout() === held.now.window; ++i) c.step();
  expect(c.layout()).not.toBe(held.now.window);
  expect(held.submitted({ current: stamp(c, file), submitted: held.page, normal: false,
    stale: true, persistent: false, visible: false, pause: false, controllerLost: false, fade: false })).toEqual([]);
});
