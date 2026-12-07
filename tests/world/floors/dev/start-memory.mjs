// THE COST OF AN OFFER'S PACK IN PICTURE MEMORY, BY THE KIT'S OWN LEDGER, READING ONLY (the lead's order of Dec 7,
// 2026, 1:35 AM MT: "with the cost in picture memory at the heaviest moment measured by the check of the kit
// builder or named NOT MEASURED").
//   node tests/world/floors/dev/start-memory.mjs --today out/work/floors/assets --offer out/work/floors/start-cut-pack --out out/work/floors/start-memory
// It writes nothing outside the folder --out (under out/): no file of public/, no ledger, no table.
//
// HOW: the ledger's own `measure` (src/app/doorways/picture-memory.mjs) counts every picture under a folder laid as
// public/ is, by each file's own header, and sums the peak by its rules; it takes the folder as a word. For each of
// the two packs (the game's files as this tree packs them, and the same with the offer's files in place: both made
// under out/ by the game's own packer, tests/world/floors/dev/courtyard-still.mjs) a folder is laid under --out by
// LINKS: public/ as it stands, but for the packs the packer made, which are the pack's own. The table of what a level
// loads (pipeline/art/LEVELS.tsv) is of the packs of public/, so it is made anew for each folder, in memory alone, by
// the sheets' own `tableOf` (pipeline/art/dev/levels.mjs) with the modules that script loads. The page's own textures
// and the played row are the kit's records as they stand (pipeline/PICTURE-MEMORY.page.json): NOT PLAYED ANEW with
// the offer. They count what the page holds BESIDE the land's sheets, which the offer does not touch.
// It measures public/ itself too, the ledger's own way, so that the folder laid by links can be held to it: where
// this tree's packed sources weigh what public/ weighs, "today" here is the ledger's today.
// No number of the game is typed here.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { at, args } from '../../../../tools/lib.mjs';
import { openTs } from '../../../../tools/load-ts.mjs';
import { measure, playedJudged, readPageRow, readPlayedRow, browsersOwn, landCodes, mb, SHIPS, LEDGER, PAGE_RECORD } from '../../../../src/app/doorways/picture-memory.mjs';
import { levelsOf, heaviestLevels } from '../../../../src/app/doorways/level-table.mjs';
import { tableOf, shownOf } from '../../../../pipeline/art/dev/levels.mjs';

const a = args(process.argv.slice(2));
const OUT = String(a.out ?? '').replace(/\/$/, '');
if (!OUT.startsWith('out/') || typeof a.today !== 'string' || typeof a.offer !== 'string') { console.error('start-memory: --today <pack> --offer <pack> --out <a folder under out/>'); process.exit(1); }
for (const p of [a.today, a.offer]) if (!p.startsWith('out/') || !existsSync(at(p))) { console.error(`start-memory: there is no pack ${p} under out/`); process.exit(1); }

/** A folder laid as public/ is, by links: every entry of public/ and of public/assets/, but a pack the packer made is the pack's own. */
function lay(name, pack) {
  const dir = `${OUT}/${name}`;
  rmSync(at(dir), { recursive: true, force: true });
  mkdirSync(at(`${dir}/assets`), { recursive: true });
  for (const n of readdirSync(at(SHIPS))) if (n !== 'assets') symlinkSync(at(`${SHIPS}/${n}`), at(`${dir}/${n}`));
  const own = new Set(readdirSync(at(pack)));
  const names = readdirSync(at(`${SHIPS}/assets`));
  for (const n of own) if (!names.includes(n)) throw new Error(`${pack} holds ${n}, which public/assets does not`);
  for (const n of names) symlinkSync(own.has(n) ? at(`${pack}/${n}`) : at(`${SHIPS}/assets/${n}`), at(`${dir}/assets/${n}`));
  return { dir, own: [...own].sort() };
}

