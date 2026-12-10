// The sound of an elite form's move (views.eliteMoveSounds). The plan (game-plan/SOUND.md, section 5.3): "the
// elite form of a regular enemy's move plays the regular's sound one fixed step lower, set once here: a
// playback rate of <n>". The view holds that rate, read from that line, and for every cue a regular's move
// starts the lines of the elite form's move: the same body and beat, with the name of the elite card's attack.
// The lines of the sound triggers themselves stay as they are (soundTriggers.cues): a line of this view is a
// line played at the rate, and stands beside them.
//
// Which card is the elite form of which: the cards of game-plan/ENEMIES-behaviours.md stand under their
// behaviour's heading in the plan's order, and the card of an elite form (its heading bears the word of the row
// `elite` after the attack's name) follows the card of the regular's move it is the form of. The words looked
// for are the rows of pipeline/elite-move-sounds.where.tsv; no name of a card and no number is typed here. It
// stops by name when the rule's line or the rate no longer reads so, when an elite card opens its behaviour or
// follows another elite card, when two elite cards bear one attack's name, when a cue of a regular's move is a
// loop (the end of the elite form's loop is not built), when the plan's own count on the rule's line ("<n> of
// the <n> elite and giant cards of the behaviours file do this and <n> add a short sound of their own") no
// longer agrees with the cards and the lines, and when no line is made at all.
// A card whose attack a line of the sound triggers names already (the "short sound of their own") is marked
// ownSound and still takes the regular's lines: the plan's word is "add".
//
// A card played at its body's death (its heading closes with the words of the row `death`, and so does its
// regular's): the regular's move is sounded at the body's death, not at a beat of an attack, so the card takes
// no line of the kind above. The view holds for it (onDeath) the cues of the regular's move that a death
// starts (the cues whose name opens with the name of the regular's attack, with their lines of the trigger of
// the row `deathTrigger`: the key names the body and the beat of its split, the form is the signal's) and the plan's words of the
// card's sound, which must stand once in the card's own block (the row `deathSound`). It stops by name when
// the words no longer stand so, when no cue of the regular's move is started at a death, and when the card
// before such a card is not played at a death.
//
// The second cue of such a card (`second`, the mapper's row O1380): where the card's own block gives a second
// cue (the words of the row `secondCue`, which must stand once in it), the rules say its moment as one beat of
// the card's own attack (the trigger of the row `trigger`, the beat of the row `secondBeat`; the enemies'
// tests/sim/enemies/brood-second-cue.test.ts holds the signal). The view holds for it one line a body under
// each cue of the first cue: the body of the first cue's line, the card's attack, the beat, joined as the
// sound's list joins a key; and the plan's words of the second's sound (the row `secondSound`), which must
// stand once on the line of the card's sound. The plan's sound list gives the second cue no row and so no
// level: none is held, the words are. It stops by name when the second's words do not stand on the line of the
// card's sound, when the beat is no beat of the trigger's lines, when a line of the sound's list starts a cue
// by the same key already, and when no card played at a death gives a second cue at all.
import { parseTsv } from './util.mjs';

export class EliteMoveSoundError extends Error {}
export const ELITE_MOVE_SOUNDS_HEADER = ['what', 'words', 'why'];
const WHATS = ['rule', 'rate', 'count', 'elite', 'giant', 'trigger', 'death', 'deathTrigger', 'deathSound', 'secondCue', 'secondSound', 'secondBeat'];
const NUM = '\\d+(?:\\.\\d+)?';
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @param where { path, text } of pipeline/elite-move-sounds.where.tsv
 * @param soundPlan { path, text } of game-plan/SOUND.md
 * @param cardsPlan { path, text } of game-plan/ENEMIES-behaviours.md
 * @param {Record<string, {cards: string[], heading: number}>} behaviours the cards under each behaviour's heading, in the plan's order (the provenance of views.behaviourAttacks, behaviourField.lines)
 * @param {{join: string, triggers: {name: string}[], cues: Record<string, {trigger: string, key: string}[]>}} triggers the sound triggers
 * @param {string[]} loops the cues that loop (the sound ends)
 * @param {Record<string, string>} cueNames the name of each cue of the plan's sound list
 */
