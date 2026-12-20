// The normal Core keeps its moment on at rest. The detached geometry
// witness below earns a separate hand; it cannot authorize a substitution.
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { measureHandArchway } from '../../src/ui/binders/g2/hand-archway';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { reserveHandJamb } from '../../src/ui/binders/g2/hand-jamb';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { planHandMantle } from '../../src/ui/binders/g2/hand-mantle';
import { FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLaid, loadLaid } from '../../src/ui/laid';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, makeCore, SEED, toHand, windowOf } from '../app/helpers';

const family = 'sideways_phone';
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const key = ['level_up', 'hand_standard', family, 150] as const;
beforeAll(async () => {
  await widths();
  await loadLayout(...key);
  await loadLaid(...key);
  await loadLayout('teach_captions', HAND_MOMENTS.first, family, 100);
});

function earn(c: Core) {
  c.setTextSize(150);
  c.setRideDevice('touch');
  toHand(c);
  return c;
}
function fresh(c: Core, file: LayoutFile) {
  const elements = structuredClone(file.elements);
  const refs = bindGeneratedLesson(elements, file, c.state()!, c.ui());
  const faces = bindGeneratedFace(elements, file, c.state()!, c.ui());
  return { elements, refs, faces };
}
function outer(c: Core, file: LayoutFile) {
  const state = c.state()!, h = state.run.overlay, ui = c.ui(), f = ui.handMoment;
  if (h?.kind !== 'hand') return null;
  return reserveHandJamb(file, state, ui, finger, c.layout(), {
    ride: state, window: c.layout(), screen: c.screen().id, moment: c.screen().moment, source: file,
    scale: c.store.textSizePct() / 100, handNo: h.handNo, op: h.op, cards: h.cards.slice(),
    before: f?.before ?? null, by: f?.by ?? null, chosen: f?.chosen ?? null,
    frame: f?.name ?? null, step: f?.step ?? null, steps: f?.steps ?? null, swap: f?.parts.swap ?? null,
  });
}
function carried(c: Core) {
  const screen = c.screen(), lay = c.layout(), pct = c.store.textSizePct();
  const sibling = (moment: string) => loadedLayout(screen.id, moment, lay.family, pct);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
  const laid = bound(screen.id, room.file, c.state(), c.ui(), !c.fixed(), room.sibling, c.view(), c.flashing());
  const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, cut: part => COMMITTED.parts[part] !== undefined, well: (p, box) => wellOf(COMMITTED, p, box),
    iconWidth: (p, height) => iconWidth(COMMITTED, p, height), shut: c.shut };
  const content = JSON.stringify([screen, false, lay, pct, options.scroll, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, lay, options);
  // Measure this composition, not a display. No kit submission or credit.
  return { page, content, prepared: !!seal };
}
const plain = (s: string) => s.replace(/[\s\u2060]+/g, '');
const visible = (page: Composed) => page.items.flatMap(i =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0
    ? [{ text: i.told?.join(' ') ?? i.text, rect: i.rect, fit: i.fit ?? 1, clip: i.clip }] : []);

it('Holding the earned Lance shows the Halo benefit alongside both other main effects', () => {
  const c = earn(createCore({ seed: SEED, window: windowOf('phoneSideways'), handMoment: true }));
  for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) c.step();
  expect(c.ui().handMoment?.name).toBe('rest');
  const first = carried(c), file = loadedLaid(...key)!;
  const { refs, faces } = fresh(c, file);
  expect(refs.map(e => e.text_key)).toEqual([FIRST_CARD]);
  expect(faces.map(f => f.facts.card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const saved = JSON.stringify([c.state(), c.replay(), file, loadedLayout(...key), c.ui().lessonsSeen]);
  const reserve = outer(c, file);
  const owner = first.page.controls.find(b => b.id === 'card:0' && b.name.startsWith('card '))!;
  expect(c.handRest(owner)).toBe(true);
  c.handRested(settingNumber('level_up_long_press_s'));
  expect(c.ui().handDetail).toEqual({ card: 0 });
  const held = carried(c), drawn = visible(held.page);
  const needed = [faces[0]!.mount!.benefit, ...faces.map(f => f.effect)].map(e => saidBy(e));
  const labels = plain(drawn.map(i => i.text).join(' '));
  const observed = needed.filter(line => labels.includes(plain(line)));
  console.info('Live frame', JSON.stringify({ layout: c.layout(), moment: c.ui().handMoment,
    due: firstHandLesson(c.state()!, c.ui()), open: c.ui().handOpen, before: !!reserve, prepared: held.prepared,
    charges: c.state()!.charges, targets: held.page.controls.map(b => [b.id, b.name, b.hit, b.drawn, b.enabled]),
    needed, observed, drawn, original: visible(first.page) }));
  expect(c.handLift()).toBe('read');
  expect(JSON.stringify([c.state(), c.replay(), file, loadedLayout(...key), c.ui().lessonsSeen])).toBe(saved);
  expect(carried(c).content).toBe(first.content);

  // Independently measure the three detached components in their declared
  // domain. Never pass this hand, hosts, stamp or reservation to the live one.
  const probe = earn(makeCore('phoneSideways')), state = probe.state()!, ui = probe.ui(), lay = probe.layout();
  const jamb = outer(probe, file);
  const measure = (area: NonNullable<typeof jamb>['offer']) => {
    const arch = measureHandArchway(fresh(probe, file).elements, file, state, ui, lay, area, finger);
    return arch?.(fresh(probe, file).elements, file, state, ui, lay, area, finger);
  };
  if (jamb) {
    const area = jamb.offer;
    const standing = measureHandArchway(fresh(probe, file).elements, file, state, ui, lay, area, finger);
    const fit = standing?.(fresh(probe, file).elements, file, state, ui, lay, area, finger);
    const shade = jamb.head.find(e => e.name === 'hint shade')!.box!;
    const clearance = jamb.offer.y - shade[1]! - shade[3]!;
    const room = handRoom(loadedLayout('teach_captions', HAND_MOMENTS.first, family, 100)!)!;
    const dy = Math.max(0, room - clearance);
    const strict = measure({ ...jamb.offer, y: jamb.offer.y + dy, height: jamb.offer.height - dy });
    const mantle = fit && planHandMantle(file, state, ui, lay, fit.rows, finger);
    const landing = carried(probe).page.controls.find(b => b.id === 'card:0' && b.name.startsWith('card '))!;
    expect(probe.handRest(landing)).toBe(true);
    probe.handRested(settingNumber('level_up_long_press_s'));
    const heldRows = standing?.(fresh(probe, file).elements, file, state, ui, lay, area, finger)?.rows;
    const read = heldRows && mantle?.(file, state, ui, lay, heldRows, finger);
    console.info('Detached measurements', JSON.stringify({ area, clearance, room, strict: !!strict,
      min: fit?.minimum, heights: fit?.heights, rows: fit?.rows.map(r => r.box), read: read?.row,
      renewedOuter: !!outer(probe, file), header: jamb.head.map(e => [e.name, e.box]),
      tools: jamb.tools.map(e => [e.name, e.box, e.children?.map(k => [k.box, saidBy(k)])]),
      fields: jamb.faces.map(f => [f.facts, wordWidth(f.effect, file), f.demand]) }));
    expect(probe.handLift()).toBe('read');
  }
  expect(observed, 'Simultaneous first-hand effects and mount benefit').toEqual(needed);
});
