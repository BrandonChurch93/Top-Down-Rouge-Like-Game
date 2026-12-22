// Detached interior study. Real deal, real long press. The three static
// allocations below are a width/height experiment, NOT a standing layout,
// lesson receipt, verified kit frame or route through the carried screen.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { handLimit, makeCore, toHand, windowOf } from '../app/helpers';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { planHandMantle } from '../../src/ui/binders/g2/hand-mantle';
import { bindQuotedTools } from '../../src/ui/binders/g2/hand-quote';
import { bindGeneratedRead } from '../../src/ui/binders/g2/hand-read';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose, iconPart, type Item } from '../../src/ui/compose';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { COMMITTED, frameIn, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { ascentOf, capsOf, hangOf, inkRow, lineBase, TAIL_CLEAR_PX } from '../../src/ui/strip-words';
import { sizeAt } from '../../src/ui/text-size';
import { nameOf, words } from '../../src/ui/words';

beforeAll(async () => { await widths(); });
type Face = ReturnType<typeof bindGeneratedFace>[number];
type Core = ReturnType<typeof makeCore>;
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const { picks: p, families: { sideways_phone: phone } } = inputs;
const delay = settingNumber('level_up_long_press_s');
const visible = (i: Item): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const plain = (s: string) => s.replace(/\s+/g, ' ').trim();

// Independent ruler: enumerate the actual ordinary-space breaks. Reserve
// each weapon's two-line measure before down, not a third of the screen.
function measure(el: LayoutElement, file: LayoutFile) {
  const s = saidBy(el), wide = (t: string) => wordWidth(el, file, t) ?? Infinity;
  return Math.min(...s.split('').flatMap((ch, i) => ch === ' '
    ? [Math.max(wide(s.slice(0, i)), wide(s.slice(i + 1)))] : []));
}
function slots(c: Core, faces: Face[], file: LayoutFile, height: number) {
  const k = c.layout().pxPerUnit, safe = c.layout().safe;
  const gap = phone.card_gap_pt, pad = p.card_pad_pt;
  const span = safe.width / k - 3 * gap;
  let x = safe.x / k + gap / 2;
  return faces.map((f, i) => {
    const tag = f.row.children!.find(e => e.name.startsWith('badge '))!.box!;
    const w = i < faces.length - 1 ? 2 * pad + Math.ceil(measure(f.effect, file) * 10) / 10
      : safe.x / k + gap / 2 + span + (faces.length - 1) * gap - x;
    const box = [x, f.row.box![1], w, height + tag[1]];
    x += w + gap;
    return box;
  });
}

// Place real detached fields on these static test hosts. Only the held
// interior is under test; no inference of neighbor fit from these anchors.
function host(f: Face, file: LayoutFile, box: number[], reserved = false) {
  const { row, tags, kind, title, evo, art, partners, pips, effect, mount } = f;
  const children: LayoutElement[] = [];
  const put = (el: LayoutElement, ...b: number[]) => children.push({ ...el, box: b });
  const [, , w] = box, pad = p.card_pad_pt, room = w - 2 * pad, air = p.step_min_pt;
  const tag = row.children!.find(e => e.name.startsWith('badge '))!.box!;
  const up = (n: number) => reserved ? Math.ceil(n * 10 - 1e-6) / 10 : n;
  const spans = tags.map(t => up(wordWidth(t, file)! + 2 * p.tag_pad_pt * (reserved ? file.text_scale : 1) +
    (t.icon ? iconWidth(COMMITTED, { part: iconPart(t.icon), pt: 1 }, t.icon_h!) + t.gap! : 0)));
  let tx = (w - spans.reduce((a, b) => a + b, 0) - (tags.length - 1) * p.tag_gap_pt) / 2;
  tags.forEach((t, i) => { put(t, tx, tag[1], spans[i], tag[3]); tx += spans[i] + p.tag_gap_pt; });
  const y = tag[1] + tag[3] + air;
  // Measured variable-column witness only. Its unpatched well and art come
  // from the same pristine file; no second application of the lesson delta.
  if (reserved) {
    const sample = file.elements.find(e => e.name === row.name)!.children!;
    const well = sample[1], side = well.box![2], edge = p.partner_pt, gap = p.partner_gap_pt;
    const step = p.pip_pt + p.pip_gap_pt, bank = step * pips.length - p.pip_gap_pt;
    const wx = mount ? pad : pad + (bank - side) / 2;
    const left = mount ? pad + side + gap : pad + bank + air, right = w - pad - left;
    const h = sizeAt(kind, file), label = up(wordWidth(evo!, file)!);
    const ky = mount ? y : up(frameIn(COMMITTED, row.part!, row.slice_pt)!.band + inputs.rule.rows_clear_pt);
    const strip = label + gap + edge;
    const ex = mount ? w - pad - strip : left + (right - strip) / 2;
    const ey = mount ? ky : ky + h + air;
    put(kind, left, ky, mount ? ex - gap - left : right, h);
    put({ name: f.facts.card.item + ' well', part: well.part }, wx, y, side, side);
    put(art, wx + air, y + air, ...sample[2].box!.slice(2));
    put(evo!, ex, ey, label, h);
    put(partners[0], ex + label + gap, ey, edge, edge);
    const ty = ey + h + (mount ? gap : air), count = mount ? 1 : 2, th = count * sizeAt(title, file);
    put({ ...title, lines: count }, left, ty, right, th);
    const px = mount ? left + (right - bank) / 2 : pad, py = mount ? ty + th + gap : y + side + air;
    pips.forEach((pip, i) => put(pip, px + step * i, py, p.pip_pt, p.pip_pt));
    const start = Math.max(y + side, ty + th, py + p.pip_pt) + gap;
    const lines = phone.line_lines + Number(!mount), block = up(lines * sizeAt(effect, file) * effect.line_height!);
    put({ ...effect, lines }, pad, start, room, block);
    if (mount) put({ ...mount.gains, lines: 1 }, pad, start + block + p.tag_pad_pt, room, up(h * p.line_height));
    return { name: 'card ' + f.facts.card.item, role: row.role, part: row.part, slice_pt: row.slice_pt,
      pin: row.pin, box, children };
  }
  const well = row.children![1], side = well.box![2], edge = p.partner_pt;
  const left = pad + side + air, right = room - side - air, h = sizeAt(kind, file);
  put(well, pad, y, side, side);
  put(art, pad + air, y + air, ...art.box!.slice(2));
  const label = wordWidth(evo!, file)!;
  const ex = mount ? w - pad - label - p.partner_gap_pt - edge : left;
  put(kind, left, y, mount ? ex - left - air : right, h);
  const ey = mount ? y : y + h + air;
  put(evo!, ex, ey, label, h);
  partners.forEach((a, i) => put(a, ex + label + p.partner_gap_pt + i * (edge + p.partner_gap_pt), ey, edge, edge));
  const ty = ey + h + air, th = sizeAt(title, file) * (mount ? 1 : 2);
  put({ ...title, lines: mount ? 1 : 2 }, left, ty, right, th);
  const step = p.pip_pt + p.pip_gap_pt;
  pips.forEach((pip, i) => put(pip, (mount ? left : pad) + i * step,
    mount ? ty + th + air : y + side + air, p.pip_pt, p.pip_pt));
  const start = Math.max(ty + th, y + side) + air;
  const lines = mount ? phone.line_lines : phone.line_lines + 1;
  const block = lines * sizeAt(effect, file) * effect.line_height!;
  put({ ...effect, lines }, pad, start, room, block);
  if (mount) put(mount.gains, pad, start + block + air, room, h * p.line_height);
  return { name: 'card ' + f.facts.card.item, role: row.role, part: row.part, slice_pt: row.slice_pt,
    pin: row.pin, box, children };
}

function open(height = 178, tagTop?: number) {
  const c = makeCore('phoneSideways');
  const file: LayoutFile = JSON.parse(readFileSync('src/ui/laid/level_up/hand_standard_sideways_phone_t150.json', 'utf8'));
  c.setRideDevice('touch');
  c.setTextSize(file.text_scale * 100);
  toHand(c);
  const state = c.state()!, ui = c.ui();
  const fresh = () => {
    const elements = structuredClone(file.elements);
    expect(bindGeneratedLesson(elements, file, state, ui).map(e => e.text_key)).toContain(FIRST_CARD);
    return { elements, faces: bindGeneratedFace(elements, file, state, ui) };
  };
  const first = fresh();
  const seats = slots(c, first.faces, file, height);
  if (tagTop !== undefined) for (const box of seats) box[1] = tagTop + height - box[3];
  const ready = first.faces.map((f, i) => host(f, file, seats[i], tagTop !== undefined));
  const plan = planHandMantle(file, state, ui, c.layout(), ready, finger);
  const before = structuredClone({ file, state, seats });
  const picks = () => JSON.stringify(c.replay()!.inputs.filter(e => e.type === 'pick'));
  const prior = picks();
  function draw() {
    const { elements, faces } = fresh();
    const facts = JSON.stringify(ui);
    const rows: (LayoutElement & { children: LayoutElement[] })[] =
      faces.map((face, i) => host(face, file, seats[i], tagTop !== undefined));
    faces.forEach((f, i) => { elements[elements.indexOf(f.row)] = rows[i]; });
    bindGeneratedHud(elements, file, state, ui);
    expect(bindQuotedTools(elements, file, state, ui, finger).status).toBe('bound');
    elements.splice(elements.indexOf(rows.at(-1)!) + 1, 0, { name: HAND_DEPTHS.behindPip, depth: HAND_DEPTHS.behindPip });
    const saved = structuredClone(rows);
    const held = plan?.(file, state, ui, c.layout(), rows, finger);
    expect(rows).toEqual(saved);
    if (held) {
      elements[elements.indexOf(rows[held.index])] = held.row;
      rows[held.index] = held.row;
    } else bindGeneratedRead(elements, file, state, ui);
    const laid = { ...file, elements };
    const key = JSON.stringify([c.screen(), c.layout(), c.store.textSizePct(), elements]);
    expect(c.prepareHand(file, laid)).toBeNull();
    const page = compose(laid, c.layout(), { words, nameOf, overScene: true, shut: c.shut,
      deviceScale: c.window().deviceScale, cut: part => COMMITTED.parts[part] !== undefined,
      well: (piece, b) => wellOf(COMMITTED, piece, b), iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h) });
    expect({ file, state, seats }).toEqual(before);
    expect(JSON.stringify(ui)).toBe(facts);
    expect(picks()).toBe(prior);
    const targets = page.controls.map(({ id, hit, drawn, enabled, unseen }) => ({ id, hit, drawn, enabled, unseen }));
    const card = (i: number) => page.controls.find(b => b.id === 'card:' + i)!;
    const inside = (i: number) => {
      const b = card(i).drawn;
      return page.items.filter(visible).filter(({ rect: r }) => r.x >= b.x && r.x + r.width <= b.x + b.width &&
        r.y >= b.y && r.y + r.height <= b.y + b.height);
    };
    return { rows, faces, page, key, targets, card, inside, held };
  }
  return { c, draw, file, seats, plan, ready };
}

