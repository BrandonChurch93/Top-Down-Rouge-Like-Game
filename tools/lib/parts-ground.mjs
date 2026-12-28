// The file leg of the painted-ground rule. A part name alone proves nothing:
// every source frame must have a rectangle in a sheet that was actually shipped.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

/** @returns {Set<string>} */
export function packedFloor(pack, source, book, readSheet) {
  const part = 'floor-' + pack;
  assert.equal(source.pack, pack, part);
  assert.equal(source.part, part, pack);
  assert.equal(book.pack, pack, part);
  assert(book.parts[part], 'missing part ' + part);
  const names = new Set(source.frames.map(f => part + '/' + f.name));
  assert.equal(names.size, source.frames.length, 'duplicate frame in ' + part);
  assert(names.has(part + '/base'), 'missing base in ' + part);
  assert.deepEqual(new Set(Object.keys(book.frames).filter(k => k.startsWith(part + '/'))), names, 'frame set of ' + part);
  const checked = new Set();
  for (const name of names) {
    const { sheet, x, y, w, h } = book.frames[name];
    const page = book.sheets[sheet];
    assert(page && [sheet, x, y, w, h].every(Number.isInteger), 'missing rectangle for ' + name);
    assert(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= page.width && y + h <= page.height, 'bounds of ' + name);
    if (checked.has(sheet)) continue;
    // Only base sheets load regardless of level, shown bodies or staged groups.
    assert.equal(page.group, undefined, 'conditional floor sheet ' + page.file);
    assert(/^[\w.-]+\.webp$/.test(page.file), 'sheet name for ' + name);
    const bytes = readSheet(page.file);
    assert.equal(bytes.length, page.bytes, page.file);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), page.sha256, page.file);
    checked.add(sheet);
  }
  return names;
}
