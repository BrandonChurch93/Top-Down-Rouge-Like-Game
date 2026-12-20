import type { State } from '../sim/contract/types';
import type { Roomed } from '../ui/binders/g2/banner-room';
import { aisle } from '../ui/binders/g2/hand-aisle';
import { platesOf } from '../ui/binders/teach_captions';
import type { Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import type { RunUiFacts } from '../ui/run-moments';
import type { Core } from './core';
import type { HandFrame } from './hand-submit';
import type { TapWatch } from './inputs/tap';

type Rest = { pointer: number; id: string; enabled: boolean };
type Target = Pick<Composed['controls'][number], 'name' | 'id' | 'enabled'>;
type Touch = { pointer: number; on: Target | null; targets: string | null };
interface Command {
  lastDevice: 'pointer' | 'keys' | 'pad';
  fingerLast: boolean;
  touch: Touch | null;
  mixed: boolean;
  rest: Rest | null;
  taps: TapWatch;
}
interface Draw {
  core: Core;
  room: Roomed;
  state: State | null;
  facts: RunUiFacts;
  view: unknown;
  flashing: string;
  command(): Command;
  page: Composed | null;
  frame: HandFrame | null;
}

// No ownership of presses here. Remember which sealed pictures really reached
// the surface; a refresh from controlAt alone is not a landing surface.
const shown = new WeakSet<HandFrame>();
const continuity = new WeakMap<HandFrame, { core: Core; fits: HandFrame['current'] }>();
const targets = (p: Composed) => JSON.stringify(p.controls.map(({ id, name, enabled, hit, drawn, unseen }) =>
  ({ id, name, enabled, hit, drawn, unseen })));

function under(page: Composed, p: { x: number; y: number }) {
  const rows = [...page.controls].reverse().filter(t => !t.unseen && p.x >= t.hit.x && p.y >= t.hit.y
    && p.x < t.hit.x + t.hit.width && p.y < t.hit.y + t.hit.height);
  return rows.find(t => t.enabled) ?? rows[0];
}

/** Observe before the pointer can refresh the hit list.
 * A switch from the stock hand stays stock through this press and release. */
export function terraceTouch(core: Core, event: Pick<PointerEvent, 'pointerType' | 'pointerId' | 'isPrimary'>,
  picture: Composed | null, frame: HandFrame | null, point: { x: number; y: number }): Touch | null {
  if (event.pointerType !== 'touch' || !event.isPrimary || !core.window().touch) return null;
  const pointer = event.pointerId;
  if (core.state()?.run.overlay?.kind !== 'hand') return { pointer, on: null, targets: null };
  if (!picture || !frame || !shown.has(frame) || continuity.get(frame)?.core !== core) return null;
  const source = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, core.layout().family, core.store.textSizePct());
  if (!source || !frame.current(source, picture)) return null;
  const row = under(picture, point);
  if (!row) return null;
  const { name, id, enabled } = row;
  return { pointer, on: { name, id, enabled }, targets: targets(picture) };
}

function finger(c: Command) {
  return c.lastDevice === 'pointer' && c.fingerLast && c.touch !== null && !c.mixed
    && !c.taps.other(c.touch.pointer) && (!!c.rest || !c.taps.waits(c.touch.pointer));
}

function continuous(draw: Draw, c: Command) {
  const { page, frame, room, facts } = draw;
  const { rest, taps, touch } = c;
  const detail = facts.handDetail;
  if (!rest && !detail) return true;
  const on = touch?.on;
  const previous = frame && continuity.get(frame);
  if (!touch || !on || !page || !previous || previous.core !== draw.core
    || !previous.fits(room.file, page) || touch.targets !== targets(page)) return false;
  const rows = page.controls.filter(t => !t.unseen && t.id === on.id);
  const row = rows[0];
  if (rows.length !== 1 || !row || row.name !== on.name || row.enabled !== on.enabled) return false;
  if (detail && ('card' in detail ? row.id !== 'card:' + detail.card : row.name !== detail.tool)) return false;
  // A dim tool may leave its reason up after a short tap. No other
  // unaccompanied demand is a finger read.
  if (!rest) return !!detail && 'tool' in detail && !row.enabled;
  if (rest.pointer !== touch.pointer || rest.id !== row.id || rest.enabled !== row.enabled || taps.other(rest.pointer)) return false;
  const tap = taps.waiting(rest.pointer);
  // Sliding off drops the tap, not the original rest or the sheet.
  return !tap || (tap.id === rest.id && tap.screen === HAND_STANDARD.id + '/' + HAND_STANDARD.moment
    && under(page, tap) === row);
}

