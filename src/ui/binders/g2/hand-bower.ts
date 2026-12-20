// 037:4–5, 038. A held Reroll on the large upright hand only. Call on a
// fresh, fully held bind before the key and prepareHand, never on a cached
// or tagged file. The page retains its kit, submit and interruption gates.
import type { handQuay } from '../../../app/hand-quay';
import { toolTold } from '../../../sim/cards/told';
import { bound } from '../../bound';
import { pctOf } from '../../chest-extras';
import { compose, type Composed } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutFile } from '../../layouts';
import { needOf, saidBy, wordWidth } from '../../own-words';
import { inkAir, kitInset } from '../../sheet-inset';
import { sizeAt } from '../../text-size';
import { blockRect, textScales, type Rect } from '../../window-rule';
import { FIRST, platesOf } from '../teach_captions';

type Reading = Parameters<typeof handQuay>[0];
const tool = 'run.card.tool_reroll';
const help = 'run.card.help_reroll';
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const targets = (p: Composed) => JSON.stringify(p.controls.map(c =>
  [c.id, c.name, c.enabled, c.unseen, c.drawn, c.hit, c.over.map(o => o.rect)]));
const wordsOn = (p: Composed, except: string) => JSON.stringify(p.items.flatMap(i =>
  i.kind === 'text' && i.text !== except ? [[i.text, i.rect, i.sizePx, i.told]] : []));

