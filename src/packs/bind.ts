// The binder of the pack pages: it lays a view of the model (src/packs/view.ts) over a copy of a composed
// layout (src/packs/layouts/), element by element, by the element's name. The composed files hold the
// sample packs; the binder puts the list's own packs in their places and gives each control its id.
// It types no measure: every box is a box of a composed file, or is counted from boxes of one.
import type { PackDoor, PackNotice } from '../app/doorways/pack-pages';
import styles from '../data/ui/styles.json';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import type { Family } from '../ui/window-rule';
import { nameOf } from '../ui/words';
import { loadPackLayout } from './layouts';
import { kindKey } from './list';
import type { Pack } from './list';
import { CONTROL } from './view';
import type { CardPlace, ListView, PageView } from './view';

/** A layout element with the fields of the composed files that the type of src/ui/layouts.ts does not name. */
type El = LayoutElement & { content_h?: number; focus?: boolean; children?: El[] };
type Box = [number, number, number, number];

const clone = <T>(value: T): T => structuredClone(value);
function* each(elements: El[]): Generator<El> {
  for (const el of elements) { yield el; if (el.children) yield* each(el.children); }
}
const named = (elements: El[], name: string): El | null => { for (const el of each(elements)) if (el.name === name) return el; return null; };
const boxOf = (el: El): Box => el.box as Box;
function setText(el: El | null, text: string): void {
  if (el === null) return;
  delete el.text_key; delete el.name_id; delete el.vars;
  el.text = text;
}

/** A pack's one painting at the size a composed element shows it: the element's own size mark is kept (`LA1_1280.webp` for `LA1.webp`). */
function pictureAt(sample: string | undefined, picture: string): string {
  const size = /(_\d+)\.\w+$/.exec(sample ?? '')?.[1] ?? '';
  return picture.replace(/(\.\w+)$/, `${size}$1`);
}

/**
 * A band of the dim inside a page (the ground under the word SAMPLE): the composed files write it as `dim`
 * with a box of its own, and the composer of src/ui/compose.ts lays every `dim` over the whole window and
 * takes the controls under it as covered. Until that composer knows a band, the band is given the dim's own
 * colour of the styles as its fill, in its own box.
 */
export function bands(elements: LayoutElement[]): void {
  const top = new Set(elements);
  for (const el of each(elements as El[])) {
    if (top.has(el) || typeof el.dim !== 'string') continue;
    const row = (styles as unknown as Record<string, { color?: string } | undefined>)[`dim_layer_${el.dim}`];
    if (row?.color === undefined) continue;
    el.fill = row.color;
    delete el.dim;
  }
}

// ---------- the list ----------

const LIST = 'packs';
const OWNED_KEY = 'menu.packs.owned';
const ANSWER_MOMENT: Readonly<Record<string, string>> = {
  'menu.packs.restored': 'restore_restored',
  'menu.packs.restore_none': 'restore_none',
  'menu.packs.restore_failed': 'restore_failed',
};

/**
 * The composed moment the list is laid over. PICK (PACKS.md l.143 state 2, l.184 the answer's line): where
 * two stand together the order is: the store not reached, then a restore's answer, then prices not read.
 */
export function listBase(view: ListView): string {
  if (view.unreachable) return 'store_not_reached';
  if (view.restoreAnswer !== null) return ANSWER_MOMENT[view.restoreAnswer]!;
  if (view.cards.some((c) => c.place.kind === 'waiting')) return 'prices_not_read';
  return 'three_packs';
}

const PLACE = 'price place ';
const CARD = 'card pack ';
const looks = (el: El, kind: CardPlace['kind']): boolean =>
  kind === 'owned' ? el.text_key === OWNED_KEY : kind === 'waiting' ? el.part !== undefined : kind === 'price' ? el.text !== undefined && el.text_key === undefined : false;

