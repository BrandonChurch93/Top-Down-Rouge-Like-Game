// What fires each sound cue: for every cue of game-plan/sound/cues.tsv (the 24 lines of music.tsv are among
// them) the events that fire it, as lines of { trigger, key }.
//
// The reading is the sound owner's (agent/sound, tests/sound/gen/pairing-gen.ts, its stand-in until this view
// is on main): the same rules in the same order, so the two give the same lines. What is read:
//   the cue's row (its name, its `plays_when`, its group) with its line of cues.tsv;
//   the plan's own map of which thing uses which sound (game-plan/sound/coverage.tsv): the `member` rows name
//   the weapons, bodies, lands and screens of a cue;
//   the ids of the catalogue (the Bestiary, the Stable, the Armoury), the lords of the levels, the kit cards and
//   the weapon table with its elements.
// What is not of the plan, the names of the events, stands in pipeline/sound-triggers.where.tsv: the list of
// triggers (a `trigger` row each), and the cues whose one moment was read from the row's words by hand (`hand`,
// `weaponBeat`, `weaponCarried`, `status` rows; a `fromEntry` row for a body's loop that runs from its entry on and
// comes back at the row's beat of the attacks its words name). Each such row holds the plan's own name of the cue: when the
// plan's row no longer bears that name the build stops by name, and it never falls back to another line.
// A cue no rule reads stops the build too: no cue is left without a trigger.
import { parseTsv } from './util.mjs';

export class SoundTriggerError extends Error {}

const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const BESTIARY = /^Bestiary \/ LA(\d+):/;
const STABLE = 'Stable', ARMOURY = 'Armoury and build IDs';
const TELL = /\b(tell|wind-up|warning)\b/i;
const STRIKE = /\b(strike|strikes|landing|lands|release|released|blast|bursts?|crosses|fly|flies|spills|snaps?)\b/i;
const RECOVERY = /\brecovery\b/i;
const beatOf = (words) => (TELL.test(words) ? 'tell' : RECOVERY.test(words) ? 'recovery' : STRIKE.test(words) ? 'strike' : 'other');
const BEAT_OF = /\b(tell|warning|strike|landing or hit|landing|release or travel|release and travel|release|travel|recovery|bursts?) of (?:the )?(?:inherited )?(.+)$/i;
// A boss row that opens with "tell of <attack>" and then names a later moment of that tell: "last beat of the linked R1 tell".
const LATER_IN_TELL = /\blast beat of (?:the )?[^:]*\btell\b/i;
const CLAUSE = /\b(tell|strike|landing|release|travel|bursts?) of (.+?)(?= and (?:the )?(?:tell|strike|landing|release) of |$)/gi;
const LAND_PREFIX = /^LA(\d+)\b/;
const BOSS_NAME = /^(.+?) \(LA(\d+)\): (.*)$/;
const ELITE_NAME = /^(.+?) \(LA(\d+),[^)]*\)(?::| arrival:) ?(.*)$/;
const WHERE_HEADER = 'kind\tcue\tname\ttrigger\tkey';
const COVERAGE_COLUMNS = ['thing', 'kind', 'group', 'plan_ref', 'reader_row', 'cue_ids', 'note'];

/** The rows of pipeline/sound-triggers.where.tsv. */
function readWhere(where, cues) {
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== WHERE_HEADER) throw new SoundTriggerError(`${where.path}: the header must be ${WHERE_HEADER.split('\t').join(', ')}`);
  const v = { triggers: [], words: {}, hand: new Map(), weaponBeat: new Map(), weaponCarried: new Map(), status: new Map(), beat: new Map(), beatAsked: new Map(), atBeat: new Map(), signatureBeat: new Map(), fromEntry: new Map() };
  for (const r of rows) {
    const [kind, cue, name, trigger, key = ''] = r.cells;
    const at = `${where.path}:${r.line}`;
    if (kind === 'trigger') {
      const [source, event] = trigger.split(':');
      v.triggers.push({ name, source, ...(event ? { event } : {}), key, line: r.line });
    } else if (kind === 'word') v.words[name] = key;
    else if (kind in v) {
      if (!(cue in cues)) throw new SoundTriggerError(`${at}: "${cue}" is no cue of the plan's sound list`);
      if (cues[cue].name !== name) throw new SoundTriggerError(`${at}: the plan's row ${cue} no longer bears the name "${name}" (it reads "${cues[cue].name}"): the line read by hand is of other words`);
      const list = v[kind].get(cue) ?? v[kind].set(cue, []).get(cue);
      list.push({ trigger, key, line: r.line });
    } else throw new SoundTriggerError(`${at}: "${kind}" is no kind of row`);
  }
  for (const w of ['any', 'join', 'mutationPrefix', 'giant', 'inheritedBy', 'proposal']) if (!v.words[w]) throw new SoundTriggerError(`${where.path}: no word row "${w}"`);
  const names = new Set(v.triggers.map((t) => t.name));
  if (names.size !== v.triggers.length) throw new SoundTriggerError(`${where.path}: a trigger is listed twice`);
  for (const kind of ['hand', 'weaponBeat', 'weaponCarried', 'status', 'beat', 'beatAsked', 'atBeat', 'signatureBeat', 'fromEntry']) for (const [cue, list] of v[kind]) for (const p of list) if (!names.has(p.trigger)) throw new SoundTriggerError(`${where.path}:${p.line}: "${p.trigger}" (${cue}) is no trigger of the list`);
  return v;
}

/** The plan's map: every row with its line; the rows by cue. */
function readCoverage(coverage) {
  const { header, rows } = parseTsv(coverage.text);
  const at = (name) => {
    const i = header.indexOf(name);
    if (i < 0) throw new SoundTriggerError(`${coverage.path} has no column "${name}"`);
    return i;
  };
  const [thing, kind, group, , , cueIds, note] = COVERAGE_COLUMNS.map(at);
  return rows.map((r) => ({ thing: r.cells[thing], kind: r.cells[kind], group: r.cells[group], cues: (r.cells[cueIds] ?? '').split(/[;,]/).map((s) => s.trim()).filter(Boolean), note: r.cells[note] ?? '', line: r.line }));
}

/**
 * made: { cues, cueOrder, cueProv, musicOrder, catalogue (groups), weapons, fusions, kitCards ({cards, order}),
 *         lands (levels.json), firstRun, ..., unlocks (views.unlocks: what gives each mount) }
 */
