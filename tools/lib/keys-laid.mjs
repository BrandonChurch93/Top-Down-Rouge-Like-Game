// THE KEYS OF A LORD'S PART THAT THE GAME EVER LAYS, AND FOR HOW MANY TICKS: the parts of tools/keys-laid.mjs
// that read no rule and ride nothing (the ways the rider is steered through his fight, the count of what the
// painter laid, the record and its faults). Asked by the knight's painter (his mail of Dec 10, 2026, 11:38 AM
// MT, rows O1704 and O1650 of work/OWED.md): "WHICH KEYS OF A LORD'S PART DOES THE GAME EVER LAY, and for how
// many ticks. I painted and cured keys the game seldom or never lays, and learned it only by scratch probes."
//
// Nothing here is a number of the game: a way's bearing is a word, the round's seconds a turn are handed in by
// the caller (who reads them off the bodies' dev page), and the grid of a steer is the rules' own, handed in.

/** The ways the rider is steered while the lord's fight stands, by name, with what each is for. */
export const WAYS = {
  at: 'at the lord, always: he is hit the most and falls the soonest (the bodies\' dev page rides so at a lord where no painted elite lives)',
  round: 'the slow round of the bodies\' dev page: a bearing that turns with the tick, whatever the lord does',
  away: 'straight away from the lord, always: he has to come, so he walks',
};

/** The name of the way every ride is ridden in before the lord enters, so that all the ways share one entry. */
export const WAY_TO_ENTRY = 'at';

/**
 * The answer to an overlay of the run, as the bodies' dev page answers it (src/world/bodies/dev/dev.ts,
 * `inputs`: every overlay with its first choice); null where no overlay stands.
 * @param {{ run: { overlay: any, gateTick: number } }} state
 * @returns {object[] | null}
 */
export function overlayAnswer(state) {
  const o = state.run.overlay;
  if (o === null || o === undefined) return null;
  if (state.run.gateTick < o.inputFrom) return [];
  if (o.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
  if (o.kind === 'chest') {
    if (o.stage === 'reveal') return [{ type: 'skip' }];
    if (o.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: o.choices[0] ?? null }];
    return [{ type: 'prompt', prompt: 'chestCollect' }];
  }
  if (o.banishAsk !== null && o.banishAsk !== undefined) return [{ type: 'cancel' }];
  if (!o.cards || o.cards.length === 0) return [{ type: 'skip' }];
  return [{ type: 'pick', position: 0 }];
}

/** A steer of the rules' grid along (x, y); `+ 0` so that no minus zero goes into an input. */
function steer(x, y, grid) {
  const d = Math.hypot(x, y);
  if (!(d > 0)) return [{ type: 'steer', x: 0, y: 0 }];
  return [{ type: 'steer', x: Math.round((x / d) * grid) + 0, y: Math.round((y / d) * grid) + 0 }];
}

/**
 * The inputs of one step in the way named. `ring`: the forms whose fight locks a ring (a giant, a boss): the
 * rider goes by the first such body that lives; where none lives every way is the slow round.
 * @param {string} way one of WAYS
 * @param {{ run: any, clock: { tick: number }, rider: { pos: { x: number, y: number } }, enemies: { gone?: boolean, form: string, pos: { x: number, y: number } }[] }} state
 * @param {{ hz: number, grid: number, roundS: number, ring: readonly string[] }} of
 * @returns {object[]}
 */
export function inputsOf(way, state, of) {
  if (!Object.hasOwn(WAYS, way)) throw new Error(`keys laid: there is no way "${way}" of riding: ${Object.keys(WAYS).join(', ')}`);
  const answered = overlayAnswer(state);
  if (answered !== null) return answered;
  const lord = way === 'round' ? undefined : state.enemies.find((e) => !e.gone && of.ring.includes(e.form));
  if (lord) {
    const dx = lord.pos.x - state.rider.pos.x, dy = lord.pos.y - state.rider.pos.y;
    return way === 'away' ? steer(-dx, -dy, of.grid) : steer(dx, dy, of.grid);
  }
  const turn = (state.clock.tick / (of.roundS * of.hz)) * 2 * Math.PI;
  return steer(Math.cos(turn), Math.sin(turn), of.grid);
}

