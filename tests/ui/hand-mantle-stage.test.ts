// Detached interior study. Real deal, real long press. The three static
// allocations below are a width/height experiment, NOT a standing layout,
// lesson receipt, verified kit frame or route through the carried screen.
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindQuotedTools } from '../../src/ui/binders/g2/hand-quote';
import { bindGeneratedRead } from '../../src/ui/binders/g2/hand-read';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose, iconPart, type Item } from '../../src/ui/compose';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths, wordWidth } from '../../src/ui/own-words';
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
function host(f: Face, file: LayoutFile, box: number[]) {
  const { row, tags, kind, title, evo, art, partners, pips, effect, mount } = f;
  const children: LayoutElement[] = [];
  const put = (el: LayoutElement, ...b: number[]) => children.push({ ...el, box: b });
  const [, , w] = box, pad = p.card_pad_pt, room = w - 2 * pad, air = p.step_min_pt;
  const tag = row.children!.find(e => e.name.startsWith('badge '))!.box!;
  const spans = tags.map(t => wordWidth(t, file)! + 2 * p.tag_pad_pt +
    (t.icon ? iconWidth(COMMITTED, { part: iconPart(t.icon), pt: 1 }, t.icon_h!) + t.gap! : 0));
  let tx = (w - spans.reduce((a, b) => a + b, 0) - (tags.length - 1) * p.tag_gap_pt) / 2;
  tags.forEach((t, i) => { put(t, tx, tag[1], spans[i], tag[3]); tx += spans[i] + p.tag_gap_pt; });
  const y = tag[1] + tag[3] + air;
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

function open(height = 178) {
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
  const before = structuredClone({ file, state, seats });
  const picks = () => JSON.stringify(c.replay()!.inputs.filter(e => e.type === 'pick'));
  const prior = picks();
  function draw() {
    const { elements, faces } = fresh();
    const facts = JSON.stringify(ui);
    const rows = faces.map((face, i) => host(face, file, seats[i]));
    faces.forEach((f, i) => { elements[elements.indexOf(f.row)] = rows[i]; });
    bindGeneratedHud(elements, file, state, ui);
    expect(bindQuotedTools(elements, file, state, ui, finger).status).toBe('bound');
    elements.splice(elements.indexOf(rows.at(-1)!) + 1, 0, { name: HAND_DEPTHS.behindPip, depth: HAND_DEPTHS.behindPip });
    bindGeneratedRead(elements, file, state, ui);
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
    return { rows, faces, page, key, targets, card, inside };
  }
  return { c, draw, file, seats };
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
