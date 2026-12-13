// The Remap keys view: the binder that lays a view's keys on the composed lists, and its reducer. Every
// expectation is read from the layouts as carried, the text and the plan's tables; no word shown, no key
// and no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { planTable, strings } from '../../../src/data/index';
import rules from '../../../src/data/ui/rules.json';
import { kids, named } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import { BIND, BUILT, CONTROL, DEVICES, FIXED, RESET, bind, capFor, deviceOn, heard, keysOn, press, promptsOn, rowsOn, screens, slotControl, viewOf, viewOn } from '../../../src/ui/binders/remap_keys';
import type { Keys, RemapView } from '../../../src/ui/binders/remap_keys';
import { layClear } from '../../../src/ui/binders/g2/prompt-clear';
import { BINDERS } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';
import { judge } from '../fit/measure';
import { carried, g2Patience, laid as built, pressable, ruled, sayings, unanswered, uncontrolled as bare, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';
import { fixedOn, unfixed } from './remap-fixed';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The planning's files as carried; the files the build composed of the view on the two phones (not approved), read where they are laid, carried or not. */
const PLANNED = carried('remap_keys').filter((c) => !c.moment.endsWith(BUILT));
/** Of the build's files, the twins of the planning's moments. The build's moments by what is attached (the keyboard's list with the two tabs, a controller's list alone) stand in four families and are held by ./remap-tabs.test.ts. */
const OURS = built('remap_keys').filter((c) => PLANNED.some((p) => `${p.moment}${BUILT}` === c.moment));
const [KEYBOARD, CONTROLLER] = DEVICES;
/** A bound tree without the binder's controls and without the switch it lays on a fixed binding's slot (./remap-fixed). */
const uncontrolled = (elements: LayoutElement[]): LayoutElement[] => unfixed(bare(elements));
function suite(title: string, FILES: Carried[]): void {
const sibling = (of: Carried) => (moment: string): LayoutFile | null => FILES.find((c) => c.moment === moment && c.family === of.family && c.size === of.size)?.file ?? null;
/** A file bound as the road binds it: a copy of its elements, the view given, its siblings at hand. */
function shown(of: Carried, view?: RemapView, alone = false): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  bind(elements, { screen: screens[0], state: null, ui: freshRunUi(), file: { ...of.file, elements }, ...(alone ? {} : { sibling: sibling(of) }), ...(view ? { view } : {}) } as BindContext);
  return elements;
}
/**
 * A file as composed, its prompt set clear of the head dimmed under it and kept in its family's design box
 * (src/ui/binders/g2/prompt-clear.ts, held by tests/ui/binders/prompt-over-head.test.ts; row O1750 (a)): a
 * list with no prompt is the file itself.
 */
const composedOf = (c: Carried): LayoutElement[] => { const elements = structuredClone(c.file.elements); layClear(elements, c.file); return ruled(elements); };
const PROMPT = 'capture prompt';
const HEAD = 'capture prompt head word';
const LEGEND = 'key legend';
/** The moments of each device's list at rest, read off the files: the keyboard's has no prompt and marks no row. */
const atRest = (c: Carried): boolean => named(c.file.elements, PROMPT) === null && viewOn(c.file.elements).swapped.length === [].length;
/** The list a view of a file is laid on when the road comes from the other device: the device's first moment at rest (by the files' own order of making: the shortest name). */
const baseOf = (c: Carried): Carried => {
  const view = viewOn(c.file.elements);
  const same = FILES.filter((o) => o.family === c.family && o.size === c.size && atRest(o) && deviceOn(o.file.elements) === view.device && promptsOn(o.file.elements) === view.prompts);
  return same.sort((a, b) => a.moment.length - b.moment.length)[0]!;
};
/**
 * The slots of each action: each slot's size and its cap, box and all, without the app's ring (`focus` is the
 * road's, not a binder's). Where a slot stands in its row is its list's (the iPad's fixture of caps is laid
 * with the legend of keys, and its rows are lower): the size and the cap's place in the slot are the same.
 */
const slotsOf = (elements: LayoutElement[]): Record<string, unknown> => Object.fromEntries(rowsOn(elements).map((r) => [r.action, JSON.parse(JSON.stringify(uncontrolled(r.slots).map((slot) => ({ ...slot, box: slot.box!.slice(-[slot, slot].length) })), (k, v: unknown) => (k === 'focus' ? undefined : v)))]));
const actionName = (action: string): string => words(`menu.remap.${action}`);
const ticked = (cell: string): string[] => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
const LARGER = rules.text_scales.slice([rules].length);

describe(title, () => {
  it('is registered, and every moment of the set stands in each of its families at every Text size', () => {
    expect(BINDERS['remap_keys']).toBeDefined();
    expect(FILES.length).toBeGreaterThan([].length);
    const moments = new Set(FILES.map((c) => c.moment));
    for (const family of new Set(FILES.map((c) => c.family))) for (const size of new Set(FILES.map((c) => c.size))) {
      for (const moment of moments) expect(FILES.some((c) => c.moment === moment && c.family === family && c.size === size), `${moment} ${family} ${size}`).toBe(true);
    }
  });

  it('with no view, a file stays as composed but for its prompt set clear of the dimmed head, and every slot of every row is a control of its own', () => {
    for (const c of FILES) {
      const elements = shown(c);
      expect(uncontrolled(elements), c.name).toEqual(composedOf(c));
      const ids = rowsOn(elements).flatMap((r) => r.slots.map((s) => s.control));
      expect(ids.length, c.name).toBeGreaterThan([].length);
      expect(new Set(ids).size, c.name).toBe(ids.length);
      rowsOn(elements).forEach((r) => r.slots.forEach((s, i) => expect(s.control, c.name).toBe(slotControl(r.action, i))));
      // Every action of a row has its name in the text.
      for (const r of rowsOn(elements)) expect(strings[`menu.remap.${r.action}` as keyof typeof strings], r.action).toBeDefined();
    }
  });

  it('a slot that shows a fixed binding is switched off and opens no prompt, on every list; every other slot is as composed; the keyboard\'s list at rest shows one, the controller\'s none', () => {
    for (const c of FILES) {
      const view = viewOn(c.file.elements);
      for (const elements of [shown(c), shown(c, view)]) {
        for (const { action, slots } of rowsOn(elements)) slots.forEach((slot, i) => {
          const was = rowsOn(c.file.elements).find((r) => r.action === action)!.slots[i]!;
          expect(slot.off === true, `${c.name} ${action} ${i}`).toBe(fixedOn(elements, action, i) || was.off === true);
          if (fixedOn(elements, action, i)) expect(press({ ...view, listening: null }, slotControl(action, i)), `${c.name} ${action} ${i}`).toBeNull();
        });
        const live = pressable(c.file, elements);
        for (const { action, slots } of rowsOn(elements)) slots.forEach((_, i) => { if (fixedOn(elements, action, i)) expect(live, `${c.name} ${action} ${i}`).not.toContain(slotControl(action, i)); });
      }
    }
    for (const c of FILES.filter((x) => atRest(x) && x === baseOf(x))) {
      const fixed = rowsOn(c.file.elements).flatMap((r) => r.slots.filter((_, i) => fixedOn(c.file.elements, r.action, i)));
      expect(fixed.length, c.name).toBe(FIXED[deviceOn(c.file.elements)].length);
    }
    expect(FILES.some((c) => deviceOn(c.file.elements) === KEYBOARD && atRest(c)), 'a keyboard\'s list at rest').toBe(true);
  });

  it('the view read off a file, laid on that file, gives the file; laid on the device\'s list at rest, gives its words, its caps and its prompt', () => {
    for (const c of FILES) {
      const view = viewOn(c.file.elements);
      expect(uncontrolled(shown(c, view)), c.name).toEqual(composedOf(c));
      const base = baseOf(c);
      expect(base, c.name).toBeDefined();
      const laid = uncontrolled(shown(base, view));
      // The legend of the keys stands where a keyboard is at hand, which the iPad's list at rest does not suppose and its fixture of caps does: the app's to show, not laid here.
      const legend = (els: LayoutElement[]): LayoutElement[] => (named(laid, LEGEND) === null || named(c.file.elements, LEGEND) === null ? els.filter((el) => el.name !== LEGEND) : els);
      expect(sayings(legend(laid)), `${c.name} on ${base.name}`).toEqual(sayings(legend(ruled(c.file.elements))));
      // The caps, box and all.
      expect(slotsOf(laid), `${c.name} on ${base.name}`).toEqual(slotsOf(c.file.elements));
      // The prompt and what lies over the list, box and all.
      const over = (els: LayoutElement[]): LayoutElement[] => els.slice(els.findIndex((el) => el.name === PROMPT)).filter(() => named(els, PROMPT) !== null);
      expect(over(laid), `${c.name} on ${base.name}`).toEqual(over(composedOf(c)));
    }
  });

  it('a list of the other device, or of another family of caps, takes the sibling\'s whole list', () => {
    for (const c of FILES.filter(atRest)) {
      for (const o of FILES.filter((x) => x.family === c.family && x.size === c.size && atRest(x) && x === baseOf(x))) {
        const want = viewOn(o.file.elements);
        if (want.device === deviceOn(c.file.elements) && want.prompts === promptsOn(c.file.elements)) continue;
        const laid = uncontrolled(shown(c, want));
        expect(laid, `${c.name} as ${o.name}`).toEqual(ruled(o.file.elements));
        // With no sibling at hand nothing is known of the other list: the file stays.
        expect(uncontrolled(shown(c, want, true)).length, c.name).toBe(c.file.elements.length);
      }
    }
  });

  it('a slot pressed listens: the prompt is up with the action\'s name, which fits its room at every Text size; CANCEL and Back close it with nothing set', () => {
    for (const c of FILES.filter((x) => atRest(x) && x === baseOf(x))) {
      const rest = viewOn(c.file.elements);
      // What is live at rest (the rows in view, RESET, the tabs), and every slot of the list, in view or not.
      const atRestLive = [...new Set([...pressable(c.file, shown(c, rest)), ...rowsOn(c.file.elements).flatMap((r) => r.slots.map((_, i) => slotControl(r.action, i)))])];
      expect(atRestLive, c.name).toContain(CONTROL.reset);
      for (const { action, slots } of rowsOn(c.file.elements)) {
        slots.forEach((_, i) => {
          const step = press(rest, slotControl(action, i));
          // A fixed binding is no slot: it opens no prompt (its own test above).
          if (fixedOn(c.file.elements, action, i)) { expect(step, `${c.name} ${action}`).toBeNull(); return; }
          expect(step?.kind, `${c.name} ${action}`).toBe('stay');
          const view = step!.view;
          expect(view.listening, action).toEqual({ action, slot: i });
          const laid = shown(c, view);
          const head = named(laid, HEAD)!;
          expect(head, `${c.name} ${action}`).not.toBeNull();
          expect(head.text_key, action).toBe(`menu.remap.${action}`);
          const fit = judge(head, c.file, actionName(action));
          expect(fit.fits, `${c.name} ${action}: ${fit.widest} in ${fit.roomW}`).toBe(true);
          // The head stands inside its panel.
          const panel = named(laid, PROMPT)!;
          expect(head.box![0]! >= [].length && head.box![0]! + head.box![2]! <= panel.box![2]!, `${c.name} ${action}`).toBe(true);
          // The list under the prompt takes no press; the prompt's one button does.
          const live = pressable(c.file, laid);
          expect(live, `${c.name} ${action}`).toContain(CONTROL.cancel);
          for (const id of live) if (id !== CONTROL.cancel && id !== CONTROL.back) expect(press(view, id), `${c.name} ${id}`).toBeNull();
          // Nor does the reducer take one of the list's controls while the prompt is up, covered or not.
          for (const id of atRestLive) if (id !== CONTROL.back) expect(press(view, id), `${c.name} ${id}`).toBeNull();
          for (const out of [CONTROL.cancel, CONTROL.back]) {
            const closed = press(view, out);
            expect(closed, out).toEqual({ kind: 'stay', view: { ...view, listening: null } });
            expect(uncontrolled(shown(c, closed!.view)), `${c.name} ${action}`).toEqual(ruled(c.file.elements));
          }
        });
      }
      // With no prompt up, Back is the road's: the view is left.
      expect(press(rest, CONTROL.back), c.name).toBeNull();
    }
  }, g2Patience('remapSlotListens'));

  it('the composed prompt of each device is what a slot that listens shows, at the larger Text sizes too', () => {
    const sizes = new Set(FILES.filter((c) => named(c.file.elements, PROMPT) !== null).map((c) => c.size));
    for (const scale of LARGER) expect([...sizes].some((s) => s.endsWith(String(Math.round(scale * 100)))), String(scale)).toBe(true);
    for (const c of FILES.filter((x) => named(x.file.elements, PROMPT) !== null)) {
      const view = viewOn(c.file.elements);
      expect(view.listening, c.name).not.toBeNull();
      const base = baseOf(c);
      const rest = viewOn(base.file.elements);
      const step = press(rest, slotControl(view.listening!.action, view.listening!.slot));
      expect(sayings(uncontrolled(shown(base, step!.view))), c.name).toEqual(sayings(ruled(c.file.elements)));
    }
  });

  it('a key heard while a slot listens is asked as a deed of that slot; a key the slot holds sets nothing; none is heard at rest', () => {
    for (const c of FILES.filter((x) => x.size === '' && atRest(x) && x === baseOf(x))) {
      const rest = viewOn(c.file.elements);
      const keys = rest.keys[rest.device]!;
      const all = [...new Set(Object.values(keys).flat().filter((k): k is string => k !== null))];
      expect(heard(rest, all[0]!), c.name).toBeNull();
      for (const [action, held] of Object.entries(keys)) {
        held.forEach((own, i) => {
          if (fixedOn(c.file.elements, action, i)) return;
          const view = press(rest, slotControl(action, i))!.view;
          for (const key of all) {
            const step = heard(view, key);
            if (key === own) { expect(step, action).toEqual({ kind: 'stay', view: { ...view, listening: null } }); continue; }
            expect(step, action).toEqual({ kind: 'deed', view: { ...view, listening: null }, deed: { type: BIND, device: rest.device, action, slot: i, key }, then: 'stay' });
          }
        });
      }
    }
  });

  it('the keys a view names are laid on the caps the composed files bear them on; a slot with none bears the empty cap', () => {
    for (const c of FILES.filter((x) => atRest(x) && x === baseOf(x))) {
      const rest = viewOn(c.file.elements);
      const keys = rest.keys[rest.device]!;
      const actions = Object.keys(keys);
      // Every action takes the keys of the action after it, the last the first's: every key moves, and none is new.
      const turned: Record<string, (string | null)[]> = {};
      actions.forEach((action, i) => { const from = keys[actions[(i + [action].length) % actions.length]!]!; turned[action] = keys[action]!.map((_, s) => from[s] ?? null); });
      const view = { ...rest, keys: { [rest.device]: turned } };
      const laid = shown(c, view);
      expect(keysOn(laid), c.name).toEqual(turned);
      const capsOf = (els: LayoutElement[]): Map<string, LayoutElement> => new Map(rowsOn(els).flatMap((r) => r.slots).map((s) => kids(s)[0]!).map((cap) => [cap.state === 'empty' ? '' : cap.text!, cap]));
      const composed = capsOf(c.file.elements);
      for (const { slots } of rowsOn(laid)) for (const slot of slots) {
        const cap = kids(slot)[0]!, model = composed.get(cap.state === 'empty' ? '' : cap.text!)!;
        expect(model, `${c.name} ${cap.name}`).toBeDefined();
        expect({ ...cap, name: '' }, `${c.name} ${cap.name}`).toEqual({ ...model, name: '' });
        expect(cap.name.startsWith(slot.name), cap.name).toBe(true);
        // The cap stands inside its slot, and its word fits it.
        expect(cap.box![0]! >= [].length && cap.box![0]! + cap.box![2]! <= slot.box![2]!, `${c.name} ${cap.name}`).toBe(true);
      }
      // The same view laid again changes nothing; the keys set back give the file.
      expect(uncontrolled(shown(c, rest)), c.name).toEqual(ruled(c.file.elements));
    }
  });

  it('a key no composed cap bears takes the square cap where it is one mark, else the widest cap of the list', () => {
    for (const c of FILES.filter((x) => x.size === '' && atRest(x) && x === baseOf(x))) {
      const rows = rowsOn(c.file.elements);
      const caps = new Map<string, LayoutElement>();
      for (const slot of rows.flatMap((r) => r.slots)) { const cap = kids(slot)[0]!; if (cap.state !== 'empty' && !caps.has(cap.text!)) caps.set(cap.text!, cap); }
      const held = [...caps.keys()];
      const one = held.filter((k) => [...k].length === [k].length), long = held.filter((k) => [...k].length > [k].length);
      const slot = rows[0]!.slots[0]!;
      const widest = [...caps.values()].reduce((w, cap) => (cap.box![2]! > w.box![2]! ? cap : w));
      // A mark and a word that no cap of the list bears: two marks of the list side by side, and its words joined.
      const mark = one.find((k) => !held.includes(k.toLowerCase())) === undefined ? null : one.map((k) => k.toLowerCase()).find((k) => !held.includes(k))!;
      const word = long.concat(one).join('');
      if (mark !== null) {
        const cap = capFor(mark, slot, caps, null)!;
        expect(cap.text, c.name).toBe(mark);
        expect([...caps.get(one[0]!)!.box!].slice([one].length + [one].length), c.name).toEqual([...cap.box!].slice([one].length + [one].length));
      }
      const cap = capFor(word, slot, caps, null)!;
      expect(cap.text, c.name).toBe(word);
      expect(cap.box, c.name).toEqual(widest.box);
      expect(cap.part, c.name).toBe(widest.part);
      expect(capFor(null, slot, caps, null), c.name).toBeNull();
    }
  });

  it('the view of the bindings keeps what is open, and marks the two actions a swap exchanged as the composed swap marks them', () => {
    const swaps = FILES.filter((c) => viewOn(c.file.elements).swapped.length > [].length);
    expect(swaps.length).toBeGreaterThan([].length);
    for (const c of swaps) {
      const base = baseOf(c);
      const before = viewOn(base.file.elements), after = viewOn(c.file.elements);
      const was = viewOf({ [before.device]: before.keys[before.device]! }, before);
      expect(was.swapped, c.name).toEqual([]);
      const now = viewOf({ [after.device]: after.keys[after.device]! }, was);
      expect([...now.swapped].sort(), c.name).toEqual([...after.swapped].sort());
      expect(sayings(uncontrolled(shown(base, now))), c.name).toEqual(sayings(ruled(c.file.elements)));
      // The same bindings again keep the marks; a press takes them off; one action changed, or many, marks none.
      expect(viewOf({ [after.device]: after.keys[after.device]! }, now).swapped, c.name).toEqual(now.swapped);
      const action = now.swapped[0]!;
      expect(press(now, slotControl(action, [].length))!.view.swapped, c.name).toEqual([]);
      const keys = after.keys[after.device]!;
      const one: Keys = { ...keys, [action]: keys[action]!.map(() => null) };
      expect(viewOf({ [after.device]: one }, { ...now, swapped: [] }).swapped, c.name).toEqual([]);
      const none: Keys = Object.fromEntries(Object.entries(keys).map(([a, k]) => [a, k.map(() => null)]));
      expect(viewOf({ [after.device]: none }, now).swapped, c.name).toEqual([]);
      // What is open stays.
      const listening = press(before, slotControl(action, [].length))!.view;
      expect(viewOf({ [before.device]: before.keys[before.device]! }, listening).listening, c.name).toEqual(listening.listening);
    }
    const fresh = viewOf({});
    expect(fresh.device).toBe(KEYBOARD);
    expect(fresh.listening).toBeNull();
    expect(viewOf({ prompts: promptsOn(FILES.find((c) => promptsOn(c.file.elements) !== null)!.file.elements)! }, { ...fresh, device: CONTROLLER }).device).toBe(CONTROLLER);
  });

  it('RESET TO DEFAULTS asks the open list reset; a tab shows the other device\'s list', () => {
    for (const c of FILES.filter((x) => x.size === '' && atRest(x) && x === baseOf(x))) {
      const rest = viewOn(c.file.elements);
      expect(press(rest, CONTROL.reset), c.name).toEqual({ kind: 'deed', view: rest, deed: { type: RESET, device: rest.device }, then: 'stay' });
      for (const device of DEVICES) {
        const step = press(rest, CONTROL.tab[device]);
        if (device === rest.device) expect(step, c.name).toBeNull();
        else expect(step, c.name).toEqual({ kind: 'stay', view: { ...rest, device } });
      }
    }
  });

  it('every live control of every composed moment is taken by the reducer, or is the chosen tab, or is named DEAD', () => {
    const DEAD: Record<string, string> = {};
    for (const c of FILES.filter((f) => f.size === '')) {
      const view = viewOn(c.file.elements), live = pressable(c.file, shown(c, view));
      expect(live.length, c.name).toBeGreaterThan([].length);
      const left = unanswered(live, (id) => press(view, id), DEAD);
      // What is left is the tab of the list that is open, and Back where no prompt is up (the road's own: it leaves the view).
      for (const id of left) expect(id === CONTROL.tab[view.device] || (id === CONTROL.back && view.listening === null), `${c.name} ${id}`).toBe(true);
    }
  });

  it('the keys of the composed lists at rest are the plan\'s defaults, where the plan\'s table of actions names them', () => {
    const table = planTable('GAME-PLAN-settings').tables.find((t) => t.header.some((h) => h.toLowerCase().includes(KEYBOARD)) && t.rows.length > [].length && t.header.length === t.rows[0]!.length && t.header[0]!.toLowerCase().includes('action'))!;
    expect(table).toBeDefined();
    const column = (device: string, family: string | null): number => table.header.findIndex((h) => h.toLowerCase().includes(family ?? device));
    let checked = [].length;
    for (const c of FILES.filter((x) => x.size === '' && atRest(x) && x === baseOf(x))) {
      const view = viewOn(c.file.elements), keys = view.keys[view.device]!;
      const at = column(view.device, view.prompts);
      expect(at, c.name).toBeGreaterThan([].length);
      for (const row of table.rows) {
        const label = row[0]!.toLowerCase();
        const actions = Object.keys(keys).filter((a) => label.includes(actionName(a).toLowerCase())).sort((a, b) => label.indexOf(actionName(a).toLowerCase()) - label.indexOf(actionName(b).toLowerCase()));
        const named = ticked(row[at]!);
        if (actions.length === [].length || named.length === [].length) continue;
        // A cell that names a key an action: each action's first slot bears its own. One action: its slots bear the cell's keys in order. One key: every action's first slot bears it.
        actions.forEach((action, i) => {
          const want = actions.length === [action].length ? named : [named.length === actions.length ? named[i]! : named[0]!];
          if (named.length !== actions.length && named.length !== [action].length && actions.length !== [action].length) return;
          const borne = keys[action]!.slice([].length, want.length);
          // A cap that bears a picture of the key and not its name (the PlayStation's marks) is not read here.
          if (want.some((k, s) => [...(borne[s] ?? '')].length === [k].length && [...k].length > [k].length)) return;
          expect(borne, `${c.name} ${action}`).toEqual(want);
          checked += [action].length;
        });
      }
    }
    expect(checked).toBeGreaterThan([].length);
  });
});
}

