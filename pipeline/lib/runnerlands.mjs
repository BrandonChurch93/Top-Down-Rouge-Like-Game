// What the Runner of each land spills and how long it can be out of reach, in a view of its own
// (views.runnerLands), by the land's code. The rule is the plan's: the bosses' file writes that every Runner card
// names its own settings on one pattern, with the role's word in angle brackets in code marks
// (`<runner>.spill.pouches`, `<runner>.spill.coins`, `<runner>.unreachable_max_s`). This reader takes the role's
// word and the names after it from those code marks of the bosses' file; none is typed here. For a land it takes
// the one boss of the land card whose role is that word, finds the one first part its section's settings bear
// before those names (`fox`), and reads each setting of the pattern under the plan's own name (`spill.pouches`
// is `spill` then `pouches`). Beside them stand the other spills of that Runner (`events`): every setting
// `<first part>.<event>.<a last word of the spill's names>`, by the event's own name (`cart_thump`).
// It stops by name when the bosses' file holds no such code mark or two role words, when a land has no boss of
// the role or two, when a section's settings bear no first part or two, and when a setting of the pattern is
// not a number of the settings.
export class RunnerLandError extends Error {}

const SPAN = /`<([a-z_]+)>\.([A-Za-z_]+(?:\.[A-Za-z_]+)*)`/g;

/**
 * @param bossCards values of the land cards (by land: [{ name, role, settings }])
 * @param bossProv their provenance (by land: [{ file, heading, line }])
 * @param settings the settings; @param settingsProv their provenance
 * @param bosses { file, lines } of the bosses' file
 */
export function readRunnerLands(bossCards, bossProv, settings, settingsProv, bosses) {
  const where = 'view runnerLands';
  const spans = [];
  bosses.lines.forEach((l, i) => { for (const m of l.matchAll(SPAN)) spans.push({ line: i + 1, role: m[1], name: m[2], span: m[0] }); });
  if (spans.length === 0) throw new RunnerLandError(`${where}: ${bosses.file} names no setting of a role's card in code marks (\`<role>.name\`)`);
  const roles = [...new Set(spans.map((s) => s.role))];
  if (roles.length !== 1) throw new RunnerLandError(`${where}: ${bosses.file} names settings of ${roles.length} roles' cards (${roles.join(', ')}); one is read`);
  const role = roles[0];
  const names = [...new Set(spans.map((s) => s.name))];
  // the names of a spill end in the word of what is spilled (`spill.coins`, `spill.pouches`): the other spills of a
  // Runner (its events) end in one of those words too
  const spillWords = [...new Set(names.filter((n) => n.includes('.')).map((n) => n.slice(n.lastIndexOf('.') + 1)))];
  const number = (name, at) => {
    const s = settings[name];
    if (!s) throw new RunnerLandError(`${where}: ${at}: the plan holds no setting ${name}`);
    if (s.kind !== 'number' || typeof s.value !== 'number') throw new RunnerLandError(`${where}: ${at}: the setting ${name} is no number`);
    return s.value;
  };
  const put = (obj, dotted, v) => { const parts = dotted.split('.'); let o = obj; for (const p of parts.slice(0, -1)) o = (o[p] ??= {}); o[parts.at(-1)] = v; };
  const byLand = {}, prov = {};
  for (const land of Object.keys(bossCards)) {
    const at = `land ${land}`;
    const idx = bossCards[land].map((b, i) => ((b.role ?? '').toLowerCase() === role ? i : -1)).filter((i) => i >= 0);
    if (idx.length !== 1) throw new RunnerLandError(`${where}: ${at}: ${idx.length} bosses of the land card bear the role "${role}"; one is needed`);
    const boss = bossCards[land][idx[0]], bp = bossProv[land][idx[0]];
    const firsts = [...new Set(names.flatMap((n) => boss.settings.filter((s) => s.endsWith('.' + n)).map((s) => s.slice(0, -n.length - 1))))];
    if (firsts.length !== 1) throw new RunnerLandError(`${where}: ${at}: the settings of "${bp.heading}" (${bp.file} line ${bp.line}) bear ${firsts.length} first parts before the names of the pattern (${firsts.join(', ')}); one is needed`);
    const first = firsts[0];
    const entry = { boss: boss.name, [role]: first }, used = {};
    for (const n of names) { const name = `${first}.${n}`; put(entry, n, number(name, at)); used[name] = { file: settingsProv[name].file, line: settingsProv[name].line }; }
    entry.events = {};
    for (const name of Object.keys(settings).sort()) {
      const rest = name.startsWith(first + '.') ? name.slice(first.length + 1) : null;
      if (rest === null || names.includes(rest)) continue;
      const parts = rest.split('.');
      if (parts.length !== 2 || !spillWords.includes(parts[1])) continue;
      (entry.events[parts[0]] ??= {})[parts[1]] = number(name, at); used[name] = { file: settingsProv[name].file, line: settingsProv[name].line };
    }
    byLand[land] = entry;
    prov[land] = { file: bp.file, line: bp.line, heading: bp.heading, settings: used };
  }
  return {
    value: { role, names, spillWords, order: Object.keys(byLand), byLand },
    provenance: {
      file: bosses.file, line: spans[0].line,
      how: `the role's word and the names are the code marks \`<${role}>.<name>\` of ${bosses.file}; a land's Runner is the boss of that role on its land card; each number is the setting of that name on the Runner's own first part`,
      rule: { file: bosses.file, marks: spans.map(({ line, span }) => ({ line, span })) },
      byLand: prov,
    },
    counts: { lands: Object.keys(byLand).length, names: names.length, events: Object.values(byLand).reduce((n, e) => n + Object.keys(e.events).length, 0) },
  };
}
