// The marks' proof made again from one ride, in one command (Q6): after every landing that moves the rules
// or the data a replay of before is refused, and every still of the proof is of another ride.
//
//   node src/world/marks/dev/proof.mjs --replay <file> --ride "<whose ride, on which main>" [--level LA1.1]
//        [--out assets-src/marks/proof] [--work out/work/marks-proof] [--fresh] [--field <step>:<x>,<y>,<w>,<h>]
//        [--swept <x>,<y>,<w>,<h>]
//
// 1. ticks.mjs plays the replay headless and lists the steps at which each mark of the level is on the ground.
// 2. still.mjs takes the stills at those steps: the marks on the painted floor (the game's own page), the
//    same floor bare, the marks on the stand-in ground (the packs held back); the four windows; the clip of one tell from its start to its strike.
// 3. pairs.py lays each mark beside its approved moment at the same size and at 300%; sheet.py lays the four
//    windows on one sheet, the boss's ring of the warning beside the locked one, and the strike's first
//    step beside the one after it at 300% (the rim accent; only on a tree whose scene hands the tick: R29).
//    Neither writes a sheet where two of the pictures it sets side by side are one and the same, pixel for
//    pixel (differ.py's refuse_equal; the lead's rule of Dec 3, 2026, 11:33 PM MT): the run ends there.
// 4. Each file goes to --out under the name `Dusk Knight - Marks <what> - <W>x<H>.<ext>`, with the ride's words
//    in it, and MADE.txt there lists them; the files an earlier MADE.txt lists are taken away first, so the
//    folder never holds two rides of one picture. A run of still.mjs whose files all stand in --work is not
//    made again (--fresh makes it again).
//    --field: a number and a health mark of the field, the stand-in page at the left and the game's own at
//    the right, the box of the wide window handed (picked by eye in a still of the ride), at the same size
//    and at 300%.
//    --swept: the lane at half its tell as main paints it (square ends) at the left and, at the right, the
//    same lane with the footprint's word `boltLine` on it (install-swept.ts: round at both ends, a swept
//    shot's line), the box of the wide window handed, at the same size and at 300%. Each still is the only
//    one of its page, so that the field's numbers stand alike in the two.
// 5. The level's land's pair of the contrast screen (screens.json beside this file; `npm run mark-floor --
//    --check` measures it) is the lane at half its tell, marked and bare: its two stills are put under
//    tests/world/marks/screens/ and its row of the list names them.
//
// The steps are found from the replay's own hazards: a share of the tell of the first laying of an attack by
// its name of the level's data. This file types no number of the game. The approved moments are read from
// references/approved/ of origin/main by git where the sparse clone does not hold them.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { args, at } from '../../../../tools/lib.mjs';

const a = args();
if (typeof a.replay !== 'string' || typeof a.ride !== 'string') {
  console.error('marks proof: --replay <file> and --ride "<whose ride, on which main>" are needed');
  process.exit(1);
}
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const out = at(typeof a.out === 'string' ? a.out : 'assets-src/marks/proof');
const workRel = typeof a.work === 'string' ? a.work : 'out/work/marks-proof';
const work = at(workRel);
const fresh = a.fresh !== undefined;
const DEV = 'src/world/marks/dev';
mkdirSync(join(work, 'ref'), { recursive: true });
mkdirSync(out, { recursive: true });

