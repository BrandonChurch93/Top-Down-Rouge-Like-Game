// The bodies and their attack cards, read from the data: the catalogue (the body's id and name), the rosters
// (its role and class words), the settings (health, radii, speeds) and the enemy cards (times and sizes).
//
// A card the data names measure by measure (the view enemyAttacks: enemyAttackNumber(card, name)) is read by
// those names. Every card's form, its ground mark, its damage class and its four times (tell, strike,
// recovery, cooldown) are the data's attack cards' (src/data/attack-cards, DV15): a card whose form is no
// cone and no lane throws. What the attack cards do not name of a card outside the view (its range, its
// reach, its width, its angles) is held only as `measures` in the order the plan writes them.
// PICK (src/data/enemy-cards.json, a card's `measures` hold no name): those are read by the field, the unit
// and the place among the measures of that unit; the readings are listed in CARD_READS below.
//
// The cards this file reads are those of the behaviours the module's own code plays (OWN_ROLES: a cone that
// stands, a lane the body travels). Every other body's cards are its hand's (./hands.ts): the nine other
// behaviours', the event's and the sixteen named elites'. Such a body is read here for all but its cards.
import { attackCard, attackCardForm, attackCardLaysMark, enemyAttack, enemyCardMeasures, enemyAttackHas, enemyAttackNumber, enemyCards, planTable, views } from '../../data/index';
import type { AttackCard, EnemyAttackCard, EnemyCard, RosterBody, SettingName } from '../../data/index';
import type { DamageClass, DataId, EnemyForm, SimData } from '../contract/index';
import { planNumber } from './plan';

/** The damage classes, for finding the class word of a card's Strike field. */
const CLASS_WORDS: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];
/** The gaits of the plan from the slowest (BALANCE.md, the speed classes): the settings speed_<gait>. */
export const GAITS = ['Slow', 'Walk', 'Run', 'Sprint'] as const;
/** Degrees in half a turn: a unit of angle, not a number of the game. */
const HALF_TURN_DEG = 180;

export function radians(deg: number): number {
  return (deg * Math.PI) / HALF_TURN_DEG;
}

/** The set of the data's attack cards that holds the behaviours' cards. */
const SET = 'behaviours';

/** What the reader takes by place from a card outside the view: the field, the unit and the place among the measures of that unit. */
export const CARD_READS = {
  rangeL: ['When', 'L', 0],
  turnDeg: ['Tell', 'degree', 0],
  reachL: ['Strike', 'L', 0],
  widthL: ['Strike', 'L', 1],
  coneDeg: ['Strike', 'degree', 0],
} as const;

/** The nth measure of a unit in a field of a card; null when the card holds none. */
export function measure(card: EnemyCard, field: string, unit: string, n: number): number | null {
  const all = card.fields[field]?.measures.filter((m) => m.unit === unit) ?? [];
  return all[n]?.value ?? null;
}

function need(card: EnemyCard, key: keyof typeof CARD_READS): number {
  const [field, unit, n] = CARD_READS[key];
  const v = measure(card, field, unit, n);
  if (v === null) throw new Error(`The card "${card.heading}" holds no ${unit} measure ${n} in its field ${field}`);
  return v;
}

