// node pipeline/art/land-details.mjs props-la2 walls-la4 ...
// Keep existing sheet indices, including the independent field-enemy atlas.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildAll, ROOT } from './pack.mjs';

const src = join(ROOT, 'assets-src');
const names = process.argv.slice(2);
if (!names.length) throw Error('Name one or more props-laN or walls-laN parts.');

for (const part of names) {
  const land = /^(?:props|walls)-(la[2-8])$/.exec(part)?.[1];
  if (!land) throw Error('Unexpected part: ' + part);
  const dir = join(ROOT, 'public/assets', land);
  const manifest = join(dir, 'pack.json');
  const book = JSON.parse(readFileSync(manifest, 'utf8'));
  const passed = readdirSync(src).filter(n => n !== part).map(part => ({ part }));
  const { packs, faults } = buildAll({ src, passed });
  if (faults.length) throw Error(faults.join('\n'));
  const result = packs.get(land);
  const add = result?.json;
  if (!add?.parts[part] || book.pack !== land || add.pxPerL !== book.pxPerL ||
      add.format !== book.format || add.groups || add.looks.length || add.held?.length) {
    throw Error(part + ': expected a base part without manifest looks, at the current land scale');
  }
  const runs = ['top', 'left', 'right', 'low'].flatMap(side => ['run_' + side, 'run_' + side + '_foot']);
  const corners = ['ul', 'ur', 'll', 'lr'].flatMap(c => ['', '_side', '_foot'].map(s => 'corner_' + c + s));
  const required = part.startsWith('props-')
    ? ['small', 'medium', 'long', 'pillar', 'crate', 'food_barrel', 'crate_break_0', 'crate_break_1', 'food_barrel_break_0', 'food_barrel_break_1']
    : [...runs, ...corners, 'gate'];
  for (const name of required) if (!add.frames[part + '/' + name]) throw Error(part + ': missing ' + name);

  const previous = book.sheets.flatMap((s, i) => s.file.startsWith(part + '-') ? [i] : []);
  if (previous.length && previous.length !== add.sheets.length) throw Error(part + ': sheet count changed; repack the land');
  for (const [key, f] of Object.entries(book.frames)) {
    if (key.startsWith(part + '/') !== previous.includes(f.sheet)) throw Error(part + ': would replace a shared sheet');
    if (key.startsWith(part + '/')) delete book.frames[key];
  }
  const indices = add.sheets.map((s, i) => {
    const at = previous[i] ?? book.sheets.length;
    const file = part + '-' + i + '.webp';
    book.sheets[at] = { ...s, file };
    writeFileSync(join(dir, file), result.files.get(s.file));
    return at;
  });
  for (const [key, f] of Object.entries(add.frames)) book.frames[key] = { ...f, sheet: indices[f.sheet] };
  book.parts[part] = add.parts[part];
  for (const table of ['sources', 'originals']) {
    for (const file of Object.keys(book[table])) if (file.startsWith('assets-src/' + part + '/')) delete book[table][file];
    Object.assign(book[table], add[table]);
  }
  book.memoryBytes = book.sheets.reduce((total, s) => total + 4 * s.width * s.height, 0);
  writeFileSync(manifest, JSON.stringify(book, null, 1) + '\n');
  console.log(part, Object.keys(add.frames).length, 'frames;', add.memoryBytes, 'bytes decoded');
}
