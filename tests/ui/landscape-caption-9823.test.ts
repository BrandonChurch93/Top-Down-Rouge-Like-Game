// An open rim is not a request for detail (037:4). A title walk alone
// misses both the pre-deal leak and the missing gain on the actual hold.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { restData } from '../../src/app/hand-moment/data';
import { underBanner } from '../../src/app/leave-banner';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { overRide } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import type { Line } from '../../src/ui/card-lines';
import { compose, parsePaint } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import plan from '../../src/ui/lay-hand.inputs.json';
import { nameOf, words } from '../../src/ui/words';
import { SEED, stepTo } from '../app/helpers';

const family = 'sideways_phone', size = 150;
const { id, moment } = HAND_STANDARD;
const layout = (screen: string, m: string) => loadedLayout(screen, m, family, size);
const label = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const say = (l: Line) => words(l.key, l.vars);

beforeAll(async () => {
  await widths();
  await loadLayout('title', 'first_ride', family, size);
  const forms = formsOf();
  await forms.hold(family, size, true);
  expect(forms.state(family, size)).toBe('held');
});

async function deal(reduce: boolean) {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  expect(await saves.open()).toMatchObject({ local: 'new', status: 'saved' });
  const c = createCore({ saves, seed: SEED, handMoment: true, window: { name: null, touch: true,
    width: 852, height: 393, deviceScale: 1, insets: { left: 0, top: 0, right: 0, bottom: 0 } } });
  c.setTextSize(size);
  c.setReduceMotion(reduce ? 'on' : 'off');
  c.onLandAsk = () => {};
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  expect(c.asking()).toBe(true);
  c.landAnswer(true);
  stepTo(c, id);
  expect(c.state()!.run.overlay).toMatchObject({ kind: 'hand', handNo: 1, op: 1, level: 2 });
  expect(c.ui()).toMatchObject({ handMode: 'pick', handOpen: 0, handMoment: { name: 'entrance', step: 0 } });
  return c;
}

function present(c: Core, copy = false) {
  const room = roomUnderBanner(id, layout(id, moment)!, moment, c.banner(), m => layout(id, m));
  const source = copy ? structuredClone(room.file) : room.file;
  let replaced = 0;
  const file = bound(id, source, c.state(), c.ui(), true, room.sibling, c.view(), c.flashing(),
    'presenter', false, () => { replaced++; });
  return { file, source, replaced };
}

function draw(c: Core, focused = false) {
  const { source, file, replaced } = present(c);
  expect(replaced).toBe(focused ? 0 : 1);
  const laid = overRide(underBanner(id, c.saveStands(), file, layout)!);
  const finish = c.prepareHand(source, laid);
  const page = compose(laid, c.layout(), { words, nameOf, overScene: true, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: part => !!COMMITTED.parts[part],
    well: (part, rect) => wellOf(COMMITTED, part, rect), iconWidth: (part, h) => iconWidth(COMMITTED, part, h) });
  finish?.(page);
  const ink = (s: string) => page.items.flatMap(i => i.kind === 'text' && label(i.text) === label(s)
    && i.alpha > 0 && i.color.alpha > 0 ? [i.alpha] : []);
  if (!focused) expect(ink(words(FIRST_CARD))).toEqual([1]);
  const targets = page.controls.filter(t => !t.unseen && t.id.startsWith('card:'));
  const pockets = laid.elements.filter(e => e.name === 'inspection' && !e.hidden);
  expect(page.controls.some(t => t.name === 'inspection')).toBe(false);
  // The EVO ground legitimately uses the same shade once per visible face.
  // Count actual paint: deleting only the ink is not enough.
  const shade = parsePaint(plan.picks.shade_fill)!;
  const shades = page.items.filter(i => i.kind === 'rect' && i.alpha > 0 &&
    i.fill?.alpha === shade.alpha && i.fill.color === shade.color);
  return { page, ink, targets, pockets, shades };
}
type Picture = ReturnType<typeof draw>;
type Faces = ReturnType<typeof captureHandFaces>;
const geometry = (p: Picture) => p.targets.map(t => [t.id, t.hit, t.drawn]);
const facts = (c: Core) => JSON.stringify([c.state()!.run.overlay, c.state()!.charges, c.ui().lessonsSeen]);

function passive(p: Picture, faces: Faces) {
  const captions = faces.flatMap(o => [o.partner!, ...(o.mount ? [o.mount.gains] : [])])
    .filter(l => p.ink(say(l)).length).map(say);
  const evo = p.ink(words('run.card.partner_evo'));
  expect(evo).toHaveLength(p.targets.length);
  return { captions, pockets: p.pockets.length, extraShades: p.shades.length - evo.length };
}
const clear = { captions: [], pockets: 0, extraShades: 0 };