/** One attack card as the machine reads it. Lengths in L, times in seconds, angles in radians. */
export interface CardDef {
  /** The attack's name on its card (the heading before the comma). */
  name: string;
  /** The card's whole heading, the key the data's tables of the cards are read by (Enemy.act.card). */
  heading: string;
  /** A cone that stands (Hook, Shield Shove) or a lane the body travels (Cut-in). */
  kind: 'cone' | 'lane';
  class: DamageClass;
  /** The rider must be this near, and for a lane no nearer than minL. */
  rangeL: number;
  minL: number;
  cooldownS: number;
  tellS: number;
  strikeS: number;
  recoveryS: number;
  /** A cone's reach or a lane's length, and a lane's width. */
  reachL: number;
  widthL: number;
  /** A lane's hurtbox: how deep the leading box is that the strike moves along the lane (l.133, l.144). */
  depthL: number;
  halfAngle: number;
  /** True for a card of two cuts (Raking Pair, Crossing Pair); the turn of the second fan. */
  pair: boolean;
  turn: number;
  /**
   * True for a card whose tell lays its mark on the ground. A regular's Hook, Cut-in and Shield Shove lay
   * none (ENEMIES-behaviours.md l.81, l.130, l.168: "No ground mark for a regular ... The wind-up is the
   * warning"): the strike's shape comes with the strike. The elite's cards lay theirs (l.93, l.142, l.180).
   * The data's attack cards say it (attackCardLaysMark, for a regular or not).
   */
  mark: boolean;
  /**
   * True for a lane whose tell is the plan's way A, travelling chevrons (laneWay): the mark its tell lays
   * carries the contract's word 'chevrons' in place of 'lane' (types.ts, DANGER_MARK_KINDS). False for a
   * lane of way B and for a card that is no lane. It says the way alone: whether a mark is laid at all is
   * `mark` (a regular's Cut-in lays none).
   */
  chevrons: boolean;
  /**
   * The share of a push the card's own Recovery names ("0.25x guarded push", "elite recovery push (0.50x"):
   * BALANCE-build.md l.112, "an enemy card may only lower it for a pose". The data's measure
   * recoveryPushShare of the view enemyAttacks; null when the data names none for the card.
   */
  recoveryPush: number | null;
}

/** The header of the plan's table of the two FX6 ways, and the words of way A in it (ENEMIES-behaviours.md l.46, l.48). */
const WAY_HEADER = 'FX6 way';
const WAY_A = 'travelling chevrons';
/** The field of a card that holds the mark an elite's use lays, where a regular's use lays none (l.131). */
const ELITE_MARK = 'Mark when';
let wayA: readonly string[] | null = null;

/**
 * The FX codes the plan gives way A of a lane (ENEMIES-behaviours.md l.48: "Quick Cut-in when an elite, a
 * giant, a boss or a lord uses it ..., and Crow Sweep: Charge or Stampede lane | A: travelling chevrons,
 * FX6-2/4"): the codes of the row whose way names the travelling chevrons, "FX6-2/4" read as FX6-2 and FX6-4.
 */
function wayACodes(): readonly string[] {
  if (wayA) return wayA;
  const table = planTable('ENEMIES-behaviours').tables.find((t) => t.header.includes(WAY_HEADER));
  const col = table ? table.header.indexOf(WAY_HEADER) : -1;
  const cell = table?.rows.find((r) => r[col]?.includes(WAY_A))?.[col];
  const found = cell === undefined ? null : /(FX\d+)-(\d+(?:\/\d+)*)/.exec(cell);
  if (!found) throw new Error(`The plan's table of the FX6 ways names no code for "${WAY_A}"`);
  return (wayA = found[2]!.split('/').map((n) => `${found[1]}-${n}`));
}

/**
 * The way of a lane card's tell, as the word its mark carries (the contract's T50, types.ts,
 * DANGER_MARK_KINDS: "'chevrons': a lane whose tell is the plan's way A ... Its maker writes it in place of
 * 'lane', on the lanes the plan gives way A alone"; the lead's row of Dec 5, 2026, 8:05 PM MT).
 * PICK (ENEMIES-behaviours.md l.48 names way A by an attack, "Quick Cut-in", and by its codes, "FX6-2/4"; the
 * cards say their code: l.131, the Cut-in, "Charge lane FX6-2"; l.142, the Crossing Pair, "FX6-2 chevrons";
 * l.153, the Giant Cut-in, "FX6-2 chevrons"; l.206, the Ram, "Charge lane FX6-3"): a lane card is of way A
 * when the words of its mark name a code of the way A row, so no card's name is typed here. The words of
 * its mark: the field of the mark an elite's use lays where the card holds one, else its Tell. To undo:
 * return 'lane'.
 */
