// THE BANNER OF THE SAVE ON A SCREEN WHOSE OWN FILE HOLDS NONE (the tools builder's faults 1b and 2b of the five
// save states; lent by the screens' app builder, Dec 10, 2026, 10:59 PM MT: "one new file under src/ui for the
// part"; built by the scaffold builder, handed to him).
//
// THE PLAN. game-plan/SCREENS-menus.md l.511, rule BN (game-plan/LEAD-RULINGS.md l.447): "`Progress cannot be
// saved` with `Retry save` and `Export code` ... and `Dusk Knight is open in another tab` with `Take over` ...
// are one part ... It stands at the top of the design box, across its width: directly under the header bar
// where the view has one, over the sky on the Title and on Main. What is under it moves down by its height and
// a scrolling frame gives the room; a fixed dock does not move. It never takes focus (Exact Rules I7) and has
// no X: it stays while the condition holds ... Over a prompt it stands outside the prompt (LR365). It is not
// drawn over live play". LR365 (l.488): "stands at the top of the design box, outside the prompt, in the place
// it holds on every screen; focus stays where it was".
//
// WHICH BANNER STANDS ON WHICH SCREEN is the core's word (`Core.banner`, src/app/core.ts: every screen that is
// no live play). This file is HOW IT IS LAID on a file as its binder left it, and nothing else.
//
// NO NEW FORM IS DRAWN AND NO NUMBER IS TYPED. The banner is the kit's own composed one: the element of the part
// `banner.save` of the notices' composed moment that holds it at the top of the design box
// (src/ui/layouts/save_notices: `cannot_save_first_launch`, `other_tab_read_only`), of the window's own family
// and Text size, with its words, its icon and its buttons as composed. The step a view moves down is that
// banner's own height and the gap its own form leaves under it.
//
// THE KIT SAYS OF THESE FORMS (each file's `proposals`): "The moment is the parent view built whole with the
// banner of rule BN on it, and nothing drawn over it. Why: the banner moves the view down by its height, so
// only the parent can lay it truly." So this file lays it only where a rule can lay it truly, and says where
// it cannot (`Stood.why`): a view with no composed moment of its own under the banner keeps its file there.
//
// THE THREE WAYS (`standBanner`):
// 1. OWN. A file that holds the part already (the Title, Main, the Settings' Save group) is left as composed.
// 2. UNDER, a view (no dim layer): the banner directly under the header bar where the view has one, else in its
//    form's own place. Every top-level piece that begins at or under that line is under it. A list that scrolls
//    down (`clip: "y"`) and a frame that holds such a list whole give the room: each begins lower by the step
//    and is shorter by it. What begins at or under the lowest list's foot is the dock and does not move. Every
//    other piece moves down by the step. LAID ONLY WHERE THAT BREAKS NOTHING: no piece of the view but its
//    grounds is met by the banner (nor a crest that hangs out of a moved panel), nothing that moves ends lower
//    than the lowest moving piece ended before, no two pieces meet that did not meet before, a frame's own
//    children stay inside it, and each list keeps the height of its tallest row. Elsewhere the file is left as
//    it was ("not forced": the app builder's bound).
// 3. OVER, a prompt (a file with a dim layer): the banner last, in its form's own place, the prompt not moved
//    (the app builder's own way on the Leave prompt, row O2619). Laid only where it meets no control of the
//    prompt.
//
// PICKS (each one line here to undo):
// A. THE FORM OF A TROUBLE (rule BN names the place and no file): the notices' own moment on the first of the
//    notices' grounds that composes one (`GROUNDS`: the Title, Main, then the Settings): the banner at the top
//    of the design box, not the one under the Settings' header. Undo: `bannerForm`.
// B. THE GAP (BN: "moves down by its height"; the composed Main moves its top row by the height and the gap):
//    the least room the banner's own form leaves between its foot and a control under it. Undo: `gapUnder`.
// C. OVER A PROMPT WHAT IT MAY MEET (BN: "outside the prompt"; in the composed prompts the form's place meets the
//    panel's crest in every window, and the panel's head word on the phones: MEASURED, tests/ui/save-banner
//    .test.ts): it is laid all the same, as on the Leave prompt today, and never over a control. Undo:
//    `overPrompt`, where a word met may refuse it too.
// D. A MAP IS NO LIST (`clip: true`, a window that moves both ways: the World map, the Land view): it gives no
//    room here, for its lands are placed on a painting that does not move with it. Undo: `givesRoom`.
// E. A SCREEN THE NOTICES COMPOSE THEMSELVES is not laid here (the Settings: `save_notices` holds the moments of
//    its ground, the Settings whole with the banner inside its panel under the head and the tabs and rows moved
//    down by it; READ in the carried files). Its binder lays it from those moments, on every group. In the
//    other form's place the banner would lie on the Settings' Back on the phones (MEASURED). Undo: `ownMoment`.
import type { Banner } from './binders/g2/trouble';
import { endingSaveBanner } from './ending-save-banner';
import { CHANGED_OFFERS, CHANGED_SAYS, GROUNDS, noticeMoment, OFFERS, SAYS, screens as NOTICE_SCREENS } from './binders/save_notices';
import { takesPress } from './compose';
import { landWarning } from './binders/g2/land-warning';
import type { LayoutElement, LayoutFile } from './layouts';
import { mountWonWarning } from './mount-won-warning';

