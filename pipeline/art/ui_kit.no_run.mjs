// EVERY PLACE WHERE THE GAME DRAWS A PLATE OF THE KIT WITH NO RUN LEFT (the lead's yes of Dec 5, 2026, 5:12 AM
// MT: "equal caps (44 and 44, 98 and 98), the kit's word over the record's, said in the register, WITH the test
// that lists every place where a plate of the kit is drawn with no run left; red first").
//
//   node pipeline/art/ui_kit.no_run.mjs            the list, by part and screen
//   node pipeline/art/ui_kit.no_run.mjs --where <part> <layout>   every place the layouts beginning so draw the part, as JSON
//   node pipeline/art/ui_kit.no_run.mjs --json     the same as JSON on the standard output (read by the kit's test)
//   node pipeline/art/ui_kit.no_run.mjs --check    exit 1 where a place is not one of KNOWN
//
// WHAT IT IS. A plate is two caps that keep their shape and a run stretched between them. The painter gives it
// the scale of its box's height (src/ui/kit-register.ts `lay`), and where the box is narrower than the two caps
// at that scale it draws them smaller across, "so no corner lies over another": then nothing of the run is left
// and the caps meet, the last column of the left against the first of the right. Where the picture's band is not
// one tone along its length that is a step a player sees, and each end is drawn narrower than it is painted.
// FOUND on the sheet of the pictures drawn larger than their cut (Dec 5, 2026): the plain dark pill, whose
// record's caps were 44 and 165 px of 381 (a box under 2.9 times its height left no run): the World map's BACK
// plate on both phones at the page's own Text size, and Fusion's note at the larger Text sizes.
//
// THE MEASURE is ui_kit.base_draws.mjs's (`noRun`): the game's own composer on every carried layout in every
// window the game is shown or recorded in, each plate laid by the game's own rule on the kit's register as built
// here. Nothing is written and nothing of the kit changes. Reads no clock and no random number.
import { ROOT, build } from './ui_kit.mjs';
import { drawsOf } from './ui_kit.base_draws.mjs';

/**
 * THE PLACES KNOWN AND LEFT, each with its reason: a part, and the screens (the folders of the carried layouts)
 * that draw it so. A place of another part, or of one of these on another screen, is a fault of `--check` and of
 * the test: either the layout's box grows, or the kit's caps are set shorter (ui_kit.mjs `OWN_CAPS`).
 */
export const KNOWN = {
  'badge.iron': {
    screens: ['abandon_confirm', 'buy_confirm', 'loadout', 'outfitter', 'stable'],
    why: 'the layouts\' own stand-in, drawn in a square box: "`badge` (iron face) drawn square with `icon.tick` stands in for a tick badge; the kit has none. OWED by the kit: a square tick badge" (the layouts\' note; work/LAND1.md at c240f876, section 5); it goes when the tick badge is painted (a take after the five redrawn, the lead\'s yes of Dec 5, 2026, 5:12 AM MT)',
  },
  'strip.parchment': {
    screens: ['fusion'],
    why: 'Fusion\'s parchment strip at Text size 125 or 150 alone, where its box grows higher and not wider (the record\'s caps are 210 and 37 px of 771: the left holds the strip\'s curl); it waits with the pictures that are soft at those sizes alone (the lead\'s (c) of Dec 5, 2026, 5:03 AM MT: a look finding for Phase 3)',
  },
};

/** The screen of a layout: its folder. */
const screenOf = (layout) => layout.split('/')[0];

/** Every place with no run, and those that are not known: { places, byPart: { part: { screens: { screen: count } } }, unknown: [place] }. */
export async function noRunOf(root = ROOT) {
  const made = build(root);
  const { noRun, plates } = await drawsOf(root, made);
  const byPart = {};
  const unknown = [];
  for (const p of noRun) {
    const screens = ((byPart[p.part] ??= { screens: {} }).screens);
    screens[screenOf(p.layout)] = (screens[screenOf(p.layout)] ?? 0) + 1;
    if (!(KNOWN[p.part]?.screens ?? []).includes(screenOf(p.layout))) unknown.push(p);
  }
  return { places: noRun, byPart, unknown, faults: made.faults, plates };
}

async function main(argv) {
  const got = await noRunOf(ROOT);
  // --where <part> <layout>: every place the layouts whose name begins so draw the part, with the run left (for a proof sheet).
  if (argv.includes('--where')) {
    const [part, layout] = argv.slice(argv.indexOf('--where') + 1);
    console.log(JSON.stringify(got.plates.filter((p) => p.part === part && p.layout.startsWith(layout ?? ''))));
    return;
  }
  if (argv.includes('--json')) { console.log(JSON.stringify({ ...got, plates: undefined })); return; }
  for (const [part, row] of Object.entries(got.byPart).sort(([a], [b]) => (a < b ? -1 : 1))) {
    console.log(`${part}: ${Object.entries(row.screens).sort(([a], [b]) => (a < b ? -1 : 1)).map(([s, n]) => `${s} ${n}`).join(', ')}${KNOWN[part] ? '' : '  NOT KNOWN'}`);
  }
  for (const p of got.unknown) console.log(`  not known: ${p.part} in ${p.layout}, window ${p.window}, box ${p.rect.slice(2).map((n) => Math.round(n)).join(' x ')} px`);
  console.log(`no run: ${got.places.length} places of ${Object.keys(got.byPart).length} plates, ${got.unknown.length} not known${got.unknown.length === 0 ? ', whole' : ''}`);
  if (argv.includes('--check') && (got.unknown.length > 0 || got.faults.length > 0)) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await main(process.argv.slice(2));