/** A place of the look asked, with where it sits from its card's right and lower edge: from this file, or from the moment that shows the look. */
async function placeDonor(kids: El[], kind: CardPlace['kind'], family: Family, textPct: number): Promise<{ el: El; right: number; bottom: number } | null> {
  const from = (list: El[]): { el: El; right: number; bottom: number } | null => {
    for (const el of list) {
      if (!el.name.startsWith(PLACE) || !looks(el, kind)) continue;
      const card = list.find((c) => c.name === CARD + el.name.slice(PLACE.length));
      if (!card) continue;
      const [x, y, w, h] = boxOf(el);
      const [cx, cy, cw, ch] = boxOf(card);
      return { el, right: x + w - (cx + cw), bottom: y + h - (cy + ch) };
    }
    return null;
  };
  const here = from(kids);
  if (here !== null) return here;
  const file = await loadPackLayout(LIST, kind === 'waiting' ? 'prices_not_read' : 'three_packs', family, textPct);
  return from((named(file.elements as El[], LIST)?.children ?? []) as El[]);
}

/** The list, laid: a card for each pack in the list's order, each with its one place. */
export async function bindList(view: ListView, family: Family, textPct: number): Promise<LayoutFile> {
  const file = clone(await loadPackLayout(LIST, listBase(view), family, textPct));
  const top = file.elements as El[];
  const list = named(top, LIST)!;
  const kids = list.children ?? [];
  const slots = kids.filter((el) => el.name.startsWith(CARD)).map((el) => el.name.slice(CARD.length));
  if (view.cards.length > slots.length) throw new Error(`The pack list holds ${view.cards.length} packs and the composed list shows ${slots.length} cards: a layout for more is not composed.`);

  for (const [i, slot] of slots.entries()) {
    const of = (what: string): El | null => kids.find((el) => el.name === `${what} ${slot}`) ?? null;
    const card = of('card pack')!;
    const shown = view.cards[i];
    if (shown === undefined) { for (const el of kids) if (el.name.endsWith(` ${slot}`)) el.hidden = true; continue; }
    const { pack, place } = shown;
    card.control = CONTROL.card(pack.id);
    const picture = of('pack picture');
    if (picture) picture.picture = pictureAt(picture.picture, pack.picture);
    for (const mark of [of('sample band'), of('sample word')]) if (mark && pack.sample !== true) mark.hidden = true;
    setText(of('pack name'), pack.name);
    setText(of('pack line'), pack.line);

    let at = of('price place');
    if (place.kind === 'none') { if (at) at.hidden = true; continue; }
    if (at === null || !looks(at, place.kind)) {
      const donor = await placeDonor(kids, place.kind, family, textPct);
      if (donor === null) throw new Error(`No composed list shows a card's place as "${place.kind}" for ${family} at text size ${textPct}%.`);
      const [, , w, h] = boxOf(donor.el);
      const [cx, cy, cw, ch] = boxOf(card);
      const made = { ...clone(donor.el), name: PLACE + slot, box: [cx + cw + donor.right - w, cy + ch + donor.bottom - h, w, h] };
      if (at === null) kids.splice(kids.indexOf(of('pack line') ?? card) + 1, 0, made);
      else kids[kids.indexOf(at)] = made;
      at = made;
    }
    // The price is the store's string, whole and unchanged (PACKS.md section 4).
    if (place.kind === 'price') at.text = place.price;
  }
  if (view.cards.length < slots.length) {
    const cards = kids.filter((el) => el.name.startsWith(CARD) && el.hidden !== true);
    const margin = Math.min(...kids.filter((el) => el.name.startsWith(CARD)).map((el) => boxOf(el)[1]));
    const bottom = Math.max(0, ...cards.map((el) => boxOf(el)[1] + boxOf(el)[3]));
    list.content_h = Math.max(boxOf(list)[3], bottom + margin);
  }

  const restore = named(top, 'restore purchases');
  if (restore) { restore.control = CONTROL.restore; if (view.restoring) restore.off = true; }
  const again = named(top, 'try again');
  if (again) again.control = CONTROL.tryAgain;
  const back = named(top, 'Back');
  if (back) back.control = CONTROL.back;

  // The store is not reached and a restore answered: the answer's line is the answer's own moment's, and the
  // list ends where that moment's list ends (at the larger Text sizes the failed answer takes a row of its own).
  if (view.restoreAnswer !== null && named(top, 'restore answer') === null) {
    const other = await loadPackLayout(LIST, ANSWER_MOMENT[view.restoreAnswer]!, family, textPct);
    const answer = named(other.elements as El[], 'restore answer');
    const theirs = named(other.elements as El[], LIST);
    if (answer && theirs) {
      top.splice(top.indexOf(restore ?? list) + 1, 0, clone(answer));
      const [x, y, w, h] = boxOf(list);
      const end = Math.min(y + h, boxOf(theirs)[1] + boxOf(theirs)[3]);
      list.box = [x, y, w, end - y];
    }
  }
  bands(top);
  return file;
}