export function laneWay(card: EnemyCard): 'chevrons' | 'lane' {
  const own = Object.keys(card.fields).find((k) => k.startsWith(ELITE_MARK));
  const named = (card.fields[own ?? 'Tell']?.raw ?? '').split(/[^A-Za-z0-9-]+/);
  return wayACodes().some((code) => named.includes(code)) ? 'chevrons' : 'lane';
}

/** True for a lane card of way A, by its heading (a card the data's views name measure by measure). */
function chevronsOf(heading: string): boolean {
  const card = enemyCards.find((c) => c.heading === heading);
  return card !== undefined && laneWay(card) === 'chevrons';
}

/**
 * A cone that stands or a lane the body travels: the form the data's attack cards name for the card. A card
 * of any other form is no card of the module's own code and throws.
 */
function kindOf(heading: string): CardDef['kind'] {
  const form = attackCardForm(SET, heading);
  if (form !== 'cone' && form !== 'lane') throw new Error(`The card "${heading}" is of the form ${form}: no cone and no lane of the module's own code`);
  return form;
}

/** One of the four times of a card by the data's attack cards. Throws where the data's card names none. */
function timeOf(heading: string, name: keyof Pick<AttackCard, 'tell_s' | 'strike_s' | 'recovery_s' | 'cooldown_s'>): number {
  const v = attackCard(SET, heading)[name];
  if (v === undefined) throw new Error(`The attack card "${heading}" names no ${name}`);
  return v;
}

/**
 * The share of a push the Recovery of a card names, by the card's heading: the data's recoveryPushShare where
 * the view enemyAttacks names the card and the measure, else null (the class table's share stands).
 */
export function recoveryPushOf(heading: string): number | null {
  const named = views.enemyAttacks.order.find((h) => h === heading);
  return named && enemyAttackHas(named, 'recoveryPushShare') ? enemyAttackNumber(named, 'recoveryPushShare') : null;
}

/**
 * How deep a lane's leading hurtbox is: the Strike's own `deep_L` where the card names it (the Cut-in, "a
 * 0.52 L deep hurtbox", ENEMIES-behaviours.md l.133); else the lane's width, as the Crossing Pair's one
 * measure says of both ("a 0.52 L wide and deep leading body", l.144). Never the Strike's `wide_L` where a
 * `deep_L` is named (the manager's BUILD-32B 1 (h)); exported for the test that holds it.
 */
export function depthOf(heading: string, width: number): number {
  return enemyCardMeasures[heading]?.['Strike']?.named['deep_L'] ?? width;
}

/** The card's heading when the data names its measures; null for a card read by position. */
function namedCard(card: EnemyCard): EnemyAttackCard | null {
  return views.enemyAttacks.order.find((h) => h === card.heading) ?? null;
}

/** The damage class of a word of the data. */
function classOf(word: string | null): DamageClass | undefined {
  return CLASS_WORDS.find((c) => c === word);
}

/** A card of the view enemyAttacks, read by the names of its measures. */
function namedCardDef(heading: EnemyAttackCard, regular: boolean): CardDef {
  const n = (name: Parameters<typeof enemyAttackNumber>[1]): number => enemyAttackNumber(heading, name);
  const has = (name: Parameters<typeof enemyAttackHas>[1]): boolean => enemyAttackHas(heading, name);
  const kind = kindOf(heading);
  const pair = n('cuts') > 1;
  return {
    name: heading.split(',')[0]!.trim(), heading, kind,
    class: classOf(enemyAttack(heading).strikeClass) ?? 'Graze',
    rangeL: n('range_L'), minL: has('rangeFrom_L') ? n('rangeFrom_L') : 0,
    cooldownS: n('cooldown_s'), tellS: n('tell_s'), strikeS: n('strike_s'), recoveryS: n('recovery_s'),
    reachL: n('reach_L'),
    widthL: kind === 'lane' ? n('laneWidth_L') : 0,
    depthL: kind === 'lane' ? depthOf(heading, n('laneWidth_L')) : 0,
    halfAngle: kind === 'cone' ? radians(n('cone_deg')) / 2 : 0,
    pair,
    turn: pair && has('secondFanTurn_deg') ? radians(n('secondFanTurn_deg')) : 0,
    mark: attackCardLaysMark(SET, heading, regular),
    chevrons: kind === 'lane' && chevronsOf(heading),
    recoveryPush: has('recoveryPushShare') ? n('recoveryPushShare') : null,
  };
}