/** The part of the banner in a composed form, and the part of a view's header bar (the kit's names; src/ui/binders/g2/wallet.ts names the bar too). */
export const BANNER_PART = 'banner.save';
export const HEADER_PART = 'header.bar';

/** The composed form the banner of a trouble is taken from (PICK A), or null where the notices compose none. */
export function bannerForm(trouble: Banner): { id: string; moment: string } | null {
  for (const ground of GROUNDS) {
    const moment = noticeMoment(trouble, ground);
    if (moment !== null) return { id: NOTICE_SCREENS[0], moment };
  }
  return null;
}

type Box = [number, number, number, number];
const boxOf = (el: LayoutElement): Box | null => (el.box === undefined ? null : (el.box as Box));
const foot = (b: Box): number => b[1] + b[3];
/** Two edges nearer than this are one edge (the layouts' boxes are written to the half unit; a sum of them may be off by a float's last place). */
const EDGE = Math.sqrt(Number.EPSILON);
const meets = (a: Box, b: Box): boolean => a[0] < b[0] + b[2] - EDGE && a[0] + a[2] > b[0] + EDGE && a[1] < foot(b) - EDGE && foot(a) > b[1] + EDGE;
const holds = (outer: Box, inner: Box): boolean => inner[0] >= outer[0] - EDGE && inner[1] >= outer[1] - EDGE && inner[0] + inner[2] <= outer[0] + outer[2] + EDGE && foot(inner) <= foot(outer) + EDGE;
const isDim = (el: LayoutElement): boolean => el.dim !== undefined && el.dim !== false;
/** A list that scrolls down gives the room (PICK D: a window that moves both ways does not). */
const givesRoom = (el: LayoutElement): boolean => el.clip === 'y';

/** The banner of a composed form, a copy with all it holds, and the gap its form leaves under it (PICK B); null where the form holds none. */
export function bannerIn(form: LayoutFile): { banner: LayoutElement; gap: number } | null {
  const held = form.elements.find((el) => el.part === BANNER_PART && el.box !== undefined);
  if (held === undefined) return null;
  const at = foot(boxOf(held)!);
  const gapUnder = form.elements.flatMap((el) => { const b = boxOf(el); return b !== null && takesPress(el) && b[1] >= at - EDGE ? [b[1] - at] : []; });
  return gapUnder.length === 0 ? null : { banner: structuredClone(held), gap: Math.min(...gapUnder) };
}

/** Every piece of a list with its box in the file's own units (a child's box is told from its parent's corner). */
function pieces(list: readonly LayoutElement[], x = 0, y = 0): { el: LayoutElement; box: Box }[] {
  return list.flatMap((el) => {
    const b = boxOf(el);
    if (b === null) return [];
    const box: Box = [x + b[0], y + b[1], b[2], b[3]];
    return [{ el, box }, ...pieces(el.children ?? [], box[0], box[1])];
  });
}

