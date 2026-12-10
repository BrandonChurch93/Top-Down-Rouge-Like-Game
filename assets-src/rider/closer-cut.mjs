// THE KNIGHT'S KEYS CUT AT THE CLOSER VIEW'S SIZE: WHAT IT WOULD COST, AND A SCRATCH PACK FOR ONE PAIR OF STILLS.
// The lead's order of Dec 6, 2026, 1:25 AM MT (the finding of status 76: at the closer view on the iPad he is drawn a
// third over his cut size). A measure and a scratch, nothing built: no file of the game, of a part or of a pack is written.
//
//   node assets-src/rider/closer-cut.mjs <row>     <row>: a row of the setting field_zoom_start_choices
//
// (1) THE MEASURE, by the packer's own cutter (pipeline/art/pack.mjs, readPart and buildPart; read, not changed): the
//     frames of `rider` and `mount-destrier` cut for 1 L at the sharpest judged window's pixels (the pack of today) and
//     at those pixels over each row of field_zoom_start_choices under 1 (the view begins closer by that row, so 1 L
//     takes that many more pixels). It STOPS unless its cut at today's size is, frame for frame, the size the pack of
//     this tree holds (public/assets/common/pack.json after `npm run art`). Into out/work/rider/closer/cut.json.
// (2) THE SCRATCH PACK, for the pair alone: the packer's own buildAll over the parts of the shared pack with a scratch
//     root whose one difference is the setting view_area_L2 times the row squared (so `sharpest` answers the closer
//     view's pixels); the other packs are linked beside it. Into out/work/rider/closer/assets/ (never committed). In it
//     EVERY part of the shared pack is cut at that size, not his alone: the pair shows him; (1) counts him.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, SHARED_PACK, buildAll, buildPart, readPart, sharpest, writeAll } from '../../pipeline/art/pack.mjs';

const stop = (why) => { console.error(`NOT PROVEN: ${why}`); process.exit(1); };
const row = Number(process.argv[2]);
const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8'));
const rows = settings.field_zoom_start_choices.value;
if (!rows.includes(row) || !(row < 1)) stop(`${process.argv[2]} is no row under 1 of field_zoom_start_choices`);
const PARTS = ['rider', 'mount-destrier'];
const today = sharpest();
const pack = JSON.parse(readFileSync(join(ROOT, 'public/assets', SHARED_PACK, 'pack.json'), 'utf8'));
const his = (name) => PARTS.includes(name.split('/')[0]);

// (1) the measure
const cut = (pxPerL) => {
  const frames = {};
  for (const name of PARTS) {
    const r = readPart(join(ROOT, 'assets-src', name));
    if (r.faults.length) stop(r.faults.join('; '));
    for (const f of buildPart(r.part, pxPerL).frames) frames[f.key] = [f.img.width, f.img.height];
  }
  return frames;
};
const sum = (frames) => Object.values(frames).reduce((n, [w, h]) => n + w * h, 0);
const now = cut(today.pxPerL);
const packed = Object.fromEntries(Object.entries(pack.frames).filter(([n]) => his(n)).map(([n, f]) => [n, [f.w, f.h]]));
for (const [n, [w, h]] of Object.entries(packed)) if (!now[n] || now[n][0] !== w || now[n][1] !== h) stop(`${n}: cut here ${now[n]}, in the pack ${w},${h}`);
if (Object.keys(now).length !== Object.keys(packed).length) stop(`cut here ${Object.keys(now).length} frames, in the pack ${Object.keys(packed).length}`);
const facts = {
  made: `node assets-src/rider/closer-cut.mjs ${row}`,
  sharpestWindow: today.name, windowsPxPerL: today.windows, packPxPerL: pack.pxPerL,
  frames: Object.keys(packed).length, sourcePxPerL: {},
  today: { pxPerL: today.pxPerL, px: sum(now), bytesLoaded: sum(now) * 4 },
  rows: {},
};
for (const name of PARTS) { const p = readPart(join(ROOT, 'assets-src', name)).part; facts.sourcePxPerL[name] = p.px / p.sizeL; }
for (const r of rows.filter((v) => v < 1)) {
  const f = cut(today.pxPerL / r);
  facts.rows[r] = { pxPerL: today.pxPerL / r, windowsPxPerL: Object.fromEntries(Object.entries(today.windows).map(([k, v]) => [k, v / r])), px: sum(f), bytesLoaded: sum(f) * 4, more: sum(f) * 4 - sum(now) * 4 };
}

