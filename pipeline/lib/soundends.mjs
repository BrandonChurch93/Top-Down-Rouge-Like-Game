// What ends each loop of the sound list: for every cue the plan makes to loop (the column `loop` of
// game-plan/sound/cues.tsv), the lines of { trigger, key } that end it.
//
// The reading is the sound owner's (agent/sound, tests/sound/gen/ends-gen.ts, its stand-in until this view is
// on main): each line that starts a loop (the sound triggers) is answered by the end of that way to start, the
// same for every loop that starts the same way, in the same order, so the two give the same lines.
// The few loops a rule cannot tell stand in pipeline/sound-ends.where.tsv, each with the plan's own name of
// the cue and the line of game-plan/SOUND.md the reading rests on. When the plan's row no longer bears that
// name, or that line is no row of the sound list any more, the build stops by name; a loop whose start no rule
// answers stops the build too, and no end is fallen back to.
import { parseTsv } from './util.mjs';

export class SoundEndError extends Error {}

const HEADER = ['kind', 'cue', 'name', 'value', 'plan_line'];
const KINDS = ['takenBy', 'lasting', 'whileLordLives', 'cutAtLock', 'weaponEnd', 'weaponLast', 'riderStops'];
const WORDS = ['end', 'lock', 'surface', 'under', 'stopped', 'loopWord'];
const ROW = /^\| ([A-Z]\d+) \|/;

/**
 * @param {{rows: Record<string, any>, order: string[], prov: Record<string, any>, musicOrder: string[]}} cues the sound list
 * @param {{any: string, join: string, triggers: {name: string}[], cues: Record<string, {trigger: string, key: string}[]>}} triggers the sound triggers
 * @param {{path: string, text: string}} plan game-plan/SOUND.md
 * @param {{path: string, text: string}} where
 */