it('Holding the earned Lance explains the Halo heal inside its own card without repeating the jab or moving a target', () => {
  const { c, draw, file } = open();
  const base = draw(), owner = base.card(0);
  expect(base.faces.map(f => f.facts.card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(owner.enabled).toBe(true);
  expect(c.handRest(owner)).toBe(true);
  c.handRested(delay);
  expect(c.ui().handDetail).toEqual({ card: 0 });
  const read = draw(), f = read.faces[0], m = f.mount!;
  const shown = plain(read.inside(0).map(e => e.text).join(' '));
  expect(shown).toContain(words('card.mutation.mutation_holy_halo.line'));
  for (const field of [f.title, f.kind, f.evo!, f.effect, m.stageWord, m.gains, m.benefit, f.partner!]) {
    expect(shown.split(plain(saidBy(field)))).toHaveLength(2);
  }
  expect(read.targets).toEqual(base.targets);
  expect(read.rows.slice(1)).toEqual(base.rows.slice(1));
  for (const i of [1, 2]) expect(read.inside(i)).toEqual(base.inside(i));
  expect(read.page.items.filter(visible).map(e => e.text)).toContain(words(FIRST_CARD));
  const children = read.rows[0].children;
  for (const tag of f.tags) expect(children.some(e => e.text_key === tag.text_key)).toBe(true);
  for (const a of f.partners) expect(children.some(e => e.picture === a.picture)).toBe(true);
  for (const pip of f.pips) expect(children.find(e => e.name === pip.name)).toMatchObject(pip);
  for (const line of read.inside(0)) {
    expect(line.fit ?? 1).toBe(1);
    expect(line.sizePx / c.layout().pxPerUnit).toBeGreaterThanOrEqual(inputs.floors.text_pt * file.text_scale);
  }
  expect(c.handLift()).toBe('read');
  expect(draw().key).toBe(base.key);
  expect(c.handRest(owner)).toBe(true);
  c.handCancel();
  expect(c.handLift()).toBe('none');
  expect(draw().key).toBe(base.key);
});

it('Both reserved weapon interiors keep every line of the held offer and clear adjacent stems and tails', () => {
  const { c, draw, seats, file } = open(178, 121);
  const k = c.layout().pxPerUnit;
  const base = draw();
  expect(seats.map(b => b[2].toFixed(1))).toEqual(['269.2', '272.5', '144.3']);
  for (const i of [0, 1]) {
    expect(c.handRest(base.card(i))).toBe(true);
    c.handRested(delay);
    const read = draw(), f = read.faces[i], m = f.mount!;
    expect(read.held?.index).toBe(i);
    expect(read.held!.clearancePx).toBeGreaterThanOrEqual(TAIL_CLEAR_PX);
    expect(read.targets).toEqual(base.targets);
    const text = read.inside(i), shown = plain(text.map(e => e.text).join(' '));
    expect(text.filter(t => plain(t.text) === plain(saidBy(f.title)))).toHaveLength(1);
    expect(text.filter(t => plain(t.text) === plain(words(f.facts.element!.key)))).toHaveLength(1);
    for (const e of [f.effect, m.gains, m.stageWord, m.benefit, f.partner!]) {
      expect(shown.split(plain(saidBy(e)))).toHaveLength(2);
    }
    expect(shown).toContain(words(f.facts.element!.key));
    const ink = text.map(t => {
      expect(t.fit ?? 1).toBe(1);
      const rise = ascentOf(t.sizePx, t.weight)!;
      const bottom = hangOf(t.text, t.sizePx, t.weight) ?? 0;
      const baseline = t.caps || t.ink ? inkRow(t.rect, capsOf(t.sizePx, t.weight)!, 0, 1) : lineBase(t, 1)!;
      const y = baseline - (t.lift ?? 0);
      return { left: t.rect.x, right: t.rect.x + t.rect.width, top: y - rise, foot: y + bottom };
    });
    for (const a of ink) for (const b of ink) {
      if (a === b || a.right <= b.left || b.right <= a.left) continue;
      expect(Math.max(b.top - a.foot, a.top - b.foot)).toBeGreaterThanOrEqual(TAIL_CLEAR_PX);
    }
    const own = read.card(i).drawn;
    const all = read.rows[i].children;
    const badgeFoot = Math.max(...all.filter(e => e.name.startsWith('badge ')).map(e => e.box![1] + e.box![3]));
    for (const part of all.filter(e => !e.name.startsWith('badge '))) {
      const [x, y, w, h] = part.box!;
      expect(y - badgeFoot).toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt);
      expect(Math.min(x, own.width / k - x - w, own.height / k - y - h)).toBeGreaterThanOrEqual(p.card_pad_pt - 1e-6);
      if (saidBy(part)) expect(wordWidth(part, file)!).toBeLessThanOrEqual(w);
    }
    for (const j of [0, 1, 2]) if (j !== i) expect(read.rows[j]).toEqual(base.rows[j]);
    expect(c.handLift()).toBe('read');
    expect(draw().key).toBe(base.key);
  }
});

it('A changed allocation or owner, interrupted finger and resized frame cannot inherit a read', () => {
  const { c, file, ready, plan, draw } = open();
  const state = c.state()!, ui = c.ui(), layout = c.layout();
  const before = structuredClone(ready);
  const start = (rows: LayoutElement[]) => planHandMantle(file, state, ui, layout, rows, finger);
  const wrong = structuredClone(ready);
  wrong[0].children.find(e => e.name.endsWith(' name'))!.name_id = wrong[1].children.find(e => e.name.endsWith(' name'))!.name_id;
  expect(start(wrong)).toBeNull();
  const short = structuredClone(ready);
  short.forEach(r => { r.box[3] = inputs.floors.finger_pt; });
  expect(start(short)).toBeNull();
  expect(planHandMantle(null, state, ui, layout, ready, finger)).toBeNull();
  expect(planHandMantle({ ...file, text_scale: 1 }, state, ui, layout, ready, finger)).toBeNull();
  expect(planHandMantle({ ...file, shape: 'computer' }, state, ui, layout, ready, finger)).toBeNull();
  const base = draw();
  expect(c.handRest(base.card(0))).toBe(true);
  c.handRested(delay);
  const apply = () => plan!(file, state, ui, c.layout(), ready, finger);
  expect(apply()?.index).toBe(0);
  expect(start(ready)).toBeNull();
  expect(plan!(file, state, ui, layout, ready, { ...finger, fingerLast: false })).toBeNull();
  const shifted = structuredClone(ready);
  shifted[1].box[0] += p.step_min_pt;
  expect(plan!(file, state, ui, layout, shifted, finger)).toBeNull();
  c.handCancel();
  expect(apply()).toBeNull();
  expect(c.handLift()).toBe('none');
  expect(c.handRest(base.card(1))).toBe(true);
  c.handRested(delay);
  c.setWindow(windowOf('phoneSideways'));
  for (let i = 0; i < handLimit() && c.layout() === layout; i++) c.step();
  expect(c.layout()).not.toBe(layout);
  expect(apply()).toBeNull();
  expect(ready).toEqual(before);
});