/**
 * How a file stands under the banner: `own` (it holds one), `under` (a view moved down under it), `over` (a
 * prompt with it laid last), or `none` with the reason (the file as it was). The file given is never changed.
 */
export type Stood = { how: 'own' | 'under' | 'over'; file: LayoutFile } | { how: 'none'; file: LayoutFile; why: string };

/** Over a prompt (way 3; PICK C). */
function overPrompt(laid: LayoutFile, banner: LayoutElement): Stood {
  const box = boxOf(banner)!;
  const after = laid.elements.slice(laid.elements.map(isDim).lastIndexOf(true) + 1);
  const met = pieces(after).find((p) => takesPress(p.el) && meets(p.box, box));
  if (met !== undefined) return { how: 'none', file: laid, why: `over the prompt it would lie on the control "${met.el.name}"` };
  return { how: 'over', file: { ...laid, elements: [...laid.elements, banner] } };
}

/** Under the header bar of a view, or in the form's place where the view has none (way 2). */
function underHeader(laid: LayoutFile, banner: LayoutElement, gap: number): Stood {
  const no = (why: string): Stood => ({ how: 'none', file: laid, why });
  const [bx, by, bw, bh] = boxOf(banner)!;
  const header = laid.elements.find((el) => el.part === HEADER_PART && el.box !== undefined);
  // What begins at or under this line is under the banner.
  const line = header === undefined ? by : foot(boxOf(header)!);
  const box: Box = [bx, header === undefined ? by : line + gap, bw, bh];
  const step = bh + gap;
  const boxed = laid.elements.flatMap((el) => { const b = boxOf(el); return b === null ? [] : [{ el, box: b }]; });
  const under = boxed.filter((p) => p.box[1] >= line - EDGE);
  const lists = under.filter((p) => givesRoom(p.el));
  if (lists.length === 0) return no('no list that scrolls stands under it to give the room');
  const dockFrom = Math.max(...lists.map((p) => foot(p.box)));
  const dock = new Set(under.filter((p) => p.box[1] >= dockFrom - EDGE).map((p) => p.el));
  const shorter = new Set(under.filter((p) => !dock.has(p.el) && (givesRoom(p.el) || lists.some((l) => holds(p.box, l.box)))).map((p) => p.el));
  const lowest = Math.max(...under.filter((p) => !dock.has(p.el)).map((p) => foot(p.box)));
  const moved = new Map<LayoutElement, Box>();
  for (const p of under) {
    const [x, y, w, h] = p.box;
    if (dock.has(p.el)) { moved.set(p.el, p.box); continue; }
    if (!shorter.has(p.el)) { moved.set(p.el, [x, y + step, w, h]); continue; }
    const kids = (p.el.children ?? []).flatMap((c) => { const b = boxOf(c); return b === null ? [] : [b]; });
    // A list keeps its tallest row whole; a frame keeps every piece laid in it.
    const needs = kids.length === 0 ? 0 : givesRoom(p.el) ? Math.max(...kids.map((b) => b[3])) : Math.max(...kids.map(foot));
    if (h - step < needs - EDGE || h - step <= 0) return no(`"${p.el.name}" has not the height to give`);
    moved.set(p.el, [x, y + step, w, h - step]);
  }
  for (const p of under) {
    const now = moved.get(p.el)!;
    if (!dock.has(p.el) && foot(now) > lowest + EDGE) return no(`"${p.el.name}" would end lower than the view ends`);
    for (const q of under) {
      if (q === p) break;
      if (!meets(p.box, q.box) && meets(now, moved.get(q.el)!)) return no(`"${p.el.name}" would meet "${q.el.name}"`);
    }
  }
  const elements = laid.elements.map((el) => { const now = moved.get(el); return now === undefined || now === el.box ? el : { ...el, box: now }; });
  // The banner lies on its grounds alone: on no piece that stays, and on none that moved or hangs out of one that moved (a panel's crest).
  const hit = pieces(elements.filter((el) => el.bleed !== true)).find((p) => meets(p.box, box));
  if (hit !== undefined) return no(`"${hit.el.name}" would stand where the banner does`);
  return { how: 'under', file: { ...laid, elements: [...elements, { ...banner, box }] } };
}