/** One card as a body of a role plays it; regular: as a regular (a regular's card lays no mark where the plan says so). */
export function cardDef(card: EnemyCard, role: string, regular: boolean): CardDef {
  const heading = namedCard(card);
  return heading ? namedCardDef(heading, regular) : placedCardDef(card, role, regular);
}

/**
 * A card the view enemyAttacks does not name measure by measure: its form, mark, class and times by the
 * data's attack cards, its sizes by field, unit and place (CARD_READS).
 */
function placedCardDef(card: EnemyCard, role: string, regular: boolean): CardDef {
  const name = card.heading.split(',')[0]!.trim();
  const tell = card.fields['Tell'];
  if (!tell) throw new Error(`The card "${card.heading}" holds no Tell field`);
  const kind = kindOf(card.heading);
  const word = classOf(attackCard(SET, card.heading).strikeClass);
  if (!word) throw new Error(`The attack card "${card.heading}" names no damage class`);
  // PICK (ENEMIES-behaviours.md l.92, l.142): a card of two cuts opens its Tell with the word "Two".
  const pair = /^Two\b/.test(tell.raw);
  // The Pack Flanker's lane cards keep the Cut-in's least range (ENEMIES-behaviours.md l.129, l.141).
  const minL = kind === 'lane' && role === 'Pack Flanker' ? planNumber('cut_in_min_range_L') : 0;
  return {
    name, heading: card.heading, kind,
    class: word,
    rangeL: need(card, 'rangeL'), minL,
    cooldownS: timeOf(card.heading, 'cooldown_s'), tellS: timeOf(card.heading, 'tell_s'), strikeS: timeOf(card.heading, 'strike_s'), recoveryS: timeOf(card.heading, 'recovery_s'),
    reachL: need(card, 'reachL'),
    widthL: kind === 'lane' ? need(card, 'widthL') : 0,
    depthL: kind === 'lane' ? depthOf(card.heading, need(card, 'widthL')) : 0,
    halfAngle: kind === 'cone' ? radians(need(card, 'coneDeg')) / 2 : 0,
    pair,
    turn: pair && kind === 'cone' ? radians(need(card, 'turnDeg')) : 0,
    mark: attackCardLaysMark(SET, card.heading, regular),
    chevrons: kind === 'lane' && laneWay(card) === 'chevrons',
    // The data names a Recovery's push share for the cards of the view enemyAttacks alone (recoveryPushShare).
    // PICK (BALANCE-build.md l.112, "an enemy card may only lower it for a pose"; ENEMIES-elites.md l.244 and
    // l.511 split a later card's share by side, which the data gives as prose and no card reads yet): a card
    // read by place takes the class table's share, whatever its Recovery says.
    recoveryPush: null,
  };
}