export function readSoundEnds(cues, triggers, plan, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== HEADER.join('\t')) throw new SoundEndError(`${where.path}: the header must be ${HEADER.join(', ')}`);
  const planLines = plan.text.split('\n');
  const W = {}, by = Object.fromEntries(KINDS.map((k) => [k, new Map()]));
  for (const r of tsv.rows) {
    const [kind, cue, name, value = '', planLine = ''] = r.cells, at = `${where.path}:${r.line}`;
    if (kind === 'word') { if (!WORDS.includes(name) || !value) throw new SoundEndError(`${at}: "${name}" is no word the ends read`); W[name] = value; continue; }
    if (!KINDS.includes(kind)) throw new SoundEndError(`${at}: "${kind}" is no kind of row`);
    if (!(cue in cues.rows)) throw new SoundEndError(`${at}: "${cue}" is no cue of the plan's sound list`);
    if (cues.rows[cue].name !== name) throw new SoundEndError(`${at}: the plan's row ${cue} no longer bears the name "${name}" (it reads "${cues.rows[cue].name}"): the end read by hand is of other words`);
    if (by[kind].has(cue)) throw new SoundEndError(`${at}: ${cue} has two rows of the kind ${kind}`);
    const n = Number(planLine), row = Number.isInteger(n) && n > 0 ? ROW.exec(planLines[n - 1] ?? '')?.[1] : undefined;
    if (!row || !(row in cues.rows)) throw new SoundEndError(`${at}: line ${planLine} of ${plan.path} is no row of the sound list any more (the reading of ${cue} rests on it)`);
    if (kind === 'takenBy' && !(value in cues.rows)) throw new SoundEndError(`${at}: "${value}" is no cue of the plan's sound list`);
    if ((kind === 'takenBy' || kind === 'weaponEnd') === (value === '')) throw new SoundEndError(`${at}: a row of the kind ${kind} ${value === '' ? 'needs' : 'takes no'} value`);
    by[kind].set(cue, { value, line: r.line, plan: { file: plan.path, line: n, row } });
  }
  for (const w of WORDS) if (!W[w]) throw new SoundEndError(`${where.path}: no word row "${w}"`);
  const names = new Set(triggers.triggers.map((t) => t.name));
  const ANY = triggers.any, JOIN = triggers.join;
  const pair = (trigger, ...parts) => {
    if (!names.has(trigger)) throw new SoundEndError(`"${trigger}" is no trigger of the sound triggers: the ends name it`);
    return { trigger, key: parts.join(JOIN) };
  };
  const RUN_ENDS = pair('runEnded', ANY), RUN_BEGINS = pair('runBegins');
  const music = new Set(cues.musicOrder);
  // The screens at which a piece of music starts, with the cues that start there.
  const musicScreens = new Map();
  for (const cue of cues.order) {
    if (!music.has(cue)) continue;
    for (const l of triggers.cues[cue]) if (l.trigger === 'app.screen') musicScreens.set(l.key, [...(musicScreens.get(l.key) ?? []), cue]);
  }
  const usedRows = new Set();
  const hand = (kind, cue) => { const h = by[kind].get(cue); if (h) usedRows.add(`${kind} ${cue}`); return h; };

  /** The ends that answer one start line of a loop, with the words of the rule. */
  const endsOfLine = (cue, start) => {
    const parts = start.key.split(JOIN), first = parts[0];
    switch (start.trigger) {
      case 'runBegins.land': return music.has(cue) ? ['the land\'s music gives way at ring lock, a boss\'s or the lord\'s, and ends with the run', [pair('ringLocked', ANY), pair('ringLocked.lord', ANY), RUN_ENDS]] : ['from the level\'s start to its end', [RUN_ENDS]];
      case 'levelGoesOn.land': return ['a start that brings the land\'s music back: it names no end of its own', []];
      case 'scene.propInView': return ['while the rider is near the drawn prop', [pair('scene.propOutOfView', start.key), RUN_ENDS]];
      case 'ringLocked':
      case 'ringLocked.land': return ['from ring lock to the boss\'s death, or the ring\'s fall without one', [pair('bossKilled', ANY), pair('ringFell'), RUN_ENDS]];
      case 'ringLocked.lord':
      case 'lordRingLocked': return ['from ring lock to the last hit on the lord', [pair('lordKilled', start.key), RUN_ENDS]];
      case 'app.goldCount': return ['while a gold figure is counting', [pair('app.goldCount', W.end)]];
      case 'enemySpawned.body': { const t = hand('takenBy', cue); return [t ? 'the last body of the kind is gone, or the loop that takes its place starts' : 'the last body of the kind is gone', [pair('lastGone.body', first), ...(t ? [pair('bossBeat', first, t.value)] : []), RUN_ENDS]]; }
      case 'enemySpawned.form': return ['the last body of the form is gone', [pair('lastGone.form', first), RUN_ENDS]];
      case 'bossBeat': {
        // A boss's lasting thing ends at its hazard's end, named by its owner; a lord's lasting thing with the lord.
        const l = hand('lasting', cue), w = hand('whileLordLives', cue);
        return [l ? 'the boss\'s lasting thing ends at its hazard\'s end, before the body does' : w ? 'for as long as the lord lives' : 'the body of the moment is gone', [...(l ? [pair('hazardEnded.owner', start.key)] : []), ...(w ? [pair('lordKilled', ANY)] : []), pair('lastGone.body', first), RUN_ENDS]];
      }
      case 'attackBeat': { const c = hand('cutAtLock', cue); return [c ? 'the cut at the lock of the attack\'s tell' : 'the attack\'s own end', [pair('attackBeat', first, parts[1], c ? W.lock : W.end), pair('lastGone.body', first), RUN_ENDS]]; }
      case 'enemyBeat':
        if (parts[1] !== W.under) break;
        return ['the body under the ground comes up', [pair('enemyBeat', first, W.surface), pair('lastGone.body', first), RUN_ENDS]];
      case 'riderMoved.mount': return ['it stops when input stops', [pair('riderMoved', W.stopped), RUN_ENDS]];
      case 'weaponCarried': return ['all the time the weapon is carried', [pair('weaponLaidDown', first), RUN_ENDS]];
      case 'weaponFired': {
        if (hand('riderStops', cue)) return ['while the mount travels', [pair('riderMoved', W.stopped), RUN_ENDS]];
        if (hand('weaponLast', cue)) return ['the last of the weapon\'s things is gone', [pair('weaponFired.last', first), RUN_ENDS]];
        const e = hand('weaponEnd', cue);
        if (e) return ['the weapon\'s beat that ends its loop', [pair('weaponFired', first, e.value), RUN_ENDS]];
        break;
      }
      default: break;
    }
    throw new SoundEndError(`The loop ${cue} starts by ${start.trigger} ${start.key}: no rule and no row of ${where.path} gives an end for that start`);
  };
  /** The ends of a loop that a screen starts. */
  const endsOfScreens = (cue, own) => {
    if (!music.has(cue)) return ['a bed of a screen ends when another screen stands', [pair('app.screen', ANY), RUN_BEGINS]];
    const others = [...musicScreens].filter(([screen, list]) => !own.includes(screen) && list.some((other) => other !== cue)).map(([screen]) => screen);
    return ['a piece of music ends at every screen where another piece starts', [...others.map((screen) => pair('app.screen', screen)), RUN_BEGINS]];
  };

  const ends = {}, provenance = {};
  const loops = cues.order.filter((id) => cues.rows[id].loop === W.loopWord);
  let lines = 0;
  for (const cue of loops) {
    const starts = triggers.cues[cue] ?? [], out = [], how = [], whereLines = [];
    const add = (l) => { if (!out.some((had) => had.trigger === l.trigger && had.key === l.key)) out.push(l); };
    const say = ([words, list]) => { if (!how.includes(words)) how.push(words); for (const l of list) add(l); };
    const screens = starts.filter((l) => l.trigger === 'app.screen').map((l) => l.key);
    if (screens.length > 0) say(endsOfScreens(cue, screens));
    for (const start of starts) if (start.trigger !== 'app.screen') say(endsOfLine(cue, start));
    // The run's end goes last, whatever the order of the starts.
    const last = out.filter((l) => l === RUN_ENDS || l === RUN_BEGINS);
    ends[cue] = [...out.filter((l) => !last.includes(l)), ...last];
    if (ends[cue].length === 0) throw new SoundEndError(`The loop ${cue} has no end: its starts name none`);
    lines += ends[cue].length;
    const plans = [];
    for (const k of KINDS) { const h = by[k].get(cue); if (h && usedRows.has(`${k} ${cue}`)) { whereLines.push(h.line); plans.push(h.plan); } }
    provenance[cue] = { ...cues.prov[cue], field: 'loop', how: `the loop's starts (the sound triggers), each answered by its end: ${how.join('; ')}`, ...(whereLines.length ? { whereLines, plan: plans } : {}) };
  }
  for (const k of KINDS) for (const cue of by[k].keys()) if (!usedRows.has(`${k} ${cue}`)) throw new SoundEndError(`${where.path}:${by[k].get(cue).line}: the row ${k} ${cue} answers no start of that loop any more`);
  const byTrigger = {};
  for (const cue of loops) for (const t of new Set(ends[cue].map((l) => l.trigger))) byTrigger[t] = (byTrigger[t] ?? 0) + 1;
  const counts = { loops: loops.length, lines, byHand: usedRows.size, byTrigger };
  return { value: { loops, ends, counts }, provenance: { where: where.path, plan: plan.path, cues: provenance }, counts };
}
