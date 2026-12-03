// The reads of the sixteen named elites' 32 attack cards (game-plan/ENEMIES-elites.md l.32 to l.558): every
// number a card of this folder plays, one line a read, none typed. A card asks `eliteNumber(heading, key)`.
//
// How a key is read, in this order:
//   1. BY NAME from the view `views.enemyAttacks` (tell_s, strike_s, recovery_s, cooldown_s, range_L,
//      rangeFrom_L, reach_L, cone_deg, laneWidth_L ...) when the view holds the card and the name. MEASURED on
//      main 7d93ec3: it holds the Ironclad Captain's two cards only. The keys below are named as the view
//      names its measures, so a card the data agent adds to the view (its job DATA2) is read by name from that
//      day and its lines here go dead.
//   2. From the table below. Three kinds of line:
//        'Field.name'    BY NAME: enemyCardNumber(heading, field, name) of src/data/enemy-card-measures.
//        'Field#unit3'   A STAND-IN, by place: the fourth measure of that unit in the card's field.
//        'Field~words'   A STAND-IN, by the card's own words: the first number after `words` in the field.
//      A line may open with 'Other heading|' to read another card's field (the shared LiveAdds).
// The stand-ins are allowed only until DATA2 names the measure (D's ruling of Dec 3, 2026; the lead: no read
// by place stays). `standIns()` lists them: it is the ask this folder mailed the data agent, kept as code.
// The plan line of every card is in ELITE_CARDS of ./cards.ts.
import { enemyCardNumber, enemyCards, views } from '../../../data/index';
import type { DamageClass } from '../../contract/index';

/** A read: where a key's number stands in the data. */
type Read = string;