// ---------- a pack's page ----------

const PAGE = 'pack_page';
const ACTION_MOMENT: Readonly<Record<PageView['action']['kind'], string>> = {
  waiting: 's01_price_not_read',
  try_again: 's02_store_not_reached',
  payments_off: 's03_purchases_off',
  pressed: 's04_pressed',
  owned: 's05_bought',
  price: 's06_cancelled',
  pending: 's08_waiting_approval',
};
/** The notice's plate, by its words' key: its name in the composed files, and the moment that shows it. */
const NOTICE: Readonly<Record<string, { name: string; moment: string }>> = {
  'menu.packs.added': { name: 'notice added', moment: 's05_bought' },
  'menu.packs.failed': { name: 'notice failed', moment: 's07_failed' },
  'menu.packs.waiting': { name: 'notice waiting', moment: 's08_waiting_approval' },
  'menu.packs.removed': { name: 'notice removed', moment: 's10_refunded' },
};
const SHEET = "PLACEHOLDER THE STORE'S OWN SHEET";

/**
 * The composed moment a pack's page is laid over: the one that shows its action place, and where the price
 * stands under a notice, the moment composed with that notice (at the larger Text sizes the sideways phone
 * gives the notice the picture's room).
 */
export function pageBase(view: PageView): string {
  const withNotice = view.notice === null ? undefined : NOTICE[view.notice.key]?.moment;
  if (view.action.kind === 'price' && withNotice !== undefined && withNotice !== ACTION_MOMENT.owned && withNotice !== ACTION_MOMENT.pending) return withNotice;
  return ACTION_MOMENT[view.action.kind];
}

const thingOf = (tile: El): string | undefined => tile.children?.find((c) => c.name_id !== undefined)?.name_id;
const uniq = (values: number[]): number[] => [...new Set(values)].sort((a, b) => a - b);

/** A tile of the composed page, made over for a thing: the sample's own boxes and looks, the thing's picture, name and kind. */
function tileFor(sample: El, thing: string, x: number, y: number): El {
  const was = thingOf(sample)!;
  const shown = nameOf(was);
  const tile = clone(sample);
  const [, , w, h] = boxOf(tile);
  tile.name = `tile ${nameOf(thing)}`;
  tile.box = [x, y, w, h];
  tile.control = CONTROL.thing(thing);
  delete tile.focus;
  for (const child of tile.children ?? []) {
    child.name = child.name.replace(shown, nameOf(thing));
    if (child.picture !== undefined) child.picture = child.picture.replace(was, thing);
    if (child.name_id !== undefined) child.name_id = thing;
    if (child.text_key !== undefined) child.text_key = kindKey(thing) ?? child.text_key;
  }
  return tile;
}

