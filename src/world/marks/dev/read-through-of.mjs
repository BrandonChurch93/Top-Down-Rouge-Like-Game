// The judge's second count from the command line (read-through.mjs), a dev tool of the marks' painter:
//   node src/world/marks/dev/read-through-of.mjs --on <png> --off <png> --bare <png> [--palette <name>] [--edge <RRGGBB>] [--name <words>]
// `on`: the mark with the thing over it; `off`: the mark with nothing over it; `bare`: neither; three stills
// of one tick, one ride, one window. The plan's distance and ratio and the palette's two colours are read
// as the judge reads them (tools/lib/mark-floor.mjs: lawOf, paletteOf). It says one line and, with --json,
// the figures. It writes nothing and ends with 1 where the count fails.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { colourOf, lawOf, paletteOf } from '../../../../tools/lib/mark-floor.mjs';
import { decodePng } from '../../../../tools/lib/png.mjs';
import { MARK_FLOOR } from '../../../../tools/mark-floor.mjs';
import { readThroughLine, readThroughOf } from './read-through.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const args = process.argv.slice(2);
const arg = (name) => { const i = args.indexOf(`--${name}`); return i < 0 ? undefined : args[i + 1]; };
const need = (name) => { const v = arg(name); if (v === undefined) throw new Error(`--${name} <file> is asked`); return v; };
const law = lawOf(readFileSync(join(root, MARK_FLOOR.plan), 'utf8'));
const palette = paletteOf(JSON.parse(readFileSync(join(root, MARK_FLOOR.tables), 'utf8')), arg('palette') ?? 'default');
const how = { rim: arg('edge') ? colourOf(arg('edge')) : palette.rim, bright: palette.bright, law };
const pic = (name) => decodePng(readFileSync(resolve(need(name))));
const r = readThroughOf(pic('on'), pic('off'), pic('bare'), how);
console.log(`read-through: ${readThroughLine(arg('name') ?? need('on'), law, r)}`);
if (args.includes('--json')) console.log(JSON.stringify(r));
process.exitCode = r.passed ? 0 : 1;