const list = JSON.parse(readFileSync(at('src/world/sheets/packs.json'), 'utf8')).packs;
const codes = landCodes();
const ts = await openTs();
let failed = false;
try {
  const { groupsOf } = await ts.load('src/world/sheets/levels.ts');
  const { levels } = await ts.load('src/data/index.ts');
  const shown = shownOf({ sim: await ts.load('src/sim/director/index.ts'), contract: await ts.load('src/sim/contract/index.ts'), kinds: await ts.load('src/scenes/level/kinds.ts') });
  const records = { page: readPageRow(), played: readPlayedRow(), own: browsersOwn() };

  /** The ledger's measure of a folder laid as public/, with the table of its own packs. */
  const read = (dir) => {
    const packs = list.map((n) => at(dir, 'assets', n, 'pack.json')).filter((f) => existsSync(f)).map((f) => JSON.parse(readFileSync(f, 'utf8')));
    const table = tableOf(packs, levels, groupsOf, shown);
    const m = measure({ dir: at(dir), ...records, levels: heaviestLevels(levelsOf(table), codes) });
    const j = playedJudged(m, codes);
    const land = m.groups.find((g) => g.group === m.peakLand) ?? null;
    const pack = m.peakLand === null ? null : packs.find((p) => p.pack.toUpperCase() === m.peakLand) ?? null;
    return {
      folder: dir, pictures: m.rows.length, peakBytes: m.peakBytes, peakMb: mb(m.peakBytes), peakWith: m.peakWith, peakWords: m.peakWords, dangerMb: m.plan.dangerMb,
      theHeaviestLand: land === null ? null : { land: land.group, level: land.level ?? null, bytesOfThatLevel: land.bytes, whole: land.whole ?? land.bytes },
      theLandsBaseSheets: pack === null ? null : pack.sheets.filter((s) => s.group === undefined).map((s) => ({ file: s.file, width: s.width, height: s.height, bytes: s.width * s.height * 4 })),
      played: j.bytes === null ? null : { window: j.window, besideItsLandBytes: j.of.beside ?? null, at: j.of.at ?? null, withTheHeaviestLandBytes: j.bytes, mb: mb(j.bytes), tripwireMb: j.tripBytes / 1e6 },
      faults: [...m.faults, ...j.faults],
    };
  };

  const ledger = (() => {
    const m = measure();
    const j = playedJudged(m, codes);
    return { folder: SHIPS, pictures: m.rows.length, peakBytes: m.peakBytes, peakMb: mb(m.peakBytes), peakWith: m.peakWith, played: j.bytes === null ? null : { withTheHeaviestLandBytes: j.bytes, mb: mb(j.bytes) }, faults: [...m.faults, ...j.faults] };
  })();
  const today = read(lay('today', a.today).dir);
  const offer = read(lay('offer', a.offer).dir);
  const base = (r) => (r.theLandsBaseSheets ?? []).reduce((n, s) => n + s.bytes, 0);
  const facts = {
    made: `node tests/world/floors/dev/start-memory.mjs --today ${a.today} --offer ${a.offer} --out ${OUT}`,
    by: `measure and playedJudged of src/app/doorways/picture-memory.mjs; tableOf of pipeline/art/dev/levels.mjs; the page's and the played records of ${PAGE_RECORD} as they stand (not played anew)`,
    theLedgerOfPublic: ledger, today, offer,
    todayIsTheLedgers: today.peakBytes === ledger.peakBytes && today.pictures === ledger.pictures,
    more: { peakBytes: offer.peakBytes - today.peakBytes, theLandsBaseSheetsBytes: base(offer) - base(today), playedBytes: offer.played && today.played ? offer.played.withTheHeaviestLandBytes - today.played.withTheHeaviestLandBytes : null },
  };
  mkdirSync(at(OUT), { recursive: true });
  writeFileSync(at(`${OUT}/MEMORY.json`), JSON.stringify(facts, null, 2) + '\n');
  const line = (word, r) => `start-memory: ${word}: ${r.pictures} pictures; peak ${r.peakMb} MB of ${r.dangerMb ?? today.dangerMb} MB${r.theHeaviestLand ? ` (with ${r.theHeaviestLand.land}, its heaviest level ${r.theHeaviestLand.level}, ${mb(r.theHeaviestLand.bytesOfThatLevel)} MB)` : ''}${r.played ? `; the played row ${r.played.mb} MB${r.played.tripwireMb ? ` of the tripwire of ${r.played.tripwireMb} MB` : ''}` : ''}${r.theLandsBaseSheets ? `; the land's base sheets ${r.theLandsBaseSheets.map((s) => `${s.width}x${s.height}`).join(', ')}` : ''}; faults ${r.faults.length}`;
  console.log(line(`${LEDGER}'s own measure of ${SHIPS}/`, ledger));
  console.log(line('today (this tree\'s files, packed under out/)', today));
  console.log(line('the offer', offer));
  for (const f of [...today.faults, ...offer.faults]) console.log(`start-memory: a fault of the ledger's: ${f}`);
  console.log(`start-memory: the offer holds ${facts.more.peakBytes} B more at the peak (${mb(facts.more.peakBytes)} MB), ${facts.more.theLandsBaseSheetsBytes} B more in the land's base sheets; today here ${facts.todayIsTheLedgers ? 'IS' : 'IS NOT'} the ledger's today`);
} catch (e) { failed = true; console.error(e); } finally { await ts.close(); }
process.exit(failed ? 1 : 0);
