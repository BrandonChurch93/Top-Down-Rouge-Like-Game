// THE SEALS STAND A NAMED GAP UNDER THE BANNER'S FOOT.
//
// The lead's row of Dec 6, 2026, 7:19 PM MT, (1): "every seals top stands a NAMED gap under the banners foot in
// all four windows at one, three and five. The gap is what the plan or the kits layout rule names for air under
// a banner (file and line in the tests header); if neither names it, your constant as a working pick".
//
// WHAT NAMES THE GAP. Neither does, for a seal under the head:
//   - game-plan/SCREENS-run.md l.525 (the peak of three) and l.566 (the peak of five) lay the cards by the
//     composed look and name no air under the head;
//   - research/round7/compose/look/chest/RULES.md, rule 24 (l.113: "the red wax seal on its top edge") and rule
//     26 (l.115: "The peak's chest stands whole under the cards") name none either; rule 27 (l.116) names the
//     composer's `gap` for the note "under the last row of cards and over the chest", and that value is not
//     carried into the build (src/data names no gap).
// PICK D31 (a working pick): the family's own gap, read as the chest's foot reads it (the lead's ruling of the
// chest's foot, "by the kit's own gap": the room the family's composed pair of Redraw and COLLECT keeps between
// its two buttons, at the file's own Text size). It is read from the carried file; no figure is typed here.
//
// WHAT IS HELD, on the peak of every count the data names, in the four windows at the three Text sizes, bound
// as the page binds it:
//   1. the top of everything that stands out over a card (its seal) stands that gap or more under the foot of
//      the banner (the plate the chest's title stands on). The carried files themselves keep it: on the files
//      whose first row stands nearest the banner the seals are composed that gap under the plate's foot;
//   2. the test meets seals: every peak of the files shows one a card.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { rankCards, settings } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestOverlay, ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { find } from '../../../src/ui/bind';
import { KEY_COLLECT, KEY_REDRAW, bind, chestOf, rewardRows, showMoment } from '../../../src/ui/binders/chest';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried } from './g2-kit';

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
const KEY_TITLE = 'run.chest.title';
/** The file whose foot holds the pair of Redraw and COLLECT. */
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

const box = (el: LayoutElement): number[] => el.box ?? [0, 0, 0, 0];
const bottom = (el: LayoutElement): number => box(el)[Y]! + box(el)[H]!;
const right = (el: LayoutElement): number => box(el)[X]! + box(el)[W]!;
/** Whether a thing's box holds another's whole. */
const holds = (a: LayoutElement, b: LayoutElement): boolean => box(a)[X]! <= box(b)[X]! + NEAR && box(a)[Y]! <= box(b)[Y]! + NEAR && right(a) >= right(b) - NEAR && bottom(a) >= bottom(b) - NEAR;
/** The gap a file's pair of Redraw and COLLECT keeps: across where they stand side by side, down where one stands over the other. */
function pairGap(file: LayoutFile | null): number | null {
  const pair = (file?.elements ?? []).filter((el) => el.text_key === KEY_COLLECT || el.text_key === KEY_REDRAW);
  if (pair.length <= FIRST) return null;
  const [left, next] = [...pair].sort((a, b) => box(a)[X]! - box(b)[X]!) as [LayoutElement, LayoutElement];
  if (box(next)[X]! >= right(left) - NEAR) return box(next)[X]! - right(left);
  const [upper, lower] = [...pair].sort((a, b) => box(a)[Y]! - box(b)[Y]!) as [LayoutElement, LayoutElement];
  return box(lower)[Y]! >= bottom(upper) - NEAR ? box(lower)[Y]! - bottom(upper) : null;
}

describe('THE SEALS UNDER THE BANNER: a named gap of air under the banner\'s foot, on every peak', () => {
  it('the top of every seal stands the family\'s own gap or more under the foot of the banner, at one, three and five, in the four windows at the three Text sizes', () => {
    const sim = opened();
    const all = carried(SCREEN);
    const [faults, told] = [[] as string[], [] as string[]];
    let [peaks, seals, bare] = [0, 0, 0];
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const own = all.filter((c) => c.family === family && c.size === size);
      const fileOf = (moment: string): LayoutFile | null => own.find((c) => c.moment === moment)?.file ?? null;
      const gap = pairGap(fileOf(PAIR_FILE));
      expect([`${family}${size}`, gap !== null && gap > NEAR]).toEqual([`${family}${size}`, true]);
      for (const n of counts()) {
        const { state, overlay } = chestOfCount(sim, n);
        const peak = showMoment('peak', overlay);
        const peaksBefore = peaks;
        for (const c of own.filter((f) => f.moment === peak)) {
          peaks++;
          const elements = structuredClone(c.file.elements);
          const rows = rewardRows(elements);
          bind(elements, { screen: SCREEN, state: structuredClone(state), ui: freshRunUi(), file: c.file, sibling: fileOf });
          const tops = rows.filter((row) => row.hidden !== true).map((row) => elements.find((top) => find([top], (d) => d === row) !== null)!);
          // The banner: the title's word and the plate it stands on (what holds the word's box and holds no card).
          const word = elements.find((el) => el.hidden !== true && find([el], (d) => d.text_key === KEY_TITLE) !== null);
          expect([c.name, word !== undefined]).toEqual([c.name, true]);
          const banner = elements.filter((el) => el.hidden !== true && el.box !== undefined && holds(el, word!) && !tops.some((top) => holds(el, top)));
          expect([c.name, banner.length > FIRST]).toEqual([c.name, true]);
          const foot = Math.max(...banner.map(bottom));
          let least = Infinity;
          const sealsBefore = seals;
          for (const top of tops) {
            const out = Math.max(0, ...(top.children ?? []).filter((k) => k.hidden !== true && k.box !== undefined).map((k) => -box(k)[Y]!));
            if (out <= NEAR) { bare++; continue; }
            seals++;
            const room = box(top)[Y]! - out - foot;
            least = Math.min(least, room);
            if (room < gap! - NEAR) faults.push(`${c.name}, a chest of ${n}: the seal of ${top.name} stands ${room} under the banner's foot, the gap is ${gap!}`);
          }
          expect(seals, c.name).toBeGreaterThan(sealsBefore);
          told.push(`${c.name}: ${least} (gap ${gap!})`);
        }
        expect(peaks, `${family}${size}, a chest of ${n}`).toBeGreaterThan(peaksBefore);
      }
    }
    console.log(`the seals under the banner: ${peaks} peaks bound, ${seals} seals, ${bare} cards with none; the least room a file, in its units:\n  ${told.join('\n  ')}`);
    console.log(`the seals under the banner: ${faults.length} faults\n  ${faults.join('\n  ')}`);
    expect(peaks > 0 && seals > 0 && bare === 0).toBe(true);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);
});