// Loadout's preview and the fixed forge rows cannot scroll. While saving is blocked,
// borrow the title space instead, keeping Back, the balance and both offers intact.
function titleWarning(laid: LayoutFile, banner: LayoutElement, gap: number): Stood | null {
  const back = laid.elements.find(el => el.name === 'Back')?.box;
  const wallet = laid.elements.find(el => el.name === 'wallet')?.box;
  if (!back || !wallet || !banner.children) return null;
  const [, y, width, height] = boxOf(banner)!;
  const x = back[0] + back[2] + gap;
  const box: Box = [x, y, wallet[0] - gap - x, height];
  const trim = width - box[2];
  // The forge frame can sit behind the warning; keep its title and check all remaining children.
  const elements = laid.screen_id === 'upgrades'
    ? laid.elements.map(el => el.name === 'forge panel' && el.children
      ? { ...el, children: el.children.filter(c => c.name !== 'forge panel head crest') } : el)
    : laid.elements.filter(el => el.name !== 'screen title' && !el.name.startsWith('title rule '));
  if (pieces(elements.filter(el => !el.bleed)).some(p => p.el.name !== 'forge panel' && meets(p.box, box))) return null;
  for (const child of banner.children) {
    const b = boxOf(child);
    if (!b) return null;
    if (child.text_key === SAYS.storage || child.text_key === SAYS.other_tab) {
      if (b[2] - trim < b[2] / 2) return null;
      b[2] -= trim;
    } else b[0] -= trim;
  }
  return { how: 'under', file: { ...laid, elements: [...elements, { ...banner, box }] } };
}

/** The notices' own moment of a file's screen under a trouble (PICK E), or null where they compose none of it. */
export function ownMoment(laid: LayoutFile, trouble: Banner): string | null {
  for (const ground of GROUNDS) if (ground === laid.screen_id) return noticeMoment(trouble, ground);
  return null;
}

/** A file as its binder left it, under the banner of a trouble from its composed form (the three ways above). */
export function standBanner(laid: LayoutFile, trouble: Banner, form: LayoutFile): Stood {
  if (laid.elements.some((el) => el.part === BANNER_PART)) return { how: 'own', file: laid };
  const own = ownMoment(laid, trouble);
  if (own !== null) return { how: 'none', file: laid, why: `the notices compose this screen under its banner themselves (their moment ${own}): its binder lays it` };
  const held = bannerIn(form);
  if (held === null) return { how: 'none', file: laid, why: 'the form holds no banner' };
  if (laid.screen_id === 'land_view') return landWarning(laid, held.banner);
  if (laid.elements.some(isDim)) return overPrompt(laid, held.banner);
  const finale = trouble === 'storage' && endingSaveBanner(laid, held.banner, held.gap);
  if (finale) return { how: 'under', file: finale };
  const stood = underHeader(laid, held.banner, held.gap);
  if (stood.how === 'none' && (laid.screen_id === 'loadout' || (laid.screen_id === 'upgrades' && trouble === 'storage'))) {
    return titleWarning(laid, held.banner, held.gap) ?? stood;
  }
  return stood;
}

/** The trouble whose banner has the changed state: the one that says the storage's line (the notices' `SAYS`). */
const CHANGES: Banner = 'storage';
/**
 * THE STORAGE BANNER IN ITS CHANGED STATE (exact rules l.131, H7: "If shared progress changed while blocked, do
 * not overwrite it automatically; offer export of temporary progress or return to the existing saved profile";
 * the lead's ruling sb47 of Dec 11, 2026, 1:06 AM MT, the keeper's rows O2851 with O2978: "The banner of rule BN
 * then reads the changed state: one sentence and two small buttons. The first is Export code ... The second is
 * the return to the existing saved profile ... Retry save is not offered in that state").
 * PICK (no form of that state is composed: the kit holds the storage banner with Retry save and Export code
 * alone): it is laid of the storage banner's own form, wherever a file holds it, as composed or as stood above: the
 * sentence takes the state's key in the sentence's own box; Export code, with its own box's size, takes the
 * first button's place; the return takes the box the first button had, ending where the second button ended.
 * The two buttons then hold the room the two held, in the ruling's order, with the gap between them as
 * composed, and no number is typed. A banner that holds no such sentence and two buttons is left as it is; the file given
 * is never changed.
 * NOT DONE HERE, said in the hand-in: the sentence's box and the banner's plate are as composed for the shorter
 * sentence, so the painter sets the state's sentence smaller wherever it is wider than that room (measured in
 * work/reports/scaffold_builder.md, Dec 11, 2026); the plate is not made taller (its height is the step a whole
 * view moves down by, and "only the parent can lay it truly").
 */