const READS: Record<string, Record<string, Read>> = {
  // game-plan/ENEMIES-elites.md l.72: the card; its fields are the lines under it.
  'Kennel Call, Houndmaster': {
    rangeFrom_L: 'When~between', range_L: 'When#L0', cooldown_s: 'When.cooldown_s', spot_L: 'When#L1',
    clear_L: 'When#L2', batch: 'When~min(', liveAdds: 'When~LiveAdds`', mark_L: 'Tell.radius_L',
    tell_s: 'Tell.for_s', strike_s: 'Strike.duration_s', childGrace_s: 'Strike#s1',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.83: the card; its fields are the lines under it.
  'Chain-Collar Lash, Houndmaster': {
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell.time_s',
    reach_L: 'Tell.long_L', laneWidth_L: 'Tell.wide_L', strike_s: 'Strike.duration_s', headDeep_L: 'Strike.deep_L',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.106: the card; its fields are the lines under it.
  'Triple Briar Lunge, Alpha Dire Wolf': {
    boxWide_L: 'Strike.wide_L', boxDeep_L: 'Strike.deep_L',
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', again_L: 'When~re-check range (within',
    cooldown_s: 'When.cooldown_s', reach_L: 'Tell.long_L', laneWidth_L: 'Tell.wide_L', tell_s: 'Tell#s0',
    tell2_s: 'Tell~Lunge 2 tell', tell3_s: 'Tell~Lunge 3 tell', strike_s: 'Strike.duration_s',
    pivot_s: 'Recovery.duration_s', recovery_s: 'Recovery#s1',
  },
  // game-plan/ENEMIES-elites.md l.117: the card; its fields are the lines under it.
  'Pack Snarl, Alpha Dire Wolf': {
    range_L: 'When.inside_L', cooldown_s: 'When.cooldown_s', reach_L: 'Tell.radius_L', tell_s: 'Tell.for_s',
    strike_s: 'Strike.duration_s', targets: 'Strike~SnarlTargets`', duration_s: 'Strike~SnarlDuration`',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.138: the card; its fields are the lines under it.
  'Crossed Hex-Wands, Elder Briar Witch': {
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell.time_s',
    side_L: 'Tell#L0', travel_L: 'Tell.to_L', strike_s: 'Strike.duration_s', shot_L: 'Strike#L0',
    travel_s: 'Strike.over_s', recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.149: the card; its fields are the lines under it.
  'Briar Ring Call, Elder Briar Witch': {
    range_L: 'When.inside_L', cooldown_s: 'When.cooldown_s', spot_L: 'When#L1', spot_deg: 'When#degree0',
    clear_L: 'When#L2', batch: 'When~min(', liveAdds: 'When~LiveAdds`', mark_L: 'Tell.radius_L',
    tell_s: 'Tell.for_s', strike_s: 'Strike.duration_s', childGrace_s: 'Strike#s1',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.172: the card; its fields are the lines under it.
  'Acid Stampede, Bile-Belly Troll': {
    boxWide_L: 'Strike.wide_L', boxDeep_L: 'Strike.deep_L',
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell#s0',
    reach_L: 'Tell.long_L', laneWidth_L: 'Tell.wide_L', strike_s: 'Strike.duration_s',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.183: the card; its fields are the lines under it.
  'Belly Belch, Bile-Belly Troll': {
    range_L: 'When.within_L', near_L: 'When.inside_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell#s0',
    reach_L: 'Tell.radius_L', strike_s: 'Strike.duration_s', recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.204: the card; its fields are the lines under it.
  'Drowned Toll, Coven Mire-Witch': {
    range_L: 'When.within_L', reach_L: 'When.inside_L', cooldown_s: 'When.cooldown_s', spot_L: 'When#L2',
    clear_L: 'When#L3', batch: 'When~min(', liveAdds: 'Kennel Call, Houndmaster|When~LiveAdds`', mark_L: 'Tell#L0',
    tell_s: 'Tell.for_s', strike_s: 'Strike.duration_s', childGrace_s: 'Strike#s1', targets: 'Strike~up to',
    duration_s: 'Strike~TollDuration`', recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.215: the card; its fields are the lines under it.
  'Mire Grasp, Coven Mire-Witch': {
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', reach_L: 'Tell.radius_L',
    ahead_L: 'Tell#L1', ahead2_L: 'Tell#L2', tell_s: 'Tell#s0', tell2_s: 'Tell#s1', strike_s: 'Strike#s0',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.238: the card; its fields are the lines under it.
  'Obsidian Lance-Charge, Obsidian Scarab-Guard': {
    boxWide_L: 'Strike.wide_L', boxDeep_L: 'Strike.deep_L',
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell#s0',
    reach_L: 'Tell.long_L', laneWidth_L: 'Tell.wide_L', strike_s: 'Strike.duration_s',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.249: the card; its fields are the lines under it.
  'Horn-Toss Fissure, Obsidian Scarab-Guard': {
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell#s0',
    reach_L: 'Tell.long_L', laneWidth_L: 'Tell.wide_L', strike_s: 'Strike.duration_s',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.270: the card; its fields are the lines under it.
  'Solar Standard, Sun-Priestess': {
    range_L: 'When.inside_L', cooldown_s: 'When.cooldown_s', reach_L: 'Tell.radius_L', tell_s: 'Tell.for_s',
    strike_s: 'Strike.duration_s', duration_s: 'Strike~SolarStandardDuration`',
    targets: 'Strike~SolarStandardTargets`', recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.281: the card; its fields are the lines under it.
  'Sunburst Split-Orb, Sun-Priestess': {
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell#s0',
    travel_L: 'Tell#L0', shot_L: 'Strike#L0', travel_s: 'Strike#s0', strike_s: 'Strike#s1', pause_s: 'Strike#s2',
    split_L: 'Strike#L4', splitShot_L: 'Strike#L5', split_s: 'Strike#s3', recovery_s: 'Recovery.in_s',
  },
  // game-plan/ENEMIES-elites.md l.304: the card; its fields are the lines under it.
  'Glacial Cleave, Frost Giant Jarl': {
    range_L: 'When.within_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell#s0', reach_L: 'Tell.radius_L',
    ahead_L: 'Tell#L1', core_L: 'Tell#L2', strike_s: 'Strike.duration_s', wave_s: 'Strike#s2',
    thick_L: 'Strike.thick_L', grow_s: 'Strike#s4', splinter_L: 'Strike#L5', splinter_deg: 'Strike#degree0',
    splinterTell_s: 'Strike#s6', splinterShot_L: 'Strike#L6', splinter_s: 'Strike#s7',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.315: the card; its fields are the lines under it.
  'Frost-Wake Drag, Frost Giant Jarl': {
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell#s0',
    reach_L: 'Tell.radius_L', cone_deg: 'Tell.angle_deg', strike_s: 'Strike.duration_s',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.336: the card; its fields are the lines under it.
  'Crystal Hail Fan, Blizzard Caller': {
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell.time_s',
    span_deg: 'Tell#degree0', step_deg: 'Tell.angle_deg', travel_L: 'Tell.long_L', strike_s: 'Strike.duration_s',
    shot_L: 'Strike#L0', travel_s: 'Strike.over_s', recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.347: the card; its fields are the lines under it.
  'Drift Summon, Blizzard Caller': {
    range_L: 'When.inside_L', cooldown_s: 'When.cooldown_s', spot_L: 'When#L1', clear_L: 'When#L2',
    batch: 'When~min(', liveAdds: 'When~LiveAdds`', mark_L: 'Tell.radius_L', tell_s: 'Tell.for_s',
    strike_s: 'Strike.duration_s', childGrace_s: 'Strike#s1', recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.370: the card; its fields are the lines under it.
  'Twin-Blade Rush, Dread Champion': {
    boxWide_L: 'Strike.wide_L', boxDeep_L: 'Strike.deep_L',
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell#s0',
    reach_L: 'Tell.long_L', laneWidth_L: 'Tell.wide_L', strike_s: 'Strike.duration_s',
    pivot_s: 'Recovery.duration_s', link_L: 'Recovery.within_L', recovery_s: 'Recovery#s1',
  },
  // game-plan/ENEMIES-elites.md l.381: the card; its fields are the lines under it.
  'X-Cleave Finish, Dread Champion': {
    range_L: 'When#L1', cooldown_s: 'When.cooldown_s', tell_s: 'Tell#s0', reach_L: 'Tell#L0',
    cone_deg: 'Tell#degree0', near_deg: 'Tell#degree1', far_deg: 'Tell#degree2', strike_s: 'Strike.duration_s',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.402: the card; its fields are the lines under it.
  'Tri-Orb Barrage, Brimstone Warlock': {
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', travel_L: 'Tell.long_L',
    tell_s: 'Tell#s0', tell2_s: 'Tell#s1', gap_s: 'Tell#s2', tell3_s: 'Tell~Orb 3 tell', shot_L: 'Strike#L0',
    travel_s: 'Strike.over_s', strike_s: 'Strike#s2', recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.413: the card; its fields are the lines under it.
  'Cinder Muster, Brimstone Warlock': {
    range_L: 'When.inside_L', cooldown_s: 'When.cooldown_s', spot_L: 'When#L1', clear_L: 'When#L2',
    batch: 'When~min(', liveAdds: 'When~LiveAdds`', mark_L: 'Tell.radius_L', tell_s: 'Tell.for_s',
    strike_s: 'Strike.duration_s', childGrace_s: 'Strike#s1', recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.437: the card; its fields are the lines under it.
  'Glamour Spear-Vault, Huntsman of the Glade': {
    boxWide_L: 'Strike.wide_L', boxDeep_L: 'Strike.deep_L',
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell#s0',
    reach_L: 'Tell.long_L', laneWidth_L: 'Tell.wide_L', strike_s: 'Strike.duration_s',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.448: the card; its fields are the lines under it.
  'Chain-Snare Orbit, Huntsman of the Glade': {
    range_L: 'When.within_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell.time_s', inner_L: 'Strike#L0',
    reach_L: 'Strike.radius_L', strike_s: 'Strike.duration_s', recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.470: the card; its fields are the lines under it.
  'Fairy Ring Snare, Armillary Countess': {
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', reach_L: 'When.radius_L',
    ahead_L: 'When#L3', clear_L: 'When#L4', batch: 'When~min(', liveAdds: 'Kennel Call, Houndmaster|When~LiveAdds`',
    tell_s: 'Tell.time_s', mark_L: 'Tell#L1', strike_s: 'Strike.duration_s', childGrace_s: 'Strike#s1',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.481: the card; its fields are the lines under it.
  'Armillary Ring-Volley, Armillary Countess': {
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell.time_s',
    travel_L: 'Tell#L0', inner_deg: 'Tell#degree1', outer_deg: 'Tell#degree2', strike_s: 'Strike.duration_s',
    shot_L: 'Strike#L0', travel_s: 'Strike.over_s', recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.505: the card; its fields are the lines under it.
  'Cardinal Bastion March, Judicator of the Gate': {
    boxWide_L: 'Strike.wide_L', boxDeep_L: 'Strike.deep_L',
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', axis_L: 'When.within_L', cooldown_s: 'When.cooldown_s',
    tell_s: 'Tell#s0', reach_L: 'Tell.long_L', laneWidth_L: 'Tell.wide_L', strike_s: 'Strike.duration_s',
    recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.516: the card; its fields are the lines under it.
  'Judgement Halberd-Cross, Judicator of the Gate': {
    range_L: 'When.within_L', cooldown_s: 'When.cooldown_s', tell_s: 'Tell#s0', reach_L: 'Tell.long_L',
    laneWidth_L: 'Tell.wide_L', strike_s: 'Strike.duration_s', recovery_s: 'Recovery.duration_s',
  },
  // game-plan/ENEMIES-elites.md l.538: the card; its fields are the lines under it.
  'Resonant Chime-Staff, Chime Caller': {
    rangeFrom_L: 'When.from_L', range_L: 'When.to_L', cooldown_s: 'When.cooldown_s', plant_L: 'When#L1',
    arc_deg: 'When.angle_deg', tell_s: 'Tell.duration_s', notch_deg: 'Tell#degree1', reach_L: 'Strike.radius_L',
    strike_s: 'Strike.over_s', recovery_s: 'Recovery.duration_s', brokenRecovery_s: 'Recovery#s1',
  },
  // game-plan/ENEMIES-elites.md l.549: the card; its fields are the lines under it.
  'Harmonic Cadence, Chime Caller': {
    range_L: 'When.inside_L', cooldown_s: 'When.cooldown_s', reach_L: 'Tell.radius_L', tell_s: 'Tell.for_s',
    strike_s: 'Strike.duration_s', duration_s: 'Strike~SeraphRallyDuration`', targets: 'Strike~SeraphRallyTargets`',
    refresh_s: 'Strike#s2', recovery_s: 'Recovery.duration_s',
  },
};

const CLASSES: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];
const NUMBER = /-?\d+(?:\.\d+)?/;

function cardOf(heading: string) {
  const card = enemyCards.find((c) => c.heading === heading);
  if (!card) throw new Error(`The data holds no enemy card "${heading}"`);
  return card;
}

function fieldOf(heading: string, field: string) {
  const f = cardOf(heading).fields[field];
  if (!f) throw new Error(`The card "${heading}" has no field "${field}"`);
  return f;
}

type ViewCards = Record<string, { numbers: Record<string, number | undefined> } | undefined>;

function viewNumber(heading: string, key: string): number | undefined {
  const own = (views.enemyAttacks.cards as ViewCards)[heading]?.numbers[key];
  if (own !== undefined) return own;
  // The elites' own view, `views.eliteAttacks` (STATED by the data agent on Dec 3, 2026, 1:54 AM MT: its DV15,
  // 8eb5b56 of agent/data-views, the 30 cards beside the Captain's two, the keys spelled as this file's; not on
  // main until the lead's trial). It is asked for by its name so that this file reads on main before that day
  // and by the view from that day; the table below then goes dead and is taken out.
  const elite = (views as unknown as { eliteAttacks?: { cards: ViewCards } }).eliteAttacks;
  return elite?.cards[heading]?.numbers[key];
}

function byRead(heading: string, key: string, read: Read): number {
  const bar = read.indexOf('|');
  const from = bar < 0 ? heading : read.slice(0, bar);
  const rest = bar < 0 ? read : read.slice(bar + 1);
  const dot = rest.indexOf('.');
  const hash = rest.indexOf('#');
  const wave = rest.indexOf('~');
  if (wave >= 0) {
    const raw = fieldOf(from, rest.slice(0, wave)).raw;
    const words = rest.slice(wave + 1);
    const at = raw.indexOf(words);
    const found = at < 0 ? null : NUMBER.exec(raw.slice(at + words.length));
    if (!found) throw new Error(`The card "${from}" has no number after "${words}" (the key ${key})`);
    return Number(found[0]);
  }
  if (hash >= 0) {
    const tail = /^([A-Za-z]+)(\d+)$/.exec(rest.slice(hash + 1));
    if (!tail) throw new Error(`The read "${read}" of "${heading}" is no read by place`);
    const list = fieldOf(from, rest.slice(0, hash)).measures.filter((m) => m.unit === tail[1]);
    const m = list[Number(tail[2])];
    if (!m) throw new Error(`The card "${from}" has no measure ${rest} (the key ${key})`);
    return m.value;
  }
  if (dot >= 0) return enemyCardNumber(from, rest.slice(0, dot), rest.slice(dot + 1));
  throw new Error(`The read "${read}" of "${heading}" is of no kind`);
}

/** True when the card names the key (in the view or in the table of reads). */
export function eliteHas(heading: string, key: string): boolean {
  return viewNumber(heading, key) !== undefined || READS[heading]?.[key] !== undefined;
}

/** A number of an elite's card by its key. Throws when neither the view nor the table of reads names it. */
export function eliteNumber(heading: string, key: string): number {
  const named = viewNumber(heading, key);
  if (named !== undefined) return named;
  const read = READS[heading]?.[key];
  if (read === undefined) throw new Error(`The card "${heading}" names no ${key}`);
  return byRead(heading, key, read);
}

/**
 * The damage class of a card's strike: the view's strikeClass when the view holds the card. A STAND-IN
 * otherwise: the `nth` class word (Graze, Hit, Heavy, Crushing) of the card's Strike, as the plan writes it
 * ("Heavy once", "0.24 L Hit disks"). Null when the Strike names none ("zero direct damage").
 */
export function eliteClass(heading: string, nth = 0): DamageClass | null {
  const cards = views.enemyAttacks.cards as Record<string, { strikeClass: string | null } | undefined>;
  const held = cards[heading];
  if (held && nth === 0) return CLASSES.find((c) => c === held.strikeClass) ?? null;
  const seen: DamageClass[] = [];
  for (const m of fieldOf(heading, 'Strike').raw.matchAll(/\b(Graze|Hit|Heavy|Crushing)\b/g)) {
    const word = CLASSES.find((c) => c === m[1]);
    if (word && !seen.includes(word)) seen.push(word);
  }
  return seen[nth] ?? null;
}

/** Every stand-in read of this folder: the card, the key, the read. The ask of names to the data agent. */
export function standIns(): { heading: string; key: string; read: string }[] {
  const out: { heading: string; key: string; read: string }[] = [];
  for (const [heading, keys] of Object.entries(READS)) {
    for (const [key, read] of Object.entries(keys)) {
      if (viewNumber(heading, key) !== undefined) continue;
      if (read.includes('#') || read.includes('~')) out.push({ heading, key, read });
    }
  }
  return out;
}

/** The headings the table of reads holds (beside the cards the view names). */
export function readHeadings(): string[] {
  return Object.keys(READS);
}
