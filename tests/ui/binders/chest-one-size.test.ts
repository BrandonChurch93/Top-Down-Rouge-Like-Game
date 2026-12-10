// ONE CHEST, ONE SIZE (the lead's ruling of Dec 6, 2026, 2:52 AM MT, on the sixth reader's O1496: "ONE CHEST,
// ONE SIZE: the open chest's body is drawn at the closed chest's width in every window, its base where the
// closed one's stood, the lid rising above it; the buttons stand clear under its foot by the kit's own gap;
// ... nothing is laid over it"; as he ruled it on the sheet of the three ways, 4:31 AM MT: way B, "the landing
// size kept, the cards over the open top, the buttons clear by the pair's gap", and (i) for the upright phone
// with three items: a file that holds no chest draws none).
//
// READ: the composed files give the chest a box of its own in every moment (the computer's: 430 wide as it
// lands, 301 under a peak of one, 344 under a summary of one), and the painter lays the kit's piece whole in
// that box, as large as the box holds (src/ui/compose.ts `standInPart`; src/ui/kit-register.ts `lay`). The
// kit's two pieces, closed and open, are painted on one canvas width, the body at one scale and one place of
// it (tests/world/kit/ui_kit.offered.test.ts: "the two chests are of one width ... the body at one scale and
// one place, the foot on the foot, the open one taller by its lid"), and each is made smaller once, whole, to
// its own widest draw (the register's `trimmed`): two boxes of ONE WIDTH, each of its piece's own shape, are
// therefore one chest, the lid rising over the body.
//
//   1. ONE WIDTH, ONE PLACE: on every file of a chest's show that draws the chest, its box is as wide as the
//      landing's and stands where the landing's stands across, the landing's as wide as its file has it; the
//      box is of its piece's own shape, so the painter draws the piece as wide as the box.
//   2. ONE FOOT: the chests of one window at one Text size stand on one foot line, from the landing to COLLECT
//      and whatever the chest holds; a button under the chest stands the pair's gap clear of that line or
//      further (the gap the same family's composed pair of Redraw and COLLECT keeps).
//   3. IT LEAVES ONCE (research/round7/compose/look/chest/RULES.md l.125, rule 21: "The opened chest is drawn
//      whole and clear, or not at all ...: it is never drawn half hidden"; the ruling's way B lets the cards lie
//      over the open top; the lead's ruling of Dec 6, 2026, 8:38 AM MT, which changes his of 7:23 and 8:25 AM:
//      "(1) THE LANDING AND THE OPENING ALWAYS DRAW THE CHEST; no rule takes it off a file on which no card
//      covers it. (2) THE RULE READS FORWARD ONLY: from the first file of a showing on which the cards cover
//      MORE than half of the chest, it is drawn no more in that showing; it leaves once and does not come
//      back"). A showing is a chest from its landing to the summary the flow names for it (src/ui/flow.ts
//      `runScreen`), its files in the order the show plays them (addendum 030, rule 5). The chest is drawn on
//      every file that holds one before the first on which more than the half of its box lies under what is
//      drawn after it with words of the text table (a card, the note, the gold, a button), or which holds no
//      chest; from that file on it is drawn on none. A stand-in for a painting says words of its own and
//      none of the table.
//   4. UNDER THE CARDS, AND NONE ADDED: the chest is drawn before every card of its file; a file that holds no
//      chest is given none (the ruling's (i)).
// THE PEAK IS RULED ANEW (the lead's ruling of Dec 9, 2026, 10:08 AM MT, s2l (5), which turns the two above for
// the peak: "Landing and opening keep the landing size. At the peak the chest stands by the files own box, and
// none where the file holds none"): clauses 1 and 2 hold every file of a showing but its peak; the peak is held
// by tests/ui/binders/chest-peak-own-box.test.ts (its file's box, whole and clear, or not drawn). Clause 3 reads
// the peak as before: nothing covers a chest in its file's box, so the half and the whole say the same there.
// No number of the game is typed: the counts are the data's, the sizes the kit's register's and the files'.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, settings } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestOverlay, ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { find } from '../../../src/ui/bind';
import { KEY_COLLECT, KEY_REDRAW, bind, chestOf, rewardRows, showMoment, summaryMoment } from '../../../src/ui/binders/chest';
import type { ShowPart } from '../../../src/ui/binders/chest';
import { standInPart } from '../../../src/ui/compose';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried } from './g2-kit';
import type { Carried } from './g2-kit';

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';
const HALF = FIRST / (FIRST + FIRST);
/** A share as a percentage, for the printed line. */
const PERCENT = 100;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
const KEY_SKIP = 'run.chest.skip';
/** The parts of the show before its peak, and its moments a file is carried for. */
const BEFORE_PEAK: readonly ShowPart[] = ['lands', 'lid', 'rise', 'lock', 'calm'];
const LANDS: ShowPart = 'lands';
const LID: ShowPart = 'lid';
/** The summary of a chest of the most places, and the file whose foot holds the pair of Redraw and COLLECT. */
const SUMMARY_MOST = 'chest_war_chest';
const PAIR_FILE = 'chest_summary_redraw_1';