export function inChangedState(laid: LayoutFile): LayoutFile {
  const says = SAYS[CHANGES];
  const [first, second] = CHANGED_OFFERS;
  const gone = OFFERS[CHANGES].filter((offer) => !(CHANGED_OFFERS as readonly string[]).includes(offer));
  const turn = (el: LayoutElement): LayoutElement => {
    const kids = el.children;
    if (kids === undefined) return el;
    const stays = kids.find((k) => k.text_key === first), goes = kids.find((k) => k.text_key !== undefined && gone.includes(k.text_key));
    const [a, b] = [goes === undefined ? null : boxOf(goes), stays === undefined ? null : boxOf(stays)];
    if (el.part !== BANNER_PART || !kids.some((k) => k.text_key === says) || stays === undefined || goes === undefined || a === null || b === null) {
      const now = kids.map(turn);
      return now.some((k, i) => k !== kids[i]) ? { ...el, children: now } : el;
    }
    const exportNow: LayoutElement = { ...stays, box: [a[0], a[1], b[2], b[3]] };
    const returnNow: LayoutElement = { ...goes, name: second, text_key: second, box: [b[0] + b[2] - a[2], b[1] + b[3] - a[3], a[2], a[3]] };
    return { ...el, children: kids.flatMap((k) => (k === goes ? [exportNow, returnNow] : k === stays ? [] : [k.text_key === says ? { ...k, text_key: CHANGED_SAYS } : k])) };
  };
  const elements = laid.elements.map(turn);
  return elements.some((el, i) => el !== laid.elements[i]) ? { ...laid, elements } : laid;
}

/**
 * A screen as laid, under the banner the core names for it (`Core.banner`; null: none stands and the file is
 * answered as it is). `form` gives a composed file of the window's family and Text size by its screen and
 * moment, or null while it has not come: null is then answered, and the screen is not laid until it has (as for
 * a sibling's file, src/app/game.ts). `changed`: the storage banner stands in its changed state
 * (`Core.saveChanged`; `inChangedState`), in a file that holds its own as in one it is stood on here.
 */
export function underSaveBanner(laid: LayoutFile, trouble: Banner | null, form: (id: string, moment: string) => LayoutFile | null, changed = false): LayoutFile | null {
  if (trouble === null) return laid;
  const state = (file: LayoutFile): LayoutFile => {
    if (trouble !== CHANGES) return file;
    if (changed) return inChangedState(file);
    if (file.screen_id !== 'store') return file;
    // The wallet and Owned tiles already reflect the live purchase. Explain
    // its scope directly above Retry save and Export code, in either layout.
    return { ...file, elements: file.elements.map(el => el.part !== BANNER_PART || !el.children ? el : {
      ...el, children: el.children.map(k => k.text_key === SAYS.storage
        ? { ...k, text: 'Unsaved gear & gold work here' } : k),
    }) };
  };
  const from = bannerForm(trouble);
  if (from === null) return state(laid);
  // A file that holds its own, and a screen the notices compose themselves, ask for no form.
  if (laid.elements.some((el) => el.part === BANNER_PART) || ownMoment(laid, trouble) !== null) return state(laid);
  const held = form(from.id, from.moment);
  if (held && laid.screen_id === 'UI81') return state(mountWonWarning(laid, bannerIn(held)));
  return held === null ? null : state(standBanner(laid, trouble, held).file);
}
