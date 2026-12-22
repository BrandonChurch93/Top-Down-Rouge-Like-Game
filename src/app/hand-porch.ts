// O2673. One PC125 projection, no new controls, press state or receipt.
// Only the live rail may carry a landing through a change of reading.
import { views } from '../data/views';
import { bound } from '../ui/bound';
import { portalCue } from '../ui/binders/g2/hand-flight';
import { handPortal } from '../ui/binders/g2/hand-portal';
import { handCards, handParts } from '../ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, platesOf } from '../ui/binders/teach_captions';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import { LiveLesson } from '../ui/run-moments';
import { capsOf } from '../ui/strip-words';
import { capCode, ownKeys } from './inputs/keyboard';

type Request = Parameters<typeof handPortal>[0];
type Reading = Omit<Request, 'held' | 'ownKeys' | 'capCode' | 'down'>;
type Landing = Pick<Request, 'held' | 'down'>;

export function handPorch(input: Reading, landing?: Landing): LayoutFile | null {
  const { ui, core, room, screen, layout } = input;
  if (input.contact || ui.handDetail || ui.lesson?.device !== 'keys'
      || core.review !== null || !screen.moment || layout.family !== 'computer') return null;
  const pct = core.store.textSizePct();
  const held = pct === 125 && room.file === loadedLayout(screen.id, screen.moment, layout.family, pct);
  if (!held || landing?.held === false) return null;
  // A detached reading can show card detail. Tool help without a ring
  // keeps the ordinary host. Never infer a key press from a focus.
  if (!ui.handFocus && landing?.down !== null) return null;
  if (!landing && (!ui.handFocus || !('card' in ui.handFocus))) return null;
  return handPortal({ ...input, ownKeys, capCode, held, down: landing?.down ?? null }, loadedLayout);
}

type Owner = Reading['core'];

// Read only the live core's physical button table. A prompt family alone
// does not prove attachment, and an equal-looking lesson is not the owner.
export function pcButtons(core: Owner) {
  const state = core.state(), ui = core.ui(), layout = core.layout(), lesson = ui.lesson;
  if (!state || lesson?.device !== 'controller' || ui.controllerLost || layout.family !== 'computer'
    || core.store.textSizePct() !== 150 || core.bindings().prompts !== 'xbox') return null;
  const live = LiveLesson.geometry(lesson, state, ui);
  return live?.bayButtons && live.textPct === 150 && live.layout === layout && live.window === core.window()
    ? JSON.stringify(live.bayButtons) : null;
}

const departures = new WeakMap<Owner, (input: Reading) => LayoutFile | null>();

export function cancelDeparture(core: Owner) {
  departures.delete(core);
}