const run = (cmd, words) => execFileSync(cmd, words, { cwd: at('.'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28 });

// 1. The steps.
process.stdout.write(run('node', [`${DEV}/ticks.mjs`, '--replay', a.replay]).split('\n').filter((l) => l.length > 0).map((l) => `ticks: ${l}\n`).join(''));
const ticks = JSON.parse(readFileSync(at('out/work/marks-paint/ticks.json'), 'utf8'));

/**
 * A laying of an attack, by its name: the step it is first seen and the step its tell ends. The first one
 * that ticks.mjs lists; of a lane (a capsule) the longest of those it lists, since a lane laid beside the
 * boss's ring is cut short there and shows little of a lane.
 */
function laying(attack) {
  const row = ticks.attacks.find((r) => r.attack === attack);
  if (!row) throw new Error(`marks proof: the ride lays no "${attack}"`);
  // A reader of Hazard.shape takes AnyShape (the lead's mail of Dec 3, 2026, 9:13 AM MT): a box's long side is
  // twice its half vector; a shape with no long side reaches nothing.
  const reach = (l) => (l.shape.kind === 'capsule' ? Math.hypot(l.shape.x1 - l.shape.x0, l.shape.y1 - l.shape.y0)
    : l.shape.kind === 'box' ? Math.hypot(l.shape.hx, l.shape.hy) * 2 : 0);
  const f = row.first.reduce((best, l) => (reach(l) > reach(best) ? l : best), row.first[0]);
  // An event's mark is never seen live: it ends at its strike.
  return { from: f.step, strike: f.liveStep ?? f.lastStep, last: f.lastStep };
}
/** The step at a share of a laying's tell; never the first step itself (the mark is whole from the next). */
const tell = (l, share) => l.from + Math.max(1, Math.round(share * (l.strike - l.from)));
/** The step in the middle of a laying's live time. */
const live = (l) => l.strike + Math.round((l.last - l.strike) / 2);
// The moments of an approved family: the tell's first frame, its half, and nine tenths of it
// (ENEMIES-animation.md l.80: the first key shows the whole outline, empty; the last tell moment is near release).
const MOMENTS = [0, 0.5, 0.9];
const lane = laying('Breaker Charge');
const disk = laying('Overhead Smash');
const wave = laying('Quake Stomp');
const stampede = laying('Stampede lane');
const ringOf = laying('Ring');
const landing = laying('Landing ring');
const warned = ticks.rings.find((r) => r.stage === 'warning');
const locked = ticks.rings.find((r) => r.stage === 'fight+locked' && warned && r.step > warned.step);
if (!warned || !locked) throw new Error('marks proof: the ride has no boss ring that is warned and then locked');
const halfWarning = Math.round((locked.step - warned.step) / 2);
const steps = {
  lane: MOMENTS.map((m) => tell(lane, m)), disk: MOMENTS.map((m) => tell(disk, m)), wave: MOMENTS.map((m) => tell(wave, m)),
  laneLive: live(lane), waveLive: live(wave),
  stampede: MOMENTS.map((m) => tell(stampede, m)), ring: tell(ringOf, 0.5), landing: tell(landing, 0.5),
  arenaWarned: warned.step + halfWarning, arenaLocked: locked.step + halfWarning,
};
console.log(`marks proof: steps ${JSON.stringify(steps)}`);

// 2. The stills.
const still = (step, window, look, plain) => join(work, `marks-s${step}-${window}${look}${plain ? '-plain' : ''}.png`);
function stills(list, flags, look, plain, windows = ['wide']) {
  const files = list.flatMap((s) => windows.map((w) => still(s, w, look, plain)));
  if (!fresh && files.every((f) => existsSync(f))) return;
  const words = [`${DEV}/still.mjs`, '--replay', a.replay, '--steps', list.join(','), ...flags, '--out', workRel];
  if (windows.length > 1) words.push('--window', 'all');
  if (plain) words.push('--interface', 'off');
  const said = run('node', words);
  process.stdout.write(said.split('\n').filter((l) => l.startsWith('marks still:')).map((l) => `${l.slice(0, 200)}\n`).join(''));
  for (const f of files) if (!existsSync(f)) throw new Error(`marks proof: still.mjs did not write ${f}`);
}
const WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
const paired = [...steps.lane, ...steps.disk, ...steps.wave, ...steps.stampede, steps.ring, steps.landing, steps.arenaWarned, steps.arenaLocked];
const mids = [steps.lane[1], steps.disk[1], steps.wave[1]];
const shown = [steps.laneLive, steps.waveLive, steps.ring, steps.landing];
stills(paired, ['--painted'], '-painted', true);
stills(paired, ['--bare'], '-bare', true);
// The app's own door names the marks at boot: a dev page that did not take them back after it would give a
// bare floor that holds every mark (after-boot.ts). Held here: the two stills of a step are never one file.
for (const s of paired) {
  if (readFileSync(still(s, 'wide', '-painted', true)).equals(readFileSync(still(s, 'wide', '-bare', true)))) throw new Error(`marks proof: the bare floor of step ${s} is the marked one, byte for byte: the dev page took no mark away`);
}
stills(mids, [], '', true);
// The field (--field <step>:<x>,<y>,<w>,<h>): the same step on the stand-in page and on the game's own.
const fieldAsk = typeof a.field === 'string' ? /^(\d+):(\d+,\d+,\d+,\d+)$/.exec(a.field) : null;
if (typeof a.field === 'string' && !fieldAsk) throw new Error('marks proof: --field <step>:<x>,<y>,<w>,<h>');
if (fieldAsk) {
  stills([Number(fieldAsk[1])], [], '', true);
  stills([Number(fieldAsk[1])], ['--painted'], '-painted', true);
}
// A swept shot's line (--swept <x>,<y>,<w>,<h>): the lane's middle step, alone on its page, as main paints it
// and with the footprint's word `boltLine`.
const sweptAsk = typeof a.swept === 'string' ? /^\d+,\d+,\d+,\d+$/.exec(a.swept) : null;
if (typeof a.swept === 'string' && !sweptAsk) throw new Error('marks proof: --swept <x>,<y>,<w>,<h>');
const sweptStill = (look) => join(work, 'swept', `marks-s${steps.lane[1]}-wide-${look}-plain.png`);
if (sweptAsk) {
  for (const look of ['painted', 'swept']) {
    if (!fresh && existsSync(sweptStill(look))) continue;
    run('node', [`${DEV}/still.mjs`, '--replay', a.replay, '--steps', String(steps.lane[1]), `--${look}`, '--interface', 'off', '--out', `${workRel}/swept`]);
    if (!existsSync(sweptStill(look))) throw new Error(`marks proof: still.mjs did not write ${sweptStill(look)}`);
  }
}
stills([steps.lane[1]], ['--painted'], '-painted', false, WINDOWS);
stills(shown, ['--painted'], '-painted', false);
const CLIP_S = 5;
const clip = join(work, `marks-s${lane.from}-wide-painted-${CLIP_S}s.mp4`);
if (fresh || !existsSync(clip)) run('node', [`${DEV}/still.mjs`, '--replay', a.replay, '--steps', String(lane.from), '--painted', '--clip', String(CLIP_S), '--out', workRel]);

// 3. The approved moments, the pairs and the sheets.
const approvedNames = run('git', ['ls-tree', '-r', '--name-only', 'origin/main', 'references/approved']).split('\n');
function approved(code) {
  const name = approvedNames.find((n) => n.includes(` ${code} `));
  if (!name) throw new Error(`marks proof: references/approved/ has no "${code}"`);
  if (existsSync(at(name))) return at(name);
  const file = join(work, 'ref', `${code}.png`);
  if (!existsSync(file)) writeFileSync(file, execFileSync('git', ['show', `origin/main:${name}`], { cwd: at('.'), maxBuffer: 1 << 28 }));
  return file;
}
const made = [];
function sizeOf(file) {
  const b = readFileSync(file);
  return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`;
}
/** Puts a finished file into --out under its name with its size. */
function keep(file, what, size = sizeOf(file), ext = 'png') {
  const name = `Dusk Knight - Marks ${what} - ${size}.${ext}`;
  copyFileSync(file, join(out, name));
  made.push(name);
  console.log(`marks proof: ${name}`);
}
const p = (step) => still(step, 'wide', '-painted', true);
const b = (step) => still(step, 'wide', '-bare', true);
const row = (step, code, shown = p(step)) => [shown, approved(code), p(step), b(step)];
function pair(what, rows, same) {
  const file = join(work, `pair-${made.length}.png`);
  process.stdout.write(run('python3', [`${DEV}/pairs.py`, '--out', file, ...(same ? ['--same-fixture'] : []), ...rows.flat()]));
  keep(file, what);
}
const of = `${level} ${a.ride}`;
// The takes of before, by MADE.txt.
const list = join(out, 'MADE.txt');
// A line that is a file's whole name is this tool's and its file goes; every other line (a picture made by
// hand, with its words of how) is kept under the new list, so the list never loses a picture the folder holds.
const OWN = /^Dusk Knight - Marks .*\.(png|mp4)$/;
const before = existsSync(list) ? readFileSync(list, 'utf8').split('\n').slice(1) : [];
for (const name of before) if (OWN.test(name)) rmSync(join(out, name), { force: true });
const byHand = before.filter((line) => line.length > 0 && !OWN.test(line));

pair(`pair Breaker Charge lane beside FX6-3 moments 1 to 3 on the painted floor ${of} steps ${steps.lane.join(' ')}`, steps.lane.map((s, i) => row(s, `FX6-3_m${i + 1}`)), true);
pair(`pair Overhead Smash circle beside FX6-7 moments 1 to 3 on the painted floor ${of} steps ${steps.disk.join(' ')}`, steps.disk.map((s, i) => row(s, `FX6-7_m${i + 1}`)), true);
pair(`pair Quake Stomp sector beside FX6-9 moments 1 to 3 on the painted floor ${of} steps ${steps.wave.join(' ')}`, steps.wave.map((s, i) => row(s, `FX6-9_m${i + 1}`)), true);
pair(`pair Stampede lane beside FX6-5 moments 1 to 3 on the painted floor ${of} steps ${steps.stampede.join(' ')}`, steps.stampede.map((s, i) => row(s, `FX6-5_m${i + 1}`)), true);
pair(`pair Ring beside FX6-9 moment 2 and Landing ring beside FX6-7 moment 2 on the painted floor ${of} steps ${steps.ring} ${steps.landing}`, [row(steps.ring, 'FX6-9_m2'), row(steps.landing, 'FX6-7_m2')], false);
pair(`pair lane circle and sector beside their approved moment 2 on the stand-in ground ${of} steps ${mids.join(' ')}`,
  [row(mids[0], 'FX6-3_m2', still(mids[0], 'wide', '', true)), row(mids[1], 'FX6-7_m2', still(mids[1], 'wide', '', true)), row(mids[2], 'FX6-9_m2', still(mids[2], 'wide', '', true))], false);

const sheet = join(work, 'windows.png');
process.stdout.write(run('python3', [`${DEV}/sheet.py`, 'windows', '--out', sheet, ...['wide', 'ipad', 'phoneUpright', 'phoneSideways'].map((w) => still(steps.lane[1], w, '-painted', false))]));
keep(sheet, `four windows at half size ${of} step ${steps.lane[1]} Breaker Charge tell`);
const WINDOW_WORDS = { wide: 'wide window', ipad: 'iPad window', phoneUpright: 'upright phone window', phoneSideways: 'sideways phone window' };
for (const w of WINDOWS) keep(still(steps.lane[1], w, '-painted', false), `still ${of} step ${steps.lane[1]} Breaker Charge tell ${WINDOW_WORDS[w]}`);
keep(still(steps.laneLive, 'wide', '-painted', false), `still ${of} step ${steps.laneLive} Breaker Charge lane live wide window`);
keep(still(steps.waveLive, 'wide', '-painted', false), `still ${of} step ${steps.waveLive} Quake Stomp sector live wide window`);
keep(still(steps.ring, 'wide', '-painted', false), `still ${of} step ${steps.ring} Ring wide window`);
keep(still(steps.landing, 'wide', '-painted', false), `still ${of} step ${steps.landing} Landing rings wide window`);
const arena = join(work, 'arena.png');
process.stdout.write(run('python3', [`${DEV}/sheet.py`, 'beside', '--out', arena, p(steps.arenaWarned), b(steps.arenaWarned), p(steps.arenaLocked), b(steps.arenaLocked)]));
keep(arena, `boss ring faint in the warning left and locked right ${of} steps ${steps.arenaWarned} and ${steps.arenaLocked}`);
// The rim accent of the strike's first step (numbers.ts, ACCENT_TICKS), where the scene of this tree hands a
// mark the tick it goes live (kit/REQUESTS.md R29): the still of the first live state beside the one after
// it, cut about the pale colour of the palette in use, which is read from the plan's table by its name.
// A still of step n shows the state after n steps, and ticks.mjs counts a step from 0: hence the one more.
if (readFileSync(at('src/contracts/world.ts'), 'utf8').includes('liveAt')) {
  const first = lane.strike + 1;
  stills([first, first + 1], ['--painted'], '-painted', true);
  const word = JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8')).danger_mark_palette.value;
  const table = readFileSync(at('game-plan/GAME-PLAN-settings.md'), 'utf8').split('\n');
  const head = table.find((l) => l.startsWith('|') && l.includes('`danger_mark_palette`') && l.includes('Bright interior motion'));
  const line = table.find((l) => l.startsWith(`| \`${word}\``) && /#[0-9A-Fa-f]{6}/.test(l));
  if (!head || !line) throw new Error(`marks proof: the plan's table of danger palettes has no row "${word}"`);
  const pale = line.split('|')[head.split('|').findIndex((c) => c.trim() === 'Bright interior motion')].replace(/[^0-9A-Fa-f]/g, '');
  const accent = join(work, 'accent.png');
  process.stdout.write(run('python3', [`${DEV}/sheet.py`, 'accent', '--out', accent, '--colour', pale, p(first), p(first + 1)]));
  keep(accent, `rim accent Breaker Charge first live step ${first} left and the step after right at 300 per cent ${of}`);
} else {
  console.log('marks proof: the scene of this tree hands a mark no tick of its going live (kit/REQUESTS.md R29): no picture of the rim accent');
}
if (fieldAsk) {
  const fs = Number(fieldAsk[1]);
  const sheetOfField = join(work, 'field.png');
  process.stdout.write(run('python3', [`${DEV}/sheet.py`, 'field', '--out', sheetOfField, '--box', fieldAsk[2], still(fs, 'wide', '', true), p(fs)]));
  keep(sheetOfField, `pair field number and health mark stand-in left and painted right ${of} step ${fs} at 100 and 300 percent`);
}
if (sweptAsk) {
  const sheetOfSwept = join(work, 'swept.png');
  process.stdout.write(run('python3', [`${DEV}/sheet.py`, 'field', '--out', sheetOfSwept, '--box', sweptAsk[0], sweptStill('painted'), sweptStill('swept')]));
  keep(sheetOfSwept, `pair Breaker Charge lane square as main paints it left and the same lane as the footprint boltLine round at both ends right ${of} step ${steps.lane[1]} same size above and 300 per cent under`);
}
const shownSize = sizeOf(still(steps.lane[1], 'wide', '-painted', false));
keep(clip, `clip ${of} Breaker Charge tell from its start at step ${lane.from} to its strike ${CLIP_S} seconds`, shownSize, 'mp4');

