// THE FIVE STATUS MARKS BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `status`): the
// sheet of Bleed, Burn, Chill, Rot and Shock over a foe (work/OWED.md O1755; the lead's ruling of Dec 6,
// 2026, 4:37 AM MT: the five status marks to the marks' painter; his order of Dec 5, 2026, 3:56 AM MT:
// "red first on a dev lay that hands the word by hand, a sheet each ... TO ME FIRST").
//
// NOTHING OF THE GAME IS CHANGED AND NOTHING IS WIRED: the scene lists no item for these five (src/scenes/
// level/kinds.ts, STATUS_MARKS: slowed, stunned, gold; frozen; rallied). This page's painter stands about
// the painter of each body of the state it is handed and, once that body has laid, lays the short row of
// the marks the body's own word names (the rules' `Enemy.shown`, src/sim/contract/types.ts, E14: the lay
// writes it by hand, as the weapons do in play) through the same sink: over that body and under every body
// listed after it. Where the game will list them is the lead's to rule; this is the page's own order.
//
// The row's foot stands over the ONE top of the body, the highest it is drawn as it walks and as it stands
// (restTop below, as the scene measures it for the health mark; status.ts, statusRowFootOver): the same in
// every step, so that the row does not hop with the stride. (Until MARKS 129 it stood on the box of the
// pictures laid in that step, WorldSink.laidBox: statusRowFoot.)
// A BODY THAT WEARS A HEALTH MARK (the scene's rule, read here: kinds.ts, FORMS_WITH_HEALTH and
// barAtTopShows; model.ts lists the health marks "over every body and under the rider") gets its row when
// its health mark is laid, the row's foot over the mark's top (field.ts, healthTopL): the row and the mark
// never lie on each other, and the row lies over every body as the mark does. In the game it is the scene
// that knows where a body's health mark stands: the page's stand-in for what the scene would say.
// A throw here never stops the picture: the body, or its health mark, is laid first and the row is caught.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { settingNumber } from '../../../data/index';
import { FORMS_WITH_HEALTH, barAtTopShows, blankItem, bodyLook } from '../../../scenes/level/kinds';
import { drawnTopOver } from '../../../scenes/level/measure';
import type { Enemy, State } from '../../../sim/contract/index';
import { ANY, lookFor, register, unregister } from '../../index';
import { healthTopL } from '../field';
import { STATUS_MARK, STATUS_PIP, layStatusRow, statusChipSizeL, statusMarkSizeL, statusRowFootOver, statusRowOf, statusRowStands, type StatusPipLook, type StatusPipWay, type StatusStacks } from '../status';
import { STATUS_ITEM, STATUS_ITEM_LOOKS, statusItemSizeL } from '../status-item';
import { barRowPlaces, layBarRow } from './status-bar';
import { layFoeRow } from './status-foe-row';
import { chaseRows, type ChaseRow } from './status-chase';
import { huddleRowSpan, statusHuddles, type HuddleRow } from './status-huddle';
import { statusStacksOf } from './status-lay';
import { layShadedRow } from './status-shaded';