type RankCard = { weaponId: string; rank: number };
/** The counts of places a chest may hold, by the data, rising. */
const counts = (): number[] => Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);
/** As many ranks the data can pay as asked, each of another item: the weapons' rank cards in the data's order. */
function ranks(n: number): { item: DataId; rank: number }[] {
  const out: { item: DataId; rank: number }[] = [];
  for (const card of Object.values(rankCards as unknown as Record<string, RankCard>)) {
    if (out.length < n && !out.some((o) => o.item === card.weaponId)) out.push({ item: card.weaponId, rank: card.rank });
  }
  return out;
}
/** A first ride whose first tick drops a chest under the rider: the rules open it, and its show stands. */
function opened(): Sim {
  const base = buildModules();
  const modules: Modules = {
    ...base,
    enemies: { ...base.enemies, init() {}, move(state, ctx) { if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); } },
  };
  const sim = createSim(firstRideStart(), SEED, 'computer', modules);
  while (sim.state.run.overlay === null) sim.step([]);
  return sim;
}
/** That chest as a chest of `n` places, each a rank of another item. */
function chestOfCount(sim: Sim, n: number): { state: State; overlay: ChestOverlay } {
  const state = structuredClone(sim.state);
  const overlay = chestOf(state)!;
  const pattern = overlay.places.find((p) => p.kind === 'rank')!;
  overlay.count = n;
  overlay.places = ranks(n).map((r): ChestPlace => ({ ...pattern, item: r.item, rank: r.rank }));
  return { state, overlay };
}

/** The ways a chest comes to its summary: Redraw not bought; bought with a charge that can be spent; bought and spent; a place that pays gold. */
const [NOT_BOUGHT, CHARGED, SPENT, PAYS_GOLD] = ['Redraw not bought', 'Redraw to hand', 'Redraw spent', 'a place pays gold'] as const;
const WAYS = [NOT_BOUGHT, CHARGED, SPENT, PAYS_GOLD] as const;
const SUMMARY: ChestOverlay['stage'] = 'summary';
/** The state of a chest that comes to its summary that way (src/ui/binders/chest.ts `redrawDim`, `summaryForm`). */
function endsOn(state: State, overlay: ChestOverlay, way: (typeof WAYS)[number]): void {
  if (way === CHARGED || way === SPENT) state.meta.start.purchases.chestRedraw = true;
  state.charges.redraw = way === CHARGED ? FIRST : 0;
  if (way === CHARGED) {
    // Redraw can be pressed with two items that can take a rank: a second weapon beside the first, of another item.
    const held = state.build.weapons[0]!;
    const other = ranks(counts().length).find((r) => r.item !== held.item)!;
    state.build.weapons.push({ ...structuredClone(held), item: other.item });
  }
  if (way === PAYS_GOLD) overlay.places[0] = { ...overlay.places[0]!, kind: 'gold' };
}