/** One body in one form. */
export interface BodyDef {
  id: DataId;
  name: string;
  role: string;
  hpClass: string;
  hp: number;
  /**
   * The health a body of it is born with in its tougher form, before the multiplier of its asking: its
   * behaviour's own line of the tougher tier (tierClassOf), the class's own where the line keeps the class
   * or there is none.
   */
  hpTough: number;
  radius: number;
  hurtRadius: number;
  /** The gait's place in GAITS, and the speeds of every gait in L a second. */
  gait: number;
  contactClass: DamageClass;
  /** The cards the module's own code plays: those of a body of OWN_ROLES; none for a body a hand plays. */
  cards: CardDef[];
  /**
   * The frontal guard: its half angle in radians (0 when none) and what it leaves of a hit. A named elite's is
   * his cards'; the Heavy Shieldbearer's is its behaviour's (ENEMIES-behaviours.md l.163).
   */
  guardHalf: number;
  guardMult: number;
  /**
   * The half angle on a level of the tougher tier (ENEMIES-behaviours.md l.175, "Tougher tier stays Heavy and
   * uses a 120-degree GuardArc"); guardHalf itself where the plan names no other for the tier.
   */
  guardHalfTough: number;
  /**
   * True for a body that flies: no solid of the field stops it (BALANCE-feel.md l.326, l.332;
   * ENEMIES-behaviours.md l.25, "Fliers pass above them").
   * PICK (the data holds no word that says a body flies; BALANCE-feel.md l.332 names "Crows, Bats, Skylord"):
   * the bodies of the behaviour Flier, and those of the behaviour "Swarmer (event)", which is the Crow-Swarm's
   * alone (its roster line: "surviving flocks fly straight off"). The Skylord is a boss and the boss's own.
   */
  flies: boolean;
}

const cache = new WeakMap<SimData, Map<string, BodyDef>>();

/** The frontal guard's whole angle in degrees of a named elite: GuardArc_deg of his cards, else by place. */
function guardArcDeg(own: EnemyCard[], cards: readonly EnemyCard[], name: string): number | null {
  for (const c of own) {
    const heading = namedCard(c);
    if (heading && enemyAttackHas(heading, 'GuardArc_deg')) return enemyAttackNumber(heading, 'GuardArc_deg');
  }
  const words = cards.find((c) => c.heading.includes(name) && c.fields['Class words']);
  return words ? measure(words, 'Class words', 'degree', 0) : null;
}

/** The behaviour whose bodies carry the guard of ENEMIES-behaviours.md l.163 (its named elites carry their own). */
const SHIELD_ROLE = 'Heavy Shieldbearer';

/** The behaviours whose cards this file reads and the module's own code plays; a hand plays every other. */
export const OWN_ROLES: readonly string[] = ['Swarmer', 'Pack Flanker', SHIELD_ROLE];

/** The behaviours whose bodies fly (BodyDef.flies holds the reading). */
const FLYING_ROLES = ['Flier', 'Swarmer (event)'] as const;

function lower(word: string): string {
  return word.toLowerCase();
}

/** The two openings of a card's Changes that name the health class of its tougher tier: one class up, or the class kept. */
const TIER_UP = /^Tougher tier (\w+) to (\w+)/;
const TIER_STAYS = /^Tougher tier stays (\w+)/;
/** The words between a card's attack and whose it is, in its heading. */
const WHOSE = ', ';

/**
 * The health class a tougher body is born with, by its behaviour's own line of the tougher tier (the lead's
 * ruling of Dec 10, 2026, en36: "Health by each behaviours own line: l.88, l.137, l.212, l.250, l.287, l.373,
 * l.421, l.447 go up one class; l.175, l.325, l.473, l.500 keep theirs; l.395 I read as the caster alone
 * taking the health and cooldown of Raise (l.373), the ring unchanged ... The 1.6 is used nowhere"; the lines
 * are game-plan/ENEMIES-behaviours.md's, each the Changes of a card; BALANCE.md l.230, "one health class up
 * per behaviour card"). The card named for the body itself is asked first, then the card of its behaviour:
 * so a body whose own card names no class (l.395, "changes only caster health and cooldown as Raise") takes
 * its behaviour's. Null where neither names one (the flock of an event: its card, l.121, is no line of the
 * ruling).
 * STAND-IN, owed by me to swap: the data holds these sentences (enemyCards, fields.Changes.raw) and no named
 * word of the two classes (asked of the data's builder Dec 11, 2026, 10:59 AM MT); until it names them the
 * class is read off the sentence's opening, as ./splitter.ts childClassOf reads "Tougher children are".
 * PICK (the ruling names the lines and not how a body finds its line): the card whose heading ends in the
 * body's land and name, then the first card of its behaviour's regulars that names a class. To undo: the
 * list `who` below.
 */