let state: State | null = null;
/** The way the rows are laid: as built by code (status.ts, the look A), the offer with a shade and a light (dev/status-shaded.ts, dropped by the lead on Dec 7, 2026, 7:03 PM MT), or from the pictures (the look B), asked by name. */
export type StatusWay = 'built' | 'shaded' | 'picture';
let way: StatusWay = 'built';
/** `picture`: the row from the pictures (status.ts, layStatusRow with its word), where the page entered the cut (pack.ts, statusCut). */
/** The way Chill's stack pips are laid (status.ts, STATUS_PIP_WAYS), asked by name; `null`: none is laid, the rows as they were. */
let pips: StatusPipWay | null = null;
/** The look of those pips (status.ts, STATUS_PIP_LOOKS: the working one, or an offer for the pale ground, MARKS 136), asked by name. */
let pipLook: StatusPipLook = STATUS_PIP.look;
/** The offer of a chip's size under the stand-in's bar (dev/status-bar.ts, BAR_CHIPS); none: the plan's. */
let barChip: string | undefined;
/** Whether the offered dark strip is laid under the bar's row (dev/status-bar.ts, barStripBox), or its tone by name (BAR_STRIPS); not asked: none. */
let barStrip: boolean | string = false;
/** The share of the bar's breadth the stand-in's fill takes, handed by hand (dev/status-bar.ts, barOfWindow); none: the layout's. */
let barShare: number | undefined;
/** The way of the bar's row (dev/status-bar.ts, BAR_ROW_WAYS); none: the row as it is laid now. */
let barWay: string | undefined;
let barOrder: string | undefined;
/** Whether each mark of the bar's row stands a whole number of pixels from its place alone, and by which word (dev/status-bar.ts, `whole`; MARKS 153 and 154). */
let barWhole: boolean | string = false;
/** The way of the rows over the foes (dev/status-foe-row.ts, FOE_ROW_WAYS; MARKS 159, two offers); none: the game's own row. */
let foeWay: string | undefined;
/** Whether the rows of a huddle are laid as one row (dev/status-huddle.ts; MARKS 163, an offer); not asked: each body its own row. */
let huddle = false;
/** The size of a mark over a plain foe, the page's word (statusFoeSizeL below): `game`, `chip`, a word of FOE_SIZE_TIMES; none: the mark's own size. */
let foeSize: string | undefined;
/** A row with these stacks, written by hand (status-lay.ts), where pips are asked. */
const layRow = (sink: WorldSink, shown: readonly string[], x: number, foot: number, size: number, stacks: StatusStacks): number => (way === 'shaded' ? layShadedRow(sink, shown, x, foot, size)
  : foeWay !== undefined ? layFoeRow(sink, shown, x, foot, size, foeWay, way === 'picture', stacks, pips, pipLook)
  : pips === null ? layStatusRow(sink, shown, x, foot, size, 1, way === 'picture') : layStatusRow(sink, shown, x, foot, size, 1, way === 'picture', stacks, pips, pipLook));
/**
 * THE SIZES OF THE SHEET OF THE SIZE OVER A PLAIN FOE (MARKS 166; the lead's order of Dec 8, 2026, 10:53 AM MT:
 * "a plain foes mark at 16, 24 and 32 px"): the sheet's own, no number of the game: the chip's size (by name)
 * times this, fixed on the screen as the chip is. Over a plain foe alone (status-item.ts, STATUS_ITEM.whole).
 */
export const FOE_SIZE_TIMES: Readonly<Record<string, number>> = { 'chip-half-more': 1.5, 'chip-twice': 2 };
/**
 * THE SIZE OF A MARK OVER A BODY OF THIS FORM ON THIS PAGE, in L at this picture, by the page's word `plain`
 * (the page's `foeSize`; tests/world/marks/status-foe-size.test.ts holds it):
 *  - no word, or one the page does not know: the mark's own size (statusMarkSizeL: the plan's, with its floor),
 *    as every sheet before MARKS 163 was made;
 *  - `game`: THE GAME'S OWN RULE (status-item.ts, statusItemSizeL: since MARKS 169 over a plain foe the lesser
 *    of the mark's own and the greater of the chip's points and statusPlainSizePx pixels of the screen), by
 *    the point AND the pixel of the sink the page hands, so that the page and the game cannot part;
 *  - `chip` (MARKS 163; the lead's order of Dec 8, 2026, 6:57 AM MT: "the row at 16 pixels for plain foes"),
 *    over a plain foe alone: the chip's size of the HUD (status.ts, statusChipSizeL: `hud_status_chip_pt`, by
 *    name) where that is less than the mark's own. It WAS the game's rule from MARKS 165 to MARKS 166 and was
 *    laid by statusItemSizeL; the ruling of MARKS 167 moved the game's rule and with it this word, so that
 *    the sheet of MARKS 166 could not be made again as mailed (its first two sizes were one). MARKS 168: the
 *    word is the chip's again, by the chip's own name;
 *  - a word of FOE_SIZE_TIMES, over a plain foe alone: the chip's size times the sheet's own.
 */
export function statusFoeSizeL(sink: Pick<WorldSink, 'pointL' | 'pixelL'>, form: string, plain: string | undefined = foeSize): number {
  if (plain === 'game') return statusItemSizeL(sink, form);
  const mark = statusMarkSizeL(sink);
  if (plain === undefined || (STATUS_ITEM.whole as readonly string[]).includes(form)) return mark;
  const chip = statusChipSizeL(sink);
  if (plain === 'chip') return chip > 0 && chip < mark ? chip : mark;
  const times = FOE_SIZE_TIMES[plain];
  return times === undefined ? mark : chip * times;
}
/**
 * WHERE BETWEEN ITS LAST PLACE AND ITS PLACE THE PICTURE DRAWS A BODY (MARKS 164): the share the page draws
 * with (the scene places every body between its `prev` and its `pos` by it, model.ts, `list`). The rows of a
 * huddle are reckoned from where the bodies are DRAWN: with the rules' places for the others and the drawn
 * place for the body in hand, two bodies of a pack in motion would not agree on their huddle. 1: at `pos`,
 * as a HELD picture has them (there `prev` is `pos`, and the share changes nothing).
 */