const box = (el: LayoutElement): number[] => el.box ?? [0, 0, 0, 0];
const bottom = (el: LayoutElement): number => box(el)[Y]! + box(el)[H]!;
const right = (el: LayoutElement): number => box(el)[X]! + box(el)[W]!;
const across = (a: LayoutElement, b: LayoutElement): boolean => box(a)[X]! < right(b) - NEAR && box(b)[X]! < right(a) - NEAR;
const isCut = (part: string): boolean => COMMITTED.parts[part] !== undefined;
/** The chests of a file: what stands at its top with a picture that stands in for a piece the kit has cut. */
const chestsOf = (elements: LayoutElement[]): { el: LayoutElement; part: string }[] =>
  elements.flatMap((el) => { const part = el.pin === undefined && el.part === undefined ? standInPart(el.picture, isCut) : undefined; return part === undefined ? [] : [{ el, part }]; });
const hasTableWords = (el: LayoutElement): boolean => find([el], (d) => d.text_key !== undefined || d.name_id !== undefined) !== null;
/** The share of a chest's box that lies under what is drawn after it, over it, with words of the text table. */
function hiddenShare(elements: LayoutElement[], chest: LayoutElement): number {
  const [left, top] = [box(chest)[X]!, box(chest)[Y]!];
  const over = elements.slice(elements.indexOf(chest) + FIRST).filter((el) => el.hidden !== true && el.pin === undefined && hasTableWords(el))
    .map((el) => ({ x0: Math.max(left, box(el)[X]!), y0: Math.max(top, box(el)[Y]!), x1: Math.min(right(chest), right(el)), y1: Math.min(bottom(chest), bottom(el)) })).filter((r) => r.x1 > r.x0 && r.y1 > r.y0);
  const cuts = [...new Set(over.flatMap((r) => [r.x0, r.x1]))].sort((a, b) => a - b);
  let under = 0;
  cuts.slice(FIRST).forEach((to, i) => {
    const from = cuts[i]!;
    let at = top;
    for (const r of over.filter((o) => o.x0 <= from && o.x1 >= to).sort((a, b) => a.y0 - b.y0)) {
      if (r.y1 > at) { under += (r.y1 - Math.max(r.y0, at)) * (to - from); at = r.y1; }
    }
  });
  const area = box(chest)[W]! * box(chest)[H]!;
  return area > 0 ? under / area : FIRST;
}
/** The gap a file's pair of Redraw and COLLECT keeps: across where they stand side by side, down where one stands over the other. */
function pairGap(file: LayoutFile | null): number | null {
  const pair = (file?.elements ?? []).filter((el) => el.text_key === KEY_COLLECT || el.text_key === KEY_REDRAW);
  if (pair.length <= FIRST) return null;
  const [left, next] = [...pair].sort((a, b) => box(a)[X]! - box(b)[X]!) as [LayoutElement, LayoutElement];
  if (box(next)[X]! >= right(left) - NEAR) return box(next)[X]! - right(left);
  const [upper, lower] = [...pair].sort((a, b) => box(a)[Y]! - box(b)[Y]!) as [LayoutElement, LayoutElement];
  return box(lower)[Y]! >= bottom(upper) - NEAR ? box(lower)[Y]! - bottom(upper) : null;
}

interface Laid { at: string; moment: string; file: LayoutFile; elements: LayoutElement[]; rows: LayoutElement[]; peak: boolean }
interface Show { at: string; family: string; size: string; count: number; lands: Laid | null; files: Laid[]; gap: number }
let shows: Show[] = [];

