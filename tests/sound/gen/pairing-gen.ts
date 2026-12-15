// The sound's maker of the pairing: for every cue of the plan's sound list, what fires it.
//
// It reads the cues as the data holds them (src/data/sound.json: name, plays_when, group), the plan's own
// map of which thing uses which sound (game-plan/sound/coverage.tsv, 4,248 rows: the `member` rows name the
// weapons, bodies, lands and screens of a cue), and the ids of the catalogue. It types no number of the game.
//
// The data's view of the same thing is on main (DV15: src/data/sound-triggers.json, `soundTriggers`), and
// src/sound/pairing.ts reads it. This maker stays as the sound's own reading of the plan: where its lines for a
// cue are not the view's, the cue is "ahead" (a row mailed to the data that its view does not hold yet), and
// its lines stand in src/sound/pairing-ahead.json, which the pairing lays over the view. The file empties as
// the data's view takes the rows; when it is empty for good, it and this maker go.
//
// tests/sound/pairing.test.ts makes the pairing again and holds src/sound/pairing-ahead.json to it, so the file
// is never mended by hand. To write it: SOUND_PAIRING_WRITE=1 npx vitest run tests/sound/pairing.test.ts
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { attackCardsOf, bossAttackCards, catalogue, dataTable, fusions, kitCards, levels, soundCues, unlockOf, weapons } from '../../../src/data/index';
import type { SoundCueId } from '../../../src/data/index';
import type { WeaponBeat } from '../../../src/sim/contract/index';
import { LINE, PICKUP } from '../../../src/sim/field/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { mutationId } from '../../../src/sim/weapons/frame';
import { ANY, KEY_JOIN, TRIGGERS } from '../../../src/sound/triggers';
import type { Pair, TriggerName } from '../../../src/sound/triggers';

export const ROOT = join(__dirname, '..', '..', '..');
export const COVERAGE_FILE = 'game-plan/sound/coverage.tsv';
export const AHEAD_FILE = 'src/sound/pairing-ahead.json';

export interface Made {
  /** Cue id to its lines, in the data's cue order. */
  pairing: Record<string, Pair[]>;
  /** A member of the plan's map that names no id of the catalogue: the cue keeps its other lines. */
  unresolved: { cue: string; thing: string }[];
  /** A cue whose moment the reader could not tell from its words: paired to its family's trigger with the beat `other`. */
  loose: string[];
  /** A line of a row of several bodies or several attacks that names an attack its boss does not own: not made. */
  notOwned: { cue: string; key: string }[];
}

// ---------------------------------------------------------------------------------------------------
// The plan's map

interface CoverageRow { thing: string; kind: string; group: string; cues: string[]; note: string }

function coverage(): CoverageRow[] {
  const lines = readFileSync(join(ROOT, COVERAGE_FILE), 'utf8').split('\n').filter((l) => l.length > 0);
  const head = lines[0]!.split('\t');
  const at = (name: string) => {
    const i = head.indexOf(name);
    if (i < 0) throw new Error(`${COVERAGE_FILE} has no column "${name}"`);
    return i;
  };
  const [thing, kind, group, cueIds, note] = [at('thing'), at('kind'), at('group'), at('cue_ids'), at('note')];
  return lines.slice(1).map((l) => {
    const c = l.split('\t');
    return { thing: c[thing]!, kind: c[kind]!, group: c[group]!, cues: c[cueIds]!.split(/[;,]/).map((s) => s.trim()).filter(Boolean), note: c[note] ?? '' };
  });
}

// ---------------------------------------------------------------------------------------------------
// The ids of the catalogue

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/** The id of the stage of the mount's mutations whose name the cue's name opens with. */
function stageId(cue: string, stageName: string): string {
  const table = dataTable('mutations');
  for (const line of table.order) {
    const stage = table.rows[line]!.stages?.find((of) => plain(of.name) === stageName);
    if (stage) return stage.id;
  }
  throw new Error(`${cue}: no stage of the mutations is named ${stageName}`);
}

/** The phase a lord's gate opens, from the row's words "Phase I to II": the strokes of the numeral after "to". */
function phaseOpened(cue: string, what: string): number {
  const to = /Phase I+ to (I+)$/.exec(what);
  if (!to) throw new Error(`${cue}: the gate names no phase it opens`);
  return to[1]!.length;
}
const BESTIARY = /^Bestiary \/ LA(\d+):/;
const landCode = (n: number) => levels.find((l) => l.number === n)!.code ?? `LA${n}`;

interface Body { id: string; land: number; shown: string; kind: string }

function bodies(): Body[] {
  const out: Body[] = [];
  for (const [name, group] of Object.entries(catalogue)) {
    const m = BESTIARY.exec(name);
    if (!m) continue;
    for (const id of group.order) out.push({ id, land: Number(m[1]), shown: group.items[id]!['Shown name']!.raw, kind: group.items[id]!['Kind and role']?.raw ?? '' });
  }
  return out;
}

const ALL_BODIES = bodies();

/** The body a shown name stands for: in the named land when one is given, else in any land if only one bears the name. */
function bodyOf(shown: string, land?: number): Body | undefined {
  const find = (want: string) => ALL_BODIES.filter((b) => plain(b.shown) === want && (land === undefined || b.land === land));
  const want = plain(shown);
  let hits = find(want);
  // The plan's map writes a family in the plural ("Ash Thralls").
  if (hits.length === 0 && want.endsWith('s')) hits = find(want.slice(0, -1));
  return hits.length === 1 ? hits[0] : undefined;
}

const mountOf = (shown: string): string | undefined => {
  const stable = catalogue['Stable']!;
  return stable.order.find((id) => plain(stable.items[id]!['Shown name']!.raw) === plain(shown));
};

const WEAPON_IDS = new Set<string>([
  ...Object.keys(weapons),
  ...Object.values(weapons).map((w) => w.armoury['Evolved ID']!).filter(Boolean),
  ...Object.keys(fusions),
]);

/** The element words of the plan, as the weapon table writes them. */
const ELEMENTS = [...new Set(Object.keys(weapons).map((id) => factsOf(id)?.element).filter((e): e is string => !!e))];

/** Every weapon id whose hits are of the element: the base and its evolved form, a fusion by each parent, and the mount's line. */
function weaponsOf(element: string): string[] {
  const out: string[] = [];
  for (const id of Object.keys(weapons)) {
    const f = factsOf(id);
    if (f?.element === element) out.push(id, f.evolvedId);
  }
  // PICK (game-plan/SOUND.md l.408 to l.413, the six finishes, name no fusion): a fusion's fall takes the
  // finish of its first parent, as the catalogue orders the parents.
  for (const [id, f] of Object.entries(fusions)) if (factsOf(f.parents[0]!)?.element === element) out.push(id);
  out.push(mutationId(element.toLowerCase()));
  return out;
}

// ---------------------------------------------------------------------------------------------------
// The reader of one cue

const key = (...parts: string[]) => parts.join(KEY_JOIN);
const pair = (trigger: TriggerName, k = ''): Pair => ({ trigger, key: k });

const TELL = /\b(tell|wind-up|warning)\b/i;
const STRIKE = /\b(strike|strikes|landing|lands|release|released|blast|bursts?|crosses|fly|flies|spills|snaps?)\b/i;
const RECOVERY = /\brecovery\b/i;

const beatOf = (words: string): 'tell' | 'strike' | 'recovery' | 'other' =>
  TELL.test(words) ? 'tell' : RECOVERY.test(words) ? 'recovery' : STRIKE.test(words) ? 'strike' : 'other';

// PICK (game-plan/ENEMIES-behaviours.md l.797: the file of Geometric Formation enters under its "Neutral file bracket",
// which is its tell; game-plan/SOUND.md, E096, names no beat): the march's loop starts at the file's tell. It ends at
// the beat `end` (work/CONTRACT-3-ASKS.md rev 18, V6).
const BEAT_BY_HAND: Readonly<Record<string, ReturnType<typeof beatOf> | undefined>> = { E096: 'tell' };

// A named elite's own moment that is no tell and no strike (game-plan/SOUND.md l.572 to l.577), by the beats of
// `enemyBeat` (work/CONTRACT-3-ASKS.md rev 18, V2: `copyStep`, `staffBroken`). The other three are not in V2's list:
// in the list by rev 19 (ask 5t, its owner asked; silence by the cut is keep).
const ELITE_BEAT: Readonly<Record<string, string>> = { L075: 'glyph', L076: 'snag', L078: 'copyStep', L079: 'staffBroken', L080: 'cadence' };
const ELITE_BEAT_ASKED: readonly string[] = ['L075', 'L076', 'L080'];

// A lord's moment that no attack's beat carries, by the names its owner gave for `bossBeat` (work/CONTRACT-3-ASKS.md
// rev 18, V3: L1's `pivot`, the pillars of D7; L2's `rimRises`, the rim of F3).
const LORD_MOMENT: Readonly<Record<string, string>> = { D078: 'pivot', D090: 'rimRises' };