let drawnAt = 1;
export function statusDrawnAt(share: number): void {
  drawnAt = Number.isFinite(share) ? Math.min(1, Math.max(0, share)) : 1;
}
/** Rows handed whole (MARKS 164, the least cure of a hop: dev/status-chase.ts, chaseEased): each is laid after its bearer where it says, and no other row over a body is laid. None: the page's own rows. */
let handedRows: readonly ChaseRow[] | null = null;
export function statusRowsHanded(rows: readonly ChaseRow[] | null): void {
  handedRows = rows;
}
let rows = 0;
let marks = 0;
const about = new Map<WorldPainter, WorldPainter>();
const put = new Set<WorldPainter>();
let health: WorldPainter | null = null;

/**
 * THE ONE TOP OF A BODY, in L over its place: the highest its painter draws it as it walks and as it stands,
 * over one second of the rules' clock, as the scene measures it for the health mark (src/scenes/level/
 * model.ts, restTopOf and REST_SPEEDS: the speed not known, which the bodies' painters draw as a walk, and
 * 0; measure.ts, drawnTopOver). The page's stand-in for what the scene would say: the row's foot stands over
 * this top in every step and does not hop with the stride (status.ts, statusRowFootOver).
 */
const REST_SPEEDS: readonly (number | undefined)[] = [undefined, 0];
const rests = new Map<string, { painter: WorldPainter; top: number }>();
const restBody = blankItem();
function restTop(painter: WorldPainter, look: string, form: string, r: number): number {
  const key = `${look}|${form}|${r}`;
  const kept = rests.get(key);
  if (kept && kept.painter === painter) return kept.top;
  restBody.kind = 'enemy';
  restBody.look = look;
  restBody.form = form as typeof restBody.form;
  restBody.size = r;
  let top = 0;
  const ticks = settingNumber('sim_step_hz');
  for (const speed of REST_SPEEDS) {
    restBody.speed = speed;
    for (let now = 0; now < ticks; now++) top = Math.max(top, drawnTopOver(painter, restBody, now, 0));
  }
  rests.set(key, { painter, top });
  return top;
}

/** Whether the scene lists a health mark for this body (its own rule, read: kinds.ts). */
function wearsMark(of: State, id: number, form: string): boolean {
  return (FORMS_WITH_HEALTH as readonly string[]).includes(form) && !barAtTopShows(of, id);
}
/** Where this body's row stands (status.ts, statusRowStands), by the scene's two rules, read. */
const rowStands = (of: State, id: number, form: string): ReturnType<typeof statusRowStands> => statusRowStands(barAtTopShows(of, id), wearsMark(of, id, form));

function count(laid: number): void {
  if (laid > 0) { rows++; marks += laid; }
}

/** The rows of huddles laid since the page was last told what to lay, by their bearer: the bodies of each, its words, its place and size in L, its edges across. */
export interface HuddleLaid { ids: readonly number[]; bearer: number; shown: readonly string[]; x: number; foot: number; size: number; x0: number; x1: number }
const huddled = new Map<number, HuddleLaid>();
/** The body's own painter, by the painter put about it. */
const plains = new Map<WorldPainter, WorldPainter>();
/**
 * The rows over the bodies of this state as each would be laid alone at this size (for the offer of the
 * huddle): every living body whose row stands over it and whose marks are of this size. The body being drawn
 * with the place of its item; the others where the rules have them (a HELD picture: the same).
 */