/**
 * The key a painter laid, of the names it handed the sink in one picture: the first that is the part's own and
 * is no outline frame and no flash frame, as the bodies' dev page reads it (dev.ts, `counted`); '' where it
 * laid none (a dead body whose last key has faded lays nothing).
 * @param {string} part @param {readonly string[]} names @returns {string}
 */
export function keyOf(part, names) {
  for (const name of names) {
    if (name.startsWith(`${part}/`) && !name.includes('/edge-') && !name.includes('/flash-')) return name.slice(part.length + 1).replace(/^(?:nohead|head)-/, '');
  }
  return '';
}

/**
 * The count of one ride. `note(tick, key, said)` once a tick the lord's item was handed to his painter (`said`:
 * the step the scene says of him and his phase); `unseen(tick)` once a tick the fight stood and the scene
 * handed his painter nothing (he stood outside the window, or his body was no longer listed).
 */
export function tally() {
  /** @type {Map<string, { ticks: number, first: number, last: number, said: Set<string> }>} */
  const keys = new Map();
  let handed = 0, unseen = 0, none = 0;
  return {
    note(tick, key, said) {
      handed += 1;
      if (key === '') { none += 1; return; }
      const k = keys.get(key) ?? { ticks: 0, first: tick, last: tick, said: new Set() };
      k.ticks += 1; k.last = tick; k.said.add(said);
      keys.set(key, k);
    },
    unseen() { unseen += 1; },
    /** @returns {{ handed: number, unseen: number, none: number, keys: Record<string, { ticks: number, first: number, last: number, said: string[] }> }} */
    done() {
      /** @type {Record<string, { ticks: number, first: number, last: number, said: string[] }>} */
      const out = {};
      for (const name of [...keys.keys()].sort()) { const k = keys.get(name); out[name] = { ticks: k.ticks, first: k.first, last: k.last, said: [...k.said].sort() }; }
      return { handed, unseen, none, keys: out };
    },
  };
}

/**
 * The record of a part: every key of the part's list with the ticks each ride laid it, and the keys no ride
 * laid. `rides`: each way's count (tally().done()) with how the ride ended.
 * @param {{ part: string, look: string, level: string, seed: number, window: string, dataSet: string, entryTick: number, keys: readonly string[], rides: { way: string, ended: string, ticks: number, handed: number, unseen: number, none: number, keys: Record<string, { ticks: number, first: number, last: number, said: string[] }> }[] }} of
 */
export function recordOf(of) {
  const known = new Set(of.keys);
  /** @type {Record<string, { ticks: number, by: Record<string, number> }>} */
  const keys = {};
  for (const name of [...of.keys].sort()) {
    /** @type {Record<string, number>} */
    const by = {};
    let ticks = 0;
    for (const r of of.rides) { const k = r.keys[name]; if (k) { by[r.way] = k.ticks; ticks += k.ticks; } }
    keys[name] = { ticks, by };
  }
  const strangers = [...new Set(of.rides.flatMap((r) => Object.keys(r.keys)))].filter((k) => !known.has(k)).sort();
  return {
    part: of.part, look: of.look, level: of.level, seed: of.seed, window: of.window, dataSet: of.dataSet, entryTick: of.entryTick,
    rides: of.rides.map((r) => ({ way: r.way, ended: r.ended, ticks: r.ticks, handed: r.handed, unseen: r.unseen, none: r.none, keysLaid: Object.keys(r.keys).length })),
    keys,
    neverLaid: neverLaid({ keys }),
    // a key the painter laid that the part's list does not hold: none, unless the list and the pack part ways
    strangers,
  };
}

/** The keys of a record that no ride laid, in the list's order of names. @param {{ keys: Record<string, { ticks: number }> }} record @returns {string[]} */
export function neverLaid(record) {
  return Object.keys(record.keys).filter((k) => !(record.keys[k].ticks > 0)).sort();
}

/**
 * What is wrong with a kept record against the tree it stands in: a key of the part's list it does not hold, a
 * key it holds that the list has no more, a `neverLaid` that is not what its own counts say, a key the painter
 * laid that the list does not hold, no ride.
 * @param {any} record @param {readonly string[]} keysNow @returns {string[]}
 */