export function readSoundTriggers(made, coverage, where) {
  const { cues, cueOrder } = made;
  const W = readWhere(where, cues);
  const ANY = W.words.any, KEY_JOIN = W.words.join;
  const key = (...parts) => parts.join(KEY_JOIN);
  const pair = (trigger, k = '') => ({ trigger, key: k });
  const triggerNames = new Set(W.triggers.map((t) => t.name));

  const rows = readCoverage(coverage);
  const members = new Map();
  let withoutCue = 0, memberRows = 0;
  for (const r of rows) {
    if (r.cues.length === 0) withoutCue++;
    for (const c of r.cues) if (!(c in cues)) throw new SoundTriggerError(`${coverage.path}:${r.line}: "${c}" is no cue of the plan's sound list`);
    if (r.kind !== 'member') continue;
    memberRows++;
    for (const c of r.cues) (members.get(c) ?? members.set(c, []).get(c)).push(r);
  }

  // The ids of the catalogue.
  const bodies = [];
  for (const [name, group] of Object.entries(made.catalogue)) {
    const m = BESTIARY.exec(name);
    if (!m) continue;
    for (const id of group.order) bodies.push({ id, land: Number(m[1]), shown: group.items[id]['Shown name'].raw });
  }
  if (bodies.length === 0) throw new SoundTriggerError('The catalogue holds no Bestiary group');
  const bodyOf = (shown, land) => {
    const find = (want) => bodies.filter((b) => plain(b.shown) === want && (land === undefined || b.land === land));
    const want = plain(shown);
    let hits = find(want);
    // The plan's map writes a family in the plural ("Ash Thralls").
    if (hits.length === 0 && want.endsWith('s')) hits = find(want.slice(0, -1));
    return hits.length === 1 ? hits[0] : undefined;
  };
  const stable = made.catalogue[STABLE], armoury = made.catalogue[ARMOURY];
  if (!stable || !armoury) throw new SoundTriggerError(`The catalogue holds no group "${STABLE}" or "${ARMOURY}"`);
  const mountOf = (shown) => stable.order.find((id) => plain(stable.items[id]['Shown name'].raw) === plain(shown));
  // What gives each mount (views.unlocks): a land's lord, or nothing (the mount of the start).
  const locks = made.unlocks?.locks;
  if (!locks) throw new SoundTriggerError('The unlocks (views.unlocks) were not handed to the reader: which mounts a land gives is read from them');
  const weaponIds = new Set([...Object.keys(made.weapons), ...Object.values(made.weapons).map((w) => w.armoury['Evolved ID']).filter(Boolean), ...Object.keys(made.fusions)]);

  // Each weapon's element and evolved id, from the weapon table of the systems file.
  const table = made.firstRun.weapons?.tables.find((t) => t.header.includes('Relic') && t.header.includes('Element') && t.header.includes('Weapon'));
  if (!table) throw new SoundTriggerError('The data holds no weapon table with its Relic and Element columns (GAME-PLAN-systems.md, 4. Weapons)');
  const facts = {};
  for (const r of table.rows) {
    const id = armoury.order.find((i) => plain(armoury.items[i]['Shown name'].raw) === plain(r.Weapon.raw));
    if (!id) throw new SoundTriggerError(`The weapon table's row "${r.Weapon.raw}" names no weapon of the Armoury`);
    facts[id] = { element: r.Element.raw, evolvedId: made.weapons[id].armoury['Evolved ID'] };
  }
  // The weapons and the fusions by their ids in order, as the made files hold them: the lines of a cue do not
  // depend on the order the build happens to hold them in.
  const weaponOrder = Object.keys(made.weapons).sort(), fusionOrder = Object.keys(made.fusions).sort();
  const elements = [...new Set(weaponOrder.map((id) => facts[id]?.element).filter(Boolean))];
  const mutationId = (line) => `${W.words.mutationPrefix}${line}`;
  const weaponsOf = (element) => {
    const out = [];
    for (const id of weaponOrder) if (facts[id]?.element === element) out.push(id, facts[id].evolvedId);
    // PICK (game-plan/SOUND.md l.408 to l.413, the six finishes, name no fusion): a fusion's fall takes the
    // finish of its first parent, as the catalogue orders the parents. The sound owner's pick, kept.
    for (const id of fusionOrder) if (facts[made.fusions[id].parents[0]]?.element === element) out.push(id);
    out.push(mutationId(element.toLowerCase()));
    return out;
  };

  const kitCodes = [...made.kitCards.order].sort((a, b) => b.length - a.length);
  const KIT_CODE = new RegExp(`\\b(${kitCodes.join('|')})\\b`, 'g');
  const kitName = (code) => made.kitCards.cards[code].name;
  const kitNames = new Set(kitCodes.map(kitName));
  // The behaviours' cards by their headings ("<name>, <whose>": the attack cards of the set of the behaviours).
  if (!made.attackCards?.cards || !made.attackCards?.bosses) throw new SoundTriggerError('The attack cards are not made: an attack has no card to be named by');
  const behaviourCards = made.attackCards.cards.filter((c) => c.set === 'behaviours').map((c) => { const parts = c.card.split(', '); return { name: parts[0], who: parts.slice(1).join(', ') }; });
  // The moves a giant inherits (the cards "Giant Hook, inherited giant Swarmer move"): the card's own name, which a
  // giant's beat carries, and the name without the first word, as a cue row may say it ("the inherited Cut-in").
  // The words "Giant", "inherited giant" and "PROPOSAL" are the plan's, by `word` rows of the where file.
  const GIANT = `${W.words.giant} `, INHERITED_BY = `${W.words.inheritedBy} `, PROPOSAL = W.words.proposal;
  const giantMoves = behaviourCards.filter((c) => c.who.startsWith(INHERITED_BY) && c.name.startsWith(GIANT)).map((c) => ({ card: c.name, short: c.name.slice(GIANT.length) }));
  if (giantMoves.length === 0) throw new SoundTriggerError(`No card of the behaviours is a move "${INHERITED_BY}..." whose name begins "${GIANT}": the giants' beats have no name`);
  // The name a behaviour card's attack carries: the first part of the card's heading, whole ("Acid Glob and Puddle").
  // A cue row may say only its first words ("Acid Glob, wind-up"; "a Briar Snag"): where no card has the words as
  // its whole name and one card alone begins with them, it is that card. Else the words stay as the row writes them.
  const behaviourAttack = (words) => {
    const names = behaviourCards.map((c) => c.name);
    if (names.includes(words)) return words;
    const begun = names.filter((n) => n.startsWith(words));
    return begun.length === 1 ? begun[0] : words;
  };
  // The attacks each boss owns, by its body's id: its kit cards and the attack added to a giant by the kit's names,
  // the move a giant inherits by its card's name, its signature (view bossSignatures) and the rule of its land (a
  // behaviour card of its land: "Briar Snags, LA2 Swarmer, Skirmisher and Splitter").
  const own = {};
  for (const boss of made.attackCards.bosses) {
    const land = made.lands.find((l) => l.code === boss.land);
    const body = land ? bodyOf(boss.name, land.number) : undefined;
    if (!land || !body) throw new SoundTriggerError(`"${boss.name}" of ${boss.land}, a boss of the attack cards, is no body of the Bestiary`);
    const signature = made.bossSignatures?.bosses?.[body.id]?.name;
    const nameOf = (attack) => (attack.kind === 'inherited' ? attack.card?.split(', ')[0] : attack.kitCard !== undefined && attack.kitCard in made.kitCards.cards ? kitName(attack.kitCard) : attack.name);
    own[body.id] = [...new Set([...boss.attacks.map(nameOf).filter(Boolean), ...(signature ? [signature] : []), ...behaviourCards.filter((c) => c.who.startsWith(`${boss.land} `)).map((c) => c.name)])];
  }
  // The names a boss's beat may carry: the kit's cards, the bosses' own attacks, their signatures, the behaviours' cards.
  const bossAttackNames = new Set([...kitNames, ...made.attackCards.bosses.flatMap((b) => b.attacks.map((a) => a.name).filter(Boolean)), ...Object.values(made.bossSignatures?.bosses ?? {}).map((b) => b.name), ...behaviourCards.map((c) => c.name)]);
  // The attacks a boss cue's words name after "tell of", "strike of": kit cards by their codes and the moves a
  // giant inherits, else a signature by its name, else the words themselves.
  // The names of the bosses' signatures (view bossSignatures), for the two rules below that ask for one by name.
  const signatureNames = new Set(Object.values(made.bossSignatures?.bosses ?? {}).map((b) => b.name));
  // "strike of the last Bo1 Spore Lob, only when its ring carries the second striped rim of Backdraft Bloom: ..."
  // (game-plan/sound/cues.tsv l.405, B093; O881): the words before the colon hold "only when" and a signature's
  // name after it, so not every strike of the attack carries the row.
  const onlyWhenSigned = (when) => {
    const only = /\bonly when\b(.*)$/i.exec(when.split(':')[0]);
    return only !== null && [...signatureNames].some((name) => only[1].includes(name));
  };
  const attacksIn = (tail) => {
    const head = tail.split(':')[0];
    // "the signature Empty-Bank Clapper, after W2": words that open with the signature name the signature; a kit
    // card after its name says when it comes and is not the attack (game-plan/sound/cues.tsv l.457, B145; O818).
    const opens = /^(?:the\s+)?signature\s+([^,(]+)/i.exec(head);
    if (opens && bossAttackNames.has(behaviourAttack(opens[1].trim()))) return [behaviourAttack(opens[1].trim())];
    // "Sun-Mirror Flank (third shot of M2)": a signature named first, before a bracket that holds the rest, is the
    // attack; the kit card in the bracket says where in the loop it stands and is not the attack
    // (game-plan/sound/cues.tsv l.483, B171; the sound maker's rule of the same words, O868).
    const first = /^(?:the\s+)?([^,(]+?)\s*\(/i.exec(head);
    if (first && signatureNames.has(behaviourAttack(first[1].trim()))) return [behaviourAttack(first[1].trim())];
    const codes = [...head.matchAll(KIT_CODE)].map((m) => kitName(m[1]));
    // An inherited move: by its card's whole name in the row's first words, or by its short name after the word
    // "inherited" anywhere in the row but in a PROPOSAL ("PROPOSAL: also the tell of the inherited Cut-in").
    const said = tail.split(PROPOSAL)[0];
    const inherited = said.search(/\binherited\b/);
    const giant = giantMoves.filter((move) => head.includes(move.card) || (inherited >= 0 && new RegExp(`\\b${move.short}\\b`).test(said.slice(inherited)))).map((move) => move.card);
    if (codes.length + giant.length > 0) return [...new Set([...codes, ...giant])];
    // "a gas pocket of the signature False Moorings": the signature by its name.
    const signed = /\bsignature\s+(.+)$/i.exec(head);
    const words = (signed ? signed[1] : head).replace(/\(.*$/, '').replace(/^(the|a|an)\s+/i, '').replace(/^(inherited|signature)\s+/i, '').replace(/[,.].*$/, '').trim();
    const name = behaviourAttack(words);
    if (bossAttackNames.has(name)) return [name];
    // PICK (game-plan/sound/cues.tsv l.439, B127: "the tell of every spit, one draw for each head that will fire:
    // five together in the M1 tell (0.9 s), one before each of the three M2 lines ..., four then six in the M4
    // tell"; l.440, B128 and l.857, B554 alike): a row that names no attack before its colon and names kit cards
    // after it sounds at that beat of each of those cards. The sound owner's pick (agent/sound 58534f90,
    // tests/sound/gen/pairing-gen.ts), kept here so that the two read the same.
    const after = [...tail.matchAll(KIT_CODE)].map((m) => kitName(m[1]));
    return after.length > 0 ? [...new Set(after)] : [name];
  };

  const landCode = (n) => made.lands.find((l) => l.number === n)?.code ?? `LA${n}`;
  const lords = made.lands.filter((l) => l.lord).map((l) => ({ land: l.number, name: l.lord.name, body: bodyOf(l.lord.name, l.number), attacks: l.lord.attacks }));
  const lordOf = (words) => lords.find((l) => plain(words).startsWith(plain(l.name)));
  const lordByCode = (code) => lords.find((l) => l.attacks.some((a) => a.code === code));

  // The stages of the mutation lines, by their shown name (the table of the mutations).
  if (!made.mutations?.rows) throw new SoundTriggerError('The table of the mutations is not made: the stages have no id to be named by');
  const stages = Object.values(made.mutations.rows).flatMap((line) => line.stages);
  const stageOf = (shown) => { const hits = stages.filter((st) => plain(st.name) === plain(shown)); return hits.length === 1 ? hits[0].id : undefined; };
  // The phase a gate opens. The plan names the gates in order in its two gate settings (`..._gate_first_share`,
  // `..._gate_second_share`: view lordRules); the gate at place i of that order stands between the phases at
  // places i and i + 1 of the lord's own fight order (view lordFights), and a phase's number is its place counted
  // from one, as the plan's I, II, III count them.
  const gateWords = (made.lordRules?.gateShares?.order ?? []).map((n) => /_gate_([a-z]+)_share$/.exec(n)?.[1]);
  if (gateWords.length === 0 || gateWords.some((w) => !w)) throw new SoundTriggerError('The lords\' rules name no gate (views.lordRules.gateShares.order): the phase a gate opens cannot be counted');
  const phaseAfterGate = (cue, lordName, word) => {
    const at = gateWords.indexOf(word.toLowerCase());
    if (at < 0) throw new SoundTriggerError(`${cue}: "${word} gate" is no gate of the lords' rules (${gateWords.join(', ')})`);
    const phases = made.lordFights?.lords?.[lordName]?.phases;
    const opened = at + 1;
    if (!phases || !phases[opened]) throw new SoundTriggerError(`${cue}: the fight order of ${lordName} holds no phase after its ${word} gate`);
    return opened + 1;
  };

  // The attacks of the named elites, by the headings of their cards ("<attack>, <elite>": view eliteAttacks). A
  // cue row that names an attack by the last words of its heading is keyed by the heading's whole name; a row
  // whose elite has no such card keeps its own words.
  const eliteCards = (made.eliteAttacks?.order ?? []).map((h) => { const at = h.lastIndexOf(', '); return { attack: h.slice(0, at), elite: h.slice(at + 2) }; });
  const eliteCardAttack = (elite, said) => {
    const cards = eliteCards.filter((c) => plain(c.elite) === plain(elite)).map((c) => c.attack);
    if (cards.some((c) => plain(c) === plain(said))) return said;
    const hits = cards.filter((c) => c.endsWith(` ${said}`));
    return hits.length === 1 ? hits[0] : said;
  };

  const unresolved = [], loose = [], failed = [], notOwned = [], usedBeat = new Set(), usedAtBeat = new Set(), usedSignatureBeat = new Set(), usedFromEntry = new Set();
  const out = {}, provenance = {};

  for (const id of cueOrder) {
    const cue = cues[id];
    const name = String(cue.name), when = String(cue.plays_when), group = String(cue.group);
    const land = LAND_PREFIX.exec(name);
    const used = new Set();
    const mine = () => { const list = members.get(id) ?? []; for (const m of list) used.add(m.line); return list; };
    const memberBodies = (rows = mine()) => {
      const got = [];
      for (const m of rows) {
        const inLand = /\(LA(\d+)/.exec(m.thing);
        const inBrackets = /\(([^()]+)\)$/.exec(m.thing);
        const shown = m.thing.replace(/\s*\(LA\d+.*$/, '').replace(/\s+with .*$/, '');
        const landLast = /\(([^(),]+), LA(\d+)\)/.exec(m.thing);
        const body = bodyOf(shown, inLand ? Number(inLand[1]) : undefined)
          ?? (landLast ? bodyOf(landLast[1], Number(landLast[2])) : undefined)
          ?? (inBrackets && !inLand ? bodyOf(inBrackets[1]) : undefined);
        if (body) got.push(body.id);
        else unresolved.push({ cue: id, thing: m.thing, line: m.line });
      }
      return [...new Set(got)];
    };
    const memberCards = () => [...new Set(mine().map((r) => r.thing.replace(/\s*\(LA\d+.*$/, '')))];
    const memberWeapons = () => [...new Set(mine().map((m) => m.thing).filter((t) => weaponIds.has(t)))];
    const each = (trigger, keys, rest = []) => keys.map((k) => pair(trigger, key(k, ...rest)));
    const orAny = (keys) => (keys.length > 0 ? keys : [ANY]);

    let fires, how, field = 'name', whereLines;
    const say = (h, f, pairs) => { how = h; field = f; fires = pairs; };
    const isLoose = () => loose.push(id);
    // A beat the row's words do not give, named by its owner in a `beat` row of the where file (`beatAsked`: a
    // name its owner has asked for and that is not in the contract's list yet; the cue stays among the loose).
    const beatRow = (trigger) => {
      const rows = W.beat.get(id) ?? W.beatAsked.get(id);
      if (!rows) return undefined;
      if (rows.length !== 1 || rows[0].trigger !== trigger) throw new SoundTriggerError(`${id}: the where file's beat row is of ${rows.map((r) => r.trigger).join(', ')} and the cue's rule reads a beat of ${trigger}`);
      whereLines = rows.map((p) => p.line); usedBeat.add(id);
      if (W.beatAsked.has(id)) isLoose();
      return rows[0].key;
    };
    // A beat in the place of the fall, named by its owner in an `atBeat` row of the where file: the cue of a
    // body's fall is started at that beat of each body the plan's map names and at no fall (mapper's row O1548:
    // a body that dies and does not split tells no beat, and its split is not to be heard).
    const atBeatRow = (trigger) => {
      const rows = W.atBeat.get(id);
      if (!rows) return undefined;
      if (W.beat.has(id) || W.beatAsked.has(id)) throw new SoundTriggerError(`${id}: the where file holds an atBeat row and a beat row of the cue (${where.path}:${rows[0].line}): one of the two`);
      if (rows.length !== 1) throw new SoundTriggerError(`${id}: the where file holds ${rows.length} atBeat rows of the cue (${where.path}:${rows.map((r) => r.line).join(', ')}): one is needed`);
      if (rows[0].trigger !== trigger) throw new SoundTriggerError(`${id}: the where file's atBeat row is of ${rows[0].trigger} (${where.path}:${rows[0].line}) and the cue's rule reads a beat of ${trigger}`);
      if (!rows[0].key) throw new SoundTriggerError(`${id}: the where file's atBeat row names no beat (${where.path}:${rows[0].line})`);
      whereLines = rows.map((p) => p.line); usedAtBeat.add(id);
      return rows[0].key;
    };
    // A beat of the signature of the cue's own card, named by its owner in a `signatureBeat` row of the where
    // file: the rules lay under the signature's name what the signature's block of the card lays, and the cue's
    // words name another attack (B221: the ice chunks' landing, "not the landing of the stomp itself").
    const signatureBeatRow = (trigger) => {
      const rows = W.signatureBeat.get(id);
      if (!rows) return undefined;
      if (rows.length !== 1) throw new SoundTriggerError(`${id}: the where file holds ${rows.length} signatureBeat rows of the cue (${where.path}:${rows.map((r) => r.line).join(', ')}): one is needed`);
      if (rows[0].trigger !== trigger) throw new SoundTriggerError(`${id}: the where file's signatureBeat row is of ${rows[0].trigger} (${where.path}:${rows[0].line}) and the cue's rule reads a beat of ${trigger}`);
      if (!rows[0].key) throw new SoundTriggerError(`${id}: the where file's signatureBeat row names no beat (${where.path}:${rows[0].line})`);
      whereLines = rows.map((p) => p.line); usedSignatureBeat.add(id);
      return rows[0].key;
    };
    // A loop of a body that runs from the body's entry on and is cut at the lock of a tell, named by its owner in
    // a `fromEntry` row of the where file (B137, the sound owner's line of Dec 6, 2026, 4:36 PM MT, by the lead's
    // word of 1:04 PM MT; the plan: "tell of S1 and tell of S4: the flight loop from entry on; the cut is the moment
    // the loop stops, at the lock of the S1 tell"). A lane locks on the first tick of its tell, so a start at the
    // tell undid the cut on its own tick: the loop starts at the body's entry and comes back at the row's beat of
    // each attack the words name. The row gives the beat alone (the sound owner's PICK with the lead's yes: the plan
    // names the cut and no return); the attacks and the body are read from the plan's words as before.
    const fromEntryRow = (trigger, when) => {
      const rows = W.fromEntry.get(id);
      if (!rows) return undefined;
      if (rows.length !== 1) throw new SoundTriggerError(`${id}: the where file holds ${rows.length} fromEntry rows of the cue (${where.path}:${rows.map((r) => r.line).join(', ')}): one is needed`);
      if (rows[0].trigger !== trigger) throw new SoundTriggerError(`${id}: the where file's fromEntry row is of ${rows[0].trigger} (${where.path}:${rows[0].line}) and the cue's rule reads a beat of ${trigger}`);
      if (!rows[0].key) throw new SoundTriggerError(`${id}: the where file's fromEntry row names no beat (${where.path}:${rows[0].line})`);
      if (!/\bfrom entry on\b/.test(when)) throw new SoundTriggerError(`${id}: the where file holds a fromEntry row (${where.path}:${rows[0].line}) and the plan's words no longer say "from entry on" ("${when}")`);
      whereLines = rows.map((p) => p.line); usedFromEntry.add(id);
      return rows[0].key;
    };

    if (W.hand.has(id)) {
      const list = W.hand.get(id);
      whereLines = list.map((p) => p.line);
      say('read by hand from the row\'s words', 'plays_when', list.map((p) => pair(p.trigger, p.key)));
    } else if (group === 'M') {
      // The gait loops by the mounts of the row; the nine voices by their mount.
      const voice = /^Voice of the (.+)$/.exec(name);
      if (voice) {
        const mount = mountOf(voice[1]);
        if (!mount) throw new SoundTriggerError(`${id}: "${voice[1]}" is no mount of the Stable`);
        // O2601 (the lead's ruling pm179, Dec 10, 2026): the reveal is paired only for a mount a land gives. The
        // mount of the start is given by no land (views.unlocks, its row of pipeline/unlocks.where.tsv), the
        // screen of the mount won is never shown for it, and a pair of it could never be sent.
        const lock = locks[mount];
        if (!lock) throw new SoundTriggerError(`${id}: the unlocks (views.unlocks) hold no row of ${mount}`);
        if (lock.land === null) say('the voice of a mount no land gives: its death moment and its pick in the Stable (it has no reveal)', 'plays_when', [pair('runEnded.mount', key('death', mount)), pair('app.stablePick', mount)]);
        else say('the voice of a mount: its death moment, its reveal and its pick in the Stable', 'plays_when', [pair('runEnded.mount', key('death', mount)), pair('app.mountWon', mount), pair('app.stablePick', mount)]);
      } else {
        const mounts = mine().map((m) => mountOf(m.thing)).filter(Boolean);
        if (mounts.length > 0) say('a gait loop: the mounts the plan\'s map names for the row', 'name', each('riderMoved.mount', mounts));
      }
    } else if (group === 'W') {
      if (W.weaponBeat.has(id)) {
        const b = W.weaponBeat.get(id);
        whereLines = b.map((p) => p.line);
        say('a beat of a weapon (read by hand), on the weapons the plan\'s map names', 'name', b.flatMap((p) => each(p.trigger, orAny(memberWeapons()), [p.key])));
      } else if (W.weaponCarried.has(id)) {
        const b = W.weaponCarried.get(id);
        whereLines = b.map((p) => p.line);
        say('a loop that sounds all the time the weapon is carried', 'plays_when', b.flatMap((p) => each(p.trigger, memberWeapons())));
      } else if (W.status.has(id)) {
        const b = W.status.get(id);
        whereLines = b.map((p) => p.line);
        say('a status a hit lays (read by hand)', 'name', b.map((p) => pair(p.trigger, p.key)));
      } else if (/gives health back/.test(name)) say('a kill that gives health back: the heal names the weapon', 'name', each('riderHealed', memberWeapons()));
      else if (memberWeapons().length > 0) say('what lands: a hit of the weapons the plan\'s map names', 'name', each('enemyHit.weapon', memberWeapons()));
    } else if (group === 'X') {
      // Six lines of three stages: a stage gained, then the stage's own effect.
      const line = /^(\w+) line: a new stage/.exec(name);
      if (line) say('a stage of a mutation line is gained', 'name', [pair('mutationStage', line[1].toLowerCase())]);
      else {
        // The Holy line's first stage, which heals on a kill, is a `hand` row of the where file.
        // The stage is named by its id in the table of the mutations (the rules fire a stage's effect under it).
        const shown = name.split(':')[0];
        const stage = stageOf(shown);
        if (!stage) throw new SoundTriggerError(`${id}: "${shown}" is no stage of the table of the mutations`);
        say('the effect of a mutation stage, by the id of the stage the row names', 'name', [pair('weaponFired', key(stage, 'fire'))]);
      }
    } else if (group === 'E') {
      const element = /^Finish of a fall: (\w+)$/.exec(name);
      if (/ is struck$/.test(name)) say('a body of the material is struck: the bodies the plan\'s map names', 'name', each('enemyHit.body', memberBodies()));
      else if (/ falls$/.test(name)) say('a body of the material falls: the bodies the plan\'s map names', 'name', each('enemyKilled.body', memberBodies()));
      else if (element) {
        const word = elements.find((e) => plain(e) === plain(element[1]));
        if (!word) throw new SoundTriggerError(`${id}: "${element[1]}" is no element of the weapon table`);
        say('the finish of a fall, by the element of the weapon that killed', 'name', each('enemyKilled.weapon', weaponsOf(word)));
      } else if (/^A shot stops /.test(name)) say('a shot that missed ends: one line for each body the plan\'s map names', 'name', each('hazardEnded', memberBodies()));
      else if (/^A blow is turned/.test(name)) say('a blow turned by a guard: the bodies the plan\'s map names', 'name', each('enemyHit.guarded', memberBodies()));
      else if (/travels under the ground/.test(name)) say('a burrower under the ground', 'name', each('enemyBeat', orAny(memberBodies()), ['under']));
      else if (/^(Split on a fall|A banner bearer falls)/.test(name)) {
        // A beat row of the where file for such a cue: the members the map lays in another group than the cue's own
        // (E087: the four moves written with their elite in brackets, group L, whose ground in the map is a link cut
        // while its caster lives and no death) fire at that beat of their body as well, after the lines of the fall.
        const inPlace = atBeatRow('enemyBeat');
        const beat = inPlace === undefined ? beatRow('enemyBeat') : undefined;
        const others = beat === undefined ? [] : memberBodies(mine().filter((m) => m.group !== group));
        if (beat !== undefined && others.length === 0) throw new SoundTriggerError(`${id}: the where file's beat row names "${beat}" and the plan's map lays no member of the cue in another group than ${group}`);
        if (inPlace !== undefined) say('by the atBeat row of the where file, that beat of the bodies the plan\'s map names, in the place of their fall', 'name', each('enemyBeat', memberBodies(), [inPlace]));
        else say(beat === undefined ? 'a moment at the fall of the bodies the plan\'s map names' : 'a moment at the fall of the bodies the plan\'s map names; and, by the beat row of the where file, that beat of the bodies the map lays in another group than the cue\'s own', 'name', [...each('enemyKilled.body', memberBodies()), ...each('enemyBeat', others, [beat])]);
      }
      else if (when.startsWith('From its first visible entry') || /^(Wings of|Step of)/.test(name)) say('a sound of the body from its entry on', 'plays_when', each('enemySpawned.body', memberBodies()));
      else {
        // An attack of a behaviour card: "Hook, wind-up: a body with an iron blade".
        const said = name.split(/[,:]/)[0].trim();
        // The attack is keyed by the whole name of its card's heading ("Acid Glob and Puddle" for the row's "Acid Glob").
        const attack = behaviourAttack(said);
        const beat = beatRow('attackBeat') ?? beatOf(name.slice(said.length));
        if (beat === 'other') isLoose();
        say(attack === said ? 'a beat of an attack of a behaviour card: "<attack>, <beat>: <bodies>"' : 'a beat of an attack of a behaviour card: "<attack>, <beat>: <bodies>", the attack by the whole name of its card\'s heading, which begins with the row\'s words', 'name', each('attackBeat', orAny(memberBodies()), [attack, beat]));
      }
    } else if (group === 'L') {
      const named = ELITE_NAME.exec(name);
      const body = named ? bodyOf(named[1], Number(named[2])) : bodyOf(name.split(':')[0]);
      if (named && body && / arrival:/.test(name)) say('the arrival of a named elite', 'name', [pair('eliteArrived', body.id)]);
      else if (named && body) {
        const [said, beatWord] = named[3].split(',').map((s) => s.trim());
        // The attack is keyed by the name its card's heading gives it ("Obsidian Lance-Charge" for the row's "Lance-Charge").
        const attack = eliteCardAttack(named[1], said);
        say(attack === said ? 'a beat of an elite\'s attack: "<elite> (<land>, <picture>): <attack>, <beat>"' : 'a beat of an elite\'s attack: "<elite> (<land>, <picture>): <attack>, <beat>", the attack by the name of its card\'s heading, which ends with the row\'s words', 'name', [pair('attackBeat', key(body.id, attack, beatOf(beatWord ?? '')))]);
      } else if (body && /on death/.test(name)) say('a named elite\'s moment at its death', 'name', [pair('enemyKilled.body', body.id)]);
      else if (body) {
        // A named elite's own moment that is no tell and no strike.
        const beat = beatRow('enemyBeat');
        if (beat === undefined) throw new SoundTriggerError(`${id}: "${name}" is a moment of a named elite that no beat row of the where file names`);
        // The bodies the plan's map lays as members of the cue (L078: the three regulars of the Gloaming Glade that
        // carry Fae Glamour, game-plan/SOUND.md's table of members and coverage.tsv) take the same beat, after the elite.
        const others = memberBodies().filter((b) => b !== body.id);
        say(others.length === 0 ? 'a named elite\'s own moment, a beat of the body named by its owner' : 'a named elite\'s own moment, a beat of the body named by its owner; and the same beat of each body the plan\'s map lays as a member of the cue, in the map\'s order', 'name', [pair('enemyBeat', key(body.id, beat)), ...each('enemyBeat', others, [beat])]);
      } else {
        // "Turnback Ram, elite Telegraphed Charger": the elite form's move, shown by its mark.
        say('the move of an elite form, shown by its mark', 'name', [pair('attackBeat', key(ANY, name.split(',')[0].trim(), 'tell'))]);
      }
    } else if (group === 'B') {
      const m = BOSS_NAME.exec(name);
      if (m) {
        const card = m[1];
        const body = bodyOf(card, Number(m[2]));
        if (!body) throw new SoundTriggerError(`${id}: "${card}" is no body of LA${m[2]} in the Bestiary`);
        // "start of the tell of <attack>" is the tell's own beat: an attack's tell beat is the start of its tell.
        const tell = /^(?:warning \(tell\)|(?:start of )?(?:the )?tell) of (.+)$/i.exec(when);
        const strike = /^(?:the )?(strike|landing|release|bursts?|blast)s? of (.+)$/i.exec(when);
        const recovery = /^(?:the )?recovery of (.+)$/i.exec(when);
        const runner = /^Runner coins, gate or escape \((\w+)\)/.exec(when);
        const signedBeat = signatureBeatRow('attackBeat');
        if (signedBeat !== undefined) {
          const signature = made.bossSignatures?.bosses?.[body.id]?.name;
          if (!signature) throw new SoundTriggerError(`${id}: the where file's signatureBeat row names a beat of the signature of "${card}", and the view bossSignatures holds none for ${body.id}`);
          say('by the signatureBeat row of the where file, that beat of the signature of the cue\'s own card (view bossSignatures), in the place of the attack the words name', 'plays_when', [pair('attackBeat', key(body.id, signature, signedBeat))]);
        }
        else if (/^the body dies/i.test(when)) say('the death of the card', 'plays_when', [pair('bossKilled', card)]);
        else if (/^while the body moves or rests/i.test(when) || /^rest pose/i.test(when)) say('a sound of the body while it moves or rests', 'plays_when', [pair('enemySpawned.body', body.id)]);
        else if (/\bOpening pose\b|^the opening\b|^opening\b/i.test(when)) say('the opening of the card', 'plays_when', [pair('bossOpen', card)]);
        else if (runner) say('a Runner\'s moment, named in brackets', 'plays_when', runner[1] === 'escape' ? [pair('bossEscaped', card)] : [pair('bossBeat', key(body.id, runner[1]))]);
        else if (/^(?:at 3\.0 s, )?(?:the )?entry\b/i.test(when)) say('the entry of the card', 'plays_when', [pair('ringLocked', card)]);
        else if (/\bflinch\b/i.test(when)) say('a flinch of the body', 'plays_when', [pair('enemyHit.body', body.id)]);
        else if (tell && LATER_IN_TELL.test(when)) {
          // "tell of R1: Bramble Cutoff, last beat of the linked R1 tell" (game-plan/sound/cues.tsv l.945, B643; O818):
          // the row names a later moment of the tell than its start, so no attack's beat carries it. It is a moment
          // of the card's own, keyed by the cue as the rows that name their moment in words only (the PICK below).
          isLoose();
          say('a later moment of a tell than its start ("last beat of ..."), which no attack\'s beat carries: keyed by the cue', 'plays_when', [pair('bossBeat', key(body.id, id))]);
        }
        else if (tell && W.fromEntry.has(id)) {
          const back = fromEntryRow('attackBeat', when);
          say('by the fromEntry row of the where file: a loop from the body\'s entry on, back at that beat of the attacks named (the row\'s beat), then the entry of the body', 'plays_when',
            [...each('attackBeat', attacksIn(tell[1]).map((a) => key(body.id, a)), [back]), pair('enemySpawned.body', body.id)]);
        }
        else if (tell) say('the tell of the attacks named', 'plays_when', each('attackBeat', attacksIn(tell[1]).map((a) => key(body.id, a)), ['tell']));
        else if (strike && onlyWhenSigned(when)) {
          // The row's strike sounds only when a signature marks it, so no attack's beat carries it: a moment of the
          // card's own, keyed by the cue as the rows that name their moment in words only (the PICK below).
          isLoose();
          say('a strike that sounds only when a signature named in the words marks it, which no attack\'s beat carries: keyed by the cue', 'plays_when', [pair('bossBeat', key(body.id, id))]);
        }
        else if (strike) say('the strike of the attacks named', 'plays_when', each('attackBeat', attacksIn(strike[2]).map((a) => key(body.id, a)), ['strike']));
        else if (recovery) say('the recovery of the attacks named', 'plays_when', each('attackBeat', attacksIn(recovery[1]).map((a) => key(body.id, a)), ['recovery']));
        else if (/^while the (body|\w+) (walks|runs|flies|stands|moves)/i.test(when)) say('a sound of the body while it moves', 'plays_when', [pair('enemySpawned.body', body.id)]);
        else {
          // "Dread form, strike of M4 Bolt Wall", "landing or hit of G1", "release or travel of R3".
          // A PROPOSAL of the row is not built ("the rest ...; PROPOSAL also the 0.90 s tell of the inherited Giant Hook").
          const of = BEAT_OF.exec(when.split(PROPOSAL)[0]);
          const attacks = of ? attacksIn(of[2]).filter((a) => kitNames.has(a) || giantMoves.some((move) => move.card === a)) : [];
          if (of && attacks.length > 0) {
            const beat = /tell|warning/i.test(of[1]) ? 'tell' : /recovery/i.test(of[1]) ? 'recovery' : 'strike';
            say('a beat of a kit card or of a giant\'s inherited move named inside the words', 'plays_when', each('attackBeat', attacks.map((a) => key(body.id, a)), [beat]));
          } else {
            // PICK (game-plan/SOUND.md section 6.6, l.580 on: the row names its moment in words only): a moment of
            // the card's own that no attack's beat carries is keyed by the cue's id. The sound owner's pick, kept.
            isLoose();
            say('a moment of the card\'s own, named in words only: keyed by the cue', 'plays_when', [pair('bossBeat', key(body.id, id))]);
          }
        }
      } else if (/^boss flinch/.test(name)) say('the shared flinch: the bodies the plan\'s map names', 'name', each('enemyHit.body', memberBodies()));
      else if (/^(at 3\.0 s, )?(the )?entry\b/i.test(when)) say('the shared entry: the cards the plan\'s map names', 'plays_when', memberCards().map((card) => pair('ringLocked', card)));
      else if (/^Runner caught/.test(name)) say('the Runner is caught: its chest', 'name', [pair('chestDropped', 'war')]);
      else if (/fade to ash at the boss warning/.test(name)) say('the field clears at the boss warning', 'name', [pair('fieldCleared')]);
      else if (/^the Runner loses a fifth/.test(when)) say('the Runner drops coins', 'plays_when', [pair('bossBeat', key(ANY, 'coins'))]);
      else if (/^the escape bar fills/.test(when)) say('the Runner\'s escape bar fills', 'plays_when', [pair('bossBeat', key(ANY, 'gate'))]);
      else if (/^while the (body|Skylord)/i.test(when)) say('a sound of the bodies the plan\'s map names, while they move', 'plays_when', each('enemySpawned.body', memberBodies()));
      else {
        // A row of a family of cards: "tell of M1 Fan Volley", "strike of B1 Breaker Charge and strike of R3 ...".
        const who = orAny(memberBodies());
        const found = [];
        for (const clause of when.split(/ on every member card/)[0].matchAll(CLAUSE)) {
          const beat = /tell/i.test(clause[1]) ? 'tell' : 'strike';
          for (const attack of attacksIn(clause[2])) for (const w of who) found.push(pair('attackBeat', key(w, attack, beat)));
        }
        if (found.length > 0) say('a shared row of a family of cards: the beats named, on the bodies the plan\'s map names', 'plays_when', found);
        else {
          isLoose();
          say('a shared row that names no beat: keyed by the cue', 'plays_when', each('bossBeat', who, [id]));
        }
      }
    } else if (group === 'D') {
      const lord = lordOf(name);
      const code = /^([A-Z]\d) (.+?)(?::| ice wall| the )/.exec(name);
      if (/^A weapon hits a lord/.test(name)) say('a weapon hits a lord: the lords the plan\'s map names', 'name', each('enemyHit.body', memberBodies()));
      else if (lord?.body) {
        const what = name.slice(name.indexOf(':') + 1).trim();
        if (/^entrance/.test(what)) say('the entrance of the lord', 'name', [pair('bossWarning.lord', lord.name)]);
        else if (/^march/.test(what)) say('the lord\'s march between attacks', 'name', [pair('bossBeat', key(lord.body.id, 'step'))]);
        else if (/flinch/.test(what)) say('the lord\'s effort and flinch', 'name', [pair('enemyHit.body', lord.body.id)]);
        else if (/^\w+ gate/.test(what)) say('a gate of the lord: the phase it opens, counted in the lord\'s own fight order', 'name', [pair('lordPhase', key(lord.name, String(phaseAfterGate(id, lord.name, /^(\w+) gate/.exec(what)[1]))))]);
        else if (/^death/.test(what)) say('the lord\'s death', 'name', [pair('lordKilled', lord.name)]);
      } else if (code) {
        const of = lordByCode(code[1]);
        if (!of?.body) throw new SoundTriggerError(`${id}: the card ${code[1]} is of no lord of the levels`);
        const heading = of.attacks.find((a) => a.code === code[1]).heading.split(',')[0].trim();
        const what = name.includes(':') ? name.slice(name.indexOf(':') + 1).trim() : name.slice(code[1].length).trim();
        if (/after the fight/.test(what)) say('a sound of a lord\'s card after the fight', 'name', [pair('lordKilled', of.name)]);
        else {
          const beat = /^tell$/.test(what) ? 'tell' : /^strike$/.test(what) ? 'strike' : beatOf(when);
          const moment = beat === 'other' ? beatRow('bossBeat') : undefined;
          if (beat === 'other' && moment === undefined) isLoose();
          if (moment !== undefined) say('a lord\'s moment that no attack\'s beat carries, named by its owner', 'name', [pair('bossBeat', key(of.body.id, moment))]);
          else say('a beat of a lord\'s attack: "<code> <attack>: <beat>"', 'name', [pair('attackBeat', key(of.body.id, heading, beat))]);
        }
      }
      if (!fires && /^Lord strike, .*\(fallback\)$/.test(name)) {
        // A lord's strike with no sound of its own yet: the attacks the plan's map names for the row.
        const found = [];
        for (const m of mine()) {
          const c = /^([A-Z]\d)\b/.exec(m.thing);
          const of = c ? lordByCode(c[1]) : undefined;
          if (of?.body) found.push(pair('attackBeat', key(of.body.id, of.attacks.find((a) => a.code === c[1]).heading.split(',')[0].trim(), 'strike')));
          else unresolved.push({ cue: id, thing: m.thing, line: m.line });
        }
        if (found.length === 0) isLoose();
        say('a lord\'s strike with no sound of its own: the attacks the plan\'s map names', 'name', found.length > 0 ? found : [pair('attackBeat', key(ANY, 'lord fallback', 'strike'))]);
      }
    } else if (group === 'A' && land) {
      const code = landCode(Number(land[1]));
      if (/the air of the land/.test(name)) say('the air of the land', 'name', [pair('runBegins.land', code)]);
      // PICK (game-plan/SOUND.md l.1564 on: "While the drawn prop is in view"; the scene names no prop yet): keyed by
      // the cue's id. The sound owner's pick, kept.
      else if (/the drawn prop/.test(when)) say('a prop of the land in view: keyed by the cue', 'plays_when', [pair('scene.propInView', id)]);
      else if (/^When a boss ring locks/.test(when)) say('a boss ring locks in the land', 'plays_when', [pair('ringLocked.land', code)]);
      else if (/the ring wall rises/.test(name) || /^From ring lock/.test(when)) say('the ring wall of the land', 'name', [pair('ringLocked.land', code)]);
      else if (/rides into the ring wall/.test(name)) say('the rider rides into the ring wall of the land', 'name', [pair('riderBumped.land', code)]);
      else if (/the ring wall breaks/.test(name)) say('the ring wall of the land breaks', 'name', [pair('bossKilled.land', code)]);
      else {
        // A land rule: an attack of ENEMIES-behaviours.md that a body of the land starts.
        const rule = /land rule, ([^:]+): (.*)$/.exec(name);
        // A beat its owner names in a `beat` row of the where file stands before the row's own words.
        if (rule) say('a land rule: "land rule, <attack>: <words>"', 'name', [pair('attackBeat', key(ANY, rule[1].trim(), beatRow('attackBeat') ?? (/starts?\b/.test(rule[2]) ? 'tell' : 'strike')))]);
      }
    } else if (group === 'S' && land) {
      const code = landCode(Number(land[1]));
      // The land's track is back when a boss falls and the level goes on (the sound owner's reading of
      // game-plan/SOUND.md l.1681, "except in a boss or lord fight", agent/sound of Dec 3, 2026).
      if (/land track/.test(name)) say('the land\'s track', 'name', [pair('runBegins.land', code), pair('levelGoesOn.land', code)]);
      else if (/war horn/.test(name)) say('the land\'s war horn', 'name', [pair('bossWarning.land', code)]);
      else {
        const lord = lords.find((l) => name.includes(l.name.replace(/^The /, '')));
        if (lord) say('the music of a lord\'s fight', 'name', [pair('ringLocked.lord', lord.name)]);
      }
    }

    if (!fires || fires.length === 0) { failed.push(`${id} (${name} | ${when.slice(0, 90)})`); continue; }
    for (const p of fires) if (!triggerNames.has(p.trigger)) throw new SoundTriggerError(`${id}: "${p.trigger}" is no trigger of ${where.path}`);
    // A row of several bodies and several attacks ("strike of an inherited Hook or Shield Shove", a shared row of a
    // family) is every body with every attack: a line whose body is a boss that does not own the attack (the attack
    // cards) can never fire and is not made. A row that would keep no line keeps them all.
    const owned = fires.filter((p) => {
      if (p.trigger !== 'attackBeat') return true;
      const [body, attack] = p.key.split(KEY_JOIN);
      return own[body] === undefined || attack === ANY || own[body].includes(attack);
    });
    let left;
    if (owned.length > 0 && owned.length < fires.length) {
      left = fires.filter((p) => !owned.includes(p)).map((p) => p.key);
      for (const k of left) notOwned.push({ cue: id, key: k });
      fires = owned;
    }
    out[id] = fires;
    provenance[id] = { ...made.cueProv[id], field, how, ...(left ? { notOwned: left } : {}), ...(whereLines ? { whereLines } : {}), ...(used.size > 0 ? { mapLines: [...used].sort((a, b) => a - b) } : {}) };
  }
  if (failed.length > 0) throw new SoundTriggerError(`The reader pairs ${failed.length} cues with nothing:\n${failed.join('\n')}`);
  // A signatureBeat row no rule read is never dropped without a word.
  for (const [cue, rows] of W.signatureBeat) if (!usedSignatureBeat.has(cue)) throw new SoundTriggerError(`${cue}: the rule of the cue ("${made.cues[cue].name}") reads no signatureBeat row, and the where file holds one (${where.path}:${rows[0].line})`);
  // A fromEntry row no rule read is never dropped without a word.
  for (const [cue, rows] of W.fromEntry) if (!usedFromEntry.has(cue)) throw new SoundTriggerError(`${cue}: the rule of the cue ("${made.cues[cue].name}") reads no fromEntry row, and the where file holds one (${where.path}:${rows[0].line})`);
  // An atBeat row no rule read is never dropped without a word.
  for (const [cue, rows] of W.atBeat) if (!usedAtBeat.has(cue)) throw new SoundTriggerError(`${cue}: the rule of the cue ("${made.cues[cue].name}") reads no atBeat row, and the where file holds one (${where.path}:${rows[0].line})`);

  const byTrigger = {}, bySource = {};
  const sourceOf = Object.fromEntries(W.triggers.map((t) => [t.name, t.source]));
  for (const id of cueOrder) {
    for (const t of new Set(out[id].map((p) => p.trigger))) byTrigger[t] = (byTrigger[t] ?? 0) + 1;
    const s = [...new Set(out[id].map((p) => sourceOf[p.trigger]))].sort().join('+');
    bySource[s] = (bySource[s] ?? 0) + 1;
  }
  const music = made.musicOrder.filter((m) => m in out);
  if (music.length !== made.musicOrder.length) throw new SoundTriggerError(`A line of the music list is no cue: ${made.musicOrder.filter((m) => !(m in out)).join(', ')}`);
  const value = {
    any: ANY, join: KEY_JOIN,
    triggers: W.triggers.map(({ line, ...t }) => t),
    cues: out,
    loose,
    counts: { cues: cueOrder.length, music: music.length, lines: cueOrder.reduce((n, id) => n + out[id].length, 0), loose: loose.length, byTrigger, bySource, mapRows: rows.length, mapMemberRows: memberRows, mapRowsWithoutCue: withoutCue, unresolved: unresolved.length },
  };
  return {
    value,
    provenance: { where: where.path, map: coverage.path, triggers: Object.fromEntries(W.triggers.map((t) => [t.name, { file: where.path, line: t.line }])), cues: provenance, unresolved, notOwned },
    counts: value.counts,
  };
}