function rowsAlone(of: State, sink: Pick<WorldSink, 'pointL' | 'pixelL'>, size: number, it: WorldItem | null, painter: WorldPainter | null, plain: string | undefined = foeSize): HuddleRow[] {
  const rows: HuddleRow[] = [];
  for (const e of of.enemies as readonly Enemy[]) {
    if (!e.shown || statusRowOf(e.shown).length === 0 || rowStands(of, e.id, e.form) !== 'over-body' || statusFoeSizeL(sink, e.form, plain) !== size) continue;
    if (it !== null && painter !== null && e.id === it.id) {
      rows.push({ id: e.id, shown: e.shown, x: it.x, foot: statusRowFootOver(it.y, restTop(painter, it.look, it.form, it.size), size), stacks: statusStacksOf(e.id) });
      continue;
    }
    const look = bodyLook(e.body).id;
    const put = lookFor('enemy', look, e.form);
    if (put === null) continue;
    // Where the picture draws it: between its last place and its place, by the share the page draws with.
    const x = e.prev.x + (e.pos.x - e.prev.x) * drawnAt;
    const y = e.prev.y + (e.pos.y - e.prev.y) * drawnAt;
    rows.push({ id: e.id, shown: e.shown, x, foot: statusRowFootOver(y, restTop(plains.get(put) ?? put, look, e.form, e.radius), size), stacks: statusStacksOf(e.id) });
  }
  return rows;
}

/**
 * THE ROWS OVER THE BODIES OF THIS STATE AS THE PAGE LAYS THEM, BY CODE (MARKS 164, for a film's measures: no
 * picture is drawn for it): each body's own (`joined` false: as drawn now) or the rows of a huddle as one row
 * (`joined`: the offer, dev/status-huddle.ts), at the size the page lays a body's marks at (`plain`: the
 * offer of a size over a plain foe, as `foeSize`; none, the mark's own). Where each body is drawn (drawnAt).
 */
export function statusRowsLaid(of: State, sink: Pick<WorldSink, 'pointL' | 'pixelL'>, joined: boolean, plain?: string): ChaseRow[] {
  const sizes = new Set<number>();
  for (const e of of.enemies as readonly Enemy[]) if (e.shown && statusRowOf(e.shown).length > 0 && rowStands(of, e.id, e.form) === 'over-body') sizes.add(statusFoeSizeL(sink, e.form, plain));
  return [...sizes].flatMap((size) => chaseRows(rowsAlone(of, sink, size, null, null, plain), size, joined, way === 'picture', pipLook));
}

/** The painter put about a body's own: the body as built, then its row. */
function aboutBody(painter: WorldPainter): WorldPainter {
  const stands = about.get(painter);
  if (stands) return stands;
  const withRow = (it: WorldItem, sink: WorldSink): void => {
    painter(it, sink);
    if (state === null) return;
    try {
      const body = state.enemies.find((e) => e.id === it.id);
      if (!body || !body.shown || statusRowOf(body.shown).length === 0 || rowStands(state, body.id, body.form) !== 'over-body') return;
      if (handedRows !== null) {
        // Rows handed whole: those this body bears, where they say.
        for (const r of handedRows) if (r.bearer === body.id) count(layRow(sink, r.shown, r.x, r.foot, r.size, {}));
        return;
      }
      const size = statusFoeSizeL(sink, body.form);
      if (huddle) {
        // THE OFFER: the rows that would lie on each other as one row, drawn after the huddle's bearer.
        const pictured = way === 'picture' && sink.picture !== undefined;
        const mine = statusHuddles(rowsAlone(state, sink, size, it, painter), size, pictured, pipLook).find((h) => h.ids.includes(body.id));
        if (mine && mine.bearer === body.id) {
          count(layRow(sink, mine.shown, mine.x, mine.foot, size, mine.stacks));
          const span = huddleRowSpan(mine.shown, mine.x, size, pictured, pipLook);
          if (span !== null) huddled.set(mine.bearer, { ids: mine.ids, bearer: mine.bearer, shown: statusRowOf(mine.shown), x: mine.x, foot: mine.foot, size, x0: span.x0, x1: span.x1 });
        }
        return;
      }
      count(layRow(sink, body.shown, it.x, statusRowFootOver(it.y, restTop(painter, it.look, it.form, it.size), size), size, statusStacksOf(body.id)));
    } catch { /* a row that cannot be laid is left out: the picture stands */ }
  };
  // The seam's own word of a painter (src/contracts/world.ts, WorldPainter.dimInMark) is kept.
  const over: WorldPainter = painter.dimInMark ? Object.assign(withRow, { dimInMark: true as const }) : withRow;
  about.set(painter, over);
  plains.set(over, painter);
  put.add(over);
  return over;
}

/** The painter put about the health marks': the mark as built, then its body's row over its top. */
const overHealth: WorldPainter = (it, sink) => {
  if (health === null) return;
  health(it, sink);
  if (state === null) return;
  try {
    const body = state.enemies.find((e) => e.id === it.id);
    if (!body || !body.shown || statusRowOf(body.shown).length === 0) return;
    const size = statusMarkSizeL(sink);
    count(layRow(sink, body.shown, it.x, it.y - healthTopL(it.size) - size * STATUS_MARK.gap, size, statusStacksOf(body.id)));
  } catch { /* a row that cannot be laid is left out: the picture stands */ }
};

