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
//
// A boss's moment that lasts, and ends before the body does, says its end in a row of its own kind:
//   lastsAs        the lasting thing is the hazard of a card of the boss kit, whose code stands in the cue's own row
//                  of the plan ("ground effect that stays (M3)"): it ends at `hazardEnded.owner`, keyed by the body
//                  and the card's own name, read from the kit cards (the word a hazard carries is its attack's);
//   endedBy        another cue of the same body, on the plan's row of that cue, is the moment that ends the loop
//                  (the Loose Drum's roll ends where the drum breaks): `bossBeat`, keyed by the body and that cue;
//   endedByMoment  a moment of the boss's own that is no cue of the plan: `bossBeat`, keyed by the body and the
//                  moment's short name.
//
// The gold's count is started by the app in the chest's show and ends as the count stops. A show that is left
// with the count unfinished sends no end of the count; such a moment of the show ends the loop too:
//   endedAtShow    a moment of `app.chestShow`, by its short name, beside the count's own end, in the rows' order
//                  (the sound owner's lines of Dec 5, 2026, 1:27 PM MT: `skip`, the moment the cue of a skipped
//                  show starts at; and `cut`, the show cut in mid count where Reduce Motion is turned on, a
//                  moment that starts no cue and a word of the sound owner's, his PICK, said to the lead).
//
// PICK of the sound's owner (agent/sound, tests/sound/gen/ends-gen.ts, ENDED_BY), ruled yes by the lead on
// Dec 3, 2026, 1:58 PM MT: the short name of a moment of the kind endedByMoment (`cloudGone`, the Moth's last
// cloud gone) is no word of the plan. The plan names the loop (game-plan/SOUND.md l.897) and no end of it; the
// name stands in the where file as the contract's bossBeat has its short names, and in no setting.
import { parseTsv } from './util.mjs';

export class SoundEndError extends Error {}

/**
 * The triggers of the list that wait: named by no line that starts a cue and by no end of a loop. Such a row
 * is told by no one (the lead's ruling of Dec 4, 2026, 11:03 PM MT, row O1324 of the mapper: the word of a
 * contract not yet written leaves the data); the build stops on it (pipeline/lib/build.mjs).
 */
export function triggersThatWait(triggers, ends) {
  const named = new Set();
  for (const lines of Object.values(triggers.cues)) for (const l of lines) named.add(l.trigger);
  for (const lines of Object.values(ends.ends)) for (const l of lines) named.add(l.trigger);
  return triggers.triggers.map((x) => x.name).filter((name) => !named.has(name));
}

const HEADER = ['kind', 'cue', 'name', 'value', 'plan_line'];
const KINDS = ['takenBy', 'lastsAs', 'endedBy', 'endedByMoment', 'whileLordLives', 'cutAtLock', 'weaponEnd', 'weaponLast', 'riderStops', 'endedAtShow'];
/** The kinds whose row carries a value. */
const VALUED = ['takenBy', 'lastsAs', 'endedBy', 'endedByMoment', 'weaponEnd', 'endedAtShow'];
/** The kinds a loop may have more than one row of, each of another value. */
const MANY = ['endedBy', 'endedByMoment', 'endedAtShow'];
const MOMENT = /^[a-z][A-Za-z]*$/;
/** The body a cue's name speaks of: the words before the first colon. */
const bodyOf = (name) => name.split(':')[0];
const WORDS = ['end', 'lock', 'under', 'stopped', 'loopWord'];
const ROW = /^\| ([A-Z]\d+) \|/;

/**
 * @param {{rows: Record<string, any>, order: string[], prov: Record<string, any>, musicOrder: string[]}} cues the sound list
 * @param {{any: string, join: string, triggers: {name: string}[], cues: Record<string, {trigger: string, key: string}[]>}} triggers the sound triggers
 * @param {{path: string, text: string}} plan game-plan/SOUND.md
 * @param {{path: string, text: string}} where
 * @param {{cards: Record<string, {name: string}>}} kitCards the cards of the boss kit
 */