async function incoming(reduce: boolean) {
  const c = await deal(reduce), faces = captureHandFaces(c.state()!);
  const light: number[] = [], leaks = [];
  const count = c.ui().handMoment!.steps!;
  for (let step = 0; step < count; step++) {
    expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step });
    const p = draw(c);
    const rim = p.page.items.flatMap(i => i.kind === 'rect' && i.piece?.part === 'card.frame.gold'
      && i.alpha > 0 ? [i.alpha] : []);
    expect(rim).toEqual(p.ink(nameOf(faces[0]!.card.item!)));
    light.push(rim[0] ?? 0);
    const observed = passive(p, faces);
    if (observed.captions.length || observed.pockets || observed.extraShades) leaks.push({ step, ...observed });
    for (const t of p.targets) expect(c.handRest(t)).toBe(false);
    expect(c.step()).toBe(true);
  }
  expect(light[0]).toBe(0);
  expect(light.some(v => v > 0 && v < 1)).toBe(true);
  expect(light.at(-1)).toBe(1);
  expect(c.ui().handMoment?.name).toBe('rest');
  const rest = draw(c);
  expect(rest.targets.map(t => t.enabled)).toEqual(faces.map(() => true));
  expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
  expect({ firstLeak: leaks[0], rest: passive(rest, faces) }).toEqual({ firstLeak: undefined, rest: clear });
}

it('keeps detail off the rising hand from darkness through unlock', async () => {
  await incoming(false);
});

it('keeps detail off the calm hand even after the fade is complete', async () => {
  await incoming(true);
});

async function unlocked() {
  const c = await deal(false);
  expect(present(c, true).replaced).toBe(0);
  const count = c.ui().handMoment!.steps!;
  for (let n = 0; n < count; n++) expect(c.step()).toBe(true);
  expect(c.ui().handMoment?.name).toBe('rest');
  return { c, rest: draw(c), faces: captureHandFaces(c.state()!), before: facts(c) };
}

it('a short tap can change the open rim without authorizing either detail pocket', async () => {
  const { c, rest, faces, before } = await unlocked();
  const pictures = [];
  for (const n of [1, 2, 0]) {
    const t = rest.targets[n]!;
    expect(c.handRest(t)).toBe(true);
    expect(c.handLift(0)).toBe('tap');
    expect(c.act(t.id)).toBe('screen');
    expect(c.ui().handOpen).toBe(n);
    const p = draw(c);
    expect(geometry(p)).toEqual(geometry(rest));
    expect(facts(c)).toBe(before);
    pictures.push(passive(p, faces));
  }
  expect(pictures).toEqual(faces.map(() => clear));
});

it('only the completed hold shows the whole offer, then lift retires it without a pick', async () => {
  const { c, rest, faces, before } = await unlocked();
  const seconds = restData().longPressS, observed = [];
  expect(faces[0]!.mount).toBeTruthy();
  expect(faces.some(o => !o.mount)).toBe(true);
  for (const [n, offer] of faces.entries()) {
    expect(c.handRest(rest.targets[n]!)).toBe(true);
    c.handRested(seconds / 2);
    expect(c.ui().handDetail ?? null).toBeNull();
    const early = passive(draw(c), faces);
    c.handRested(seconds);
    expect(c.ui().handDetail).toEqual({ card: n });
    const held = draw(c);
    expect(geometry(held)).toEqual(geometry(rest));
    const m = offer.mount;
    const wanted = [offer.partner!, ...(m ? [m.stageWord, m.name, m.gains, m.benefit] : [])];
    const missing = wanted.filter(l => {
      const ink = held.ink(say(l));
      return ink.length !== 1 || ink[0] !== 1;
    }).map(say);
    expect(held.shades.length).toBe(held.pockets.length + faces.length);
    for (const other of faces) if (other !== offer) {
      expect(held.ink(say(other.partner!))).toEqual([]);
      if (other.mount) expect(held.ink(say(other.mount.gains))).toEqual([]);
    }
    expect(c.handLift()).toBe('read');
    expect(c.ui().handDetail).toBeNull();
    const back = draw(c);
    expect(geometry(back)).toEqual(geometry(rest));
    expect(facts(c)).toBe(before);
    observed.push({ early, missing, lifted: passive(back, faces) });
  }
  expect(observed).toEqual(faces.map(() => ({ early: clear, missing: [], lifted: clear })));
});

it('keeps the focused offer on its existing pane with gain and partner', async () => {
  const { c, rest, faces, before } = await unlocked();
  c.handFocus(rest.targets[0]!);
  expect(c.ui().handFocus).toEqual({ card: 0 });
  const focused = draw(c, true);
  for (const line of [faces[0]!.mount!.gains, faces[0]!.partner!])
    expect(focused.ink(say(line)).length).toBeGreaterThan(0);
  c.handFocus(null);
  expect(facts(c)).toBe(before);
});