/**
 * The painter put about the knight's (MARKS 137): the knight as built, then, where a fight stands whose body
 * the bar at the top shows, the STAND-IN of that bar and the body's row under it (dev/status-bar.ts), laid
 * last so that it lies over the field as the HUD does. The knight is listed over every body and every health
 * mark (model.ts); what the scene lists over him (a shot, a number) would lie over the stand-in: the lay
 * `status` holds none. A fight of more bodies than one (BossFight.enemyIds): the first alone, the page's own.
 */
let knight: WorldPainter | null = null;
const overKnight: WorldPainter = (it, sink) => {
  if (knight === null) return;
  knight(it, sink);
  if (state === null || state.boss === null) return;
  try {
    const of = state;
    const body = of.enemies.find((e) => barAtTopShows(of, e.id));
    if (!body) return;
    const laid = layBarRow(sink, of.view, body.shown ?? [], pips === null ? {} : statusStacksOf(body.id), way === 'picture', pipLook, barChip, barStrip, barShare, barWay, barOrder, barWhole);
    if (laid.bar) bars++;
    count(laid.marks);
    // Where the row was laid, said back for a sheet (MARKS 152): each mark's place across in px of the picture, by barRowPlaces's own reckoning.
    places = barRowPlaces(sink, of.view, body.shown ?? [], barChip, barWay, way === 'picture', barOrder, pips === null ? {} : statusStacksOf(body.id), pipLook, barWhole).map((m) => ({ look: m.look, px: (sink.widthPx ?? 0) / 2 + (m.x - of.view.x) / (sink.pixelL ?? 1) }));
  } catch { /* a bar that cannot be laid is left out: the picture stands */ }
};
let bars = 0;
/** The places across of the row last laid under a bar: each mark's middle, in px of the picture. */
let places: { look: string; px: number }[] = [];

/** From now on lay the rows of this state's bodies (`null`: the game as built). To be called once the door was. */
export function statusOver(of: State | null, as: StatusWay = 'built', withPips: StatusPipWay | null = null, ofLook: StatusPipLook = STATUS_PIP.look, ofChip?: string, withStrip: boolean | string = false, atShare?: number, rowWay?: string, rowOrder?: string, rowWhole: boolean | string = false, rowOverFoe?: string, asHuddle = false, sizeOverPlain?: string): void {
  state = of;
  way = as;
  pips = withPips;
  pipLook = ofLook;
  barChip = ofChip;
  barStrip = withStrip === true || typeof withStrip === 'string' ? withStrip : false;
  barShare = atShare;
  barWay = rowWay;
  barOrder = rowOrder;
  barWhole = rowWhole;
  foeWay = rowOverFoe;
  huddle = asHuddle;
  handedRows = null;
  huddled.clear();
  foeSize = sizeOverPlain;
  if (of === null) return;
  // THIS PAGE LAYS THE ROWS BY HAND: the game's own rows of them (index.ts, STATUS_ROWS; MARKS 165) are taken
  // off the register, so that a scene that lists the item of a body's row lays no second row under the page's.
  for (const look of STATUS_ITEM_LOOKS) unregister('status', look, ANY);
  for (const e of of.enemies) {
    const look = bodyLook(e.body).id;
    const body = lookFor('enemy', look, e.form);
    if (body !== null && !put.has(body)) register('enemy', look, e.form, aboutBody(body));
  }
  const bar = lookFor('health', ANY, ANY);
  if (bar !== null && bar !== overHealth) {
    health = bar;
    register('health', ANY, ANY, overHealth);
  }
  // Asked of a state with a fight alone: a page that lays no bar wraps no knight (dev/rim-over.ts wraps him too).
  const rider = of.boss === null ? null : lookFor('rider', ANY, ANY);
  if (rider !== null && rider !== overKnight) {
    knight = rider;
    register('rider', ANY, ANY, overKnight);
  }
}

/** How many rows, and how many marks in them, the page laid since it began; and where the row under a bar was last laid. */
export const statusHanded = (): { rows: number; marks: number; bars: number; places: { look: string; px: number }[]; huddles: HuddleLaid[] } => ({ rows, marks, bars, places, huddles: [...huddled.values()] });