function tierClassOf(cards: readonly EnemyCard[], role: string, landCode: string, name: string): string | null {
  const who = [`${landCode} ${name}`, role];
  for (const whose of who) {
    for (const card of cards) {
      const at = card.heading.indexOf(WHOSE);
      if (at < 0 || card.heading.slice(at + WHOSE.length) !== whose) continue;
      const raw = card.fields['Changes']?.raw ?? '';
      const said = TIER_UP.exec(raw)?.[2] ?? TIER_STAYS.exec(raw)?.[1];
      if (said !== undefined) return said;
    }
  }
  return null;
}

/** The roster body of a data id: the catalogue gives the name and the land, the rosters the body. */
export function rosterBody(data: SimData, id: DataId): RosterBody {
  for (const group of Object.values(data.tables.catalogue)) {
    const item = group.items[id];
    if (!item) continue;
    const name = item['Shown name']?.raw;
    const land = data.tables.rosters.find((l) => l.code === item['Land']?.raw);
    const body = land?.bodies.find((b) => b.name === name);
    if (body) return body;
  }
  throw new Error(`The data holds no roster body for the id "${id}"`);
}

/** The data id of a body of a land by its name. */
export function bodyId(data: SimData, landCode: string, name: string): DataId {
  for (const group of Object.values(data.tables.catalogue)) {
    for (const id of group.order) {
      const item = group.items[id]!;
      if (item['Land']?.raw === landCode && item['Shown name']?.raw === name) return id;
    }
  }
  throw new Error(`The catalogue holds no body "${name}" of ${landCode}`);
}

/** The class table of BALANCE.md section 4 (Class, Health, XP, Typical speed, Contact): the row of a class word. */
function classRow(data: SimData, hpClass: string): { index: number; contact: DamageClass } {
  const table = data.tables.firstRun['enemies']!.tables.find((t) => t.header.includes('Class') && t.header.includes('Typical speed'));
  if (!table) throw new Error('The data holds no class table of the enemies');
  const index = table.rows.findIndex((r) => r['Class']?.raw.startsWith(hpClass));
  const contact = CLASS_WORDS.find((c) => c === table.rows[index]?.['Contact']?.raw);
  if (index < 0 || !contact) throw new Error(`The class table holds no contact class for "${hpClass}"`);
  return { index, contact };
}

/** The speed of a gait in L a second: its share of the knight's riding speed (BALANCE.md, the speed classes). */
export function gaitSpeed(data: SimData, gait: number): number {
  let speeds = gaitSpeeds.get(data);
  if (!speeds) {
    speeds = GAITS.map((g) => data.number(`speed_${lower(g)}` as SettingName) * data.number('knight_ride_speed_L_s'));
    gaitSpeeds.set(data, speeds);
  }
  return speeds[Math.min(Math.max(gait, 0), GAITS.length - 1)]!;
}

/** The speeds of the gaits of a data set, kept once read: a copy of the data, no state of a run. */
const gaitSpeeds = new WeakMap<SimData, number[]>();