/** The kit card codes of the bosses file, longest first, as a pattern: B2, Bo3, R1. */
const KIT_CODES = (Object.keys(kitCards) as (keyof typeof kitCards)[]).sort((a, b) => b.length - a.length);
const KIT_CODE = new RegExp(`\\b(${KIT_CODES.join('|')})\\b`, 'g');

const KIT_NAMES = new Set<string>(KIT_CODES.map((c) => kitCards[c].name));
/** A beat of a named attack inside a boss cue's words. */
const BEAT_OF = /\b(tell|warning|strike|landing or hit|landing|release or travel|release and travel|release|travel|recovery|bursts?) of (?:the )?(?:inherited )?(.+)$/i;

/** The behaviours' cards by their headings (game-plan/ENEMIES-behaviours.md): the name a hazard and a beat carry, and whose it is. */
const BEHAVIOUR_CARDS = attackCardsOf('behaviours').map((card) => {
  const parts = card.card.split(', ');
  return { name: parts[0]!, who: parts.slice(1).join(', ') };
});
const GIANT_WORD = 'Giant ';
/**
 * The moves a giant inherits (ENEMIES-behaviours.md, the cards "Giant Hook, inherited giant Swarmer move"): the
 * card's own name, which is what the giant's beat carries (src/sim/boss/kit.ts, `name: 'Giant Hook'`), and the
 * name without "Giant", as a cue row may say it ("the inherited Cut-in").
 */
const GIANT_MOVES = BEHAVIOUR_CARDS
  .filter((card) => card.who.startsWith('inherited giant ') && card.name.startsWith(GIANT_WORD))
  .map((card) => ({ card: card.name, short: card.name.slice(GIANT_WORD.length) }));

/**
 * The name a behaviour card's attack carries: the first part of the card's heading, whole ("Acid Glob and Puddle,
 * LA3 Venom Toad" sends `Acid Glob and Puddle`: src/sim/enemies/skirmisher.ts). A cue row may say only its first
 * words (game-plan/SOUND.md, E064: "Acid Glob, wind-up"; B114: "a Briar Snag"): where no card has the words as its
 * whole name and one card alone begins with them, it is that card. Else the words stay as the row writes them.
 * B114's snag is the land's rule (game-plan/ENEMIES-bosses.md l.612: the Giant Briar Thrall carries Briar Snags).
 */
function behaviourAttack(words: string): string {
  const names = BEHAVIOUR_CARDS.map((card) => card.name);
  if (names.includes(words)) return words;
  const begun = names.filter((name) => name.startsWith(words));
  return begun.length === 1 ? begun[0]! : words;
}

/**
 * The attack of a body that has a card of its own among the behaviours' cards: a heading whose words after the
 * comma are a land and the shown name of one body ("Fairy-ring Raise, LA7 Ring-Weaver"). A body sends each beat
 * under the attack of the card it plays (src/sim/enemies/index.ts: the heading before its comma), so a member of a
 * cue that has such a card is keyed by that card's attack, not by the attack the cue's row names for its behaviour
 * (game-plan/SOUND.md, E080: "Raise, strike", with the Ring-Weaver among its five). A body with two such cards
 * has none here: which it plays is then not the heading's to say. Row O3527; the data's view holds the same rule
 * (tests/data/own-card-sound-keys.test.ts).
 *
 * PICK (game-plan/ENEMIES-rosters.md l.767, the body's entry: "Attack on this body", one attack, the land's ritual
 * of the behaviour's card; game-plan/ENEMIES-behaviours.md l.386, that card's own heading): a body with
 * ONE card of its own has EVERY line of that branch keyed by that card, also a line of a cue whose row names
 * another attack. True of the data today: one line of the made pairing turns by it. A body that later sends a
 * role's attack beside its own card's would be keyed wrong by it, and the sound owner's net would show it:
 * tests/sound/owed-moves.test.ts (on his own head when this was written, not yet in this tree) fails for a held
 * line no ride asks. To undo: read the card by the cue's attack.
 */
const OWN_CARD_ATTACK: ReadonlyMap<string, string> = (() => {
  const cards = new Map<string, string[]>();
  for (const card of BEHAVIOUR_CARDS) {
    const who = /^LA(\d+) (.+)$/.exec(card.who);
    const body = who ? bodyOf(who[2]!, Number(who[1])) : undefined;
    if (body) cards.set(body.id, [...(cards.get(body.id) ?? []), card.name]);
  }
  return new Map([...cards].filter(([, names]) => names.length === 1).map(([body, names]) => [body, names[0]!]));
})();

/** The names a boss's beat may carry: the kit's cards, the bosses' own attacks, their signatures, the behaviours' cards. */
const BOSS_ATTACK_NAMES = new Set<string>([
  ...KIT_NAMES,
  ...bossAttackCards().flatMap((boss) => boss.attacks.map((attack) => attack.name).filter((name): name is string => name !== undefined)),
  ...levels.flatMap((land) => land.bosses.map((boss) => boss['Signature']?.raw.split(':')[0]!.trim()).filter((name): name is string => !!name)),
  ...BEHAVIOUR_CARDS.map((card) => card.name),
]);

/**
 * The attacks each boss owns, by its body's id, as the data's attack cards say it (src/data/attack-cards.json,
 * `bosses`): its kit cards and the attack added to a giant by their names, the move a giant inherits by its card's
 * name, its signature (src/data/levels.json, the words before the colon of the cell), and the rule of its land (a
 * behaviour card of its land: "Briar Snags, LA2 Swarmer, Skirmisher and Splitter"; ENEMIES-bosses.md l.612).
 */
export function bossAttacks(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const boss of bossAttackCards()) {
    const land = levels.find((l) => l.code === boss.land);
    const body = land ? bodyOf(boss.name, land.number) : undefined;
    if (!land || !body) throw new Error(`"${boss.name}" of ${boss.land} is no body of the Bestiary`);
    const signature = land.bosses.find((b) => b['Name']?.raw.replace(/\s*\(.*$/, '') === boss.name)?.['Signature']?.raw.split(':')[0]!.trim();
    // A kit card goes by the kit's name in every land (src/sim/boss/marksman.ts: `name: kitCard('M1').name`), not by
    // the name the land's card gives it ("Marsh Jar Toss" is Bo1, `Keg Lob`).
    const nameOf = (attack: (typeof boss.attacks)[number]) => (attack.kind === 'inherited' ? attack.card?.split(', ')[0]
      : attack.kitCard !== undefined && attack.kitCard in kitCards ? kitCards[attack.kitCard as keyof typeof kitCards].name : attack.name);
    out[body.id] = [...new Set([
      ...boss.attacks.map(nameOf).filter((name): name is string => !!name),
      ...(signature ? [signature] : []),
      ...BEHAVIOUR_CARDS.filter((card) => card.who.startsWith(`${boss.land} `)).map((card) => card.name),
    ])];
  }
  return out;
}

/** The signatures of the bosses by their names (src/data/levels.json, the words before the colon of the cell). */
const SIGNATURE_NAMES: ReadonlySet<string> = new Set(
  levels.flatMap((land) => land.bosses.map((boss) => boss['Signature']?.raw.split(':')[0]!.trim()).filter((name): name is string => !!name)),
);