// Only the detached body of the accepted Portal can leave. At PC150
// FIRST stays until close, never its receipt or the focused reading.
export function releasePorch(core: Owner, source: LayoutFile, shape: LayoutFile, card: string, clear: () => boolean) {
  const state = core.state(), ui = core.ui(), hand = state?.run.overlay;
  if (!state || hand?.kind !== 'hand' || ui.handMoment?.name !== 'rest') return;
  const cards = hand.cards.slice(), layout = core.layout(), win = core.window(), generation = core.turnsLaid();
  const view = core.view(), flashing = core.flashing();
  const stamp = () => JSON.stringify([hand, state.run.gateTick, state.build, state.xp, state.charges,
    core.bindings(), ui.toolKeys, ui.handChain, ui.lessonsSeen, core.saveStands(), layout, win]);
  const original = stamp();
  const head = shape.elements.findIndex(k => k.name === 'head plate');
  const tail = shape.elements.slice(head).filter(k => k.part !== 'plate.lesson' && k.name !== 'detail strip');
  const single = source.text_scale === 1.5 && shape.text_scale === source.text_scale
    && core.store.textSizePct() === 150 && tail.at(-1)?.kind === 'tool';
  const lesson = ui.lesson, pad = lesson?.device === 'controller';
  const buttons = pad && pcButtons(core);
  if (pad && (!single || !buttons)) return;
  if (head <= 0 || handCards(tail).length !== cards.length || (!single && tail.at(-1)?.name !== 'choice captions')) return;
  const caption: LayoutFile['elements'] = [];
  if (single) {
    const plates = platesOf(shape.elements);
    const first = plates[0];
    if (plates.length !== 1 || !first || first.plate !== shape.elements.at(-1)
        || first.plate.hidden || first.plate.role !== 'read' || first.lines.length !== 1
        || first.lines[0]?.text_key !== FIRST_CARD || first.lines[0].hidden) return;
    const { plate, lines } = structuredClone(first);
    delete lines[0]!.depth;
    caption.push(plate);
  } else if (source.shape === 'computer' && source.text_scale === 1.25 && shape.text_scale === source.text_scale
      && core.store.textSizePct() === 125 && lesson?.device === 'keys' && hand.handNo === 1 && hand.op === 1) {
    // Screen 15:907. Only Portal's sealed pair immediately before the
    // shared band and detail. Carry their paint, never the old proof.
    const pair = platesOf(shape.elements), keys = [FIRST_CARD, CARD_TOOLS];
    if (pair.length === keys.length && shape.elements.at(-2)?.name === 'choice captions'
        && shape.elements.at(-1)?.name === 'detail strip' && pair.every(({ plate, lines }, i) =>
          plate === shape.elements.at(i - 4) && !plate.hidden && plate.role === 'read'
          && lines.length === 1 && !lines[0].hidden && lines[0].text_key === keys[i]
          && lines[0].depth === 'carried hand lesson/' + i + '/' + keys[i])) {
      for (const { plate, lines } of structuredClone(pair)) {
        delete lines[0]!.depth;
        caption.push(plate);
      }
    }
  }
  // Only Portal's sealed pair. Freeze the submitted rows before any pulse
  // or fall, not a focus, a sample face or a later ordinary binding.
  const launch = caption.length === 2 ? {
    start: structuredClone({ hand, rows: handCards(tail), seed: state.meta.seed, scale: shape.text_scale }),
    hud: structuredClone(shape.elements.slice(0, head)), calm: core.options().reduceMotion,
  } : null;
  let before: readonly (typeof cards)[number][] | null = null, last = -1;
  departures.set(core, input => {
    const { contact, room, carried, screen } = input, m = ui.handMoment;
    if (contact || !clear() || core.review !== null || state !== input.state || ui !== input.ui
        || ui.handDetail || ui.handOpen != null || state.run.frozen
        || (pad ? ui.lesson !== lesson || pcButtons(core) !== buttons : ui.lesson?.device !== 'keys')
        || state.run.end || state.run.pause || state.run.overlay !== hand || room.file !== source
        || layout !== input.layout || win !== core.window() || generation !== core.turnsLaid()
        || view !== input.view || flashing !== input.flashing || original !== stamp()
        || m?.name !== 'choice' || m.by !== 'pick' || m.chosen === null || card !== 'card:' + m.chosen
        || m.step === null || m.step < last || !m.before || (before && before !== m.before)
        || m.before.length !== cards.length || m.parts.cards.length !== cards.length
        || cards.some((c, i) => c !== hand.cards[i] || c !== m.before![i])) return null;
    const cut = carried.elements.findIndex(k => k.name === 'title banner plate');
    if (cut !== head || JSON.stringify(carried) !== JSON.stringify(
      bound(screen.id, source, state, ui, true, room.sibling, view, flashing, pad ? 'presenter' : undefined))) return null;
    const body = structuredClone(tail);
    const rows = handCards(body).map(k => body.indexOf(k));
    const parts = launch ? { ...m.parts, flight: null, slotLit: false } : m.parts;
    const moved = handParts(body, parts, flashing !== views.hitFlashMostPerS.order[0], m, capsOf);
    // At 150 all three descriptions travel on their cards: no shared
    // caption band. Keep FIRST still, outside the moving body.
    if (single) {
      for (const k of moved) if (k.name === 'head plate' || k.name === 'head pill') k.opacity = m.stage.words?.light ?? 0;
      before = m.before;
      last = m.step;
      return { ...carried, elements: [...carried.elements.slice(0, cut), ...moved, ...structuredClone(caption)] };
    }
    const band = moved[body.length - 1];
    if (!band?.children || !band.box || rows.includes(-1)) return null;
    // Each lane follows the actual light of its own row, not the focus.
    const light = rows.map(i => moved[i]!.hidden ? 0 : moved[i]!.opacity ?? 1);
    const brightest = Math.max(...light);
    band.opacity = brightest;
    for (const line of band.children) {
      if (!line.box) return null;
      const lane = Math.floor((line.box[0]! + line.box[2]! / 2) * rows.length / band.box[2]!);
      if (light[lane] === undefined) return null;
      line.opacity = brightest ? light[lane]! / brightest : 0;
    }
    for (const k of moved) if (k.name === 'head plate' || k.name === 'head pill') k.opacity = m.stage.words?.light ?? 0;
    before = m.before;
    last = m.step;
    // Falling cards pass in front of the caption band, never under its fill.
    moved.splice(body.length - 1, 1);
    moved.splice(rows[0]!, 0, band);
    const hud = carried.elements.slice(0, cut);
    if (launch && launch.calm === core.options().reduceMotion) {
      const extra = portalCue({ file: source, elements: hud, state, ui, layout, flashing, start: launch.start },
        launch.hud, moved, launch.calm);
      if (extra) moved.push(extra);
    }
    return { ...carried, elements: [...hud, ...moved, ...structuredClone(caption)] };
  });
}

export function leavingPorch(input: Reading) {
  const next = departures.get(input.core)?.(input);
  if (!next) departures.delete(input.core);
  return next ?? input.carried;
}