export function bodyDef(data: SimData, id: DataId, form: EnemyForm): BodyDef {
  let byKey = cache.get(data);
  if (!byKey) cache.set(data, (byKey = new Map()));
  const key = `${id}|${form}`;
  const known = byKey.get(key);
  if (known) return known;

  const body = rosterBody(data, id);
  const classes = body.fields['Stats']?.classes;
  const role = body.fields['Behaviour']?.raw;
  const baseClass = classes?.['health']?.class;
  // The roster writes a body's gait under `speed` or under `gait` (a body whose card travels by its own
  // distance and time: "Walk gait (Ram uses card travel distance and time)"): one class word either way.
  const gaitWord = (classes?.['speed'] ?? classes?.['gait'])?.class;
  const gait = GAITS.findIndex((g) => g === gaitWord);
  if (!role || !baseClass || gait < 0) throw new Error(`The roster body "${body.name}" holds no role, health class or gait`);

  const cards = data.tables.enemyCards;
  const named = baseClass === 'Elite';
  const elite = form === 'elite' || form === 'namedElite' || named;
  // The cards: a named elite's are found for his guard alone (the second hand plays them); a body of
  // OWN_ROLES holds its behaviour's, the regular's or the elite's; any other body's are its hand's.
  let own: EnemyCard[] = [];
  const reads = !named && OWN_ROLES.includes(role);
  if (named) own = cards.filter((c) => c.heading.endsWith(`, ${body.name}`));
  else if (reads) {
    const ofRole = (data.tables.enemyCardsByBehaviour[role] ?? []).map((i) => cards[i]!);
    own = ofRole.filter((c) => c.heading.endsWith(elite ? `, elite ${role}` : `, ${role}`));
  }
  if ((named || reads) && own.length === 0) throw new Error(`The data holds no attack card for "${body.name}" as ${form}`);

  // An elite form: Elite health times its class's share (elite_version_hp_by_class), the elite's radii, the
  // Elite row's contact (BALANCE.md l.231). A named elite is of the Elite class itself.
  const hpClass = elite ? 'Elite' : baseClass;
  const sizeClass = lower(hpClass);
  const share = elite && !named ? data.numbers('elite_version_hp_by_class')[classRow(data, baseClass).index] : 1;
  if (share === undefined) throw new Error(`elite_version_hp_by_class holds no share for the class ${baseClass}`);
  // The guard. A named elite: his own cards'. A body of the behaviour Heavy Shieldbearer, regular or elite:
  // the behaviour's GuardArc (ENEMIES-behaviours.md l.163 stands over its three cards; the elite's Braced Shove
  // says "0.72 s unguarded" of its Recovery, so the elite guards outside it). The tougher tier's wider arc is
  // the regular's alone (l.175 is a line of the regular's Shield Shove; the Braced Shove, l.186: "No additional
  // tier variant").
  const shield = !named && role === SHIELD_ROLE;
  const guardDeg = named ? guardArcDeg(own, cards, body.name) : shield ? planNumber('shieldbearer_guard_arc_deg') : null;
  const toughDeg = shield && !elite ? planNumber('shieldbearer_tougher_guard_arc_deg') : guardDeg;
  // The tougher tier is the regulars' (an elite's card names none: l.186, "No additional tier variant"): the
  // class its line names, whole, as the class's own health is.
  const landCode = data.tables.rosters.find((l) => l.bodies.includes(body))?.code ?? '';
  const tierClass = elite ? null : tierClassOf(cards, role, landCode, body.name);
  const hp = data.number(`hp_${sizeClass}` as SettingName) * share;
  const def: BodyDef = {
    id, name: body.name, role, hpClass,
    hp,
    hpTough: tierClass === null ? hp : data.number(`hp_${lower(tierClass)}` as SettingName),
    radius: data.number(`enemy_${sizeClass}_body_radius_L` as SettingName),
    hurtRadius: data.number(`enemy_${sizeClass}_hurt_radius_L` as SettingName),
    gait,
    contactClass: classRow(data, hpClass).contact,
    cards: reads ? own.map((c) => cardDef(c, role, !elite)) : [],
    guardHalf: guardDeg === null ? 0 : radians(guardDeg) / 2,
    guardMult: guardDeg === null ? 1 : planNumber('captain_guard_multiplier'),
    guardHalfTough: toughDeg === null ? 0 : radians(toughDeg) / 2,
    flies: FLYING_ROLES.some((r) => r === role),
  };
  byKey.set(key, def);
  return def;
}
