// The maker of src/sound/ends.json: for every loop of the sound list, what ends it.
//
// A loop's row says when it sounds in words ("from ring lock to boss death", "it stops when input stops").
// The pairing names what starts it; this maker reads each start line and gives the end that answers it, the
// same way for every loop that starts the same way. The few a rule cannot tell stand in the tables below,
// each with its line of game-plan/SOUND.md. No end is typed into ends.json by hand.
import { kitCard, musicList } from '../../../src/data/index';
import type { KitCardCode } from '../../../src/data/index';
import { LOOP_CUES } from '../../../src/sound/loops';
import { pairing } from '../../../src/sound/pairing';
import { ANY, KEY_JOIN } from '../../../src/sound/triggers';
import type { Pair, TriggerName } from '../../../src/sound/triggers';

export const ENDS_FILE = 'src/sound/ends.json';

const pair = (trigger: TriggerName, ...parts: string[]): Pair => ({ trigger, key: parts.join(KEY_JOIN) });

/** The run's end, by a clear or a death, ends every loop of the run. */
const RUN_ENDS = pair('runEnded', ANY);
/** A run begins: every loop of the menus ends. */
const RUN_BEGINS = pair('runBegins');

// PICK (game-plan/SOUND.md l.628, B045, "in place of `gargoyle_wingbeat`"; l.974, B391, "it takes the place of
// seraph_wingbeat_turn"): the body's plain loop ends where the loop of its Dread form starts.
const TAKEN_BY: Readonly<Record<string, string>> = { B038: 'B045', B384: 'B391' };

// The boss's moments that last, and end before the body does (SOUND.md l.897, B314, and l.951, B368: "ground effect
// that stays"; l.941, B358). The other two loops of a moment (B045, B391) are the Dread form's body: they end with it.
//
// A lasting thing that is a hazard ends at its hazard's end, under the word the hazard carries: `hazardEnded` tells
// the hazard's attack and never a cue id (the first boss agent's mail of Dec 3, 2026, 1:36 PM MT). B368 is "ground
// effect that stays (M3)" (SOUND.md l.951): its patches are the Landing rings of the kit's card M3, under the card's
// own name (the second boss agent's mail of Dec 3, 2026, 1:50 PM MT, read from src/sim/boss/marksman.ts and not yet
// measured in a fight); the name is the data's, read here.
// PICK (SOUND.md l.951 names one patch and no count): all the patches of one Fall Back end on one tick and the first
// of them ends the loop; whether two Fall Backs' patches ever lie at once is UNKNOWN (the second boss agent measures
// it when he builds the sends), and if they do the first set's end stops a loop the second still asks for.
const LASTS_AS: Readonly<Record<string, KitCardCode>> = { B368: 'M3' };

// The Loose Drum's roll (SOUND.md l.941, B358: "release or travel of Loose Drum") ends where the drum breaks: on the
// Titan (l.942, B359: "A rolling marble drum strikes stone shins ... then the drum bursts") or on the ring, a body or
// a solid (l.1239, B666: "the rolling drum reaches the ring of light or a helper and breaks"). The word of the boss's
// owner (the first boss agent's mail of Dec 3, 2026, 1:36 PM MT): no hazard ever carries the roll, the lying drum is
// the field's barrier and the rolling one is neutral; he sends bossBeat B358 on the tick the push starts the roll and
// B359 or B666 on the tick it breaks.
// PICK (SOUND.md l.941, l.942, l.1239: the plan names one roll and its two ends, and no count of drums): of two drums
// that roll at once, the first to break ends the loop.
//
// The Moth's dust (SOUND.md l.897, B314: "A cloud of wing dust hangs in air") is no hazard and no mark: "The cloud
// never hurts and is never the danger colour" (game-plan/boss-cards/LA7-gloaming-glade.md l.137), so no hazard's end
// ever tells it (the second signs agent's mail of Dec 3, 2026, on B314, read from src/sim/boss/skylord-la7.ts). A
// cloud goes after `deathshead.cloud_life_s` (l.137) or when the Moth "fans the cloud away" (l.138, B317), and one
// hangs for each Dust Ball that burst.
// PICK (SOUND.md l.897 names the loop and no end; LA7-gloaming-glade.md l.137, l.138): the loop sounds from the first
// cloud that hangs to the last that goes, and its end is a moment of the boss's own, `cloudGone`, sent on the tick
// no cloud is left, by a life run out or by the fan. The name is the sound's, a short name as the contract's bossBeat
// has them (src/sim/contract/events.ts, V3), and no cue's id: no cue of the plan plays at a life run out.
const ENDED_BY: Readonly<Record<string, readonly string[]>> = { B358: ['B359', 'B666'], B314: ['cloudGone'] };

// SOUND.md l.1345, D061: "the vortex turns for as long as the Pharaoh lives". The maker does not know the lord's card
// name, so the line is any lord's death; one lord stands in a fight.
const WHILE_THE_LORD_LIVES: readonly string[] = ['D061'];