export function recordFaults(record, keysNow) {
  const faults = [];
  if (!record || typeof record !== 'object' || typeof record.keys !== 'object' || record.keys === null) return ['the record holds no keys'];
  const held = new Set(Object.keys(record.keys)), now = new Set(keysNow);
  for (const k of [...now].sort()) if (!held.has(k)) faults.push(`the part's list holds the key ${k} and the record does not: ride again`);
  for (const k of [...held].sort()) if (!now.has(k)) faults.push(`the record holds the key ${k} and the part's list does not: ride again`);
  const never = neverLaid(record);
  if (JSON.stringify(never) !== JSON.stringify(record.neverLaid ?? null)) faults.push(`the record's neverLaid (${(record.neverLaid ?? []).join(', ')}) is not what its counts say (${never.join(', ')})`);
  for (const k of record.strangers ?? []) faults.push(`a ride laid the key ${k}, which the part's list does not hold`);
  if (!Array.isArray(record.rides) || record.rides.length === 0) faults.push('the record names no ride');
  return faults;
}

/**
 * The line of a record that was ridden on another data set than the head's; null where it is the head's.
 * PICK (the knight's painter's mail names no rule for a record that the data moves under; rule 5 of the build,
 * "the reading that is easiest to undo"): this is NO fault of recordFaults and turns no test red: a builder who
 * moves the data set is not stopped by a count of keys, and the kept record says the data set it was ridden on.
 * The tool's `--check` rides again and fails where the counts moved. To undo: push this line in recordFaults.
 * @param {{ dataSet: string }} record @param {string} dataSetNow @returns {string | null}
 */
export function recordStale(record, dataSetNow) {
  return record.dataSet === dataSetNow ? null : `the record was ridden on the data set ${record.dataSet} and the head's is ${dataSetNow}: ride again (node tools/keys-laid.mjs --check)`;
}

/**
 * Where two records of the same part part ways, line by line; none where a second ride gave the first again.
 * @param {any} kept @param {any} ridden @returns {string[]}
 */
export function recordsDiffer(kept, ridden) {
  const out = [];
  for (const f of ['part', 'look', 'level', 'seed', 'window', 'dataSet', 'entryTick']) if (kept[f] !== ridden[f]) out.push(`${f}: kept ${kept[f]}, ridden ${ridden[f]}`);
  if (JSON.stringify(kept.rides) !== JSON.stringify(ridden.rides)) out.push(`the rides: kept ${JSON.stringify(kept.rides)}, ridden ${JSON.stringify(ridden.rides)}`);
  for (const k of [...new Set([...Object.keys(kept.keys ?? {}), ...Object.keys(ridden.keys ?? {})])].sort()) {
    const a = JSON.stringify(kept.keys?.[k] ?? null), b = JSON.stringify(ridden.keys?.[k] ?? null);
    if (a !== b) out.push(`${k}: kept ${a}, ridden ${b}`);
  }
  return out;
}

/** The lines the tool prints of a record: each ride, each key with its ticks, the keys never laid. @param {any} record @returns {string[]} */
export function linesOf(record) {
  const lines = [`keys laid: ${record.part} (${record.look}), level ${record.level}, seed ${record.seed}, window ${record.window}, data set ${record.dataSet}; he enters at tick ${record.entryTick}`];
  for (const r of record.rides) lines.push(`  ride "${r.way}": ${r.ticks} ticks from his entry, ended: ${r.ended}; his painter handed him on ${r.handed} of them (${r.unseen} not: outside the window or no longer listed), ${r.none} with no key laid (his dead body faded out); ${r.keysLaid} keys laid`);
  const ways = record.rides.map((r) => r.way);
  const names = Object.keys(record.keys);
  const broad = Math.max(...names.map((k) => k.length), 3);
  lines.push(`  ${'key'.padEnd(broad)}  ${ways.map((w) => w.padStart(7)).join(' ')}   ticks in all`);
  for (const k of names) lines.push(`  ${k.padEnd(broad)}  ${ways.map((w) => String(record.keys[k].by[w] ?? 0).padStart(7)).join(' ')}   ${record.keys[k].ticks}`);
  lines.push(record.neverLaid.length === 0
    ? `keys laid: every one of the ${names.length} keys is laid by some ride`
    : `keys laid: ${record.neverLaid.length} of the ${names.length} keys are laid by NO ride: ${record.neverLaid.join(', ')}`);
  return lines;
}