function bindThings(top: El[], pack: Pack, selected: number): void {
  const contents = named(top, 'contents');
  const samples = contents?.children ?? [];
  if (!contents || samples.length === 0) return;
  // The tile of the thing in focus wears the gold rim where the composed page shows one; the others are plain.
  const chosen = samples.find((t) => t.children?.some((c) => c.name.endsWith(' gold rim'))) ?? null;
  const plain = samples.find((t) => t !== chosen) ?? chosen!;
  const xs = uniq(samples.map((t) => boxOf(t)[0]));
  const ys = uniq(samples.map((t) => boxOf(t)[1]));
  const [, , w, h] = boxOf(plain);
  const gap = xs.length > 1 ? xs[1]! - xs[0]! - w : xs[0]!;
  const rowStep = ys.length > 1 ? ys[1]! - ys[0]! : h + gap;
  // A tile is made over from the composed tile of its own place where the page has one (the composed tiles
  // differ by the half of a unit in their inner boxes), else from the first plain one.
  const sampleAt = (i: number): El => {
    if (i === selected && chosen !== null) return chosen;
    const own = samples[i];
    return own !== undefined && own !== chosen ? own : plain;
  };
  contents.children = pack.gives.map((thing, i) => tileFor(sampleAt(i), thing, xs[i % xs.length]!, ys[0]! + Math.floor(i / xs.length) * rowStep));
  // The list's own height: the composed one, longer or shorter by the rows this pack has more or fewer.
  const rows = Math.ceil(pack.gives.length / xs.length);
  const composed = contents.content_h ?? boxOf(contents)[3];
  contents.content_h = Math.max(boxOf(contents)[3], composed + (rows - ys.length) * rowStep);

  // The thing in focus, beside the tiles where the shape has the room. Its picture is the tile's until the
  // Store's own preview stands (PACKS.md section 5, "by the Store's own preview, where its kind has one").
  const thing = pack.gives[selected] ?? pack.gives[0];
  if (thing === undefined) return;
  for (const el of top) {
    if (!el.name.startsWith('preview art ')) continue;
    const was = el.name.slice('preview art '.length);
    el.name = `preview art ${thing}`;
    if (el.picture !== undefined) el.picture = el.picture.replace(was, thing);
  }
  const line1 = named(top, 'the thing selected 1');
  if (line1) line1.name_id = thing;
  const line2 = named(top, 'the thing selected 2');
  if (line2) line2.text_key = kindKey(thing) ?? line2.text_key;
}

async function bindNotice(top: El[], notice: PackNotice | null, family: Family, textPct: number): Promise<void> {
  const want = notice === null ? null : NOTICE[notice.key] ?? null;
  for (const el of [...top]) if (el.name.startsWith('notice ') && el.name !== want?.name) top.splice(top.indexOf(el), 1);
  if (notice === null || want === null) return;
  let plate = named(top, want.name);
  if (plate === null) {
    const donor = named((await loadPackLayout(PAGE, want.moment, family, textPct)).elements as El[], want.name);
    if (donor === null) return;
    plate = clone(donor);
    // Under the store's sheet, where one lies over the page.
    const dim = named(top, 'dim layer');
    top.splice(dim ? top.indexOf(dim) : top.length, 0, plate);
  }
  for (const el of each([plate])) if (el.text_key === notice.key && Object.keys(notice.vars).length > 0) el.vars = { ...notice.vars };
}

/** The composed pages that show another pack than Sample Pack A: the owned sample of two things, and the long one. */
const OTHER_PACKS = ['s09_already_owned', 'long_pack'] as const;
/** The parts of a page that are the pack's own, by the first words of their names: their boxes follow the pack's things. */
const PACK_PARTS = ['contents', 'preview ring', 'preview art ', 'the thing selected 1', 'the thing selected 2', 'pack picture', 'sample band', 'sample word', 'pack name', 'pack line', 'card the pack', 'head IN THIS PACK'] as const;
const thingsOn = (top: El[]): (string | undefined)[] => (named(top, 'contents')?.children ?? []).map(thingOf);
const sameThings = (a: readonly (string | undefined)[], b: readonly string[]): boolean => a.length === b.length && a.every((t, i) => t === b[i]);

/**
 * The composed page whose boxes a pack's own parts are laid over, where it is not the page the action stands
 * on. PICK (PACKS.md section 5; game-plan/SCREENS-menus.md, LR517: the composer gives the tiles the height
 * their names ask, the list the rows in view and the preview the rest, so the boxes differ from pack to
 * pack): a pack is laid over the composed page that shows its own things in its own order; a pack no composed
 * page shows is laid over the long sample's page when it gives more things than Sample Pack A's page holds,
 * and over Sample Pack A's otherwise. The binder measures no words: a pack whose names ask another tile than
 * its page's keeps that page's tile until the composer lays it.
 */