// SOUND.md l.720, B137: "the cut is the moment the loop stops, at the lock of the S1 tell (and of each lane of S4)".
const CUT_AT_LOCK: readonly string[] = ['B137'];

// The beat of the weapon that ends its loop: SOUND.md l.297, W023, "The glaive reaches the knight again and its flight
// ends"; l.326, W052, "The full circle is done and the beam ends".
const WEAPON_END: Readonly<Record<string, string>> = { W022: 'catch', W051: 'end' };
// SOUND.md l.332, W058: "While any pool is open": the loop ends with the last pool, not with each (l.333, W059).
const WEAPON_LAST: readonly string[] = ['W058'];

const isMusic = (cue: string): boolean => cue in musicList;

/** The screens at which a piece of music starts, with the cues that start there. */
function musicScreens(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const cue of Object.keys(pairing)) {
    if (!isMusic(cue)) continue;
    for (const line of pairing[cue]!) if (line.trigger === 'app.screen') out.set(line.key, [...(out.get(line.key) ?? []), cue]);
  }
  return out;
}

/** The ends that answer one start line of a loop. */
function endsOfLine(cue: string, start: Pair): Pair[] {
  const parts = start.key.split(KEY_JOIN);
  const first = parts[0]!;
  switch (start.trigger) {
    // The bed and the ground sound "from level start to level end" (l.1556 on); the land's music gives way to the
    // boss's at ring lock (l.1681: "except in a boss or lord fight").
    // A lord's ring is told by its own name (src/sound/signals.ts, the pick at ringLocked): the land's music ends at both.
    case 'runBegins.land': return isMusic(cue) ? [pair('ringLocked', ANY), pair('ringLocked.lord', ANY), RUN_ENDS] : [RUN_ENDS];
    case 'levelGoesOn.land': return [];
    // "While the rider is near the drawn prop" (l.1566).
    case 'scene.propInView': return [pair('scene.propOutOfView', start.key), RUN_ENDS];
    // "From ring lock to boss death" (l.1609, A054) and "to the death of a boss, Giant, Runner or Dread boss" (l.1689,
    // S018). PICK: a ring that ends without a death (a Runner escapes, a revive resets the fight) is told by
    // `ringFell`, asked of CONTRACT 3 (ask 5q).
    case 'ringLocked':
    case 'ringLocked.land': return [pair('bossKilled', ANY), pair('ringFell'), RUN_ENDS];
    // "From ring lock to the last hit on a lord" (l.1690).
    case 'ringLocked.lord': return [pair('lordKilled', start.key), RUN_ENDS];
    // "While a gold figure is counting" (l.1535); R018 sounds "as the counting stops".
    // HIS RULING (the lead's mail of Dec 5, 2026, 1:19 PM MT: "R017 ending at app.goldCount end OR app.chestShow
    // skip: YES"; game-plan addendum 030, rule 8, read by the cards' builder: a count cut by a Skip stops "with no
    // count, no R017 and no R018"): the count's own end fires R018, so a count that is cut needs an end of its own.
    // PICK (the cards' builder's mail of Dec 5, 2026, 1:20 PM MT: Reduce Motion turned on in mid count cuts the
    // count with no Skip, so no R004 and no R018; game-plan/SOUND.md l.1535, "While a gold figure is counting", names
    // no moment for it): a moment of the show that starts no cue, `cut`, sent by the show's sender. The data's view
    // holds the same third line (DV64 26e5bcf2). To undo: the third line, here and in the data's view.
    case 'app.goldCount': return [pair('app.goldCount', 'end'), pair('app.chestShow', 'skip'), pair('app.chestShow', 'cut')];
    // "while the body moves or rests" (the boss rows), "from its first visible entry until it falls or escapes"
    // (l.420): the last body of the kind is gone, by a kill or a removal.
    // PICK (SOUND.md l.416, E029, names six kinds of flier for one loop, each of its own land): the loop ends with the
    // last body of one kind, not of all its kinds; the kinds of one loop are each of another land (their ids say so).
    case 'enemySpawned.body': return [pair('lastGone.body', first), ...(cue in TAKEN_BY ? [pair('bossBeat', first, TAKEN_BY[cue]!)] : []), RUN_ENDS];
    // The horde (l.414): the last regular is gone.
    case 'enemySpawned.form': return [pair('lastGone.form', first), RUN_ENDS];
    // A boss's lasting thing ends at its hazard's end, named by its owner (rev 18, V7: `hazardEnded { attack, hit, id?,
    // body? }`), or at the moment that ends it (ENDED_BY); the lord's vortex turns "for as long as the Pharaoh lives"
    // (l.1345).
    case 'bossBeat': return [
      ...(cue in LASTS_AS ? [pair('hazardEnded.owner', first, kitCard(LASTS_AS[cue]!).name)] : []),
      ...(ENDED_BY[cue] ?? []).map((moment) => pair('bossBeat', first, moment)),
      ...(WHILE_THE_LORD_LIVES.includes(cue) ? [pair('lordKilled', ANY)] : []),
      pair('lastGone.body', first), RUN_ENDS,
    ];
    // The travel of a rolled thing, the march of a file: the attack's own end (asked of CONTRACT 3, ask 5n).
    case 'attackBeat': return [pair('attackBeat', first, parts[1]!, CUT_AT_LOCK.includes(cue) ? 'lock' : 'end'), pair('lastGone.body', first), RUN_ENDS];
    // A burrower under the ground comes up (the beats `under` and `surface` of rev 18, V2).
    // PICK (game-plan/sound/cues.tsv l.158, l.223 to l.225, E032 and E097 to E099: "A burrower travels under the
    // ground", one loop a kind of ground with `takes` 1; game-plan/SOUND.md l.419 names one burrower and no count):
    // of several bodies of one kind under the ground at once the loop sounds from the first of them under to the
    // last of them up, or gone while under, and no one body's coming up ends it while another is under (the
    // map's row O2680: an end at each body's own `surface` cut the loop under the others, 38 times on one ride of
    // LA2.5). The trigger `lastUp.body` is the sound's, told from the rules' events as `lastGone.body` is
    // (src/sound/signals.ts); the data's view holds the same line (the data agent's 1f14cfb3). To undo: this line
    // back to the body's own `surface`, here and in the data's view.
    case 'enemyBeat':
      if (parts[1] !== 'under') break;
      return [pair('lastUp.body', first), pair('lastGone.body', first), RUN_ENDS];
    // "it stops when input stops" (l.248).
    case 'riderMoved.mount': return [pair('riderMoved', 'stopped'), RUN_ENDS];
    // "All the time the weapon is carried" (l.282): until it evolves or is fused away.
    case 'weaponCarried': return [pair('weaponLaidDown', first), RUN_ENDS];
    case 'weaponFired':
      if (WEAPON_LAST.includes(cue)) return [pair('weaponFired.last', first), RUN_ENDS];
      if (cue in WEAPON_END) return [pair('weaponFired', first, WEAPON_END[cue]!), RUN_ENDS];
      // "While the mount travels" (l.365): the flame trail of a mutation's stage ends when the rider stops.
      if (parts[1] === 'fire') return [pair('riderMoved', 'stopped'), RUN_ENDS];
      break;
    default: break;
  }
  throw new Error(`The loop ${cue} starts by ${start.trigger} ${start.key}: the maker of the ends has no end for that start`);
}