/** One protected attempt at lesson credit, but always draw, even on a
 * repeated submit. Reuse of a successful picture is not another attempt. */
function protect(core: Core, source: LayoutFile, page: Composed, raw: HandFrame, once: HandFrame,
  command: Draw['command'], facts: RunUiFacts, rest: Rest | null): HandFrame {
  const items = page.items.slice(), picture = JSON.stringify(page);
  const fits: HandFrame['current'] = (file, p) => raw.current(file, p)
    && items.every((item, i) => page.items[i] === item) && picture === JSON.stringify(page);
  const stamp = () => JSON.stringify([facts.handDetail, facts.handFocus, facts.handMode, facts.lesson]);
  const initial = stamp();
  const live = () => {
    const now = command();
    return finger(now) && now.rest === rest && fits(source, page) && initial === stamp();
  };
  let spent = false;
  const frame: HandFrame = {
    current: (file, p) => file === source && p === page && live()
      && (spent ? shown.has(frame) : once.current(file, p)),
    submit(p, surface) {
      const fresh = !spent;
      const eligible = frame.current(source, p);
      shown.delete(frame);
      spent = true;
      let before = false, after = false, drew = false;
      const visible = () => {
        const yes = eligible && surface.visible() && live();
        if (drew) after = yes; else before = yes;
        return yes;
      };
      const render = (picture: Composed) => {
        const result = surface.render(picture);
        drew = result === page && picture === page;
        return result;
      };
      if (fresh) once.submit(p, { visible, render });
      else { visible(); render(p); visible(); }
      if (before && drew && after && live()) shown.add(frame);
    },
  };
  continuity.set(frame, { core, fits });
  return frame;
}

/** No form requests. A null answer leaves the entire original route,
 * including its own key and seal, to the caller. */
export function terrace(original: LayoutFile, draw: Draw, keyOf: (file: LayoutFile) => string) {
  const { core, state, facts, room, view, flashing, command } = draw;
  const input = command();
  if (!finger(input) || !state || state !== core.state() || !core.window().touch || facts !== core.ui()
    || core.fixed() || core.halted() || core.holding() || core.asking() || core.refused() !== null
    || core.formRefused() !== null || core.banner() !== null || core.fading() !== null || core.review !== null
    || view !== core.view() || flashing !== core.flashing() || facts.lesson?.device !== 'touch') return null;
  const screen = core.screen(), lay = core.layout(), textPct = core.store.textSizePct();
  if (screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment || lay.family !== 'ipad'
    || room.file !== loadedLayout(screen.id, screen.moment, lay.family, textPct) || !continuous(draw, input)) return null;
  let absent = false;
  const sibling = (moment: string) => {
    const file = loadedLayout(screen.id, moment, lay.family, textPct);
    if (file && room.sibling(moment) === file) return file;
    absent = true;
    return null;
  };
  const pick = aisle({ file: room.file, carried: original, state, ui: facts, lay, textPct, by: 'finger',
    clear: true, sibling, view, flashing }, loadedLayout);
  if (!pick || absent) return null;
  const laid = pick.laid;
  const key = keyOf(laid); // prepareHand tags only this fresh copy, never the carried fallback
  const prepare = core.prepareHand(room.file, laid);
  if (!prepare) return null;
  const held = input.rest && draw.page ? targets(draw.page) : null;
  return { laid, key, seal(page: Composed) {
    if (held !== null && held !== targets(page)) return null;
    // Reject the pair together if either depth lacks positive measured ink.
    // Aisle additionally checks words, clipping, occlusion and item identity.
    for (const { lines } of platesOf(laid.elements)) for (const line of lines) {
      const depth = page.depths?.find(d => d.name === line.depth);
      if (!depth || !page.items.slice(depth.from, depth.to).some(i => i.kind === 'text'
        && i.sizePx > 0 && Number.isFinite(i.alpha * i.color.alpha * i.sizePx))) return null;
    }
    const raw = prepare(page);
    const once = pick.protect(page, raw);
    return once ? protect(core, room.file, page, raw, once, command, facts, input.rest) : null;
  } };
}