async function packPartsFor(pack: Pack, top: El[], family: Family, textPct: number): Promise<El[] | null> {
  const here = thingsOn(top);
  if (sameThings(here, pack.gives)) return null;
  let longer: El[] | null = null;
  for (const moment of OTHER_PACKS) {
    const other = (await loadPackLayout(PAGE, moment, family, textPct)).elements as El[];
    const things = thingsOn(other);
    if (sameThings(things, pack.gives)) return clone(other);
    if (longer === null && pack.gives.length > here.length && things.length > here.length) longer = other;
  }
  return longer === null ? null : clone(longer);
}

/** The pack's own parts of one composed page, put in the place of the same parts of another. */
function graftPackParts(top: El[], from: El[]): void {
  for (const part of PACK_PARTS) {
    const mine = top.filter((el) => el.name.startsWith(part));
    const theirs = from.filter((el) => el.name.startsWith(part));
    if (mine.length === 0 || mine.length !== theirs.length) continue;
    mine.forEach((el, i) => { top[top.indexOf(el)] = theirs[i]!; });
  }
}

/** The composed pages of a preview and of the keys: a thing tapped, a thing in focus, the page opened with keys or a controller. */
const ARRANGED = { tapped: 'thing_tapped', focus: 'thing_in_focus', keys: 'opened_with_controller' } as const;
const PREVIEW_ART = 'preview art ';
/** What stands with a look on its plinth and not with a weapon in its medallion. */
const OF_THE_PLINTH = ['plinth', 'Turn left', 'Turn right', 'turn cap '] as const;
const TURN: Readonly<Record<string, string>> = { 'Turn left': CONTROL.turnLeft, 'Turn right': CONTROL.turnRight };
const WEAPON = 'menu.packs.kind_weapon';

/**
 * The composed page a pack's page is laid over when a preview or the keys ask another than the action's own,
 * or null. PICK (PACKS.md section 5, "The thing in focus is shown by the Store's own preview, where its kind
 * has one"; the composed pages' PROPOSAL of the preview: "the medallion for a weapon, the figure on its
 * turning plinth for a look"): a weapon stands in the medallion and every other kind on the plinth, for the
 * composed pages show a weapon and an armour and the Store's own screen is not laid yet. PICK (the same
 * PROPOSAL, "a thing tapped or focused is shown by the Store's preview in the picture's own box"): no composed
 * page shows a notice with a preview or with the keys' legend, so while a notice stands the page is laid as
 * its action's own page.
 */
function arranged(view: PageView, rest: El[]): string | null {
  if (view.notice !== null) return null;
  const room = rest.some((el) => el.name.startsWith(PREVIEW_ART)); // the iPad and the computer: the preview stands always
  const thing = view.pack.gives[view.selected];
  const look = thing !== undefined && kindKey(thing) !== WEAPON;
  const preview = room ? look : view.shown && thing !== undefined;
  if (view.focus !== null) return preview ? ARRANGED.focus : ARRANGED.keys;
  return preview ? ARRANGED.tapped : null;
}

/**
 * The action's place of one composed page, put on another: what the action's own page (`rest`) holds that the
 * plain price page does not is laid in, moved as the price button moved, and what it lacks is taken out.
 * The dim, the store's sheet and a notice are not of the action's place and stay where they were composed.
 */
function actionOnto(top: El[], rest: El[], plain: El[]): void {
  const names = (els: El[]): Set<string> => new Set(els.map((el) => el.name));
  const [inRest, inPlain] = [names(rest), names(plain)];
  const was = plain.find((el) => el.name === 'price');
  const now = top.find((el) => el.name === 'price');
  if (!was || !now) return;
  const [dx, dy] = [boxOf(now)[0] - boxOf(was)[0], boxOf(now)[1] - boxOf(was)[1]];
  const stays = (el: El): boolean => el.name === 'dim layer' || el.name === SHEET || el.name.startsWith('notice ');
  const at = top.indexOf(now);
  const added = rest.filter((el) => !inPlain.has(el.name)).map((el) => {
    const copy = clone(el);
    if (!stays(el)) { const [x, y, w, h] = boxOf(el); copy.box = [x + dx, y + dy, w, h]; }
    return copy;
  });
  top.splice(at + 1, 0, ...added);
  for (const el of [...top]) if (inPlain.has(el.name) && !inRest.has(el.name)) top.splice(top.indexOf(el), 1);
}