export function handBower(input: Reading): LayoutFile {
  const { core, carried, room, screen, state, layout, options, contact, ui, view, flashing } = input;
  const h = state?.run.overlay, demand = ui.handDetail;
  if (!input.held || !contact?.tap || !contact.previous || !state || h?.kind !== 'hand'
    || (h.handNo !== FIRST && h.handNo !== FIRST + 1) || h.banishAsk !== null
    || state.run.gateTick < h.inputFrom || state.run.frozen || state.run.pause || state.run.end
    || ui.controllerLost || ui.handMode !== 'pick' || ui.handMoment?.name !== 'rest'
    || !demand || !('tool' in demand) || demand.tool !== 'tool reroll'
    || (ui.handFocus && (!('tool' in ui.handFocus) || ui.handFocus.tool !== demand.tool))
    || screen.id !== HAND_STANDARD.id || !screen.moment || layout.family !== 'upright_phone'
    || !core.window().touch || state !== core.state() || layout !== core.layout() || ui !== core.ui()
    || screen.id !== core.screen().id || screen.moment !== core.screen().moment
    || core.view() !== view || core.flashing() !== flashing || core.fixed() || core.fading()
    || core.holding() || core.halted() || core.asking() || core.banner()
    || core.refused() !== null || core.formRefused() !== null || toolTold(state, h).reroll !== 'ready') return carried;
  const { file, sibling } = room;
  const { rest, tap, previous } = contact;
  const d = options.deviceScale, k = layout.pxPerUnit;
  if (rest.id !== tool || !rest.enabled || tap.id !== tool || rest.pointer !== tap.pointer
    || tap.screen !== screen.id + '/' + screen.moment || file === carried || file.elements === carried.elements
    || file.shape !== layout.family || file.screen_id !== screen.id || !file.screen.endsWith(', ' + screen.moment)
    || file.text_scale !== textScales().at(-1) || core.store.textSizePct() !== pctOf(file.text_scale)
    || !options.overScene || !options.scroll || !options.cut || !options.well || !options.iconWidth
    || options.shut !== core.shut || d !== core.window().deviceScale || !(d > 0 && k > 0)
    || !Number.isFinite(d + k) || sibling(screen.moment) !== file || 'lessonLane' in file) return carried;

  // Reject stale material even when a new deal reuses every target.
  const fresh = bound(screen.id, file, state, ui, true, sibling, view, flashing);
  if (JSON.stringify(fresh) !== JSON.stringify(carried)) return carried;
  const panels = carried.elements.filter(e => e.part === 'tooltip');
  const panel = panels[0], line = panel?.children?.[0];
  if (panels.length !== 1 || !panel?.box || panel.hidden || panel.role !== 'read'
    || panel.name !== 'detail ' + demand.tool || panel.children?.length !== 1
    || !line?.box || line.hidden || line.text_key !== help || saidBy(line) !== options.words(help)) return carried;
  const under = compose({ ...fresh, elements: fresh.elements.filter(e => e.part !== 'tooltip') }, layout, options);
  const targetsNow = targets(under);
  if (targets(previous) !== targetsNow || wordsOn(previous, saidBy(line)) !== wordsOn(under, saidBy(line))) return carried;
  const controls = under.controls.filter(c => !c.unseen);
  const landing = controls.filter(c => tap.x >= c.hit.x && tap.x < right(c.hit)
    && tap.y >= c.hit.y && tap.y < foot(c.hit));
  if (landing.length !== 1 || landing[0]!.id !== tool || !landing[0]!.enabled
    || landing[0]!.name !== demand.tool) return carried;

  // Keep the actual line box, font and break. Grow the face to its proper
  // inset (to the capitals and last baseline), anchored above the finger.
  const need = needOf(line, carried);
  if (!need || need.lines !== line.lines || need.height !== line.box[3]) return carried;
  const inset = kitInset(panel, carried), air = inkAir(line, carried);
  const top = Math.max(0, inset - air.over), width = line.box[2]! + 2 * inset;
  const height = top + need.height + Math.max(0, inset - air.under);
  const origin = blockRect(layout, { x: 0, y: 0, width: 0, height: 0 });
  const gap = inputs.rule.rows_clear_pt * d, safe = layout.safe;
  const cards = controls.filter(c => c.id.startsWith('card:'));
  if (cards.length !== h.cards.length || !cards.length) return carried;
  const x = (Math.max(safe.x + gap, Math.min(...cards.map(c => c.drawn.x))) - origin.x) / k;
  const y = panel.box[1]! + panel.box[3]! - height;
  const r = blockRect(layout, { x, y, width, height });
  if (!(width > 0 && height > 0 && r.x >= safe.x + gap && r.y >= safe.y + gap
    && right(r) <= right(safe) - gap && foot(r) <= foot(safe) - gap)) return carried;
  const clear = (b: Rect) => right(b) + gap <= r.x || right(r) + gap <= b.x
    || foot(b) + gap <= r.y || foot(r) + gap <= b.y;
  const obstacles = controls.flatMap(c => [c.hit, c.drawn, ...c.over.map(o => o.rect)]);
  for (const item of under.items) {
    if (item.alpha <= 0) continue;
    if (item.kind === 'text' || item.art || (item.piece && item.piece.part !== 'panel.frame'))
      obstacles.push(item.rect);
  }
  for (const { plate } of platesOf(fresh.elements)) {
    if (plate.hidden) continue;
    if (!plate.box) return carried;
    const [a, b, w, t] = plate.box;
    obstacles.push(blockRect(layout, { x: a!, y: b!, width: w!, height: t! }));
  }
  if (!obstacles.every(clear)) return carried;
  const child = { ...line, box: [inset, top, line.box[2]!, need.height] };
  const placed = { ...panel, box: [x, y, width, height], children: [child] };
  const offer = { ...carried, elements: carried.elements.map(e => e === panel ? placed : e) };
  const page = compose(offer, layout, options);
  const labels = page.items.filter(i => i.kind === 'text' && i.text === saidBy(line));
  const label = labels[0];
  if (targets(page) !== targetsNow || labels.length !== 1 || label?.kind !== 'text'
    || !(label.alpha * label.color.alpha > 0) || label.clip || (label.fit ?? 1) < 1
    || label.sizePx !== sizeAt(line, carried) * k || label.told?.length !== need.lines
    || label.told.join(' ') !== label.text
    || label.told.some(s => (wordWidth(line, carried, s) ?? Infinity) > line.box![2]!)) return carried;
  return offer;
}
