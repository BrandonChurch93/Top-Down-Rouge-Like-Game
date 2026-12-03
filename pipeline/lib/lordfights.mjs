// The fight of each land's lord, as the lord's own lines of game-plan/ENEMIES-lords.md give it: the order of
// its cards by phase, its plain fallback and its signature (the line "Fight order"), its helpers (the line
// "Helpers") and what its first clear opens (the line "Death and reward"). A view of its own
// (views.lordFights), read for the lords' owner (agent/lords). No card code, no name and no number is typed
// here: a code must be a card of the lord's own section, a helper a body of the land's Bestiary, a mount a row
// of the Stable by its picture, a land a land of the plan by its name. A line that no longer reads so stops the
// build by name.
import { cmp } from './util.mjs';

export class LordFightError extends Error {}

const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const count = (word) => COUNT_WORDS.indexOf(word.toLowerCase());
const ROMAN = ['I', 'II', 'III'];

/**
 * @param {{file: string, lines: string[]}} md the lords file
 * @param {{code: string, name: string, number: number, lord?: {name: string, attacks: {code: string, heading: string}[]}}[]} lands
 * @param {{lord?: {line: number, endLine: number}}[]} landProv the provenance of the lands, in the same order
 * @param {(shown: string, land: number) => string | undefined} bodyId the Bestiary id of a body of a land by its shown name
 * @param {{order: string[], rows: Record<string, {cells: Record<string, {raw: string}>}>}} mounts the Stable
 */
