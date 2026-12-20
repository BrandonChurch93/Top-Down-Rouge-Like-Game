// 037:5. Detached, for the carried computer hand only. The page can lend
// its last input and an already held Remap list when it binds a fresh copy.
// No loader, polling, input, account, lesson, frame or cache ownership here.
import styles from '../data/ui/styles.json';
import { bound } from '../ui/bound';
import { promptsOn, rowsOn, type Bindings, type Keys } from '../ui/binders/remap_keys';
import { compose, type Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import ink from '../ui/face-ink.json';
import inputs from '../ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import { wordWidth } from '../ui/own-words';
import { unitsPerPt } from '../ui/window-rule';
import { handQuay } from './hand-quay';
import { ownButtons, PAD, padCap, padPlace, promptsFamily } from './inputs/gamepad';
import { capCode, keyIntent, ownKeys, QUICKS, ROW } from './inputs/keyboard';

type Reading = Parameters<typeof handQuay>[0];
export interface SignetInput {
  lastDevice: 'keys' | 'pad' | 'pointer';
  fingerLast: boolean;
  bindings: Bindings;
  /** Borrow the current family's controller_caps list at this Text size. */
  template: LayoutFile | null;
}

const tools = inputs.tools.order;
const dimensions = inputs.tools;
const face = ink.weights[700];
const focus = styles.focus_ring.offset + styles.focus_ring.gold_w + styles.focus_ring.dark_w;
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const targets = (page: Composed) => page.controls.map(c =>
  [c.id, c.name, c.enabled, c.unseen, c.drawn, c.hit, c.over.map(o => o.rect)]);

// Use the pieces on the actual slots, not the fixed-button legend or a
// guess by label length. E.g. a Nintendo L is a bumper, not a face button.
function models(template: LayoutFile | null, family: string, scale: number) {
  if (!template || template.screen_id !== 'remap_keys' || template.shape !== 'computer'
    || template.text_scale !== scale || !Array.isArray(template.elements)
    || template.screen !== 'Remap keys, controller_caps' + (family === promptsFamily('auto') ? '' : '_' + family)
    || promptsOn(template.elements) !== family) return null;
  const map = new Map<string, LayoutElement>();
  const defaults = ownButtons(family);
  const missing = new Set(Object.keys(defaults));
  for (const { action, slots } of rowsOn(template.elements)) {
    const model = slots[0]?.children?.[0];
    if (!missing.delete(action) || !model || slots.length !== 1 || slots[0].children!.length !== 1) return null;
    if (model.state === 'empty' && defaults[action]?.[0] === null) continue;
    const { part, text } = model;
    if (!part || !text || model.hidden || model.state || model.children || model.role
      || !/^(cap\.(round|small|bumper|trigger\.wide)|key\.wide)$/.test(part)
      || model.style !== 'small_bold' || defaults[action]?.[0] !== text
      || (map.has(text) && map.get(text)!.part !== part)) return null;
    const place = padPlace(text, family);
    if (place === null || padCap(place, family) !== text) return null;
    if (place === PAD.x || place === PAD.y) { if (part !== 'cap.round') return null; }
    else if (place === PAD.lb || place === PAD.rb) { if (part !== 'cap.bumper') return null; }
    else if (place === PAD.lt || place === PAD.rt) { if (part !== 'cap.trigger.wide') return null; }
    else if (place !== PAD.menu || !(part === 'cap.small' || part === 'key.wide')) return null;
    map.set(text, model);
  }
  return missing.size ? null : map;
}

// The input readers fall back per absent row, never per empty slot. A null
// result here rejects the entire legend; a null in the list means no cap.
function legends(held: Keys | undefined, defaults: Keys, read: (key: string, row: string) => number | string | null) {
  const seen = new Set<string | number>(), result: (string | null)[] = [];
  for (const row of tools) {
    const slots = held?.[row] === undefined ? defaults[row] : held[row];
    if (!Array.isArray(slots) || !slots.length || slots.length !== defaults[row]?.length) return null;
    let first: string | null = null;
    for (const label of slots) {
      if (label === null) continue;
      if (typeof label !== 'string' || !label.trim()) return null;
      const physical = read(label, row);
      if (physical === null || seen.has(physical)) return null;
      seen.add(physical);
      first ??= label;
    }
    result.push(first);
  }
  return result;
}

function resolve(input: SignetInput, file: LayoutFile) {
  const { bindings, template, lastDevice, fingerLast } = input;
  const family = bindings.prompts;
  if (!family || promptsFamily(family) !== family
    || !(lastDevice === 'keys' || lastDevice === 'pad' || (lastDevice === 'pointer' && fingerLast === true))) return null;
  const caps = models(template, family, file.text_scale);
  if (!caps) return null;
  const keys = legends(bindings.keyboard, ownKeys(), (word, row) => {
    const code = capCode(word);
    return code && keyIntent(code, 'hand', false, bindings)?.kind === row ? code : null;
  });
  const buttons = ownButtons(family);
  const reserved = [ROW.pause, ...QUICKS].flatMap(row => bindings.controller?.[row] ?? buttons[row])
    .map(label => label === null ? null : padPlace(label, family));
  const pad = legends(bindings.controller, buttons, word => {
    const place = padPlace(word, family);
    return place !== null && !reserved.includes(place) && padCap(place, family) === word && caps.has(word) ? place : null;
  });
  return keys && pad ? { keys, pad, caps, lastDevice } : null;
}

// Keep the carried row's 11 pt figure rule, not the Remap menu's label
// size. Preserve the full word; never squeeze it into a narrower square.
function glyph(model: LayoutElement, file: LayoutFile, name: string, text: string, y: number, h: number) {
  const unit = unitsPerPt(file.shape);
  const el: LayoutElement = { ...structuredClone(model), name, text, size: dimensions.figure_pt * unit, scales: false };
  const measured = wordWidth(el, file);
  if (!measured || !Number.isFinite(measured) || measured <= 0) return null;
  const tails = (table: Readonly<Record<string, number>>) => Math.max(...Array.from(text, c => table[c] ?? 0));
  if ((face.caps + tails(face.hangs) + tails(face.tails)) * el.size! > h) return null;
  const square = el.part === 'key.square' || el.part === 'cap.round' || el.part === 'cap.small';
  const width = square ? h : Math.max(h, measured + 2 * dimensions.cap_overlap_pt * unit);
  if (measured > width) return null;
  el.box = [-width / 2, y, width, h];
  return el;
}

function dress(file: LayoutFile, facts: NonNullable<ReturnType<typeof resolve>>, reading: Reading) {
  const row = file.elements.filter(e => e.kind === 'tool');
  if (row.length !== tools.length) return null;
  const replacements = new Map<LayoutElement, LayoutElement>();
  let end = -Infinity;
  for (const [i, tool] of row.entries()) {
    if (tool.name !== 'tool ' + tools[i] || !tool.box || !tool.children || tool.hidden) return null;
    const caps = tool.children.filter(e => e.name.startsWith(tool.name + ' cap '));
    const old = caps[0];
    if (caps.length !== 1 || !old?.box || old.style !== 'small_bold' || !old.part?.startsWith('key.')) return null;
    const [x, y, w, h] = tool.box, [, top, , height] = old.box;
    const key = facts.keys[i], pad = facts.pad[i];
    if ((key === null ? !old.hidden : old.hidden || old.text !== key)
      || ![x, y, w, h, top, height].every(Number.isFinite) || !(w > 0 && h > 0 && height > 0)) return null;
    const make = (model: LayoutElement, word: string) => glyph(model, file, tool.name + ' cap ' + word, word, top, height);
    const keyboard = key === null ? null : make(old, key);
    const controller = pad === null ? null : make(facts.caps.get(pad)!, pad);
    if ((key !== null && !keyboard) || (pad !== null && !controller)) return null;
    for (const piece of [keyboard, controller]) if (piece && !reading.options.cut?.(piece.part!)) return null;
    // Reserve both bindings even for a bare finger. Where a long key
    // projects beyond its rim, grow equally either side without moving any
    // visible piece. Text 100 is Quay's: it must retain even the original
    // overhang list, so decline a wider envelope there, on ALL devices.
    const width = Math.max(w, keyboard?.box?.[2] ?? 0, controller?.box?.[2] ?? 0);
    const grow = (width - w) / 2;
    if ((file.text_scale === 1 && grow > 0) || x - grow - focus <= end) return null;
    end = x - grow + width + focus;
    const cap = facts.lastDevice === 'keys' ? keyboard : facts.lastDevice === 'pad' ? controller : null;
    const children: LayoutElement[] = [];
    for (const child of tool.children) {
      if (child === old) {
        if (cap) { cap.box![0] += width / 2; children.push(cap); }
      } else if (grow === 0) children.push(child);
      else {
        if (!child.box) return null;
        children.push({ ...child, box: [child.box[0] + grow, ...child.box.slice(1)] });
      }
    }
    replacements.set(tool, { ...tool, box: [x - grow, y, width, h], children });
  }
  return { ...file, elements: file.elements.map(e => replacements.get(e) ?? e) };
}

// After roomUnderBanner and bound, before the content key and prepareHand.
// The independent Quay result is the fallback even when the list is absent.
export function handSignet(reading: Reading, input: SignetInput | null): LayoutFile {
  const { core, screen, room, layout, options, state, ui, carried, contact, view, flashing } = reading;
  const demand = ui.handDetail ?? ui.handFocus;
  const original = room.file.text_scale === 1 && demand && 'tool' in demand ? handQuay(reading) : carried;
  const now = core.screen();
  if (!input || !reading.held || !state || screen.id !== HAND_STANDARD.id || !screen.moment
    || now.id !== screen.id || now.moment !== screen.moment || layout.family !== 'computer'
    || state !== core.state() || layout !== core.layout() || ui !== core.ui() || ui.handMode !== 'pick'
    || ui.handMoment?.name !== 'rest' || ui.controllerLost || state.run.frozen || state.run.pause || state.run.end
    || state.run.overlay?.kind !== 'hand' || state.run.overlay.banishAsk !== null
    || state.run.gateTick < state.run.overlay.inputFrom || core.view() !== view || core.flashing() !== flashing
    || core.holding() || core.halted() || core.asking() || core.fixed() || core.banner() || core.fading()
    || core.refused() !== null || core.formRefused() !== null || input.bindings !== core.bindings()
    || input.bindings.keyboard !== ui.toolKeys || !options.overScene || options.shut !== core.shut
    || !options.cut || !options.well || !options.iconWidth || options.deviceScale !== core.window().deviceScale
    || !(layout.pxPerUnit > 0) || !Number.isFinite(layout.pxPerUnit)
    || room.file.shape !== layout.family || room.file.screen_id !== screen.id
    || !room.file.screen.endsWith(', ' + screen.moment) || ![1, 1.25, 1.5].includes(room.file.text_scale)
    || room.file.text_scale * 100 !== core.store.textSizePct() || room.file === carried
    || room.file.elements === carried.elements || room.sibling(screen.moment) !== room.file) return original;
  const facts = resolve(input, room.file);
  if (!facts || !equal(bound(screen.id, room.file, state, ui, true, room.sibling, view, flashing), carried)) return original;
  const candidate = dress(original, facts, reading);
  if (!candidate) return original;
  const page = compose(candidate, layout, options);
  if (room.file.text_scale === 1 && !equal(targets(page), targets(compose(original, layout, options)))) return original;
  const safe = layout.safe, gap = focus * layout.pxPerUnit;
  for (const row of tools) {
    const controls = page.controls.filter(c => c.id === 'run.card.tool_' + row && !c.unseen);
    if (controls.length !== 1) return original;
    const b = controls[0].drawn;
    if (b.x - gap < safe.x || b.y - gap < safe.y || b.x + b.width + gap > safe.x + safe.width
      || b.y + b.height + gap > safe.y + safe.height) return original;
  }
  if (contact) {
    const { tap, rest, previous } = contact;
    if (!tap || !previous || tap.id !== rest.id || rest.pointer !== tap.pointer
      || tap.screen !== screen.id + '/' + screen.moment || !equal(targets(previous), targets(page))
      || !page.controls.some(c => c.id === tap.id && c.enabled === rest.enabled && !c.unseen
        && tap.x >= c.hit.x && tap.x < c.hit.x + c.hit.width && tap.y >= c.hit.y && tap.y < c.hit.y + c.hit.height)) return original;
  }
  return candidate;
}