export function readSoundEnds(cues, triggers, plan, where, kitCards) {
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
    const had = by[kind].get(cue) ?? [];
    if (had.length > 0 && (!MANY.includes(kind) || had.some((h) => h.value === value))) throw new SoundEndError(`${at}: ${cue} has two rows of the kind ${kind}${MANY.includes(kind) ? ` and the value "${value}"` : ''}`);
    const n = Number(planLine), row = Number.isInteger(n) && n > 0 ? ROW.exec(planLines[n - 1] ?? '')?.[1] : undefined;
    if (!row || !(row in cues.rows)) throw new SoundEndError(`${at}: line ${planLine} of ${plan.path} is no row of the sound list any more (the reading of ${cue} rests on it)`);
    if (kind === 'takenBy' && !(value in cues.rows)) throw new SoundEndError(`${at}: "${value}" is no cue of the plan's sound list`);
    if (VALUED.includes(kind) === (value === '')) throw new SoundEndError(`${at}: a row of the kind ${kind} ${value === '' ? 'needs' : 'takes no'} value`);
    if (kind === 'lastsAs') {
      if (!kitCards?.cards || !(value in kitCards.cards)) throw new SoundEndError(`${at}: "${value}" is no card of the boss kit`);
      if (row !== cue || !planLines[n - 1].includes(`(${value})`)) throw new SoundEndError(`${at}: line ${planLine} of ${plan.path} no longer names the kit card (${value}) in the row of ${cue}: the lasting thing is of another card`);
    }
    if (kind === 'endedBy') {
      if (!(value in cues.rows)) throw new SoundEndError(`${at}: "${value}" is no cue of the plan's sound list`);
      if (row !== value) throw new SoundEndError(`${at}: line ${planLine} of ${plan.path} is the row of ${row} and not of ${value}: the cue that ends ${cue} stands elsewhere`);
      if (bodyOf(cues.rows[value].name) !== bodyOf(name)) throw new SoundEndError(`${at}: the cue ${value} ("${cues.rows[value].name}") is of another body than ${cue}: it cannot end that loop`);
    }
    if (kind === 'endedByMoment') {
      if (value in cues.rows || !MOMENT.test(value)) throw new SoundEndError(`${at}: "${value}" is no short name of a moment (a cue of the list goes in a row of the kind endedBy)`);
      if (row !== cue) throw new SoundEndError(`${at}: line ${planLine} of ${plan.path} is the row of ${row} and not of ${cue}: the reading of the moment rests on the loop's own row`);
    }
    if (kind === 'endedAtShow') {
      if (value in cues.rows || !MOMENT.test(value)) throw new SoundEndError(`${at}: "${value}" is no short name of a moment of the show`);
      if (row !== cue) throw new SoundEndError(`${at}: line ${planLine} of ${plan.path} is the row of ${row} and not of ${cue}: the reading of the moment rests on the loop's own row`);
    }
    by[kind].set(cue, [...had, { value, line: r.line, plan: { file: plan.path, line: n, row } }]);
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
  /** Every row of a kind for a loop, marked as used. */
  const hands = (kind, cue) => { const list = by[kind].get(cue) ?? []; for (const h of list) usedRows.add(`${kind} ${cue} ${h.value}`); return list; };
  const hand = (kind, cue) => hands(kind, cue)[0];

  /** The ends that answer one start line of a loop, with the words of the rule. */
  const endsOfLine = (cue, start) => {
    const parts = start.key.split(JOIN), first = parts[0];
    switch (start.trigger) {
      case 'runBegins.land': return music.has(cue) ? ['the land\'s music gives way at ring lock, a boss\'s or the lord\'s, and ends with the run', [pair('ringLocked', ANY), pair('ringLocked.lord', ANY), RUN_ENDS]] : ['from the level\'s start to its end', [RUN_ENDS]];
      case 'levelGoesOn.land': return ['a start that brings the land\'s music back: it names no end of its own', []];
      case 'scene.propInView': return ['while the rider is near the drawn prop', [pair('scene.propOutOfView', start.key), RUN_ENDS]];
      case 'ringLocked':
      case 'ringLocked.land': return ['from ring lock to the boss\'s death, or the ring\'s fall without one', [pair('bossKilled', ANY), pair('ringFell'), RUN_ENDS]];
      case 'ringLocked.lord': return ['from ring lock to the last hit on the lord', [pair('lordKilled', start.key), RUN_ENDS]];
      case 'app.goldCount': {
        // The count is the chest's show's: where the show is left before the count has run out, the count's own
        // end is not sent, and the loop ends at that moment of the show, named in a row endedAtShow.
        const shows = hands('endedAtShow', cue);
        return [shows.length ? 'while a gold figure is counting, or until a moment of the chest\'s show that leaves the count unfinished' : 'while a gold figure is counting', [pair('app.goldCount', W.end), ...shows.map((m) => pair('app.chestShow', m.value))]];
      }
      case 'enemySpawned.body': { const t = hand('takenBy', cue); return [t ? 'the last body of the kind is gone, or the loop that takes its place starts' : 'the last body of the kind is gone', [pair('lastGone.body', first), ...(t ? [pair('bossBeat', first, t.value)] : []), RUN_ENDS]]; }
      case 'enemySpawned.form': return ['the last body of the form is gone', [pair('lastGone.form', first), RUN_ENDS]];
      case 'bossBeat': {
        // A boss's lasting thing ends at its hazard's end, under the name of the hazard's card, or at the moment
        // that ends it; a lord's lasting thing with the lord. The order is the sound owner's.
        const a = hand('lastsAs', cue), by2 = [...hands('endedBy', cue), ...hands('endedByMoment', cue)], w = hand('whileLordLives', cue);
        const words = [a ? 'the boss\'s lasting thing ends at the end of its hazard, named by its kit card, before the body does' : null,
          by2.length ? 'the boss\'s lasting thing ends at the moment that ends it, before the body does' : null, w ? 'for as long as the lord lives' : null].filter(Boolean);
        return [words.length ? words.join(', and ') : 'the body of the moment is gone',
          [...(a ? [pair('hazardEnded.owner', first, kitCards.cards[a.value].name)] : []), ...by2.map((m) => pair('bossBeat', first, m.value)), ...(w ? [pair('lordKilled', ANY)] : []), pair('lastGone.body', first), RUN_ENDS]];
      }
      case 'attackBeat': { const c = hand('cutAtLock', cue); return [c ? 'the cut at the lock of the attack\'s tell' : 'the attack\'s own end', [pair('attackBeat', first, parts[1], c ? W.lock : W.end), pair('lastGone.body', first), RUN_ENDS]]; }
      case 'enemyBeat':
        if (parts[1] !== W.under) break;
        // One voice a kind: the loop ends when the LAST body of the kind that is under the ground comes up, or is
        // gone while under (the trigger `lastUp.body`, told by the sound from the rules' events as `lastGone.body`
        // is), never at one body's own coming up while others of its kind are still under.
        return ['the last body of the kind under the ground comes up', [pair('lastUp.body', first), pair('lastGone.body', first), RUN_ENDS]];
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
    for (const k of KINDS) for (const h of by[k].get(cue) ?? []) if (usedRows.has(`${k} ${cue} ${h.value}`)) { whereLines.push(h.line); plans.push(h.plan); }
    provenance[cue] = { ...cues.prov[cue], field: 'loop', how: `the loop's starts (the sound triggers), each answered by its end: ${how.join('; ')}`, ...(whereLines.length ? { whereLines, plan: plans } : {}) };
  }
  for (const k of KINDS) for (const [cue, list] of by[k]) for (const h of list) if (!usedRows.has(`${k} ${cue} ${h.value}`)) throw new SoundEndError(`${where.path}:${h.line}: the row ${k} ${cue} answers no start of that loop any more`);
  const byTrigger = {};
  for (const cue of loops) for (const t of new Set(ends[cue].map((l) => l.trigger))) byTrigger[t] = (byTrigger[t] ?? 0) + 1;
  const counts = { loops: loops.length, lines, byHand: usedRows.size, byTrigger };
  return { value: { loops, ends, counts }, provenance: { where: where.path, plan: plan.path, cues: provenance }, counts };
}