/**
 * A pack's page, laid: the composed page of the action that stands, with the pack's own parts on the boxes
 * of the composed page that shows this pack (`packPartsFor`), its tiles on that page's grid. Where a preview
 * or the keys ask it, the composed page of that moment with the action's place laid on it (`arranged`).
 */
export async function bindPage(view: PageView, family: Family, textPct: number, sheetStandIn: boolean): Promise<LayoutFile> {
  const { pack, action } = view;
  const base = pageBase(view);
  let file = clone(await loadPackLayout(PAGE, base, family, textPct));
  let top = file.elements as El[];
  const moment = arranged(view, top);
  if (moment === null) {
    const parts = await packPartsFor(pack, top, family, textPct);
    if (parts !== null) graftPackParts(top, parts);
  } else {
    // PICK (the same lines): the three composed pages of a preview and of the keys show Sample Pack A alone,
    // so every pack is laid on their boxes, its tiles on their grid.
    const rest = top;
    file = clone(await loadPackLayout(PAGE, moment, family, textPct));
    top = file.elements as El[];
    if (base !== ACTION_MOMENT.price) actionOnto(top, rest, (await loadPackLayout(PAGE, ACTION_MOMENT.price, family, textPct)).elements as El[]);
    const thing = pack.gives[view.selected];
    // A weapon's medallion does not turn: on a page composed with the plinth, the plinth and its turns leave.
    if (thing !== undefined && kindKey(thing) === WEAPON) {
      for (const el of [...top]) if (OF_THE_PLINTH.some((n) => el.name.startsWith(n))) top.splice(top.indexOf(el), 1);
    }
    for (const el of top) { const turn = TURN[el.name]; if (turn !== undefined) el.control = turn; }
  }

  const frame = named(top, 'card the pack');
  if (frame) frame.control = CONTROL.frame;
  for (const el of top) {
    if (el.name.startsWith('pack picture')) el.picture = pictureAt(el.picture, pack.picture);
    if ((el.name.startsWith('sample band') || el.name.startsWith('sample word')) && pack.sample !== true) el.hidden = true;
  }
  setText(named(top, 'pack name'), pack.name);
  setText(named(top, 'pack line'), pack.line);
  const back = named(top, 'Back');
  if (back) back.control = CONTROL.back;

  if (action.kind === 'price') {
    const price = named(top, 'price')!;
    price.text = action.price; // the store's string, whole and alone on the button
    price.control = CONTROL.buy;
  } else if (action.kind === 'payments_off') {
    const price = named(top, 'price, purchases off')!;
    price.text = action.price;
    price.control = CONTROL.buy;
    price.off = true;
  } else if (action.kind === 'try_again') {
    named(top, 'try again')!.control = CONTROL.tryAgain;
  } else if (action.kind === 'pressed' && !sheetStandIn) {
    const sheet = named(top, SHEET);
    if (sheet) sheet.hidden = true;
  }

  bindThings(top, pack, view.selected);
  await bindNotice(top, view.notice, family, textPct);
  // The focus, with keys or a controller: on the one control it stands on.
  for (const el of each(top)) {
    delete el.focus;
    if (view.focus !== null && el.control === view.focus) el.focus = true;
  }
  bands(top);
  return file;
}

/** Where the composed page puts the first focus when it is opened with keys or a controller: the pack's frame, or the first thing. */
export async function firstFocus(family: Family, textPct: number): Promise<string> {
  const file = await loadPackLayout(PAGE, 'opened_with_controller', family, textPct);
  for (const el of each(file.elements as El[])) if (el.focus === true) return el.name === 'card the pack' ? CONTROL.frame : 'thing';
  return CONTROL.frame;
}

// ---------- the door on Main ----------

const DOOR = 'door PACKS';
/** The door on a composed Main with four doors: its icon (kit/addenda/006, rule 1), and disabled in the read-only second tab. */
export function bindDoor(elements: LayoutElement[], door: PackDoor): void {
  const el = named(elements as El[], DOOR);
  if (el === null) return;
  el.icon = door.icon;
  el.control = door.textKey;
  if (!door.enabled) el.off = true;
}