export function readEliteMoveSounds(where, soundPlan, cardsPlan, behaviours, triggers, loops, cueNames) {
  const view = 'view eliteMoveSounds';
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== ELITE_MOVE_SOUNDS_HEADER.join('\t')) throw new EliteMoveSoundError(`${where.path}: the header must be ${ELITE_MOVE_SOUNDS_HEADER.join(', ')}`);
  const W = {};
  for (const r of rows) {
    const at = `${where.path}:${r.line}`;
    const [what, w] = r.cells;
    if (!WHATS.includes(what)) throw new EliteMoveSoundError(`${at}: "${what}" is no row of this table (${WHATS.join(', ')})`);
    if (Object.hasOwn(W, what)) throw new EliteMoveSoundError(`${at}: the row "${what}" stands twice`);
    if (!w) throw new EliteMoveSoundError(`${at}: the row "${what}" gives no words`);
    W[what] = w;
  }
  for (const what of WHATS) if (!Object.hasOwn(W, what)) throw new EliteMoveSoundError(`${where.path}: the table holds no row "${what}"`);

  // The rule's line and the rate on it.
  const lines = soundPlan.text.split('\n');
  const ruleAt = lines.map((l, i) => (l.includes(W.rule) ? i + 1 : 0)).filter(Boolean);
  if (ruleAt.length !== 1) throw new EliteMoveSoundError(`${view}: the words "${W.rule}" stand ${ruleAt.length} times in ${soundPlan.path}; once is needed`);
  const onRule = (what, n) => {
    const places = W[what].split('<n>');
    if (places.length !== n + 1) throw new EliteMoveSoundError(`${where.path}: the row "${what}" names ${places.length - 1} places of a number; ${n} of <n> ${n === 1 ? 'is' : 'are'} needed`);
    if (/\d/.test(places.join(''))) throw new EliteMoveSoundError(`${where.path}: the row "${what}" holds a number; a number of the plan is never typed here`);
    const found = [...lines[ruleAt[0] - 1].matchAll(new RegExp(places.map(esc).join(`(${NUM})`), 'g'))];
    if (found.length !== 1) throw new EliteMoveSoundError(`${view}: the words "${W[what]}" stand ${found.length} times on ${soundPlan.path}:${ruleAt[0]}, the line of the rule; once is needed`);
    return found[0];
  };
  const hits = [onRule('rate', 1)];
  const said = onRule('count', 3).slice(1).map(Number);
  const rate = Number(hits[0][1]);
  if (!(rate > 0)) throw new EliteMoveSoundError(`${view}: ${soundPlan.path}:${ruleAt[0]}: the rate "${hits[0][1]}" is no number above nothing`);

  // The cards of an elite form, each after the card of the regular's move.
  for (const what of ['trigger', 'deathTrigger']) if (!triggers.triggers.some((t) => t.name === W[what])) throw new EliteMoveSoundError(`${where.path}: "${W[what]}" is no trigger of the sound's list`);
  const atDeath = (card) => card.endsWith(` ${W.death}`);
  const bears = (word) => (card) => new RegExp(`\\b${esc(word)}\\b`).test(card.slice(card.indexOf(', ') + 1));
  const isElite = bears(W.elite), isGiant = bears(W.giant);
  let giants = 0;
  const attackOf = (card) => {
    if (!card.includes(', ')) throw new EliteMoveSoundError(`${view}: the card "${card}" of ${cardsPlan.path} names no attack before a comma`);
    return card.slice(0, card.indexOf(', '));
  };
  const cardLines = cardsPlan.text.split('\n');
  const headingOf = (card) => {
    const at = cardLines.map((l, i) => (l.replace(/^#+ /, '') === card && l.startsWith('#') ? i + 1 : 0)).filter(Boolean);
    if (at.length !== 1) throw new EliteMoveSoundError(`${view}: the heading "${card}" stands ${at.length} times in ${cardsPlan.path}; once is needed`);
    return at[0];
  };
  const cards = {}, cardProv = {}, byRegular = new Map(), attacks = new Set();
  for (const [behaviour, b] of Object.entries(behaviours).sort((x, y) => x[1].heading - y[1].heading)) {
    b.cards.forEach((card, i) => {
      if (isElite(card) && isGiant(card)) throw new EliteMoveSoundError(`${view}: the card "${card}" bears both "${W.elite}" and "${W.giant}" after its attack`);
      if (isGiant(card)) giants++;
      if (!isElite(card)) return;
      const regular = b.cards[i - 1];
      if (!regular) throw new EliteMoveSoundError(`${view}: the elite card "${card}" opens the behaviour ${behaviour}: no card of a regular's move stands before it`);
      if (isElite(regular)) throw new EliteMoveSoundError(`${view}: the elite card "${card}" follows the elite card "${regular}": the card before it is no regular's move`);
      if (atDeath(card) && !atDeath(regular)) throw new EliteMoveSoundError(`${view}: the elite card "${card}" is played at the body's death and the card before it, "${regular}", is not`);
      const attack = attackOf(card), regularAttack = attackOf(regular);
      if (attacks.has(attack)) throw new EliteMoveSoundError(`${view}: two elite cards bear the attack "${attack}"`);
      if (byRegular.has(regularAttack)) throw new EliteMoveSoundError(`${view}: the regular's move "${regularAttack}" has two elite forms ("${byRegular.get(regularAttack)}", "${card}")`);
      attacks.add(attack);
      byRegular.set(regularAttack, card);
      const ownSound = Object.values(triggers.cues).some((list) => list.some((l) => l.trigger === W.trigger && l.key.split(triggers.join)[1] === attack));
      cards[card] = { attack, behaviour, regular, regularAttack, ownSound, lines: 0 };
      cardProv[card] = { line: headingOf(card), regularLine: headingOf(regular), behaviourLine: b.heading };
    });
  }
  if (Object.keys(cards).length === 0) throw new EliteMoveSoundError(`${view}: no card of ${cardsPlan.path} is the card of an elite form (no heading bears "${W.elite}" after its attack)`);

  // The plan's own count on the rule's line: so many do this of so many elite and giant cards, so many add a
  // sound of their own.
  const own = Object.keys(cards).filter((c) => cards[c].ownSound);
  const all = Object.keys(cards).length + giants;
  if (said[1] !== all) throw new EliteMoveSoundError(`${view}: ${soundPlan.path}:${ruleAt[0]} counts ${said[1]} elite and giant cards of the behaviours file; ${cardsPlan.path} holds ${all} (${Object.keys(cards).length} bear "${W.elite}", ${giants} bear "${W.giant}")`);
  if (said[2] !== own.length) throw new EliteMoveSoundError(`${view}: ${soundPlan.path}:${ruleAt[0]} counts ${said[2]} cards that add a sound of their own; the sound triggers name the attack of ${own.length} elite ${own.length === 1 ? 'card' : 'cards'} at ${W.trigger}${own.length ? ` (${own.map((c) => cards[c].attack).join(', ')})` : ''}`);
  if (said[0] + said[2] !== said[1]) throw new EliteMoveSoundError(`${view}: ${soundPlan.path}:${ruleAt[0]} counts ${said[0]} and ${said[2]} of ${said[1]}; the two do not make the whole`);

  // The lines: every line of the trigger that names a regular's move with an elite form, with the elite's attack.
  const cues = {};
  let count = 0;
  for (const [cue, list] of Object.entries(triggers.cues)) {
    for (const l of list) {
      if (l.trigger !== W.trigger) continue;
      const parts = l.key.split(triggers.join);
      const card = byRegular.get(parts[1]);
      if (parts.length < 3 || !card) continue;
      if (loops.includes(cue)) throw new EliteMoveSoundError(`${view}: the cue ${cue} of the regular's move "${parts[1]}" is a loop; the end of the elite form's loop is not built`);
      const key = [parts[0], cards[card].attack, ...parts.slice(2)].join(triggers.join);
      if (list.some((had) => had.trigger === l.trigger && had.key === key)) throw new EliteMoveSoundError(`${view}: the cue ${cue} is started by "${key}" already, at the rate of every cue`);
      (cues[cue] ??= []).push({ trigger: l.trigger, key });
      cards[card].lines++;
      count++;
    }
  }
  if (count === 0) throw new EliteMoveSoundError(`${view}: no line of ${W.trigger} names a regular's move that has an elite form`);
  const order = Object.keys(cards);

  // The cards played at a death.
  const onDeath = { order: [], cards: {} }, deathProv = {};
  for (const card of order.filter(atDeath)) {
    const c = cards[card];
    const found = {};
    for (const [cue, list] of Object.entries(triggers.cues)) {
      if (!(cueNames[cue] ?? '').startsWith(`${c.regularAttack} `)) continue;
      const own = list.filter((l) => l.trigger === W.deathTrigger);
      if (own.length) found[cue] = own.map((l) => ({ trigger: l.trigger, key: l.key }));
    }
    if (Object.keys(found).length === 0) throw new EliteMoveSoundError(`${view}: the card "${card}" is played at a death, and no cue whose name opens with "${c.regularAttack} " is started at ${W.deathTrigger}`);
    const from = cardProv[card].line;
    let to = cardLines.findIndex((l, i) => i >= from && /^#{1,6} /.test(l));
    if (to < 0) to = cardLines.length;
    const at = [];
    for (let i = from; i < to; i++) if (cardLines[i].includes(W.deathSound)) at.push(i + 1);
    if (at.length !== 1) throw new EliteMoveSoundError(`${view}: the words "${W.deathSound}" stand ${at.length} times in the card "${card}" (${cardsPlan.path}:${from}); once is needed`);
    onDeath.order.push(card);
    onDeath.cards[card] = { regular: c.regular, trigger: W.deathTrigger, cues: found, words: W.deathSound };
    deathProv[card] = { line: at[0] };

    // The second cue, where the card's block gives one.
    const secondAt = [];
    let secondTimes = 0;
    for (let i = from; i < to; i++) {
      const n = cardLines[i].split(W.secondCue).length - 1;
      if (n) { secondTimes += n; secondAt.push(i + 1); }
    }
    if (secondTimes === 0) continue;
    if (secondTimes !== 1) throw new EliteMoveSoundError(`${view}: the words "${W.secondCue}" stand ${secondTimes} times in the card "${card}" (${cardsPlan.path}:${from}); once is needed`);
    const soundLine = cardLines[at[0] - 1];
    const times = soundLine.split(W.secondSound).length - 1;
    if (times !== 1) throw new EliteMoveSoundError(`${view}: the words "${W.secondSound}" stand ${times} times on ${cardsPlan.path}:${at[0]}, the line of the sound of the card "${card}"; once is needed`);
    if (!W.deathSound.includes(W.secondSound) || W.deathSound === W.secondSound) throw new EliteMoveSoundError(`${where.path}: the words of the row "secondSound" are no part of the words of the row "deathSound"`);
    const beats = new Set(Object.values(triggers.cues).flat().filter((l) => l.trigger === W.trigger).map((l) => l.key.split(triggers.join).at(-1)));
    if (!beats.has(W.secondBeat)) throw new EliteMoveSoundError(`${where.path}: "${W.secondBeat}" (the row "secondBeat") is no beat of a line of ${W.trigger} in the sound's list (${[...beats].join(', ')})`);
    const second = {};
    for (const [cue, list] of Object.entries(found)) {
      second[cue] = list.map((l) => {
        const key = [l.key.split(triggers.join)[0], c.attack, W.secondBeat].join(triggers.join);
        for (const [had, lines] of Object.entries(triggers.cues)) if (lines.some((x) => x.trigger === W.trigger && x.key === key)) throw new EliteMoveSoundError(`${view}: the cue ${had} is started by "${key}" already; the second cue of the card "${card}" would start a cue twice`);
        if (Object.values(cues).some((lines) => lines.some((x) => x.key === key))) throw new EliteMoveSoundError(`${view}: "${key}" is a line of an elite form's move already; the second cue of the card "${card}" would start a cue twice`);
        return { trigger: W.trigger, key };
      });
    }
    onDeath.cards[card].second = { trigger: W.trigger, beat: W.secondBeat, cues: second, words: W.secondSound };
    deathProv[card].second = { line: secondAt[0], words: W.secondCue };
  }
  if (!onDeath.order.some((card) => onDeath.cards[card].second)) throw new EliteMoveSoundError(`${view}: no card played at a death gives a second cue (the words "${W.secondCue}" stand in the block of none)`);
  const counts = { cards: order.length, cardsWithLines: order.filter((c) => cards[c].lines > 0).length, ownSounds: own.length, giantCards: giants, cues: Object.keys(cues).length, lines: count, onDeathCards: onDeath.order.length };
  return {
    value: { rate, trigger: W.trigger, order, cards, cues, onDeath, counts },
    provenance: {
      file: soundPlan.path, line: ruleAt[0], words: hits[0][0], where: where.path,
      how: `the rate stands on the line of the rule ("${W.rule}"), read in figures at the words of the row "rate", and the plan's own count of the cards on the same line is held to the cards and the lines (the row "count"); the cards of an elite form are the cards of ${cardsPlan.path} whose heading bears "${W.elite}" after the attack's name, each the form of the card that stands before it under its behaviour's heading; a line is a line of ${W.trigger} of the sound triggers that names the regular's move, with the name of the elite card's attack in its place; a card whose attack a line of ${W.trigger} names already is marked ownSound and takes the regular's lines as well`,
      cardsFile: cardsPlan.path, cards: cardProv, onDeath: deathProv,
    },
    counts,
  };
}
