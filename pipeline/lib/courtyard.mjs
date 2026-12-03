// The pinned pillars of the Walled Courtyard: the two rings of the one line of the plan that names
// `courtyard_pillar_count` and lists them ("inner <n> at `(x, y)`, ... and outer <n> at `(x, y)`, ..."),
// read into a view of their own (views.courtyardPillars). The setting stands as it was. No number of the
// game is typed here: a ring's count, its points and its offset are the plan's line; a line that no longer
// reads so stops the build by name.
export class CourtyardError extends Error {}

const NUM = '[+-]?\\d+(?:\\.\\d+)?';
const POINT = '`\\(' + NUM + ', ' + NUM + '\\)`';
const LIST = '(' + POINT + '(?:, ' + POINT + ')*)';

/** byPath: the plan's files (path -> { lines }); settings and their provenance as the build holds them. */
export function readCourtyardPillars(byPath, settings, settingsProv) {
  const name = 'courtyard_pillar_count';
  const count = settings[name];
  if (!count || typeof count.value !== 'number') throw new CourtyardError(`view courtyardPillars: the data holds no number ${name}`);
  const rings = new RegExp('`' + name + ' = (\\d+)`.*? arranged symmetrically in two diagonal rings measured in `(\\w+)` from centre `\\((' + NUM + '), (' + NUM + ')\\)`: (\\w+) (\\d+) at ' + LIST + ' and (\\w+) (\\d+) at ' + LIST + '\\.');
  const hits = [];
  for (const [file, md] of byPath) md.lines.forEach((l, i) => { const m = rings.exec(l); if (m) hits.push({ file, line: i + 1, m }); });
  if (hits.length !== 1) throw new CourtyardError(`view courtyardPillars: ${hits.length} lines of the plan name ${name} and list "<ring> <n> at <points> and <ring> <n> at <points>"; one is needed`);
  const { file, line, m } = hits[0], at = `${file}:${line}`;
  if (Number(m[1]) !== count.value) throw new CourtyardError(`${at} says ${name} = ${m[1]} and the setting says ${count.raw} (${settingsProv[name].file}:${settingsProv[name].line})`);
  if (m[2] !== 'L') throw new CourtyardError(`${at}: the rings are measured in \`${m[2]}\`, not in \`L\`: the view's names end in _L`);
  const centre = { x_L: Number(m[3]), y_L: Number(m[4]) };
  const order = [], out = {};
  for (const [word, n, list] of [[m[5], m[6], m[7]], [m[8], m[9], m[10]]]) {
    if (Object.hasOwn(out, word)) throw new CourtyardError(`${at}: the ring "${word}" stands twice`);
    const points = [...list.matchAll(new RegExp('\\((' + NUM + '), (' + NUM + ')\\)', 'g'))].map((p) => ({ x_L: Number(p[1]), y_L: Number(p[2]) }));
    if (points.length !== Number(n)) throw new CourtyardError(`${at}: the ring "${word}" says ${n} and lists ${points.length} points`);
    // "two diagonal rings": every point of a ring stands as far along x as along y from the centre, and all as far
    const offsets = [...new Set(points.flatMap((p) => [Math.abs(p.x_L - centre.x_L), Math.abs(p.y_L - centre.y_L)]))];
    if (offsets.length !== 1) throw new CourtyardError(`${at}: the ring "${word}" is not diagonal: its points stand ${offsets.join(', ')} from the centre`);
    if (new Set(points.map((p) => `${p.x_L},${p.y_L}`)).size !== points.length) throw new CourtyardError(`${at}: the ring "${word}" lists a point twice`);
    order.push(word); out[word] = { count: points.length, offset_L: offsets[0], points };
  }
  const all = order.reduce((s, w) => s + out[w].count, 0);
  if (all !== count.value) throw new CourtyardError(`${at}: the rings list ${all} pillars and ${name} is ${count.raw}`);
  return {
    value: { ofSetting: name, centre, order, rings: out },
    provenance: { file, line, how: `the one line of the plan that names \`${name} = <n>\` and lists the two diagonal rings as "<ring> <n> at <points> and <ring> <n> at <points>": a ring's name is the plan's word, its points are the plan's pairs in the plan's order, its offset is the one distance every point of it stands from the centre along x and along y; the counts of the two rings are the setting's number`, agreesWith: { setting: name, file: settingsProv[name].file, line: settingsProv[name].line } },
  };
}