// (2) the scratch pack
const work = join(ROOT, 'out/work/rider/closer');
rmSync(work, { recursive: true, force: true });
const root = join(work, 'root');
mkdirSync(join(root, 'src/data'), { recursive: true });
mkdirSync(join(root, 'assets-src'), { recursive: true });
for (const dir of ['config', 'pipeline']) symlinkSync(join(ROOT, dir), join(root, dir));
const closer = structuredClone(settings);
closer.view_area_L2.value = settings.view_area_L2.value * row * row;
writeFileSync(join(root, 'src/data/settings.json'), JSON.stringify(closer));
for (const name of Object.keys(pack.parts)) symlinkSync(join(ROOT, 'assets-src', name), join(root, 'assets-src', name));
const built = buildAll({ src: join(root, 'assets-src'), root });
if (built.faults.length) stop(built.faults.join('; '));
if (Math.abs(built.target.pxPerL - today.pxPerL / row) > 1e-6) stop(`the scratch cuts at ${built.target.pxPerL}, not at ${today.pxPerL / row}`);
const out = join(work, 'assets');
writeAll(out, built.packs);
for (const name of readdirSync(join(ROOT, 'public/assets'))) if (!existsSync(join(out, name))) symlinkSync(join(ROOT, 'public/assets', name), join(out, name));
const scratch = JSON.parse(readFileSync(join(out, SHARED_PACK, 'pack.json'), 'utf8'));
const got = Object.fromEntries(Object.entries(scratch.frames).filter(([n]) => his(n)).map(([n, f]) => [n, [f.w, f.h]]));
const want = cut(today.pxPerL / row);
for (const [n, [w, h]] of Object.entries(want)) if (!got[n] || got[n][0] !== w || got[n][1] !== h) stop(`${n}: the scratch pack holds ${got[n]}, the measure ${w},${h}`);
facts.scratch = { row, pxPerL: scratch.pxPerL, hisFramesAsMeasured: true,
  sharedPackToday: { sheets: pack.sheets.map((s) => [s.width, s.height]), bytesLoaded: pack.memoryBytes },
  sharedPackWholeAtThatSize: { sheets: scratch.sheets.map((s) => [s.width, s.height]), bytesLoaded: scratch.memoryBytes } };

// (3) THE SHARED PACK WITH HIS TWO PARTS ALONE CUT LARGER: the sheets' size, which is what the ledger of picture memory
//     counts. The packer has no factor for one part, so a scratch root holds a copy of his two folders whose part.json
//     says `size.px` times the row (fewer source pixels a L: the frames come out the very pixels of the larger cut; the
//     sizes in L of that scratch are wrong and nothing is drawn from it). Proven frame for frame against (1). Not written.
const root3 = join(work, 'root-his');
mkdirSync(join(root3, 'src/data'), { recursive: true });
mkdirSync(join(root3, 'assets-src'), { recursive: true });
for (const dir of ['config', 'pipeline']) symlinkSync(join(ROOT, dir), join(root3, dir));
symlinkSync(join(ROOT, 'src/data/settings.json'), join(root3, 'src/data/settings.json'));
for (const name of Object.keys(pack.parts)) {
  const from = join(ROOT, 'assets-src', name), to = join(root3, 'assets-src', name);
  if (!PARTS.includes(name)) { symlinkSync(from, to); continue; }
  mkdirSync(to);
  for (const f of readdirSync(from)) if (f !== 'part.json') symlinkSync(join(from, f), join(to, f));
  const m = JSON.parse(readFileSync(join(from, 'part.json'), 'utf8'));
  m.size.px = m.size.px * row;
  writeFileSync(join(to, 'part.json'), JSON.stringify(m));
}
const built3 = buildAll({ src: join(root3, 'assets-src'), root: root3 });
if (built3.faults.length) stop(built3.faults.join('; '));
const his3 = built3.packs.get(SHARED_PACK).json;
const got3 = Object.fromEntries(Object.entries(his3.frames).filter(([n]) => his(n)).map(([n, f]) => [n, [f.w, f.h]]));
for (const [n, [w, h]] of Object.entries(want)) if (!got3[n] || got3[n][0] !== w || got3[n][1] !== h) stop(`${n}: the pack of his parts alone holds ${got3[n]}, the measure ${w},${h}`);
for (const [n, f] of Object.entries(his3.frames)) if (!his(n) && (pack.frames[n]?.w !== f.w || pack.frames[n]?.h !== f.h)) stop(`${n} is not as in the pack of today`);
facts.scratch.sharedPackHisPartsAlone = { sheets: his3.sheets.map((s) => [s.width, s.height]), bytesLoaded: his3.memoryBytes, more: his3.memoryBytes - pack.memoryBytes };
rmSync(root3, { recursive: true, force: true });
writeFileSync(join(work, 'cut.json'), JSON.stringify(facts, null, 1));
console.log(JSON.stringify(facts, null, 1));