suite('the Remap keys view', PLANNED);
suite('the Remap keys view on the two phones, as the build composed it (not approved)', OURS);

describe('the build\'s files of the Remap keys view', () => {
  it('are each of the planning\'s moments, on the two families the planning laid none for, and marked not approved', () => {
    const planned = new Set(PLANNED.map((c) => c.moment)), families = new Set(PLANNED.map((c) => c.family));
    expect(OURS.length).toBeGreaterThan([].length);
    for (const c of OURS) {
      expect(c.moment.endsWith(BUILT), c.name).toBe(true);
      expect(planned.has(c.moment.slice([].length, -BUILT.length)), c.name).toBe(true);
      expect(families.has(c.family), c.name).toBe(false);
    }
    expect(new Set(OURS.map((c) => c.moment)).size).toBe(planned.size);
  });

  it('a row that wears its plate at rest keeps it when a swap\'s mark is taken off', () => {
    const swaps = OURS.filter((c) => viewOn(c.file.elements).swapped.length > [].length);
    expect(swaps.length).toBeGreaterThan([].length);
    let plated = [].length;
    for (const c of swaps) {
      const sibling = (moment: string): LayoutFile | null => OURS.find((o) => o.moment === moment && o.family === c.family && o.size === c.size)?.file ?? null;
      const elements = structuredClone(c.file.elements);
      const view = { ...viewOn(c.file.elements), swapped: [] };
      bind(elements, { screen: screens[0], state: null, ui: freshRunUi(), file: { ...c.file, elements }, sibling, view } as BindContext);
      const was = new Map(rowsOn(c.file.elements).map((r) => [r.action, r.row]));
      const rest = rowsOn(c.file.elements).filter((r) => r.row.state === undefined);
      for (const { row, action } of rowsOn(elements)) {
        expect(row.state, `${c.name} ${action}`).toBeUndefined();
        // Unmarked, a row is as the rows the file leaves unmarked: plated where they are, bare where they are.
        expect(row.part, `${c.name} ${action}`).toBe(rest[0]!.row.part);
        if (was.get(action)!.state !== undefined && row.part !== undefined) plated += [row].length;
      }
    }
    expect(plated).toBeGreaterThan([].length);
  });
});