export function readLordFights(md, lands, landProv, bodyId, mounts) {
  const lords = {}, provenance = {}, order = [];
  const counts = { lords: 0, phases: 0, slots: 0, entryCards: 0, withHelpers: 0, withoutHelpers: 0, mounts: 0, landsOpened: 0, resets: 0 };
  lands.forEach((land, i) => {
    if (!land.lord) throw new LordFightError(`${md.file}: land ${land.number} (${land.name}) has no lord's section`);
    const { line: from, endLine: to } = landProv[i].lord, name = land.lord.name, at = `${md.file}, ${name}`;
    const codes = new Set(land.lord.attacks.map((a) => a.code));
    const bullet = (label) => {
      const hits = [];
      for (let l = from; l <= to; l++) if (md.lines[l - 1].startsWith(`- **${label}**: `)) hits.push(l);
      if (hits.length !== 1) throw new LordFightError(`${at}: the section holds ${hits.length} lines "${label}"; one is needed`);
      return { line: hits[0], text: md.lines[hits[0] - 1].slice(`- **${label}**: `.length) };
    };
    const card = (code, why, line) => {
      if (!codes.has(code)) throw new LordFightError(`${md.file} line ${line}: ${why} names ${code}, which is no card of ${name}`);
      return code;
    };

    // "I: V1, V1, V2. II: V3, V6, V2. III: V5, V2, V4. Plain fallback: V2. Signature: V4."
    const fo = bullet('Fight order');
    const m = /^I: (.+?)\. II: (.+?)\. III: (.+?)\. Plain fallback: ([A-Z]+\d+)\. Signature: ([A-Z]+\d+)\./.exec(fo.text);
    if (!m) throw new LordFightError(`${md.file} line ${fo.line}: the line "Fight order" of ${name} no longer reads "I: ... II: ... III: ... Plain fallback: <card>. Signature: <card>."`);
    const phases = [], phaseEntry = [];
    for (let p = 0; p < 3; p++) {
      // "F3 once to set the rim, then F4, F2, F6": a card used once at the phase's entry stands apart from the loop
      const once = /^([A-Z]+\d+) once\b[^,]*, then (.+)$/.exec(m[p + 1]);
      const loop = (once ? once[2] : m[p + 1]).split(', ');
      for (const c of loop) if (!/^[A-Z]+\d+$/.test(c)) throw new LordFightError(`${md.file} line ${fo.line}: phase ${ROMAN[p]} of ${name} holds "${c}", which is no card code`);
      phases.push(loop.map((c) => card(c, `phase ${ROMAN[p]}`, fo.line)));
      phaseEntry.push(once ? card(once[1], `the entry of phase ${ROMAN[p]}`, fo.line) : null);
      counts.slots += loop.length; counts.phases++;
      if (once) counts.entryCards++;
    }
    const fallback = card(m[4], 'the plain fallback', fo.line), signature = card(m[5], 'the signature', fo.line);
    // "Reset in the gate-side half." closes the line of the lord who resets his place at a gate; the plan's own
    // words of the place are kept, null for a lord whose line says no reset. A line that speaks of a reset in
    // other words stops the build.
    const said = (fo.text.match(/\breset/gi) ?? []).length;
    const rs = /\. Reset in the ([^.]+)\.$/.exec(fo.text);
    if (said !== (rs ? 1 : 0)) throw new LordFightError(`${md.file} line ${fo.line}: the line "Fight order" of ${name} speaks ${said} times of a reset and no longer ends "Reset in the <place>."`);
    const reset = rs ? rs[1] : null;
    if (reset !== null) counts.resets++;

    // "Two base Battering Rammers, cap two; ... Post-call rest: 2.25 s" or "None. ..."
    const he = bullet('Helpers');
    let helpers = null;
    if (!/^None\. /.test(he.text)) {
      const h = /^([A-Z][a-z]+) base ([A-Z][A-Za-z' -]+?)(, cap ([a-z]+);| at once\.| at most\.)/.exec(he.text);
      if (!h || count(h[1]) < 0 || (h[4] !== undefined && count(h[4]) < 0)) throw new LordFightError(`${md.file} line ${he.line}: the line "Helpers" of ${name} no longer reads "None." or "<count> base <bodies>" with "cap <count>", "at once" or "at most"`);
      const rest = [...he.text.matchAll(/Post-call rest: (\d+(?:\.\d+)?) s/g)];
      if (rest.length !== 1) throw new LordFightError(`${md.file} line ${he.line}: the line "Helpers" of ${name} holds ${rest.length} times "Post-call rest: <n> s"; once is needed`);
      // the plan writes the family in the plural
      const plural = h[2], tries = [plural, plural.replace(/s$/, ''), plural.replace(/ves$/, 'f')];
      const ids = [...new Set(tries.map((t) => bodyId(t, land.number)).filter((x) => x !== undefined))];
      if (ids.length !== 1) throw new LordFightError(`${md.file} line ${he.line}: "${plural}" names ${ids.length} bodies of the Bestiary of ${land.name}; one is needed`);
      const by = h[4] !== undefined ? `cap ${h[4]}` : h[3].replace(/[.;]/g, '').trim();
      // "V6 calls them separately", "W4 adds up to two", "G4 calls them once": the card that brings them
      const calls = [...he.text.matchAll(/\b([A-Z]+\d+) (?:calls them|adds up to [a-z]+)\b/g)];
      if (calls.length !== 1) throw new LordFightError(`${md.file} line ${he.line}: the line "Helpers" of ${name} names ${calls.length} cards that call them ("<card> calls them" or "<card> adds up to <count>"); one is needed`);
      helpers = { body: ids[0], words: plural, count: count(h[1]), cap: h[4] !== undefined ? count(h[4]) : count(h[1]), capBy: by, calledBy: card(calls[0][1], 'the line "Helpers"', he.line), postCallRest_s: Number(rest[0][1]) };
      // "regular Ram: 3.20 L lane, 0.90 s tell, 0.55 s charge and 0.72 s recovery": the helper's own attack, where the line gives it
      const own = /regular ([A-Z][A-Za-z-]+): (\d+(?:\.\d+)?) L lane, (\d+(?:\.\d+)?) s tell, (\d+(?:\.\d+)?) s charge and (\d+(?:\.\d+)?) s recovery/.exec(he.text);
      if (own) helpers.regular = { attack: own[1], lane_L: Number(own[2]), tell_s: Number(own[3]), charge_s: Number(own[4]), recovery_s: Number(own[5]) };
      counts.withHelpers++;
    } else counts.withoutHelpers++;

    // "First clear: Giant Boar (MO7-1) and Blackwood Weald." ... "First clear: Gryphon, pale grey (MO12-3), and game completion."
    const dr = bullet('Death and reward');
    const f = /First clear: ([^(.]+?) \((MO\d+-\d+)[^)]*\),? and ([^.]+)\./.exec(dr.text);
    if (!f) throw new LordFightError(`${md.file} line ${dr.line}: the line "Death and reward" of ${name} no longer reads "First clear: <mount> (<picture>) and <what opens>."`);
    const mountIds = mounts.order.filter((id) => new RegExp(`^${f[2]}(?![0-9])`).test(mounts.rows[id].cells.Picture.raw));
    if (mountIds.length !== 1) throw new LordFightError(`${md.file} line ${dr.line}: the picture ${f[2]} is the picture of ${mountIds.length} mounts of the Stable; one is needed`);
    const opened = lands.filter((x) => x.name === f[3]);
    if (opened.length !== 1 && f[3] !== 'game completion') throw new LordFightError(`${md.file} line ${dr.line}: "${f[3]}" is no land of the plan and not "game completion"`);
    counts.mounts++;
    if (opened.length === 1) counts.landsOpened++;

    lords[name] = { land: land.code, name, phases, phaseEntry, fallback, signature, reset, helpers, firstClear: { mount: mountIds[0], picture: f[2], opensLand: opened.length === 1 ? opened[0].code : null, words: f[3] } };
    provenance[name] = { file: md.file, line: from, fightOrder: fo.line, helpers: he.line, deathAndReward: dr.line };
    order.push(name);
    counts.lords++;
  });
  return { value: { file: md.file, order, lords }, provenance, counts, names: [...order].sort(cmp) };
}