/** The ends of a loop that a screen starts. */
function endsOfScreens(cue: string, own: readonly string[]): Pair[] {
  // A bed of a screen (l.1618 on) ends when another screen stands. `*` names its own screens too: a move that
  // both ends and starts a loop leaves it sounding (src/sound/count.ts, movesOf).
  if (!isMusic(cue)) return [pair('app.screen', ANY), RUN_BEGINS];
  // PICK (SOUND.md l.215: "Only the playing music track is held decoded"; l.1694: the menus' theme plays through
  // "every menu that has no track of its own"): a piece of music a screen starts ends at every screen where another
  // piece of music starts, and when a run begins.
  const others = [...musicScreens()].filter(([screen, cues]) => !own.includes(screen) && cues.some((other) => other !== cue)).map(([screen]) => screen);
  return [...others.map((screen) => pair('app.screen', screen)), RUN_BEGINS];
}

export interface MadeEnds {
  ends: Record<string, Pair[]>;
}

export function makeEnds(): MadeEnds {
  const ends: Record<string, Pair[]> = {};
  for (const cue of LOOP_CUES) {
    const starts = pairing[cue] ?? [];
    const out: Pair[] = [];
    const add = (line: Pair): void => {
      if (!out.some((had) => had.trigger === line.trigger && had.key === line.key)) out.push(line);
    };
    const screens = starts.filter((line) => line.trigger === 'app.screen').map((line) => line.key);
    if (screens.length > 0) for (const line of endsOfScreens(cue, screens)) add(line);
    for (const start of starts) if (start.trigger !== 'app.screen') for (const line of endsOfLine(cue, start)) add(line);
    // The run's end goes last, whatever the order of the starts.
    const last = out.filter((line) => line === RUN_ENDS || line === RUN_BEGINS);
    ends[cue] = [...out.filter((line) => !last.includes(line)), ...last];
  }
  return { ends };
}

/** The file's text: one loop a line. */
export function endsText(made: MadeEnds): string {
  const lines = Object.entries(made.ends).map(([cue, pairs]) => `  ${JSON.stringify(cue)}: ${JSON.stringify(pairs)}`);
  return `{\n${lines.join(',\n')}\n}\n`;
}