/** The signature of a boss by its name and its land (src/data/levels.json, the words before the colon of the cell). */
function signatureOf(name: string, land: number): string | undefined {
  return levels.find((of) => of.number === land)?.bosses.find((boss) => boss['Name']?.raw.replace(/\s*\(.*$/, '') === name)?.['Signature']?.raw.split(':')[0]!.trim();
}

/** A row of a landing that is not the landing of the kit card it names (B221). */
const NOT_THE_STOMP = /\bnot the landing of the stomp itself\b/;
/** A row of a tell that names a loop of the body's whole stay: "the flight loop from entry on" (B137). */
const FROM_ENTRY = /\bloop from entry on\b/;

/** The signature a row names first, before a bracket that holds the rest ("Sun-Mirror Flank (third shot of M2)"). */
function signatureFirst(tail: string): string | undefined {
  const named = /^([^,(]+)\(/.exec(tail.split(':')[0]!);
  return named && SIGNATURE_NAMES.has(named[1]!.trim()) ? named[1]!.trim() : undefined;
}

/**
 * The attacks a boss cue's words name after "tell of", "strike of": kit cards by their codes and the moves a giant
 * inherits, else a signature by its name, else the words themselves.
 */
function attacksIn(tail: string): string[] {
  const head = tail.split(':')[0]!;
  // "tell of the signature Empty-Bank Clapper, after W2" (B145): the row names the signature, and the kit card
  // after it says when in the loop, not whose tell. The signature by its name, where a boss owns that name.
  const first = /^(?:the\s+)?signature\s+([^,(]+)/i.exec(head);
  if (first && BOSS_ATTACK_NAMES.has(first[1]!.trim())) return [first[1]!.trim()];
  // "start of the tell of Sun-Mirror Flank (third shot of M2)" (B171): the same, without the word. A signature
  // named first is the attack; the kit card in the brackets after it says where in the loop it stands.
  const named = signatureFirst(tail);
  if (named !== undefined) return [named];
  const codes = [...head.matchAll(KIT_CODE)].map((m) => kitCards[m[1] as keyof typeof kitCards].name);
  // An inherited move: by its card's whole name in the row's first words, or by its short name after the word
  // "inherited" anywhere in the row but in a PROPOSAL (B344: "PROPOSAL: also the tell of the inherited Cut-in").
  const said = tail.split('PROPOSAL')[0]!;
  const inherited = said.search(/\binherited\b/);
  const giant = GIANT_MOVES
    .filter((move) => head.includes(move.card) || (inherited >= 0 && new RegExp(`\\b${move.short}\\b`).test(said.slice(inherited))))
    .map((move) => move.card);
  if (codes.length + giant.length > 0) return [...new Set([...codes, ...giant])];
  // "a gas pocket of the signature False Moorings" (B134): the signature by its name.
  const signed = /\bsignature\s+(.+)$/i.exec(head);
  const words = (signed ? signed[1]! : head).replace(/\(.*$/, '').replace(/^(the|a|an)\s+/i, '').replace(/^(inherited|signature)\s+/i, '').replace(/[,.].*$/, '').trim();
  const name = behaviourAttack(words);
  if (BOSS_ATTACK_NAMES.has(name)) return [name];
  // PICK (game-plan/SOUND.md, B127: "the tell of every spit ...: five together in the M1 tell (0.9 s), one before each
  // of the three M2 lines ..., four then six in the M4 tell"; B128, B554 alike): a row that names no attack before
  // its colon and names kit cards after it sounds at that beat of each of those cards. To undo: `return [name]`.
  const after = [...tail.matchAll(KIT_CODE)].map((m) => kitCards[m[1] as keyof typeof kitCards].name);
  return after.length > 0 ? [...new Set(after)] : [name];
}

/**
 * The beats of the knight's weapons, by cue (game-plan/SOUND.md 6.2, l.271 to l.353): the words of each row, read by hand once.
 * The names are those of `weaponFired.beat` in work/CONTRACT-3-ASKS.md rev 18, W3 (a closed list); `second` (W018) and
 * `burn` (W048) are in it by rev 19 (ask 5r, its owner asked; silence by the cut is keep). A loop of a weapon (W022, W051, W058) starts at the weapon's `fire`. * HIS RULING (the manager's mail BUILD-30, Dec 3, 2026, 10:34 AM MT, point 1): the Wild Hunt's two attacks each tell
 * their own start. W044 (l.318, "a falcon dives") stays on `fire`, the dive's start, with all three of its weapons;
 * W076 (l.350, "two homing arrows", the Hunt's alone by l.1807) is on `volley`, the tick the arrows leave (CONTRACT 3B,
 * src/sim/contract/events.ts, WEAPON_BEATS); W077 stays on `land` (l.351). tests/sound/hunt.test.ts holds it on a ride.
 * Each name here is one of the contract's closed list by its type (WeaponBeat): tsc holds it.
 */
const WEAPON_BEAT: Record<string, WeaponBeat> = {
  W001: 'fire', W002: 'fire', W003: 'fire', W004: 'couched', W005: 'couchedThrust', W006: 'couchedThrust', W007: 'pass', W009: 'pass',
  W010: 'fire', W011: 'fire', W012: 'fire', W013: 'land', W014: 'land', W015: 'fire', W016: 'burst', W017: 'fire', W018: 'second',
  W019: 'fire', W020: 'fire', W021: 'fire', W022: 'fire', W023: 'catch', W024: 'fire', W025: 'fire', W026: 'block', W027: 'ready',
  W028: 'fire', W029: 'fire', W030: 'snap', W031: 'end', W032: 'pull', W033: 'bite', W034: 'fire', W035: 'land', W036: 'fire',
  W037: 'jump', W038: 'fire', W039: 'bounce', W040: 'end', W041: 'fire', W042: 'summon', W044: 'fire', W045: 'land', W046: 'land',
  W048: 'burn', W050: 'fire', W051: 'fire', W052: 'end', W053: 'fire', W054: 'fire', W055: 'jump', W056: 'burst', W057: 'fire',
  W058: 'fire', W059: 'end', W060: 'fire', W072: 'couchedThrust', W073: 'snap', W074: 'fire', W075: 'shatter', W076: 'volley',
  W077: 'land', W078: 'fire', W079: 'pass',
};
/** The loops that sound all the time a weapon is carried. */
const WEAPON_CARRIED = ['W008', 'W043', 'W047'];
/** The statuses a hit lays, by cue (l.340 to l.346). */
// The statuses by the names of `statusLaid.status` (work/CONTRACT-3-ASKS.md rev 18, W4).
const STATUS: Record<string, string> = { W065: 'bleed', W066: 'burn', W067: 'chill', W068: 'freeze', W069: 'shock', W071: 'rot' };

/** The cues that are one line each, read by hand from the row's words. `land` in a key is filled by the cue's own land. */
const BY_HAND: Record<string, Pair[]> = {
  // Knight and mount (6.1)
  M004: [pair('riderMoved', 'moving')], M005: [pair('riderMoved', 'stopped')], M006: [pair('riderTurned')], M007: [pair('riderMoved', 'stopped')],
  M008: [pair('riderBumped', 'small')], M009: [pair('riderBumped', 'heavy')], M010: [pair('runBegins.land', ANY)],
  M011: [pair('riderHit', ANY)], M012: [pair('riderHit', 'Heavy'), pair('riderHit', 'Crushing')], M013: [pair('runEnded', 'death')],
  // Weapons: what lands (6.2)
  W064: [pair('enemyHit.crit')], W070: [pair('enemyHit.smite')],
  // Enemies (6.4)
  E027: [pair('enemySpawned.form', 'regular')], E031: [pair('enemyBeat', key(ANY, 'dig'))], E034: [pair('enemyBeat', key(ANY, 'escape'))],
  // Elites (6.5)
  // PICK (game-plan/SOUND.md l.500: "an elite enters from a camera edge"): an elite that comes back after a boss enters again, so its return sounds too.
  L003: [pair('eliteArrived', ANY), pair('eliteReturned', ANY)], L004: [pair('eliteWithdrawn')],
  L005: [pair('enemyHit.form', 'elite'), pair('enemyHit.form', 'namedElite')], L006: [pair('enemyKilled.form', 'elite'), pair('enemyKilled.form', 'namedElite')],
  L007: [pair('enemyBeat', key(ANY, 'summon'))], L081: [pair('eliteArrived.veteran')],
  // Bosses (6.6), the rows of every boss
  B002: [pair('enemySpawned.form', 'helper')], B004: [pair('riderBumped', 'boss')], B005: [pair('bossKilled', ANY)], B006: [pair('bossWarning.dread')],
  // The Runner's moments are moments of `bossBeat` (work/CONTRACT-3-ASKS.md rev 18, V4 folded into V3: `coins`, `gate`,
  // `lastSeconds`, `sprint`), of whichever body the Runner is.
  B007: [pair('bossBeat', key(ANY, 'lastSeconds'))], B008: [pair('bossBeat', key(ANY, 'sprint'))],
  // Lords (6.7), the rows of every lord
  D001: [pair('lordPhase', key(ANY, ANY))], D002: [pair('bossOpen', ANY)], D006: [pair('enemyBeat', key(ANY, 'helperRemoved'))], D007: [pair('lordKilled', ANY)],
  // Pickups (6.8)
  P001: [pair('pickupCollected', 'gem')], P002: [pair('pickupCollected.size', 'large')],
  // PICK (game-plan/SOUND.md l.1462: "after the Rallying Horn, after a boss ring breaks, at the final fly-in"): the three
  // moments by the events of today that mark them; the rules send no event for many gems at once.
  P003: [pair('pickupCollected', PICKUP.horn), pair('bossKilled', ANY), pair('runEnded', 'clear')],
  // PICK (game-plan/SOUND.md l.1463: "A coin (1 gold)"; the field's line `breakable` is a prop's gold): a prop's gold sounds as a coin.
  P004: [pair('pickupCollected', LINE.coin), pair('pickupCollected', LINE.breakable)],
  P005: [pair('pickupCollected', LINE.pouch), pair('pickupCollected', LINE.purse)], P006: [pair('pickupCollected', LINE.bossPile)],
  P007: [pair('pickupCollected', PICKUP.food)], P008: [pair('pickupCollected', PICKUP.horn)], P009: [pair('pickupCollected', PICKUP.keg)],
  P010: [pair('pickupCollected', PICKUP.phial)], P011: [pair('freezeEnded')], P012: [pair('chestDropped', ANY)], P013: [pair('propBroken')],
  P014: [pair('itemDropped', ANY)],
  // The sounds of a Pounce Chain's Tell (O3281; the data's hand rows of pipeline/sound-triggers.where.tsv, the same lines): the
  // card writes one sound for the Tell and the loop says its tell beat at every lane, so the simulation tells each by the cue,
  // once a Chain. The family's three pants (B441) on the five giants the plan's map names, in the map's order.
  B344: [pair('bossBeat', key('enemy_la7_giant_gloam_hound', 'B344'))],
  // The Giant Gargoyle Hound's snarl of the same Tell: RULED once a Chain (the lead, pb83 (4); the data's hand row).
  B069: [pair('bossBeat', key('enemy_la1_giant_gargoyle_hound', 'B069'))],
  // The Giant Gloam Hound's landing: RULED at the end of a lunge, where the body lands (the lead, cm224 (5); O3298; the data's hand row).
  B346: [pair('bossBeat', key('enemy_la7_giant_gloam_hound', 'B346'))],
  // The Giant Gloam Hound's bound: the strike of its card stays, and it is heard also at the key of the giant's own entry (O3318; the data's two hand rows).
  B345: [pair('attackBeat', key('enemy_la7_giant_gloam_hound', 'Pounce Chain', 'strike')), pair('bossBeat', key('enemy_la7_giant_gloam_hound', 'B345'))],
  // Five cues of the boss roles heard also at a key of the body's own entry: the line each had stays (O3318; the data's hand rows).
  B292: [pair('attackBeat', key('enemy_la7_lantern_courtier', 'Follow Her Through', 'tell')), pair('bossBeat', key('enemy_la7_lantern_courtier', 'B292'))],
  B293: [pair('attackBeat', key('enemy_la7_lantern_courtier', 'Fall Back', 'strike')), pair('bossBeat', key('enemy_la7_lantern_courtier', 'B293'))],
  B430: [pair('bossBeat', key(ANY, 'coins')), pair('bossBeat', key('enemy_la7_hob_horse_thief', 'B430')), pair('bossBeat', key('enemy_la1_fox_plunder_rider', 'B430'))],
  B315: [pair('attackBeat', key('enemy_la7_deaths_head_moth', 'Rookery Call', 'strike')), pair('bossBeat', key('enemy_la7_deaths_head_moth', 'B315'))],
  B323: [pair('attackBeat', key('enemy_la7_hollow_herald', 'Call to Arms', 'tell')), pair('bossBeat', key('enemy_la7_hollow_herald', 'B323'))],
  // Three more of a boss card the plan's map marks [its own], in the same form: the line each had stays (O3543; the data's
  // hand rows of `pipeline/sound-triggers.where.tsv`).
  B020: [pair('attackBeat', key('enemy_la1_brigand_quarrelmaster', 'Tracking Burst', 'tell')), pair('bossBeat', key('enemy_la1_brigand_quarrelmaster', 'B020'))],
  B108: [pair('attackBeat', key('enemy_la2_reliquary_hart', 'Cart Fishtail', 'tell')), pair('bossBeat', key('enemy_la2_reliquary_hart', 'B108'))],
  B363: [pair('attackBeat', key('enemy_la8_arbiter_of_rays', 'Fan Volley', 'tell')), pair('bossBeat', key('enemy_la8_arbiter_of_rays', 'B363'))],
  // Seven entry sounds of a boss card, heard also at a key of the body's own entry, in the form of the five above: the line
  // each had stays (O3532; the data's hand rows of `pipeline/sound-triggers.where.tsv`). The seventh is B430's third pair above,
  // the Fox Plunder-Rider's; the sixth is B403's line below, heard at its key alone, the line at the lock out (O3345; the lead's pb90 (2) and lb240o (7)).
  B047: [pair('attackBeat', key('enemy_la1_skull_banner_warchief', 'Call to Arms', 'tell')), pair('bossBeat', key('enemy_la1_skull_banner_warchief', 'B047'))],
  B057: [pair('attackBeat', key('enemy_la1_fox_plunder_rider', 'Wheel and Gore', 'tell')), pair('bossBeat', key('enemy_la1_fox_plunder_rider', 'B057'))],
  B226: [pair('attackBeat', key('enemy_la5_icebound_mortarman', 'Keg Lob', 'strike')), pair('bossBeat', key('enemy_la5_icebound_mortarman', 'B226'))],
  B262: [pair('attackBeat', key('enemy_la6_marshal_of_ruin', 'Call to Arms', 'strike')), pair('bossBeat', key('enemy_la6_marshal_of_ruin', 'B262'))],
  B373: [pair('attackBeat', key('enemy_la8_smoke_chain_bearer', 'Keg Lob', 'tell')), pair('bossBeat', key('enemy_la8_smoke_chain_bearer', 'B373'))],
  // Three sounds of a boss's entry heard once, on the key the plan's map gives: the birth line goes out (O3345; the lead's pb90 (2); the data's hand rows).
  B322: [pair('bossBeat', key('enemy_la7_hollow_herald', 'B322'))],
  B403: [pair('bossBeat', key('enemy_la8_treasury_chariot', 'B403'))],
  // A family of two cards (O3345; the lead's pb90 (2)): the Drowned Bell-Captain's at its key; the Drowned Colossus's stays at the body's setting down until its sender stands (the lead's pb92).
  B447: [pair('bossBeat', key('enemy_la3_drowned_bell_captain', 'B447')), pair('enemySpawned.body', 'enemy_la3_drowned_colossus')],
  // Three cues of Land 1's two giants heard also at a key of the giant's own entry: the line each had stays (O3332; the data's hand rows).
  B064: [pair('attackBeat', key('enemy_la1_giant_boar_raider', 'Warcry Rally', 'recovery')), pair('bossBeat', key('enemy_la1_giant_boar_raider', 'B064'))],
  B065: [pair('attackBeat', key('enemy_la1_giant_boar_raider', 'Warcry Rally', 'tell')), pair('bossBeat', key('enemy_la1_giant_boar_raider', 'B065'))],
  B071: [pair('attackBeat', key('enemy_la1_giant_gargoyle_hound', 'Pounce Chain', 'strike')), pair('bossBeat', key('enemy_la1_giant_gargoyle_hound', 'B071'))],
  // Two giants' cues whose whole row is their entry key: RULED on the first step of that key, not on the ring's locking (the lead, pb85 (2); the data's hand rows).
  B340: [pair('bossBeat', key('enemy_la7_giant_redcap_cutthroat', 'B340'))],
  B612: [pair('bossBeat', key('enemy_la7_giant_blackthorn_knight', 'B612'))],
  // The Giant Bog Drowned's wet hook rasp: the tell of its attack stays, and it is heard also at the key of its own entry the plan's map names (O3351; the lead's bb98; the data's two hand rows).
  B563: [pair('attackBeat', key('enemy_la3_giant_bog_drowned', 'Giant Hook', 'tell')), pair('bossBeat', key('enemy_la3_giant_bog_drowned', 'B563'))],
  // The Drowned Colossus's bell lip rasp: the tell of its attack stays, and it is heard also at the key of its own entry the plan's map names (O3351; the lead's bb98; the data's two hand rows).
  B122: [pair('attackBeat', key('enemy_la3_drowned_colossus', 'Breaker Charge', 'tell')), pair('bossBeat', key('enemy_la3_drowned_colossus', 'B122'))],
  // The Giant Snow Stalker's own entry sound: its row names a key of the entry, so it is heard on the first step of that key, not on the ring's locking (O3351; the lead's bb97 (c); the data's hand row).
  B696: [pair('bossBeat', key('enemy_la5_giant_snow_stalker', 'B696'))],
  // The Avalanche Ettin's roar of two heads: the tell of its attack stays, and it is heard also at the pose of its own entry the row names (O3351; the lead's bb97 (c); the data's two hand rows).
  B219: [pair('attackBeat', key('enemy_la5_avalanche_ettin', 'Quake Stomp', 'tell')), pair('bossBeat', key('enemy_la5_avalanche_ettin', 'B219'))],
  // The Giant Glacial Ram's hoof stomp: the tell of its attack stays, and it is heard also at the key of its own entry the plan's map names (O3351; the lead's bb98; the data's two hand rows).
  B246: [pair('attackBeat', key('enemy_la5_giant_glacial_ram', 'Wall Breaker', 'tell')), pair('bossBeat', key('enemy_la5_giant_glacial_ram', 'B246'))],
  // The Giant Iron Juggernaut's greave stomp: the tell of its attack stays, and it is heard also at the key of its own entry the plan's map names (O3351; the lead's bb98; the data's two hand rows).
  B275: [pair('attackBeat', key('enemy_la6_giant_iron_juggernaut', 'Wall Breaker', 'tell')), pair('bossBeat', key('enemy_la6_giant_iron_juggernaut', 'B275'))],
  // The Gold-Seam Titan's grinding step: the plan's map gives it a key of the entry, so it is heard on the first step of that key, not when the body is set down (O3351; the lead's bb97 (c); the data's hand row).
  B353: [pair('bossBeat', key('enemy_la8_gold_seam_titan', 'B353'))],
  // The Giant Brazen Eye-Wheel's spin-up: the tell of its attack stays, and it is heard also at the key of its own entry the plan's map names (O3351; the lead's bb98; the data's two hand rows).
  B414: [pair('attackBeat', key('enemy_la8_giant_brazen_eye_wheel', 'Pounce Chain', 'tell')), pair('bossBeat', key('enemy_la8_giant_brazen_eye_wheel', 'B414'))],
  // The Giant Brazen Eye-Wheel's rim sparks: the strike of its attack stays, and it is heard also at the key of its own entry the plan's map names (O3351; the lead's bb98; the data's two hand rows).
  B417: [pair('attackBeat', key('enemy_la8_giant_brazen_eye_wheel', 'Pounce Chain', 'strike')), pair('bossBeat', key('enemy_la8_giant_brazen_eye_wheel', 'B417'))],
  // The Giant Dawn Lancer's stamp: the tell of its attack stays, and it is heard also at the key of its own entry the plan's map names (O3351; the lead's bb98; the data's two hand rows).
  B420: [pair('attackBeat', key('enemy_la8_giant_dawn_lancer', 'Wall Breaker', 'tell')), pair('bossBeat', key('enemy_la8_giant_dawn_lancer', 'B420'))],
  B441: [
    pair('bossBeat', key('enemy_la1_giant_gargoyle_hound', 'B441')),
    pair('bossBeat', key('enemy_la2_giant_dire_wolf', 'B441')),
    pair('bossBeat', key('enemy_la4_giant_jackal_raider', 'B441')),
    pair('bossBeat', key('enemy_la5_giant_snow_stalker', 'B441')),
    pair('bossBeat', key('enemy_la7_giant_gloam_hound', 'B441')),
  ],
  // Interface (6.9)
  // PICK (game-plan/SOUND.md, U004: "When the 30 s clock runs out and the Runner turns for the far gate"; B439: "the escape
  // bar fills and the gate opens"): one moment, the Runner's `gate`. The Runner's leaving is `bossEscaped` (rev 18, B5).
  U001: [pair('app.pause')], U002: [pair('app.resume')], U003: [pair('app.notice')], U004: [pair('bossBeat', key(ANY, 'gate'))], U005: [pair('bossEscaped', ANY)],
  U006: [pair('revivePrompt')], U007: [pair('runBegins')], U008: [pair('app.focusMove')], U009: [pair('app.press', 'gold')], U010: [pair('app.press', 'iron')],
  U011: [pair('app.press', 'tab')], U012: [pair('app.press', 'toggleOn')], U013: [pair('app.press', 'toggleOff')], U014: [pair('app.press', 'slider')],
  U015: [pair('app.press', 'back')], U016: [pair('app.panelOpens')], U017: [pair('app.press', 'locked')], U018: [pair('app.saveFailed')], U019: [pair('app.taskDone')],
  U020: [pair('app.destructiveConfirm')], U021: [pair('app.purchase', 'buy')], U022: [pair('app.purchase', 'upgrade')], U023: [pair('app.purchase', 'refund')],
  U024: [pair('app.equip', 'look')], U025: [pair('app.equip', 'starter')], U026: [pair('app.equip', 'mount')], U027: [pair('app.press', 'plinth')],
  U028: [pair('app.newMark')], U029: [pair('app.codex', 'open')], U030: [pair('app.codex', 'entry')], U031: [pair('app.select', 'land')],
  U032: [pair('app.select', 'level')], U033: [pair('app.mountWon', ANY)], U034: [pair('app.landOpens')], U035: [pair('app.purchase', 'pack')],
  // Cards, chests, rewards (6.10)
  R001: [pair('app.bestiaryReveal')], R002: [pair('handOpened.chain')], R003: [pair('app.weaponRevealed')], R004: [pair('app.chestShow', 'skip')],
  R005: [pair('app.chestShow', 'ready')], R006: [pair('app.readyMark')], R007: [pair('handOpened')], R008: [pair('handPicked')],
  R009: [pair('toolUsed', 'reroll'), pair('chestRedrawn')], R010: [pair('toolUsed', 'hold')], R011: [pair('toolUsed', 'banish')], R012: [pair('handSkipped')],
  R013: [pair('chestOpened')], R014: [pair('app.chestShow', 'lid')], R015: [pair('app.chestShow', 'rise')], R016: [pair('app.chestShow', 'lock')],
  R017: [pair('app.goldCount', 'run')], R018: [pair('app.goldCount', 'end')], R019: [pair('app.chestShow', 'peakThree')], R020: [pair('app.chestShow', 'peakFive')],
  R021: [pair('app.chestShow', 'summary')], R022: [pair('chestCollected')], R023: [pair('evolved', ANY), pair('fused', ANY)], R024: [pair('app.evolveShow', 'beam')],
  R025: [pair('app.evolveShow', 'card')], R026: [pair('fused', ANY)], R027: [pair('revived')], R028: [pair('auraEnded')], R029: [pair('runEnded', 'clear')],
  R030: [pair('app.resultsLine', 'won')], R031: [pair('app.resultsLine', 'stat')], R032: [pair('app.resultsLine', 'goldLost')],
  // Ambience of the menus (6.11)
  A063: [pair('app.screen', 'title'), pair('app.screen', 'main')], A064: [pair('app.screen', 'upgrades')], A065: [pair('app.screen', 'stable')],
  // The warning, the fight, the ends, the menus (6.12)
  S017: [pair('bossWarning', ANY)], S018: [pair('ringLocked', ANY)], S019: [pair('bossKilled', ANY)], S020: [pair('ringLocked.lord', ANY)],
  S022: [pair('lordKilled', ANY)],
  // PICK (game-plan/SOUND.md l.1706: "At the last kill of levels 1 to 9, as the gems sweep in before Victory"): the run's end by
  // a clear. Phase 1 (src/sound/cues.ts) paired it with fieldCleared, the field's clearing at a boss warning.
  S023: [pair('runEnded', 'clear')],
  // PICK (game-plan/SOUND.md l.1694, S027: "from the Title on, through Main and every menu that has no track of its own"; l.2319
  // names those menus under S027: Upgrades, the Codex, the Stable, the Outfitter, the Loadout, the Settings; work/OWED.md O2602,
  // the lead's wh13 of Dec 10, 2026, 5:43 AM MT: "a rule of the pairing and a test"): it starts at the Title, at Main and at each
  // of the six, so that it is back there after a screen with a track of its own (the map, the Store, the results).
  // NOT PAIRED: Remap keys, the Resume panel and the save views of l.2319 are panels, for which the app sends no screen: what
  // sounds under them goes on. The Settings over a paused run send no screen either: the pick of the app's map, in its file
  // (src/app/sound-signals.ts, `overRun`), not of the pairing.
  S024: [pair('app.screen', 'victory')], S025: [pair('runEnded', 'death')], S026: [pair('app.screen', 'defeat')],
  S027: [pair('app.screen', 'title'), pair('app.screen', 'main'), ...['upgrades', 'codex', 'stable', 'outfitter', 'loadout', 'settings'].map((screen) => pair('app.screen', screen))],
  S028: [pair('app.screen', 'map')], S029: [pair('app.screen', 'store')], S030: [pair('app.mountWon', ANY)], S031: [pair('app.landOpens')],
  S032: [pair('app.screen', 'ending')], S033: [pair('app.screen', 'credits')],
  // The Briar Boggart's Twin Charge (O3278; the data's hand rows of pipeline/sound-triggers.where.tsv, the same lines): a
  // lane of the card is no beat of the card, so the simulation tells each lane's moment by the cue.
  B281: [pair('attackBeat', key('enemy_la7_briar_boggart', 'Breaker Charge', 'tell')), pair('bossBeat', key('enemy_la7_briar_boggart', 'B281'))],
  B288: [pair('bossBeat', key('enemy_la7_briar_boggart', 'B288'))],
  B019: [pair('bossBeat', key('enemy_la1_siege_breaker_ogre', 'B019'))],
};

/** How many letters of a cue's words an error shows: the reader's own, no number of the game. */
const FAIL_WORDS = 90;
/** One clause of a family row: "tell of X", "strike of X", "landing of X", up to the next clause. */
const CLAUSE = /\b(tell|strike|landing|release|travel|bursts?) of (.+?)(?= and (?:the )?(?:tell|strike|landing|release) of |$)/gi;
const LAND_PREFIX = /^LA(\d+)\b/;
const BOSS_NAME = /^(.+?) \(LA(\d+)\): (.*)$/;
const ELITE_NAME = /^(.+?) \(LA(\d+),[^)]*\)(?::| arrival:) ?(.*)$/;

/**
 * The name an elite's attack carries: the first part of its card's heading (game-plan/ENEMIES-elites.md, read into
 * the data's attack cards: "Obsidian Lance-Charge, Obsidian Scarab-Guard"). A cue row may name it by its last
 * words alone (game-plan/SOUND.md, L032, L033: "Lance-Charge"); the heading's whole name is what a hazard and a
 * beat carry (ENEMIES-elites.md l.238). A word no card of that elite ends with is kept as the row writes it.
 */
function eliteAttack(elite: string, words: string): string {
  const own = attackCardsOf('elites')
    .map((card) => card.card.split(', '))
    .filter((parts) => parts.slice(1).join(', ') === elite)
    .map((parts) => parts[0]!);
  return own.find((name) => name === words) ?? own.find((name) => name.endsWith(` ${words}`)) ?? words;
}

export function makePairing(): Made {
  const rows = coverage();
  const members = new Map<string, CoverageRow[]>();
  for (const r of rows) if (r.kind === 'member') for (const c of r.cues) (members.get(c) ?? members.set(c, []).get(c)!).push(r);

  const unresolved: Made['unresolved'] = [];
  const loose: string[] = [];
  const failed: string[] = [];
  const notOwned: Made['notOwned'] = [];
  const own = bossAttacks();
  const pairing: Record<string, Pair[]> = {};

  const lords = levels.filter((l) => l.lord).map((l) => ({ land: l.number, name: l.lord!.name, body: bodyOf(l.lord!.name, l.number), attacks: l.lord!.attacks }));
  const lordOf = (words: string) => lords.find((l) => plain(words).startsWith(plain(l.name)));
  const lordByCode = (code: string) => lords.find((l) => l.attacks.some((a) => a.code === code));

  /** The body ids of a cue's members: a shown name, a name with its land, or a move with its body in brackets. */
  const memberBodies = (cue: string): string[] => {
    const out: string[] = [];
    for (const m of members.get(cue) ?? []) {
      const land = /\(LA(\d+)/.exec(m.thing);
      const inBrackets = /\(([^()]+)\)$/.exec(m.thing);
      const name = m.thing.replace(/\s*\(LA\d+.*$/, '').replace(/\s+with .*$/, '');
      const landLast = /\(([^(),]+), LA(\d+)\)/.exec(m.thing);
      const body = bodyOf(name, land ? Number(land[1]) : undefined)
        ?? (landLast ? bodyOf(landLast[1]!, Number(landLast[2])) : undefined)
        ?? (inBrackets && !land ? bodyOf(inBrackets[1]!) : undefined);
      if (body) out.push(body.id);
      else unresolved.push({ cue, thing: m.thing });
    }
    return [...new Set(out)];
  };
  /** The bodies of a cue's members that are written as a move with its body in brackets, not as the body itself. */
  const memberMoveBodies = (cue: string): string[] => {
    const out: string[] = [];
    for (const m of members.get(cue) ?? []) {
      const inBrackets = /\(([^()]+)\)$/.exec(m.thing);
      if (!inBrackets || /\(LA\d+/.test(m.thing) || bodyOf(m.thing.replace(/\s+with .*$/, ''))) continue;
      const body = bodyOf(inBrackets[1]!);
      if (body) out.push(body.id);
    }
    return [...new Set(out)];
  };
  const memberCards = (cue: string): string[] => [...new Set((members.get(cue) ?? []).map((r) => r.thing.replace(/\s*\(LA\d+.*$/, '')))];
  const memberWeapons = (cue: string): string[] => [...new Set((members.get(cue) ?? []).map((m) => m.thing).filter((t) => WEAPON_IDS.has(t)))];
  const each = (trigger: TriggerName, keys: string[], rest: string[] = []): Pair[] => keys.map((k) => pair(trigger, key(k, ...rest)));
  const orAny = (keys: string[]) => (keys.length > 0 ? keys : [ANY]);

  for (const id of Object.keys(soundCues) as SoundCueId[]) {
    const cue = soundCues[id];
    const name = String(cue['name']);
    const when = String(cue['plays_when']);
    const group = String(cue['group']);
    const land = LAND_PREFIX.exec(name);
    let out: Pair[] | undefined = BY_HAND[id];

    if (out) {
      // read by hand above
    } else if (group === 'M') {
      // The gait loops by the mounts of the row; the nine voices by their mount (l.246 to l.269).
      const voice = /^Voice of the (.+)$/.exec(name);
      if (voice) {
        const mount = mountOf(voice[1]!);
        if (!mount) throw new Error(`${id}: "${voice[1]}" is no mount of the Stable`);
        // O2601 (the lead's ruling pm179, Dec 10, 2026, 4:10 AM MT): the reveal is paired only for a mount a land gives
        // (`unlockOf(mount).land`, the data's own); the mount of the start is won from no lord and has no reveal.
        out = [pair('runEnded.mount', key('death', mount)), ...(unlockOf(mount).land !== null ? [pair('app.mountWon', mount)] : []), pair('app.stablePick', mount)];
      } else {
        const mounts = (members.get(id) ?? []).map((m) => mountOf(m.thing)).filter((m): m is string => !!m);
        if (mounts.length > 0) out = each('riderMoved.mount', mounts);
      }
    } else if (group === 'W') {
      if (WEAPON_BEAT[id]) out = each('weaponFired', orAny(memberWeapons(id)), [WEAPON_BEAT[id]!]);
      else if (WEAPON_CARRIED.includes(id)) out = each('weaponCarried', memberWeapons(id));
      else if (STATUS[id]) out = [pair('statusLaid', STATUS[id]!)];
      // A kill that gives health back (W049): the rider's heal names the weapon as its source today.
      else if (/gives health back/.test(name)) out = each('riderHealed', memberWeapons(id));
      else if (memberWeapons(id).length > 0) out = each('enemyHit.weapon', memberWeapons(id));
    } else if (group === 'X') {
      // Six lines of three stages (l.357 to l.382): a stage gained, then the stage's own effect.
      const line = /^(\w+) line: a new stage/.exec(name);
      if (line) out = [pair('mutationStage', line[1]!.toLowerCase())];
      else {
        const stageName = plain(name.split(':')[0]!);
        // The Holy line's first stage heals on a kill (X022): the rider's heal names its source today.
        if (stageName === 'halo') out = [pair('riderHealed', mutationId('holy'))];
        // A line fires as `mutation_<line>` from no slot (the contract's weaponFired); the sound keys it by the id
        // of the stage the line has reached, as the data's table of the mutations names the stage.
        else out = [pair('weaponFired', key(stageId(id, stageName), 'fire'))];
      }
    } else if (group === 'E') {
      const element = /^Finish of a fall: (\w+)$/.exec(name);
      if (/ is struck$/.test(name)) out = each('enemyHit.body', memberBodies(id));
      // PICK (game-plan/SOUND.md l.453, E066: "A bolt, javelin, glob or bolt of light that missed ends at a wall or at
      // its longest reach"; l.1885 names the eight bodies that shoot): the end of a hazard of one of those bodies that
      // did not hit. The contract's hazardEnded says not which hazard is a shot: a lasting thing one of the eight laid
      // would tick as well. To undo: key by the shots' attack names once their owner fixes them.
      else if (/^A shot stops/.test(name)) out = each('hazardEnded', memberBodies(id));
      else if (/ falls$/.test(name)) out = each('enemyKilled.body', memberBodies(id));
      else if (element) {
        const word = ELEMENTS.find((e) => plain(e) === plain(element[1]!));
        if (!word) throw new Error(`${id}: "${element[1]}" is no element of the weapon table`);
        out = each('enemyKilled.weapon', weaponsOf(word));
      } else if (/^A blow is turned/.test(name)) out = each('enemyHit.guarded', memberBodies(id));
      else if (/travels under the ground/.test(name)) out = each('enemyBeat', orAny(memberBodies(id)), ['under']);
      // HIS RULING (the lead's mail of Dec 5, 2026, 7:03 AM MT: "E076 and E077 hang on enemyBeat body|split in the
      // datas table"): the rules say a Splitter's split as a beat of the body, in the tick of its fall and before it
      // (src/sim/enemies/splitter.ts, `died`). The young carry the body's name, so a line on the fall would sound at
      // each of theirs too; the split is said once, by the body that splits.
      else if (/^Split on a fall/.test(name)) out = each('enemyBeat', memberBodies(id), ['split']);
      // PICK (game-plan/SOUND.md l.474, E087: "A banner bearer falls and its links snap | Every link from the bearer
      // to its pack breaks, then the bearer falls"; l.1906 names ten members, six bearers and four rallies with their
      // elite in brackets; game-plan/sound/coverage.tsv l.1530 to l.1534, row ELB:9, "rally links break", by
      // game-plan/ENEMIES-elites.md l.37, "breaks all active rally links immediately and withdraws", and l.57, "active
      // Shield-Wall Rally links snap immediately"): an elite's links snap while it lives, which no fall tells, so the
      // four elites of the rallies ask for the cue at the contract's `linksSnap` as well as at their fall. The data's
      // owner read it so too (his mail of Dec 3, 2026, 3:20 PM MT). To undo: drop the second half of the line.
      else if (/^A banner bearer falls/.test(name)) out = [...each('enemyKilled.body', memberBodies(id)), ...each('enemyBeat', memberMoveBodies(id), ['linksSnap'])];
      else if (when.startsWith('From its first visible entry') || /^(Wings of|Step of)/.test(name)) out = each('enemySpawned.body', memberBodies(id));
      else {
        // An attack of a behaviour card: "Hook, wind-up: a body with an iron blade".
        const said = name.split(/[,:]/)[0]!.trim();
        const attack = behaviourAttack(said);
        const beat = BEAT_BY_HAND[id] ?? beatOf(name.slice(said.length));
        if (beat === 'other') loose.push(id);
        out = orAny(memberBodies(id)).map((body) => pair('attackBeat', key(body, OWN_CARD_ATTACK.get(body) ?? attack, beat)));
      }
    } else if (group === 'L') {
      const named = ELITE_NAME.exec(name);
      const body = named ? bodyOf(named[1]!, Number(named[2])) : bodyOf(name.split(':')[0]!);
      if (named && body && / arrival:/.test(name)) out = [pair('eliteArrived', body.id)];
      else if (named && body) {
        const [attack, beatWord] = named[3]!.split(',').map((s) => s.trim());
        out = [pair('attackBeat', key(body.id, eliteAttack(named[1]!, attack!), beatOf(beatWord ?? '')))];
      } else if (body && /on death/.test(name)) out = [pair('enemyKilled.body', body.id)];
      else if (body) {
        // A named elite's own moment that is no tell and no strike (l.572 to l.577): a beat of the body.
        const beat = ELITE_BEAT[id];
        if (beat === undefined) throw new Error(`${id}: "${name}" is a moment of an elite that ELITE_BEAT does not name`);
        if (ELITE_BEAT_ASKED.includes(id)) loose.push(id);
        // The elite, then the bodies the plan's table of members names for the moment (game-plan/SOUND.md l.1934,
        // L078: "Gloam Hound; Will-o'-Wisp; Glamour Changeling", whose copies step by the same land rule). HIS
        // RULING (the lead's mail of Dec 3, 2026, 4:05 PM MT, (2)): "Widen the key in your next rev".
        out = each('enemyBeat', [...new Set([body.id, ...memberBodies(id)])], [beat]);
      } else {
        // "Turnback Ram, elite Telegraphed Charger": the elite form's move, shown by its mark.
        out = [pair('attackBeat', key(ANY, name.split(',')[0]!.trim(), 'tell'))];
      }
    } else if (group === 'B') {
      const m = BOSS_NAME.exec(name);
      if (m) {
        const card = m[1]!;
        const body = bodyOf(card, Number(m[2]));
        if (!body) throw new Error(`${id}: "${card}" is no body of LA${m[2]} in the Bestiary`);
        const tell = /^(?:warning \(tell\)|(?:the )?tell) of (.+)$/i.exec(when);
        const strike = /^(?:the )?(strike|landing|release|bursts?|blast)s? of (.+)$/i.exec(when);
        const recovery = /^(?:the )?recovery of (.+)$/i.exec(when);
        const runner = /^Runner coins, gate or escape \((\w+)\)/.exec(when);
        if (/^the body dies/i.test(when)) out = [pair('bossKilled', card)];
        else if (/^while the body moves or rests/i.test(when) || /^rest pose/i.test(when)) out = [pair('enemySpawned.body', body.id)];
        else if (/\bOpening pose\b|^the opening\b|^opening\b/i.test(when)) out = [pair('bossOpen', card)];
        else if (runner) out = runner[1] === 'escape' ? [pair('bossEscaped', card)] : [pair('bossBeat', key(body.id, runner[1]!))];
        else if (/^(?:at 3\.0 s, )?(?:the )?entry\b/i.test(when)) out = [pair('ringLocked', card)];
        else if (/\bflinch\b/i.test(when)) out = [pair('enemyHit.body', body.id)];
        else if (tell && /\blast beat of\b/i.test(when)) {
          // "tell of R1: Bramble Cutoff, last beat of the linked R1 tell" (B643): a moment inside a tell, and of
          // some tells only. A tell's beat is its first tick, of every one: no attack's beat carries this, so it
          // is the body's own beat, keyed by the cue's id as the other moments of a card are (the PICK below).
          loose.push(id);
          out = [pair('bossBeat', key(body.id, id))];
        } else if (strike && [...SIGNATURE_NAMES].some((sign) => new RegExp(`\\bonly when\\b.*\\b${sign}\\b`).test(when.split(':')[0]!))) {
          // "strike of the last Bo1 Spore Lob, only when its ring carries the second striped rim of Backdraft
          // Bloom" (B093): a strike of some lobs only, told apart by the signature's own state. The strike's beat
          // is said at every one, so this too is the body's own beat, keyed by the cue's id (the PICK below).
          loose.push(id);
          out = [pair('bossBeat', key(body.id, id))];
        } else if (strike && NOT_THE_STOMP.test(when)) {
          // HIS RULING (the lead's mails of Dec 5, 2026, 11:19 AM and 1:19 PM MT, "B221 as you read it"; the row's own
          // words, game-plan/sound/cues.tsv l.533: "the landing of the three falling ice chunks at the end of their
          // own 1.0 s Landing rings, after the B3 wave has passed; not the landing of the stomp itself"). The kit card
          // the row names says when, not whose landing: the rules lay a chunk's ring under the name of the boss's
          // signature (src/sim/boss/breaker-la5.ts, `struck`) and say its strike there; nothing else goes by that
          // name as an attack (the signature's own start is a moment of the boss).
          const signature = signatureOf(card, Number(m[2]));
          if (!signature) throw new Error(`${id}: "${card}" of LA${m[2]} has no signature in the data`);
          out = [pair('attackBeat', key(body.id, signature, 'strike'))];
        } else if (tell && FROM_ENTRY.test(when)) {
          // "tell of S1 and tell of S4: the flight loop from entry on; the cut is the moment the loop stops, at
          // the lock of the S1 tell (and of each lane of S4)" (B137, game-plan/sound/cues.tsv l.449; game-plan/
          // SOUND.md l.720): a loop that sounds from the body's entry and is cut at a tell. The rules say a
          // lane's lock on the first tick of its tell, before the tell (src/sim/boss/skylord.ts, laneLocks): a
          // loop started at the tell is ended and started on one tick and is never cut.
          // HIS RULING (the lead's mail of Dec 6, 2026, 1:04 PM MT): "START: her entry (enemySpawned.body of her
          // body), as the wing loops of the two other Skylords start; the two tell lines go ... RETURN: attackBeat
          // strike of the Swoop and of the Cross Swoop ... ENDS unchanged."
          // PICK (game-plan/SOUND.md l.720 names the cut and no return of the loop; game-plan/ENEMIES-bosses.md
          // l.468: a dive follows each tell; l.721, B138, the whistle of the tell "after the wings stop ...
          // carried on into the dive"): the wings beat again at the strike of each lane, the tick its dive
          // begins. To undo: the two lines of the strike.
          // The entry stands last: the maker of the ends reads the starts in their order
          // (tests/sound/gen/ends-gen.ts), and so the loop's ends stay line for line as they stood.
          out = [...each('attackBeat', attacksIn(tell[1]!).map((a) => key(body.id, a)), ['strike']), pair('enemySpawned.body', body.id)];
        } else if (tell) out = each('attackBeat', attacksIn(tell[1]!).map((a) => key(body.id, a)), ['tell']);
        else if (strike) out = each('attackBeat', attacksIn(strike[2]!).map((a) => key(body.id, a)), ['strike']);
        else if (recovery) out = each('attackBeat', attacksIn(recovery[1]!).map((a) => key(body.id, a)), ['recovery']);
        else if (/^while the (body|\w+) (walks|runs|flies|stands|moves)/i.test(when)) out = [pair('enemySpawned.body', body.id)];
        else {
          // "Dread form, strike of M4 Bolt Wall", "landing or hit of G1", "release or travel of R3": the beat of a named attack.
          // A PROPOSAL of the row is not built (B241: "the rest ...; PROPOSAL also the 0.90 s tell of the inherited Giant Hook").
          const of = BEAT_OF.exec(when.split('PROPOSAL')[0]!);
          const attacks = of ? attacksIn(of[2]!).filter((a) => KIT_NAMES.has(a) || GIANT_MOVES.some((move) => move.card === a) || a === signatureFirst(of[2]!)) : [];
          if (of && attacks.length > 0) {
            const beat = /tell|warning/i.test(of[1]!) ? 'tell' : /recovery/i.test(of[1]!) ? 'recovery' : 'strike';
            out = each('attackBeat', attacks.map((a) => key(body.id, a)), [beat]);
          } else {
            // A moment of the card's own (a signature, a counter, a Dread look) that no attack's beat carries:
            // the body's own beat, named by the cue until the rules name it.
            loose.push(id);
            // PICK (game-plan/SOUND.md section 6.6, l.580 on: the row names its moment in words only): keyed by the cue's id.
            out = [pair('bossBeat', key(body.id, id))];
          }
        }
      } else if (/^boss flinch/.test(name)) out = each('enemyHit.body', memberBodies(id));
      else if (/^(at 3\.0 s, )?(the )?entry\b/i.test(when)) {
        // B001 and its takes: the bodies that name no entry sound of their own, by their cards. A member the plan's
        // map marks "[its own]" comes in a way of its own and is not asked the shared sound (the keeper's row O3297).
        const own = new Set((members.get(id) ?? []).filter((m) => /\(LA\d+\) \[its own\]/.test(m.thing)).map((m) => m.thing.replace(/\s*\(LA\d+.*$/, '')));
        out = memberCards(id).filter((card) => !own.has(card)).map((card) => pair('ringLocked', card));
      } else if (/^Runner caught/.test(name)) out = [pair('chestDropped', 'war')];
      else if (/fade to ash at the boss warning/.test(name)) out = [pair('fieldCleared')];
      else if (/^the Runner loses a fifth/.test(when)) out = [pair('bossBeat', key(ANY, 'coins'))];
      else if (/^the escape bar fills/.test(when)) out = [pair('bossBeat', key(ANY, 'gate'))];
      else if (/^while the (body|Skylord)/i.test(when)) out = each('enemySpawned.body', memberBodies(id));
      else {
        // A row of a family of cards: "tell of M1 Fan Volley", "strike of B1 Breaker Charge and strike of R3 ...".
        const who = orAny(memberBodies(id));
        const found: Pair[] = [];
        for (const clause of when.split(/ on every member card/)[0]!.matchAll(CLAUSE)) {
          const beat = /tell/i.test(clause[1]!) ? 'tell' : 'strike';
          for (const attack of attacksIn(clause[2]!)) for (const w of who) found.push(pair('attackBeat', key(w, attack, beat)));
        }
        if (found.length > 0) out = found;
        else {
          loose.push(id);
          out = each('bossBeat', who, [id]);
        }
      }
    } else if (group === 'D') {
      const lord = lordOf(name);
      const code = /^([A-Z]\d) (.+?)(?::| ice wall| the )/.exec(name);
      if (/^A weapon hits a lord/.test(name)) out = each('enemyHit.body', memberBodies(id));
      else if (lord?.body) {
        const what = name.slice(name.indexOf(':') + 1).trim();
        // The entrance sounds in the warning of a fight whose role is `lord` (rev 18, B7). The march is a moment of
        // `bossBeat`, `step` (rev 19, ask 5s: the lords' owners asked; silence by the cut is keep).
        if (/^entrance/.test(what)) out = [pair('bossWarning.lord', lord.name)];
        else if (/^march/.test(what)) out = [pair('bossBeat', key(lord.body.id, 'step'))];
        else if (/flinch/.test(what)) out = [pair('enemyHit.body', lord.body.id)];
        // The contract's `lordPhase.phase` is the phase the gate opens: the row's own words name it
        // ("first gate, Phase I to II"), a count of strokes.
        else if (/^(first|second) gate/.test(what)) out = [pair('lordPhase', key(lord.name, String(phaseOpened(id, what))))];
        else if (/^death/.test(what)) out = [pair('lordKilled', lord.name)];
      } else if (code) {
        const of = lordByCode(code[1]!);
        if (!of?.body) throw new Error(`${id}: the card ${code[1]} is of no lord of the levels`);
        const heading = of.attacks.find((a) => a.code === code[1])!.heading.split(',')[0]!.trim();
        const what = name.includes(':') ? name.slice(name.indexOf(':') + 1).trim() : name.slice(code[1]!.length).trim();
        if (/after the fight/.test(what)) out = [pair('lordKilled', of.name)];
        else {
          const beat = /^tell$/.test(what) ? 'tell' : /^strike$/.test(what) ? 'strike' : beatOf(when);
          const moment = LORD_MOMENT[id];
          if (beat === 'other' && moment === undefined) loose.push(id);
          out = beat === 'other' && moment !== undefined ? [pair('bossBeat', key(of.body.id, moment))] : [pair('attackBeat', key(of.body.id, heading, beat))];
        }
      }
      if (!out && /^Lord strike, .*\(fallback\)$/.test(name)) {
        // A lord's strike with no sound of its own yet: the attacks the plan's map names for the row.
        const found: Pair[] = [];
        for (const m of members.get(id) ?? []) {
          const c = /^([A-Z]\d)\b/.exec(m.thing);
          const of = c ? lordByCode(c[1]!) : undefined;
          if (of?.body) found.push(pair('attackBeat', key(of.body.id, of.attacks.find((a) => a.code === c![1])!.heading.split(',')[0]!.trim(), 'strike')));
          else unresolved.push({ cue: id, thing: m.thing });
        }
        if (found.length === 0) loose.push(id);
        out = found.length > 0 ? found : [pair('attackBeat', key(ANY, 'lord fallback', 'strike'))];
      }
    } else if (group === 'A' && land) {
      const code = landCode(Number(land[1]));
      if (/the air of the land/.test(name)) out = [pair('runBegins.land', code)];
      // PICK (game-plan/SOUND.md l.1564 on: "While the drawn prop is in view"; the scene names no prop yet): keyed by the cue's id.
      else if (/the drawn prop/.test(when)) out = [pair('scene.propInView', id)];
      else if (/^When a boss ring locks/.test(when)) out = [pair('ringLocked.land', code)];
      else if (/the ring wall rises/.test(name) || /^From ring lock/.test(when)) out = [pair('ringLocked.land', code)];
      else if (/rides into the ring wall/.test(name)) out = [pair('riderBumped.land', code)];
      else if (/the ring wall breaks/.test(name)) out = [pair('bossKilled.land', code)];
      else {
        // A land rule: an attack of ENEMIES-behaviours.md that a body of the land starts.
        const rule = /land rule, ([^:]+): (.*)$/.exec(name);
        if (rule) {
          // PICK (game-plan/SOUND.md, A059, "the ridge crumbles after 2.00 s"; game-plan/ENEMIES-behaviours.md l.565:
          // the Strike of Sand Ridges packs the crest for its 2.00 s, the Recovery is "At solid expiry ... the crest
          // breaks inward"): a crumbling is the card's recovery, not its strike. The find of the elites' owner
          // (5:33 AM MT, by the data's mail of 5:47 AM MT). To undo: take the word out of this line.
          const beat = /starts?\b/.test(rule[2]!) ? 'tell' : /\bcrumbles\b/.test(rule[2]!) ? 'recovery' : 'strike';
          out = [pair('attackBeat', key(ANY, rule[1]!.trim(), beat))];
        }
      }
    } else if (group === 'S' && land) {
      const code = landCode(Number(land[1]));
      // PICK (game-plan/SOUND.md l.1681: the land track plays through the level "except in a boss or lord fight"): it is
      // back when a boss falls and the level goes on (`levelGoesOn.land`: a bossKilled that is not the level's last).
      if (/land track/.test(name)) out = [pair('runBegins.land', code), pair('levelGoesOn.land', code)];
      else if (/war horn/.test(name)) out = [pair('bossWarning.land', code)];
      else {
        const lord = lords.find((l) => name.includes(l.name.replace(/^The /, '')));
        if (lord) out = [pair('ringLocked.lord', lord.name)];
      }
    }

    if (!out || out.length === 0) {
      failed.push(`${id} (${name} | ${when.slice(0, FAIL_WORDS)})`);
      continue;
    }
    for (const p of out) if (!(p.trigger in TRIGGERS)) throw new Error(`${id}: "${p.trigger}" is no trigger of src/sound/triggers.ts`);
    // A row of several bodies and several attacks ("strike of an inherited Hook or Shield Shove", the family
    // swing_wood) is every body with every attack: a line whose body is a boss that does not own the attack (the
    // data's attack cards) can never fire and is not made. A row that would keep no line keeps them all.
    const owned = out.filter((p) => {
      if (p.trigger !== 'attackBeat') return true;
      const [body, attack] = p.key.split(KEY_JOIN);
      return own[body!] === undefined || attack === ANY || own[body!]!.includes(attack!);
    });
    if (owned.length > 0 && owned.length < out.length) {
      for (const p of out) if (!owned.includes(p)) notOwned.push({ cue: id, key: p.key });
      out = owned;
    }
    pairing[id] = out;
  }
  if (failed.length > 0) throw new Error(`The reader pairs ${failed.length} cues with nothing:\n${failed.join('\n')}`);
  return { pairing, unresolved, loose, notOwned };
}

const same = (a: readonly Pair[], b: readonly { trigger: string; key: string }[] | undefined): boolean =>
  b !== undefined && a.length === b.length && a.every((pair, i) => pair.trigger === b[i]!.trigger && pair.key === b[i]!.key);

/** The cues whose lines by this maker are not the lines of the data's view, with the maker's lines. */
export function aheadOf(made: Made, view: Readonly<Record<string, readonly { trigger: string; key: string }[]>>): Record<string, Pair[]> {
  return Object.fromEntries(Object.entries(made.pairing).filter(([id, pairs]) => !same(pairs, view[id])));
}

/** The file's text, as it is written and compared: one cue a line. */
export function textOf(lines: Readonly<Record<string, readonly Pair[]>>): string {
  const rows = Object.entries(lines).map(([id, pairs]) => `  ${JSON.stringify(id)}: ${JSON.stringify(pairs)}`);
  return rows.length === 0 ? '{}\n' : `{\n${rows.join(',\n')}\n}\n`;
}
