// node assets-src/ui-kit/held_measure.mjs      prints a measure; writes nothing
//
// A MEASURE FOR A PROPOSAL (the lead's mail of Dec 3, 2026, 11:45 AM MT: "which of the kit's pictures are held
// only while their screen stands, and the picture ledger's peak then"). It changes nothing of the game.
//
// What it reads: the register and the pictures as `node pipeline/art/ui_kit.mjs` wrote them under
// public/assets/ui/ (run that first); every carried layout under src/ui/layouts/; the two screen lists of the
// data, src/data/ui/screens_run.json and src/data/ui/screens_menus.json, for the half of each screen; and the
// ledger's own measure, src/app/doorways/picture-memory.mjs (a picture costs width times height times the bytes
// of a pixel; the base, the lands, the peak).
// A picture is ASKED BY a screen when a carried layout of that screen names its part (in the state named) or
// its icon; a track's well mask goes with its track. No size and no weight is typed: each is the file's header.
//
// PICK (src/data/ui/screens_run.json l.11-20, cross reference `pause_settings`, "Settings opened from Pause";
// src/data/ui/screens_menus.json l.1564, remap_keys' `modal_parent` "settings (Controls group)"): a run can
// show, beside the screens of the run half, Settings and Remap keys. The two other children of Settings are
// "from Title or Main only" (the same file, l.1732 and l.1950) and so are not of a run.
// PICK (the register's `built_into`): a part no layout asks, built into a control, goes where the control is
// (the knob: the slider and the toggle of Settings, so of a run).
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { measure } from '../../src/app/doorways/picture-memory.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const json = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const OVER_A_RUN = ['settings', 'remap_keys'];
const UI = 'assets/ui/';

const register = json('public/assets/ui/kit/register.json');
const parts = register.parts;
const runScreens = json('src/data/ui/screens_run.json').screens.map((s) => s.id);
const menuScreens = json('src/data/ui/screens_menus.json').screens.map((s) => s.id);
for (const s of OVER_A_RUN) if (!menuScreens.includes(s)) throw new Error(`${s} is no screen of the menus half`);
const folders = readdirSync(join(ROOT, 'src/ui/layouts'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
for (const f of folders) if (!runScreens.includes(f) && !menuScreens.includes(f)) throw new Error(`the layouts' folder ${f} is no screen of the data`);

const whole = measure();
const bytes = new Map(whole.rows.filter((r) => r.file.startsWith(UI)).map((r) => [r.file.slice(UI.length), r.bytes]));
const askedBy = new Map([...bytes.keys()].map((f) => [f, new Set()]));
const noRow = new Set();
for (const screen of folders) {
  const dir = join(ROOT, 'src/ui/layouts', screen);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
    const walk = (e) => {
      for (const [name, state] of [[e.part, e.state], [e.icon, undefined]]) {
        if (typeof name !== 'string') continue;
        const row = parts[name];
        if (!row) { noRow.add(name); continue; }
        const stated = typeof state === 'string' && row.states && parts[row.states[state]] ? parts[row.states[state]] : row;
        for (const file of [stated.file, stated.well_mask]) if (file) askedBy.get(file).add(screen);
      }
      for (const c of e.children ?? []) walk(c);
    };
    for (const e of json(join('src/ui/layouts', screen, f)).elements ?? []) walk(e);
  }
}
const files = [...bytes.keys()].sort();
const sumOf = (list) => list.reduce((n, f) => n + bytes.get(f), 0);
const mb = (n) => (n / 1e6).toFixed(1);
const say = (label, list) => console.log(`${label}\t${list.length} pictures\t${sumOf(list)} bytes\t${mb(sumOf(list))} MB`);
const inRun = [...runScreens, ...OVER_A_RUN];
const built = files.filter((f) => askedBy.get(f).size === 0 && Object.values(parts).some((r) => r.file === f && (r.built_into ?? []).length > 0));
const ofRun = files.filter((f) => built.includes(f) || [...askedBy.get(f)].some((s) => inRun.includes(s)));
const ofHud = files.filter((f) => askedBy.get(f).has('hud'));
const ofMenusOnly = files.filter((f) => !ofRun.includes(f) && askedBy.get(f).size > 0);
const ofNone = files.filter((f) => askedBy.get(f).size === 0 && !built.includes(f));
const ofOne = files.filter((f) => askedBy.get(f).size === 1);

say('the kit, every picture', files);
say('asked by the HUD', ofHud);
say('of a run (a run-half screen, Settings or Remap keys asks it, or it is built into a control)', ofRun);
say('of the menus alone (released while a land is loaded, by the proposal)', ofMenusOnly);
say('asked by no carried layout and built into nothing', ofNone);
say('asked by one screen alone', ofOne);
console.log(`names the layouts ask that the register holds no picture of (drawn by code, or lacking)\t${[...noRow].sort().join(', ')}`);

const baseOther = whole.rows.filter((r) => r.group === whole.groups[0].group && !r.file.startsWith(UI)).reduce((n, r) => n + r.bytes, 0);
const lands = whole.groups.slice(1);
const heaviest = lands.reduce((a, b) => (b.bytes > a.bytes ? b : a));
console.log(`the ledger's measure of this tree: base ${mb(whole.groups[0].bytes)} MB (${mb(baseOther)} MB of it outside the kit), heaviest land ${heaviest.group} ${mb(heaviest.bytes)} MB, peak ${mb(whole.peakBytes)} MB of ${whole.plan.dangerMb} MB`);
const peakRun = baseOther + heaviest.bytes + sumOf(ofRun);
const peakMenus = baseOther + sumOf(files);
console.log(`by the proposal: in a run ${mb(peakRun)} MB (the base outside the kit, ${heaviest.group}, the kit's pictures of a run); in the menus ${mb(peakMenus)} MB (the base outside the kit, the whole kit, no land); the peak ${mb(Math.max(peakRun, peakMenus))} MB`);

console.log('\nscreen\thalf\tpictures it asks\tMB it asks\tpictures it alone asks\tMB it alone asks');
for (const s of folders) {
  const all = files.filter((f) => askedBy.get(f).has(s));
  const own = all.filter((f) => askedBy.get(f).size === 1);
  console.log(`${s}\t${runScreens.includes(s) ? 'run' : 'menus'}\t${all.length}\t${mb(sumOf(all))}\t${own.length}\t${mb(sumOf(own))}`);
}
console.log('\nthe pictures of the menus alone, heaviest first\tbytes\tasked by');
for (const f of [...ofMenusOnly].sort((a, b) => bytes.get(b) - bytes.get(a))) console.log(`${f}\t${bytes.get(f)}\t${[...askedBy.get(f)].join(' ')}`);
