// The standalone player carries a single source path by its position in
// originals. All other frame shapes stay verbatim, as do the sheet groups.
export function compactFrames(pack) {
  const paths = new Map(Object.keys(pack.originals).map((path, i) => [path, i]));
  const frames = { ...pack.frames };
  for (const [name, frame] of Object.entries(frames)) {
    if (frame.from?.length !== 1 || Object.keys(frame).slice(0, 10).join() !== 'sheet,x,y,w,h,wL,hL,ax,ay,from') continue;
    const index = paths.get(frame.from[0]);
    if (index === undefined) continue;
    const { sheet, x, y, w, h, wL, hL, ax, ay, from, ...extra } = frame;
    const row = [sheet, x, y, w, h, wL, hL, ax, ay, index];
    if (Object.keys(extra).length) row.push(extra);
    frames[name] = row;
  }
  return { ...pack, frames, frameTuples: 1 };
}

// Expand once, on response, before the loader caches or selects a group.
export function expandFrames(pack) {
  if (pack?.frameTuples !== 1) return pack;
  const paths = Object.keys(pack.originals);
  for (const name of Object.keys(pack.frames)) {
    const row = pack.frames[name];
    if (!Array.isArray(row)) continue;
    const [sheet, x, y, w, h, wL, hL, ax, ay, index, extra] = row;
    if (paths[index] === undefined) throw Error('Missing frame original: ' + name);
    pack.frames[name] = { sheet, x, y, w, h, wL, hL, ax, ay, from: [paths[index]], ...extra };
  }
  delete pack.frameTuples;
  return pack;
}
