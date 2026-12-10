// WHAT A PAGE ASKED OF THE NET, TOLD BY WHEN IT ASKED (row O1666 of the keeper's list; held by
// tests/doorways/asked-when.test.ts). Used by tests/doorways/ride-first-measure.mjs.
//
// `askedWhen(asks, { pressed, stepFrom, ended })`: `asks` are the page's askings, each `{ path, t }` (and what
// else its caller lays on it), `t` a time of one clock with the three:
//   `pressed`  the press of RIDE;
//   `stepFrom` the last painted frame that held no step of the ride (the page asks at the step, before the
//              frame that shows the step is painted: what is asked after this frame is "from the first step");
//   `ended`    the ride's end (the player's last press of it).
// A file asked more than once is told once, at its FIRST asking (the later ones are answered by what the
// browser kept: a server sends it once); `again` counts the later ones. An asking at the end or after it is
// in `afterEnd`, none of the three parts.
export function askedWhen(asks, { pressed, stepFrom, ended }) {
  const first = new Map();
  for (const r of [...asks].sort((a, b) => a.t - b.t)) if (!first.has(r.path)) first.set(r.path, r);
  const told = [...first.values()];
  return {
    byPress: told.filter((r) => r.t <= pressed),
    inWait: told.filter((r) => r.t > pressed && r.t <= stepFrom),
    fromStep: told.filter((r) => r.t > stepFrom && r.t < ended),
    afterEnd: told.filter((r) => r.t >= ended),
    again: asks.length - told.length,
  };
}

// The kind of a file of the site, by its path alone. `lands`: the folders of the lands (`/assets/<code>/`);
// `menus(path)`: whether the file is a row of the ledger's group of the menus; `menusName`: that group's name.
// A land's own first, then the menus', a script, the folder it lies in under the site (two deep), else `other`.
export function kindOf(path, { lands, menus, menusName }) {
  if (lands.some((dir) => path.startsWith(dir))) return 'the land\'s';
  if (menus(path)) return `the ${menusName}'`;
  if (path.endsWith('.js')) return 'scripts';
  const parts = path.split('/');
  return parts.length > 3 ? `the folder ${parts.slice(1, 3).join('/')}` : 'other';
}

// The files of each kind, counted with their bytes (`bytes` on each row).
export function byKind(list, of) {
  const kinds = {};
  for (const r of list) { const k = (kinds[kindOf(r.path, of)] ??= { files: 0, bytes: 0 }); k.files += 1; k.bytes += r.bytes; }
  return kinds;
}