describe('ONE CHEST, ONE SIZE: the landing\'s width and one foot line from the landing to COLLECT', () => {
  beforeAll(() => {
    const sim = opened();
    const all = carried(SCREEN);
    const most = Math.max(...counts());
    const out: Show[] = [];
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const own = all.filter((c) => c.family === family && c.size === size);
      const fileOf = (moment: string): LayoutFile | null => own.find((c) => c.moment === moment)?.file ?? null;
      const summaries = own.filter((c) => c.file.elements.some((el) => el.text_key === KEY_COLLECT));
      for (const n of counts()) {
        const { state, overlay } = chestOfCount(sim, n);
        const moments = [...new Set([...BEFORE_PEAK.map((part) => showMoment(part, overlay)), showMoment('peak', overlay)])];
        const ends = summaries.filter((c) => (n >= most) === (c.moment === SUMMARY_MOST)).map((c) => c.moment);
        const lay = (c: Carried): Laid => {
          const elements = structuredClone(c.file.elements);
          const rows = rewardRows(elements);
          bind(elements, { screen: SCREEN, state: structuredClone(state), ui: freshRunUi(), file: c.file, sibling: fileOf });
          return { at: `${c.name}, a chest of ${n}`, moment: c.moment, file: c.file, elements, rows, peak: c.moment === showMoment('peak', overlay) };
        };
        const files = [...moments, ...ends].flatMap((moment) => own.filter((c) => c.moment === moment)).map(lay);
        out.push({ at: `${family}${size}, a chest of ${n}`, family, size, count: n, lands: files.find((f) => f.moment === showMoment(LANDS, overlay)) ?? null, files, gap: pairGap(fileOf(PAIR_FILE)) ?? 0 });
      }
    }
    shows = out;
  }, G2_READS_FILES_MS);

  // Whether the landing's chest is drawn is the whole showing's matter (clause 3): here it is held, at its file's width.
  it('every show has its landing carried, and the landing holds the chest as wide as its file has it', () => {
    expect(shows.length).toBe(FAMILIES.length * TEXT_SIZES.length * counts().length);
    const faults: string[] = [];
    for (const show of shows) {
      const lands = show.lands === null ? [] : chestsOf(show.lands.elements);
      const was = show.lands === null ? [] : chestsOf(show.lands.file.elements);
      if (lands.length !== FIRST || was.length !== FIRST) { faults.push(`${show.at}: ${lands.length} chests on the landing of ${was.length} in its file`); continue; }
      if (Math.abs(box(lands[0]!.el)[W]! - box(was[0]!.el)[W]!) > NEAR) faults.push(`${show.at}: the landing's chest ${box(lands[0]!.el)[W]} wide, ${box(was[0]!.el)[W]} in its file`);
    }
    console.log(`one chest: ${shows.length} shows, ${shows.reduce((n, s) => n + s.files.length, 0)} files bound; the landing: ${faults.length} faults${faults.length > 0 ? `, the first: ${faults[0]}` : ''}`);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('ONE WIDTH, ONE PLACE: on every file but the peak a chest that is drawn is as wide as the landing\'s and stands where it stands across, its box of its piece\'s own shape', () => {
    const faults: string[] = [];
    let drawn = 0;
    for (const show of shows) {
      const lands = show.lands === null ? undefined : chestsOf(show.lands.elements)[0]?.el;
      if (lands === undefined) continue;
      for (const f of show.files.filter((file) => !file.peak)) for (const { el, part } of chestsOf(f.elements)) {
        if (el.hidden === true) continue;
        drawn++;
        const [wide, high] = COMMITTED.parts[part]!.size;
        if (Math.abs(box(el)[W]! - box(lands)[W]!) > NEAR) faults.push(`${f.at}: ${box(el)[W]} wide, the landing's ${box(lands)[W]}`);
        else if (Math.abs(box(el)[X]! - box(lands)[X]!) > NEAR) faults.push(`${f.at}: at ${box(el)[X]} across, the landing's at ${box(lands)[X]}`);
        else if (Math.abs(box(el)[W]! * high - box(el)[H]! * wide) > NEAR * wide) faults.push(`${f.at}: a box of ${box(el)[W]} by ${box(el)[H]} for a piece of ${wide} by ${high}`);
      }
    }
    console.log(`one chest: one width: ${drawn} chests drawn, ${faults.length} faults${faults.length > 0 ? `, the first: ${faults[0]}` : ''}`);
    expect(drawn).toBeGreaterThan(0);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('ONE FOOT: off the peak the chests of one window at one Text size stand on one foot line, whatever the chest holds, and a button under the chest stands the pair\'s gap clear of it', () => {
    const faults: string[] = [];
    const lines = new Map<string, { f: Laid; el: LayoutElement }>();
    for (const show of shows) {
      const feet = show.files.filter((file) => !file.peak).flatMap((f) => chestsOf(f.elements).filter((c) => c.el.hidden !== true).map((c) => ({ f, el: c.el })));
      const key = `${show.family}${show.size}`;
      for (const foot of feet) {
        const first = lines.get(key) ?? foot;
        lines.set(key, first);
        if (Math.abs(bottom(foot.el) - bottom(first.el)) > NEAR) faults.push(`${foot.f.at} stands its chest on ${bottom(foot.el)}, ${first.f.at} on ${bottom(first.el)}`);
        const buttons = foot.f.elements.filter((b) => b.hidden !== true && b.pin === undefined && (b.text_key === KEY_COLLECT || b.text_key === KEY_REDRAW || b.text_key === KEY_SKIP) && across(b, foot.el) && bottom(b) > bottom(foot.el));
        const near = buttons.find((b) => box(b)[Y]! - bottom(foot.el) < show.gap - NEAR);
        if (near !== undefined) faults.push(`${foot.f.at}: ${near.name} ${box(near)[Y]! - bottom(foot.el)} under the chest's foot, the pair's gap ${show.gap}`);
      }
    }
    console.log(`one chest: one foot: ${[...lines].map(([key, { el }]) => `${key || 'at Text 100'} ${bottom(el)}`).join(', ')}; ${faults.length} faults${faults.length > 0 ? `, the first: ${faults[0]}` : ''}`);
    expect(lines.size).toBe(FAMILIES.length * TEXT_SIZES.length);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('IT LEAVES ONCE: the landing and the opening always draw the chest; from the first file of its showing that holds none or covers more than the half of it, it is drawn no more', () => {
    const sim = opened();
    const all = carried(SCREEN);
    const most = Math.max(...counts());
    const summaries = new Set(all.filter((c) => c.file.elements.some((el) => el.text_key === KEY_COLLECT)).map((c) => c.moment));
    const faults: string[] = [];
    const reached = new Set<string>();
    const [gone, under, left, back] = [[] as string[], [] as string[], [] as string[], [] as string[]];
    let [showings, held, drawn] = [0, 0, 0];
    const first = { lands: 0, lid: 0 };
    const covered: string[] = [];
    const near: string[] = [];
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const own = all.filter((c) => c.family === family && c.size === size);
      const fileOf = (moment: string): LayoutFile | null => own.find((c) => c.moment === moment)?.file ?? null;
      for (const n of counts()) for (const way of WAYS) {
        const { state, overlay } = chestOfCount(sim, n);
        if (way === PAYS_GOLD && (n <= FIRST || n >= most)) continue;
        endsOn(state, overlay, way);
        const end = runScreen({ ...state, run: { ...state.run, overlay: { ...overlay, stage: SUMMARY } } }, freshRunUi()).moment ?? '';
        expect(summaries.has(end), `${family}${size}, a chest of ${n}, ${way}: the flow names ${end}`).toBe(true);
        // The binder names the summary as the flow does.
        expect(summaryMoment(state, overlay), `${family}${size}, a chest of ${n}, ${way}`).toBe(end);
        reached.add(end);
        showings++;
        const at = `${family}${size || ' at Text 100'}, a chest of ${n} to ${end}`;
        const frames = [...new Set([...BEFORE_PEAK.map((part) => showMoment(part, overlay)), showMoment('peak', overlay), end])].flatMap((moment) => own.filter((c) => c.moment === moment)).map((c) => {
          const elements = structuredClone(c.file.elements);
          bind(elements, { screen: SCREEN, state: structuredClone(state), ui: freshRunUi(), file: c.file, sibling: fileOf });
          const chest = chestsOf(elements)[0]?.el ?? null;
          return { moment: c.moment, chest, share: chest === null ? 0 : hiddenShare(elements, chest) };
        });
        const holds = frames.filter((f) => f.chest !== null);
        const shown = holds.filter((f) => f.chest!.hidden !== true);
        held += holds.length;
        drawn += shown.length;
        // Forward only: drawn on every file that holds one before the first file that holds none or on which
        // more than the half of it lies under the cards; from that file on, on none.
        const worstHeld = [...holds].sort((x, y) => y.share - x.share)[0];
        const leaves = frames.findIndex((f) => f.chest === null || f.share > HALF + NEAR);
        const before = frames.filter((f, i) => f.chest !== null && (leaves < 0 || i < leaves));
        const after = frames.filter((f, i) => f.chest !== null && leaves >= 0 && i >= leaves);
        const lost = before.filter((f) => f.chest!.hidden === true);
        if (lost.length > 0) faults.push(`${at}: not drawn on ${lost.map((f) => f.moment).join(', ')}, ${leaves < 0 ? 'and no file of the showing covers the half of it or holds none' : `before ${frames[leaves]!.moment}, the first that ${frames[leaves]!.chest === null ? 'holds none' : `covers it by ${Math.round(frames[leaves]!.share * PERCENT)}%`}`}`);
        const stayed = after.filter((f) => f.chest!.hidden !== true);
        if (stayed.length > 0) faults.push(`${at}: drawn on ${stayed.map((f) => f.moment).join(', ')}, from ${frames[leaves]!.moment} on, which ${frames[leaves]!.chest === null ? 'holds none' : `covers it by ${Math.round(frames[leaves]!.share * PERCENT)}%`}`);
        // The landing and the opening always draw the chest.
        for (const [part, tally] of [[LANDS, 'lands'], [LID, 'lid']] as const) {
          const f = frames.find((x) => x.moment === showMoment(part, overlay));
          if (f?.chest != null && f.chest.hidden !== true) first[tally]++;
        }
        if (holds.length > 0 && shown.length === 0) gone.push(at);
        // Said, not judged here: a drawn chest with the half of its box or more under the peak's cards, and the
        // files of a showing that hold no chest (the ruling's (i): a file that holds no chest is given none).
        for (const f of shown) if (f.share >= HALF - NEAR) under.push(`${family}${size || ' at Text 100'} ${f.moment} ${Math.round(f.share * PERCENT)}%`);
        // Said for the lead's rule of Dec 6, 2026, 8:25 AM MT ("a chest of which the cards cover more than half at
        // any moment of a showing is drawn NOT AT ALL through that showing"; the count asked before the cure).
        const worst = worstHeld;
        if (worst !== undefined && worst.share > HALF + NEAR) covered.push(`${at}: ${worst.moment} ${Math.round(worst.share * PERCENT)}%`);
        if (worst !== undefined && worst.share <= HALF + NEAR && worst.share > HALF / 2) near.push(`${family}${size || ' at Text 100'} ${worst.moment} ${Math.round(worst.share * PERCENT)}%`);
        const none = frames.findIndex((f) => f.chest === null);
        if (none >= 0 && holds.length > 0) (frames.slice(none).some((f) => f.chest !== null) ? back : left).push(`${at}: ${frames.filter((f) => f.chest === null).map((f) => f.moment).join(', ')}`);
      }
    }
    const once = (list: string[]): string[] => [...new Set(list)];
    console.log(`one chest: the whole showing: ${showings} showings to ${reached.size} of ${summaries.size} summaries, ${held} chests held, ${drawn} drawn, ${gone.length} showings draw none (${[...new Set(gone.map((g) => g.split(' to ')[0]))].join('; ')}); ${faults.length} faults${faults.length > 0 ? `, the first: ${faults[0]}` : ''}`);
    console.log(`one chest: drawn with the half or more under the cards: ${once(under).length} files (${once(under).join('; ')})`);
    console.log(`one chest: files that hold no chest: the chest leaves and stays away in ${left.length} showings; it leaves and comes back in ${back.length} (${back.join('; ')})`);
    console.log(`one chest: showings whose chest lies more than half under what is over it at some file (it leaves there): ${covered.length} of ${showings}\n  ${covered.join('\n  ')}\n  a quarter to a half: ${once(near).join('; ')}`);
    console.log(`one chest: the landing draws the chest in ${first.lands} of ${showings} showings, the opening in ${first.lid}`);
    expect([...reached].sort()).toEqual([...summaries].sort());
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
    expect(first).toEqual({ lands: showings, lid: showings });
  }, G2_READS_FILES_MS);

  // The lead's row (3) of Dec 6, 2026, 8:38 and 8:45 AM MT: "the peak's cards lifted together clear of the chest,
  // no card out of its window, no word smaller, red first (0 of 120 showings over half)".
  it('CLEAR OF THE CHEST: in no showing do the cards cover more than the half of a chest that is drawn; no card leaves its window, lies over another thing or writes a word smaller to get there', () => {
    const sim = opened();
    const all = carried(SCREEN);
    const most = Math.max(...counts());
    const [covered, faults, lifted, rides, left] = [[] as string[], [] as string[], [] as string[], [] as string[], [] as string[]];
    let [showings, peaks] = [0, 0];
    const rect = (el: LayoutElement) => ({ x0: box(el)[X]!, y0: box(el)[Y]!, x1: right(el), y1: bottom(el) });
    const meet = (a: LayoutElement, b: LayoutElement): boolean => across(a, b) && box(a)[Y]! < bottom(b) - NEAR && box(b)[Y]! < bottom(a) - NEAR;
    const wordsOf = (el: LayoutElement): LayoutElement[] => { const out: LayoutElement[] = []; find([el], (d) => { if (d.text_key !== undefined || d.name_id !== undefined) out.push(d); return false; }); return out; };
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const own = all.filter((c) => c.family === family && c.size === size);
      const fileOf = (moment: string): LayoutFile | null => own.find((c) => c.moment === moment)?.file ?? null;
      for (const n of counts()) for (const way of WAYS) {
        const { state, overlay } = chestOfCount(sim, n);
        if (way === PAYS_GOLD && (n <= FIRST || n >= most)) continue;
        endsOn(state, overlay, way);
        showings++;
        const at = `${family}${size || ' at Text 100'}, a chest of ${n}, ${way}`;
        const peak = showMoment('peak', overlay);
        const moments = [...new Set([...BEFORE_PEAK.map((part) => showMoment(part, overlay)), peak, summaryMoment(state, overlay)])];
        let worst = { share: 0, moment: '' };
        for (const c of moments.flatMap((moment) => own.filter((f) => f.moment === moment))) {
          const elements = structuredClone(c.file.elements);
          const rows = rewardRows(elements);
          bind(elements, { screen: SCREEN, state: structuredClone(state), ui: freshRunUi(), file: c.file, sibling: fileOf });
          const chest = chestsOf(elements)[0]?.el ?? null;
          // A chest that has left is under nothing (IT LEAVES ONCE holds when it may leave): the gap of air the seals
          // keep under the banner (chest-seal-gap.test.ts) stops the lift on some files, and there the chest leaves.
          const share = chest === null || chest.hidden === true ? 0 : hiddenShare(elements, chest);
          if (share > worst.share) worst = { share, moment: c.moment };
          if (c.moment === peak && chest !== null && chest.hidden === true) left.push(`${family}${size || ' at Text 100'} ${c.moment}`);
          if (c.moment !== peak) continue;
          // The peak's cards: in the window, over nothing but the chest, their words as large as the file writes them.
          peaks++;
          const cards = rows.filter((row) => row.hidden !== true);
          const tops = cards.map((row) => elements.find((top) => find([top], (d) => d === row) !== null)!);
          // The window in the layout's units: the widest thing of the file, its field.
          const field = [...elements].sort((p, q) => box(q)[W]! * box(q)[H]! - box(p)[W]! * box(p)[H]!)[0]!;
          cards.forEach((card, i) => {
            const top = tops[i]!;
            const r = rect(top);
            const whole = rect(field);
            if (r.x0 < whole.x0 - NEAR || r.y0 < whole.y0 - NEAR || r.x1 > whole.x1 + NEAR || r.y1 > whole.y1 + NEAR) faults.push(`${at}: ${top.name} [${box(top).join(',')}] leaves its window [${box(field).join(',')}]`);
            // What fills the window (the field, its dim) lies under everything; the chest is the one thing a card may lie over.
            for (const other of elements) {
              if (other === top || other === chest || other.hidden === true || other.box === undefined) continue;
              if (box(other)[W]! >= box(field)[W]! - NEAR && box(other)[H]! >= box(field)[H]! - NEAR) continue;
              if (meet(top, other)) faults.push(`${at}: ${top.name} [${box(top).join(',')}] lies over ${other.name} [${box(other).join(',')}]`);
            }
            const was = find(c.file.elements, (d) => d.name === card.name);
            const sizes = (el: LayoutElement | null): string => (el === null ? '' : wordsOf(el).map((d) => `${d.name} ${d.size ?? ''}`).sort().join('; '));
            if (was === null || box(card)[W]! < box(was)[W]! - NEAR) faults.push(`${at}: ${card.name} is narrower than its file has it`);
            const [now, then] = [sizes(card).split('; '), new Set(sizes(was).split('; '))];
            for (const word of now) if (was !== null && find([was], (d) => d.name === word.replace(/ [^ ]*$/, '')) !== null && !then.has(word)) faults.push(`${at}: ${card.name}: ${word} is not the size its file writes`);
            const stood = was === null ? 0 : box(elements.find((el) => find([el], (d) => d === card) !== null)!)[Y]! - box(c.file.elements.find((el) => find([el], (d) => d === was) !== null)!)[Y]!;
            // What stands out over a card's own box (its seal) may touch the foot of what stands over it; where the binder
            // moved the card it rides over that foot by the half of itself at the most (a card that stands as its file has it is the composer's).
            for (const k of top.children ?? []) {
              const out = -box(k)[Y]!;
              if (k.hidden === true || k.box === undefined || out <= NEAR) continue;
              const [x0, y0, x1] = [box(top)[X]! + box(k)[X]!, box(top)[Y]! - out, box(top)[X]! + box(k)[X]! + box(k)[W]!];
              for (const other of elements) {
                if (other === top || other === chest || other.hidden === true || other.box === undefined) continue;
                if (box(other)[W]! >= box(field)[W]! - NEAR && box(other)[H]! >= box(field)[H]! - NEAR) continue;
                const over = bottom(other) - y0;
                if (!(box(other)[X]! < x1 - NEAR && right(other) > x0 + NEAR && box(other)[Y]! < y0 && over > NEAR)) continue;
                rides.push(`${family}${size || ' at Text 100'} ${c.moment}: ${k.name} over ${other.name} by ${over} of ${out}`);
                if (Math.abs(stood) > NEAR && over > out * HALF + NEAR) faults.push(`${at}: ${k.name} rides over ${other.name} by ${over}, more than the half of the ${out} it stands out of its card`);
              }
            }
            if (Math.abs(stood) > NEAR) lifted.push(`${family}${size || ' at Text 100'} ${c.moment} ${top.name}: ${stood}`);
          });
        }
        if (worst.share > HALF + NEAR) covered.push(`${at}: ${worst.moment} ${Math.round(worst.share * PERCENT)}%`);
      }
    }
    const once = (list: string[]): string[] => [...new Set(list)];
    console.log(`clear of the chest: ${showings} showings, ${peaks} peaks bound; more than the half of the chest under the cards in ${covered.length} showings\n  ${covered.join('\n  ')}`);
    console.log(`clear of the chest: peaks whose file holds a chest that is not drawn (${once(left).length}):\n  ${once(left).join('\n  ')}`);
    console.log(`clear of the chest: cards that stand higher or lower than their file has them (${once(lifted).length}):\n  ${once(lifted).join('\n  ')}`);
    console.log(`clear of the chest: what stands out of a card and rides over the foot of what stands over it (${once(rides).length}):\n  ${once(rides).join('\n  ')}`);
    console.log(`clear of the chest: ${once(faults).length} faults of the cards\n  ${once(faults).slice(0, 12).join('\n  ')}`);
    expect(covered, covered.slice(0, 8).join('\n')).toEqual([]);
    expect(once(faults), once(faults).slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('UNDER THE CARDS, AND NONE ADDED: the chest is drawn before every card of its file, and a file that holds no chest is given none', () => {
    const faults: string[] = [];
    let none = 0;
    for (const show of shows) for (const f of show.files) {
      const [now, was] = [chestsOf(f.elements), chestsOf(f.file.elements)];
      if (was.length === 0) none++;
      if (now.length !== was.length) faults.push(`${f.at}: ${now.length} chests, ${was.length} in its file`);
      for (const { el } of now) {
        const over = f.rows.filter((row) => row.hidden !== true).map((row) => f.elements.findIndex((top) => find([top], (d) => d === row) !== null)).filter((i) => i >= 0 && i < f.elements.indexOf(el));
        if (over.length > 0) faults.push(`${f.at}: ${over.length} cards drawn before the chest`);
      }
    }
    console.log(`one chest: under the cards: ${none} files hold no chest and are given none; ${faults.length} faults${faults.length > 0 ? `, the first: ${faults[0]}` : ''}`);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);
});