// 5. The pair of the contrast screen.
const SCREENS = `${DEV}/screens.json`;
const screens = JSON.parse(readFileSync(at(SCREENS), 'utf8'));
const land = level.split('.')[0];
const screen = screens.screens.find((s) => s.land === land);
if (!screen) throw new Error(`marks proof: ${SCREENS} has no row of the land ${land}`);
for (const [key, file] of [['marked', p(steps.lane[1])], ['bare', b(steps.lane[1])]]) {
  rmSync(at(screen[key]), { force: true });
  screen[key] = `tests/world/marks/screens/Dusk Knight - Marks screen ${land} ${key} ${a.ride} step ${steps.lane[1]} wide window - ${sizeOf(file)}.png`;
  copyFileSync(file, at(screen[key]));
  console.log(`marks proof: ${screen[key]}`);
}
screen.made = `node ${DEV}/proof.mjs --replay <a ride of ${level}> --ride "<whose ride, on which main>": the Breaker Charge's lane at half its tell on the painted floor of ${level}, the interface off, marked (still.mjs --painted) and bare (--bare). These two are of ${of}.`;
writeFileSync(at(SCREENS), `${JSON.stringify(screens, null, 2)}\n`);

writeFileSync(list, [`The marks' proof of ${of}: replay ${a.replay}, made by ${DEV}/proof.mjs. The files below are taken away when it is made again.`, ...made, ...byHand].join('\n') + '\n');
console.log(`marks proof: ${made.length} files in ${typeof a.out === 'string' ? a.out : 'assets-src/marks/proof'}; the list: MADE.txt`);
