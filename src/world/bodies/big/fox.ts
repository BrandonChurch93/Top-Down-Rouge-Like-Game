// The Fox Plunder-Rider, the Runner of Borderland Keep (game-plan/boss-cards/LA1-borderland-keep.md, the section
// Fox Plunder-Rider (Runner); the approved picture is EN5-3). His part is the knight's painter's
// (assets-src/body-la1-fox-plunder-rider/, FOX 7); this file is the laying, by the lead's word of Dec 5, 2026.
//
// TWO LAYERS AT THE RUN (the card, l.159: "Painted apart: the fox (rides on its own layer and twists round)"; the
// lead's ruling of 4:27 AM MT): the boar's eight keys of the gallop under, a rider key over them, set by the
// saddle of the boar's key (./saddles.json, made from the part's own layers.json). The rider's keys are his riding
// clip, his rest, and the tells, the strike and the recoveries of Caltrop Spill and Knife Flick: he plays them
// while the boar gallops on. EVERY OTHER CLIP IS ONE BAKED KEY, boar, fox and chest in one picture: the entry,
// Wheel and Gore (where the boar plants), Head Off, the opening pose, the flinch, the escape, the death.
// The big bodies' painter lays both (./painter.ts; BigPose.over).
//
// The item says (src/scenes/level/model.ts): `state`, the word of the role's bag (src/sim/boss/runner.ts,
// RunnerPhase: start, run, tell, strike, recovery, rest, opening, gate, gone, beat) or the fight's (entry);
// `stateSince`, `until`; `card`, the code of the card played while its tell, strike or recovery runs.
//
// THREE WORDS THE RULES DO NOT SAY YET (asked in one line for kit/REQUESTS.md, of the roles' builder). This
// painter keeps no memory, and the item says `opening` with no card both after Wheel and Gore and after a shy,
// and `rest` with no card after Caltrop Spill, whose strike and recovery the rules give no time ("Recovery:
// none; the run goes on"). So the card's keys of what FOLLOWS an attack are played on a word of their own:
//   `gored`    the opening that follows Wheel and Gore: its recovery's three keys, "into the opening pose";
//   `shied`    the opening of a shy: Head Off's four keys, "into the opening pose";
//   `spilled`  the rest that follows Caltrop Spill: its strike's key and its recovery's three, over the gallop.
// Until a word comes, an opening shows the opening pose from its first tick and a rest shows the rest: nothing
// false is shown, and eleven painted keys wait (tests/world/bodies/big/fox.test.ts names them).
import { runnerKit } from '../../../sim/boss/runner';
import { buildData } from '../../../sim/contract/data';
import { ticksOf } from '../../../sim/contract/ticks';
import type { WorldItem, WorldSink } from '../../../contracts/world';
// the bits from their own file, not through the world's door (the note at `../regular` below)
import { FLAG } from '../../sheets/words';
import type { Clip } from '../clip';
import { keyAt } from '../clip';
import { drawnLengthL, hitLookOf, reducedHitTint, stepHz } from '../plan';
// of the regular bodies' file the TYPE alone: that file opens the world's door as it loads, and the door reads
// this file's FOX_PART while it does (./index.ts), so a file that loaded this one first met the door half made
// (tests/world/bodies/big/big.test.ts, crank-over.test.ts). The shadow's frame is told by the painter.
import type { FrameBook } from '../regular';
import type { BigAttack, BigClips, BigMoment, BigPose } from './big';
import { BIG_SHARES, STRONGER_PICTURE, bigMomentOf, bigPoseAt, bigTell, blowMoment, even, holds, recoiled, walkKept, withoutHit } from './big';
import { cardAttack, need } from './cards';
import type { BigBody } from './painter';
import type { PartName } from './plan';
import { bigTimes, bossChargePoseRate, bossRunPoseRate, bossShadowShare, codeMotionOfBig, hitPulseRgb, landOf, partKeys } from './plan';
import saddlesJson from './saddles.json';
import { layShape } from './shape';
import { leanAt } from './way';

/** The part of assets-src/ that holds his keys. Its id, pack and form are the part's own (keys.json). */
export const FOX_PART = 'body-la1-fox-plunder-rider' satisfies PartName;

/** What saddles.json keeps of a part painted as a rider over a mount. */
export interface Saddles {
  /** The first word of every clip of the rider's layer, and the clip of the mount's run. */
  readonly rider: string;
  readonly mount: string;
  /** The riding clip's keys in the order they are played, one turn to a turn of the mount's loop. */
  readonly ride: readonly string[];
  /** How far the rider's layer is laid from the feet of each key of the mount, in L, above 0 down the screen. */
  readonly down: Readonly<Record<string, number>>;
  /**
   * The loose coins, where the part's painter cut them out of its keys (./saddles.mjs, coinsOf): `frame`, the one
   * coin's key; `at`, for each key that hangs coins, each coin's middle from the part's ground point, `[out, down]`
   * in L of the picture's own space, `out` above 0 toward the side the key faces, `down` above 0 down the screen.
   */
  readonly coins?: { readonly frame: string; readonly at: Readonly<Record<string, readonly (readonly number[])[]>> } | undefined;
}
export type SaddledPart = keyof typeof saddlesJson.parts;
export function saddlesOf(part: SaddledPart): Saddles {
  return saddlesJson.parts[part];
}

/** The words the Runner's bag gives its attacks, and each one's kit card (src/sim/boss/runner.ts). */
const CALTROP = 'caltrop';
const FLICK = 'flick';
const GORE = 'gore';
const CODES = { [CALTROP]: 'R1', [FLICK]: 'R2', [GORE]: 'R3' } as const;
/**
 * The cards he aims BEHIND him while the boar runs on (game-plan/boss-cards/LA1-borderland-keep.md l.170, Knife
 * Flick: "the fox twists round in the saddle", "Three Bolt lines backward"; l.172, the stronger form's Cart
 * Fishtail: "Cone behind the cart"; src/sim/boss/runner.ts, startFlick and startCart: the aim is at the rider
 * behind it, or straight behind, and "the run goes on"). In their tell and strike he is laid AWAY from his aim
 * (./big.ts, BigPose.away; ./painter.ts, drawnSide).
 * O1840 of work/OWED.md, READ AT PLAY on Dec 10, 2026 (land 1, level 6, rider all, seed 20261202, the wide
 * window, the first Knife Flick of the fight): the scene turns every body to its aim through a wind-up and its
 * strike, so the boar galloped backward for the whole tell and strike and the fox, painted twisted round, threw
 * away from the knight. His recovery is not among them: the scene's hold ends with the strike and the card has
 * him turn forward there.
 */
const BEHIND: readonly string[] = [CODES[FLICK], 'R4'];
/** The bag's words of the Runner's own phases (runner.ts, RunnerPhase), and the three asked for (the head of this file). */
const REST = 'rest';
const OPENING = 'opening';
const GATE = 'gate';
const GONE = 'gone';

// The escape removes the boss on the same tick he passes through the gate. GateLeavers
// carries his previous act across the threshold, so the leaving flag is the wave's cue.
export function foxMomentOf(item: WorldItem): BigMoment {
  const at = bigMomentOf(item, FLAG.open, FLAG.stunned);
  return (item.flags & FLAG.leaving) !== 0 ? { ...at, state: GONE } : at;
}
const GORED = 'gored';
const SHIED = 'shied';
const SPILLED = 'spilled';

/**
 * The share of an opening its lead-in may take. PICK, the code's own and no number of the game (the card orders
 * the keys "into the opening pose" and times none; ENEMIES-bosses.md, Opening: "one held pose for
 * `boss_opening_s`"): the first half, so that the held pose stands for the other half at the least. To undo:
 * another share here.
 */
const LEAD_SHARE = 1 / 2;
/** Longest holds in one breath of a held pose, as the opening breathes (./big.ts, HOLDS_A_BREATH: the code's own). */
const HOLDS_A_BREATH = 4;
const TURN = 2 * Math.PI;
/** The golden section: two bodies of neighbouring ids stand apart by it in a loop (./big.ts, the code's own). */
const APART_SHARE = (Math.sqrt(5) - 1) / 2;
const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), hi);
function phased(now: number, id: number, ticks: number): number {
  const own = ((id * APART_SHARE) % 1) * ticks;
  return (((now + own) % ticks) + ticks) % ticks;
}

/**
 * The Wheel and Gore's strike over its travel: the charge's one key, then the impact from the tick the lane's
 * leading edge is all that is left of it (the card: "travel pose, the charge; impact pose, the tusks at the
 * lane's leading edge"), as the Ogre's Charge ends (./ogre.ts, chargeStrike).
 */
function goreStrike(keys: number, travel: number, lengthL: number, edgeL: number): Clip {
  const run = Math.max(1, travel);
  if (keys !== 2 || !(lengthL > 0)) return even(keys, run);
  return { name: 'strike', starts: [0, clamp(run - Math.round((run * edgeL) / lengthL), 0, run)], ticks: run, loop: false };
}

/** A lead-in's keys over the first share of an opening of `open` ticks: even, the last standing to the share's end. */
function leadIn(keys: number, open: number): Clip {
  return even(keys, Math.max(1, open * LEAD_SHARE));
}

/** His body of a part: the clips of his poses on the times of the kit of his land, and the pose of a moment. */
export function foxBody(part: PartName = FOX_PART): BigBody {
  const keys = partKeys(part), id = keys.look, land = landOf(id);
  const saddles = saddlesOf(part as SaddledPart);
  const kit = runnerKit(buildData(), land), times = bigTimes(land), m = codeMotionOfBig();
  const n = (clip: string) => need(keys.clips, clip, part);
  const rider = saddles.rider, mount = saddles.mount;
  const card = (word: keyof typeof CODES, prefix: string, c: { name: string; tellS: number; recoveryS: number }, strikeS: number | null): BigAttack =>
    cardAttack(word, prefix, { name: c.name, code: CODES[word], tellS: c.tellS, strikeS, recoveryS: c.recoveryS }, n, times);
  const gore: BigAttack = {
    ...card(GORE, GORE, kit.gore, kit.gore.travelS),
    strike: goreStrike(n('gore-strike'), ticksOf(kit.gore.travelS), kit.gore.longL, kit.gore.leadingL),
  };
  const clips: BigClips = {
    entry: even(n('entry'), n('entry') * times.entryKey),
    // the boar's gallop at the Run's rate; in a burst the Sprint's (`sprint` below)
    move: even(n(mount), (n(mount) * stepHz()) / bossRunPoseRate(), true),
    // "Rest (while running): 1, the run cycle; 2, the fox glancing back; 3, the fox adjusting the chest": the
    // riding key and the rest's two, spread evenly over the land's rest (ENEMIES-bosses.md, Rest)
    rest: even(1 + n(`${rider}-rest`), times.rest),
    flinch: even(n('flinch'), times.flinch),
    openKeys: n('open'),
    deathKeys: n('death'),
    // the rider's two attacks are keys of his layer; Wheel and Gore is baked
    attacks: [card(CALTROP, `${rider}-caltrop`, kit.caltrop, null), card(FLICK, `${rider}-knife`, kit.flick, kit.flick.strikeS), gore],
    times,
    motion: m,
  };
  const sprint = even(n(mount), (n(mount) * stepHz()) / bossChargePoseRate(), true);
  const launchTicks = Math.ceil(stepHz() / bossChargePoseRate());
  const fast = (kit.runLs + kit.sprintLs) / 2;
  for (let k = 1; k <= n(mount); k++) if (saddles.down[`${mount}-${k}`] === undefined) throw new Error(`saddles.json names no saddle for ${mount}-${k} of ${part}`);
  for (const frame of saddles.ride) {
    const cut = frame.lastIndexOf('-'), nth = Number(frame.slice(cut + 1));
    if (!(nth >= 1 && nth <= n(frame.slice(0, cut)))) throw new Error(`The part ${part} holds no key ${frame}; the Fox's riding clip plays it`);
  }
  const escape = n('escape'), spill = n(`${rider}-caltrop-strike`) + n(`${rider}-caltrop-recovery`);
  const headOff = n('headoff'), goreBack = n('gore-recovery');
  const breath = HOLDS_A_BREATH * times.hold;
  const still = (t: number): number => m.squashShare * BIG_SHARES.breath * Math.sin((TURN * t) / breath);

  /**
   * The boar's key of the gallop at a moment, and the rider's key over it: `over` undefined is the riding clip,
   * a rider key for each half of the boar's loop (the part's `ridePlay`).
   * PICK (the eight keys hold the trunk's rise and fall as painted, FOX 3: the code adds no bob of its own, which
   * would fight the painted one): no squash; the lean of a walk (./big.ts, BIG_SHARES.walkLean).
   * THE LEAN GOES THE WAY HE RIDES (row O2633; ./way.ts; the lead's ruling gp173 of Dec 10, 2026): by the share
   * of his way that goes down the screen, so that riding up for the upper gate the boar lifts its head and
   * riding down it dips it; on a level ride and where the item says no way he rides upright. BEFORE he leaned
   * to the side he faced, whatever he climbed, and rode up the screen with the boar's head turned down it.
   */
  const riding = (at: BigMoment, now: number, clip: string, key: number, t: number, over?: string): BigPose => {
    const c = at.speed !== undefined && at.speed > fast ? sprint : clips.move;
    // held by the rules (./big.ts, holds) the gallop stands in its first key: it does not run on in place
    const u = holds(at) ? 0 : phased(now, at.id, c.ticks), under = keyAt(c, u);
    const ride = saddles.ride[clamp(Math.floor((u / c.ticks) * saddles.ride.length), 0, saddles.ride.length - 1)]!;
    const frame = `${mount}-${under + 1}`;
    return { frame, clip, key, t, squash: 0, tilt: LEAN * leanAt(at), alpha: 1, over: { frame: over ?? ride, dy: saddles.down[frame] ?? 0 } };
  };
  /** The most the ride leans: the walk's share of the tilt limit. */
  const LEAN = m.tiltRad * BIG_SHARES.walkLean;
  /** A ridden pose with a hit's recoil: thrown back no farther than the ride leans (./big.ts, walkKept). */
  const thrown = (p: BigPose, at: BigMoment, now: number): BigPose => walkKept(recoiled(clips, p, at, now), LEAN);

  /** A ridden pose of a card aimed behind him, in its tell and its strike: laid away from the aim (BEHIND above). */
  const back = (p: BigPose, at: BigMoment): BigPose =>
    (at.state === 'tell' || at.state === 'strike') && at.card !== undefined && BEHIND.includes(at.card) ? { ...p, away: true } : p;

  /** A baked key held: breathing, so that no picture stands frozen. */
  const held = (frame: string, clip: string, key: number, t: number): BigPose => ({ frame, clip, key, t, squash: still(t), tilt: 0, alpha: 1 });

  const living = (asked: BigMoment, when: number): BigPose => {
    // RULED Dec 6, 2026 (the lead, 7:48 AM MT; ./big.ts, `alive`): held by the rules he holds his key: no hit is
    // read (no flinch key, no recoil) and the rules' clocks are read at the whole tick (src/sim/boss/role.ts,
    // `held`: the state's first tick and its end move on by one each held tick, so they stand).
    const stands = holds(asked), at = stands ? withoutHit(asked) : asked, now = stands ? Math.floor(when) : when;
    const word = at.state, left = at.until !== undefined ? at.until - now : undefined;
    const since = at.stateSince !== undefined ? Math.max(now - at.stateSince, 0) : 0;
    // The entry, by the fight's own clock.
    if (word === 'entry') return bigPoseAt(clips, at, now);
    // An attack's own three phases, where the rules give them time.
    if ((word === 'tell' || word === 'strike' || word === 'recovery' || word === 'recover') && left !== undefined) {
      if (at.card === CODES[GORE] && word !== 'recovery' && word !== 'recover') return bigPoseAt(clips, at, now);
      const layered = (at.card === CODES[CALTROP] && word === 'tell') || at.card === CODES[FLICK];
      if (layered) {
        // the rider's key of the card's clip, by the card's own times; the boar gallops on under it
        const p = bigPoseAt(clips, withoutHit(at), now);
        return thrown(back(riding(at, now, p.clip, p.key, p.t, p.frame), at), at, now);
      }
      // R4: the gallop continues. The independently hitched cart plays the card (layRegalia).
      return thrown(back(riding(at, now, 'ride', 0, since), at), at, now);
    }
    // The opening, and its two lead-ins (the head of this file).
    if (word === OPENING || word === GORED || word === SHIED) {
      const lead = word === GORED ? goreBack : word === SHIED ? headOff : 0;
      if (lead > 0 && at.stateSince !== undefined && at.until !== undefined) {
        const c = leadIn(lead, at.until - at.stateSince), prefix = word === GORED ? 'gore-recovery' : 'headoff';
        if (since < c.ticks) {
          const key = keyAt(c, since);
          const pose = recoiled(clips, held(`${prefix}-${key + 1}`, prefix, key, since), at, now);
          // The third Head Off key already twists the snout across the chest.
          // Land the fourth and hold the opening facing back along the old trail.
          return word === SHIED && key === lead - 1 ? { ...pose, away: true } : pose;
        }
      }
      const opening = bigPoseAt(clips, { ...at, state: OPENING }, now);
      return word === SHIED ? { ...opening, away: true } : opening;
    }
    // THE ESCAPE (the card: "1, the fox points at the gate; 2, the boar's full Sprint; 3, through the gate, the
    // fox waving its tail"). Stretch out for one Sprint key, then cycle the legs for as long
    // as the ride takes. The wave cuts in even on a gate close enough to interrupt the launch.
    if (word === GATE) {
      if (at.stateSince !== undefined && since < times.hold) return recoiled(clips, held('escape-1', 'escape', 0, since), at, now);
      const launch = since - times.hold;
      if (launch >= 0 && launch < launchTicks) {
        const stretch = Math.sin(Math.PI * launch / launchTicks);
        return recoiled(clips, {
          ...held('escape-2', 'escape', 1, since),
          squash: -m.squashShare * BIG_SHARES.breath * stretch,
          tilt: LEAN * leanAt(at),
        }, at, now);
      }
      return thrown(riding(at, now, 'ride', 0, since), at, now);
    }
    if (word === GONE) return held(`escape-${escape}`, 'escape', escape - 1, since);
    // The rest that follows Caltrop Spill: the strike's key and the recovery's three, evenly over the rest.
    // PICK (game-plan/ENEMIES-bosses.md l.228: "A flinch never moves the body and never restarts, retargets or
    // delays a tell, a strike or a recovery"; ./big.ts, its own pick on that line: in a strike and a recovery
    // the key stays the clip's own and the hit shows as the code's recoil and the flash): these four are the
    // card's strike and recovery, so a hit recoils them and the flinch's keys do not take their place. SEEN AT
    // PLAY, Dec 6, 2026 (LA1.6, rider all, seed 20261202, the wide window): with the flinch laid first, the hits
    // of one rest left the strike's key in no step of it. To undo: this block below the flinch's.
    if (word === SPILLED && at.stateSince !== undefined && at.until !== undefined && at.until > at.stateSince) {
      const c = even(spill, at.until - at.stateSince), key = keyAt(c, clamp(since, 0, c.ticks)), strikes = n(`${rider}-caltrop-strike`);
      const frame = key < strikes ? `${rider}-caltrop-strike-${key + 1}` : `${rider}-caltrop-recovery-${key - strikes + 1}`;
      return thrown(riding(at, now, key < strikes ? `${rider}-caltrop-strike` : `${rider}-caltrop-recovery`, key < strikes ? key : key - strikes, since, frame), at, now);
    }
    // The flinch's three baked keys (the boar thrown up), only where he STANDS (./big.ts: never over a tell, a
    // strike, a recovery, the opening or the entry). RULED Dec 6, 2026 (the lead, 4:58 AM MT; working, a
    // rendering choice, no step of the game moved): "where he RIDES (the run, and a rest ridden at the gallop) a
    // hit recoils the rider's key as on spilled and the boar's gallop keys go on; the flinch's three baked keys
    // (the boar thrown up) play only where he STANDS." Why, in the lead's words: the boar is thrown up while the
    // body goes on at the gallop's speed, and each further hit lays the keys again, so under the knight's steady
    // hits the gallop would be lost for most of the run. PICK (src/contracts/world.ts, `speed`: "how fast the
    // rules move it, in L a second; 0 where it stands"): he rides where the item's speed is above 0; an item
    // that says no speed stands (the dev page's stills of the three keys say none). To undo: `rides` false.
    const rides = at.speed !== undefined && at.speed > 0;
    const start = at.flinchAt ?? at.hitAt;
    if (!rides && start !== undefined && now - start >= 0 && now - start < clips.flinch.ticks) {
      const t = now - start, key = keyAt(clips.flinch, t);
      return { frame: `flinch-${key + 1}`, clip: 'flinch', key, t, squash: 0, tilt: 0, alpha: 1 };
    }
    // The rest while running: the riding key, the glance back, the chest; a hit recoils it.
    if ((word === REST || word === SPILLED) && left !== undefined) {
      const c = clips.rest, t = (((c.ticks - left) % c.ticks) + c.ticks) % c.ticks, key = keyAt(c, t);
      return thrown(riding(at, now, REST, key, t, key === 0 ? undefined : `${rider}-rest-${key}`), at, now);
    }
    // The run (the bag's `run` and `start`, a beat, and a moment that says no state): the riding clip; a hit recoils it.
    return thrown(riding(at, now, 'ride', 0, since), at, now);
  };

  const poseAt = (item: BigMoment, now: number): BigPose => {
    // no entry is played twice: the fight's own word says the entry, so the tick he came on screen is left out
    const at = { ...item, since: undefined };
    if (at.deadAt === undefined) return living(at, now);
    const t = Math.max(now - at.deadAt, 0);
    // the hitstop: the picture of the tick he died (./big.ts, bigPoseAt). KILLED IN HIS OPENING the dead item keeps
    // the scene's bit `open` and says no state (src/scenes/level/model.ts, layDead): `living` reads the opening by
    // its word, so the word is said for it here; without it a body that stands and was hit showed the flinch's
    // first key, the boar thrown up, for the freeze (the lead's ruling of Dec 8, 2026, 3:41 AM MT: "The Fox
    // Plunder-Rider, whose own code in fox.ts keeps flinch-1: mended in the same sha, YES").
    // KILLED IN A CARD, where the dead item says the word its living item last said (./big.ts, blowMoment): the
    // freeze holds the pose of that card. And KILLED IN THE TELL OR THE STRIKE OF A CARD AIMED BEHIND HIM (BEHIND
    // above; the lead's row to the contract builder of Dec 10, 2026, 2:38 AM MT: "the least word that lets a
    // painter keep the side he drew at the blow") he is laid away from his aim through the freeze AND the fall.
    // PICK, mine (no line of the plan names the side of a fall): the blow turns no body. To undo: `back` off the
    // fall's pose.
    const blow = blowMoment(at), died = { ...blow, state: blow.state ?? (at.open ? OPENING : undefined) };
    if (t < times.deathHitstop) return { ...living(died, at.deadAt), clip: 'hitstop', t };
    return back(bigPoseAt(clips, at, now), died);
  };
  // his death's last key (game-plan/boss-cards/LA1-borderland-keep.md l.165): "a short spray and a ring of coins, fading";
  // the ring is his own layer's (layRing below), the spray the effects painter's, called by the big bodies' painter
  const cartTell = bigTell(kit.cart.tellS, ticksOf(kit.cart.tellS), SWERVE.length, times);
  return { id, part, clips, radiusL: kit.bodyR, shadowShare: bossShadowShare(), poseAt, behind: coinsBehind(part, clips.deathKeys, cartTell), spray: true };
}

/** The colour a picture is laid in where nothing tints it. */
const WHITE = 0xffffff;
/** The clip a falling body's pose names (./big.ts, bigPoseAt): the freeze of the blow names another. */
const DEATH = 'death';

/**
 * HIS LOOSE COINS, ONE SMALL LAYER BEHIND THE CHEST (O1497 of work/OWED.md; the card, l.160: "Painted apart: ...
 * the chest and its spill"; l.162: "Small motion: cloak and tail streaming, coins bouncing"). His part's painter
 * cut the loose coins out of the keys and left ONE coin, with its edge, and for each key the places its coins
 * hung at as painted (the part's keys/index.json; ./saddles.json, `coins`, made by ./saddles.mjs). What the big
 * bodies' painter lays behind his body (./painter.ts, `behind`): the one coin at each place of the key shown,
 * hung by the coin's own anchor, the middle of its paint.
 *   WHOSE KEY: the rider's, where two layers are laid (`pose.over`): his coins ride with him, moved down with the
 *   saddle as his key is; else the one baked key's. The place is from the feet, so it is stretched by the key's
 *   squash and leaned about the feet with the key, and the coin's own picture is stretched and turned as the key
 *   is: a coin lies where the key's painting had it, as if it were still paint of the key.
 *   THE SIDE: the body's as drawn (the painter hands the item on the side it is laid to, ./painter.ts, drawnSide),
 *   so the coins stay behind the chest where he is laid away from his aim.
 *   THROUGH AN EASE out of a key (BigPose.ease) the key before keeps its coins at the share the pose's own key has
 *   not yet grown to, and the pose's key hangs its own at the grown share: the coins change as the keys do.
 *   A HIT: each coin wears its own shape in the body's colour of the hit, at the body's strength of it, as the
 *   coins did when they were paint of the key (./painter.ts, the hit); under the player's `flashing` reduced the
 *   bodies' tint for the tint's own time, under off nothing.
 *   A KEY THAT KEEPS ITS PAINTED SPRAY names no place and hangs none; the last key of the death names none and
 *   lays the ring of his death (layRing below).
 *   A PACK THAT HOLDS NO COIN (the game's until the sheets' builder packs the part anew) hangs none: nothing else
 *   of the body's picture moves.
 * PICKS, mine by RULE 24 (no line of the plan says how a coin of the layer moves; the card asks "coins bouncing"
 * of the painted keys, and the keys' places are that bounce, key by key): the code adds NO motion of its own to a
 * coin, so the layer is the same under Reduce Motion, where "Body keys ... still play" (game-plan/
 * ENEMIES-animation.md l.102). NAMED, not cured here (the knight's painter's own fresh eye): the count of coins
 * changes key to key, so a coin appears or goes at a key's change, as the painted coins did; the one coin is
 * smaller than the coins the baked keys had painted. To undo: `behind` off the body foxBody returns.
 */
function layCoins(part: PartName, coins: NonNullable<Saddles['coins']>, last: string, shadow: string, frames: FrameBook, item: WorldItem, sink: WorldSink, pose: BigPose, scale: number, alpha: number): void {
  const name = `${part}/${coins.frame}`, f = frames(name);
  if (!f) return;
  // the fall's last key, by the pose (a painter told its moment by another than the item says the death there alone)
  if (pose.clip === DEATH && pose.frame === last) { layRing(part, coins.frame, shadow, frames, item, sink, pose, scale, alpha); return; }
  const edgeName = `${part}/edge-${coins.frame}`, edge = frames(edgeName);
  const hit = (item.flags & FLAG.flash) !== 0 ? hitLookOf(sink.flashing) : undefined;
  const tint = reducedHitTint(), now = sink.now ?? 0;
  const shown = hit === 'white' || (hit === 'tint' && (item.hitAt === undefined || now - item.hitAt < tint.ticks));
  const hang = (key: string, dy: number, squash: number, tilt: number, strength: number): void => {
    const places = coins.at[key];
    if (places === undefined || !(strength > 0)) return;
    const tall = 1 + squash, rot = tilt * item.facing;
    for (const [outL, downL] of places) {
      const out = (outL ?? 0) * scale * item.facing, up = -((downL ?? 0) + dy) * scale * tall;
      const x = item.x + out * Math.cos(rot) + up * Math.sin(rot), y = item.y + out * Math.sin(rot) - up * Math.cos(rot);
      sink.picture(name, x, y, f.wL * scale * item.facing, f.hL * scale * tall, rot, WHITE, strength, f.ax, f.ay);
      if (edge) sink.picture(edgeName, x, y, edge.wL * scale * item.facing, edge.hL * scale * tall, rot, WHITE, strength, edge.ax, edge.ay);
      if (shown) layShape(sink, frames, part, coins.frame, f, (p) => [p.wL * scale * item.facing, p.hL * scale * tall], x, y, rot, hit === 'tint' ? tint.rgb : hitPulseRgb(), hit === 'tint' ? strength * tint.alpha : strength);
    }
  };
  const ease = pose.ease, under = ease ? frames(`${part}/${ease.frame}`) : undefined;
  if (ease && under) hang(ease.frame, 0, ease.squash, ease.tilt, alpha * (1 - ease.grown));
  hang(pose.over?.frame ?? pose.frame, pose.over?.dy ?? 0, pose.squash, pose.tilt, ease && under ? alpha * ease.grown : alpha);
}

/**
 * THE RING OF COINS OF HIS DEATH'S LAST KEY (O2607 of work/OWED.md; the card, l.165: "Death: ... 3, the chest
 * bursts open; 4, a short spray and a ring of coins, fading"). The last key is painted as the still wreck alone
 * (the part's keys/index.json: its loose paint taken out), so the ring is laid here of the one coin: `coins` of
 * them evenly round the turn, on an oval about the wreck's middle on the ground, one coin's width clear of the
 * wreck's sides (the key's own box, as the book answers it) and as flat as the bodies' shadow lies (the shared
 * shadow's own frame: the game's picture of a round patch of ground), each nearer or farther by a share of
 * `sway` so that no ruler shows. Behind the wreck: the far coins lie hidden by it. Each at the wreck's own
 * strength, so the ring fades with the key (./big.ts, deathStrength).
 * PICKS, mine by RULE 24 where the plan is silent, the code's own and no number of the game: the count; the
 * sway; the oval's size by the wreck's box. STILL: no coin moves, so the ring is the same under Reduce Motion.
 * NOT LAID HERE: the card's "short spray" of the same key. It is the effects painter's (the lead's word of
 * Dec 10, 2026, 5:43 AM MT) and the big bodies' painter calls it over the wreck (./painter.ts, deathSprayOf).
 * A LOOK NOT YET SEEN BY BRANDON: working, and named so in the report.
 * To undo: the ring's line off layCoins; the last key then lays none.
 */
export const FOX_RING = { coins: 8, sway: 1 / 4 } as const;
function layRing(part: PartName, coin: string, shadowFrame: string, frames: FrameBook, item: WorldItem, sink: WorldSink, pose: BigPose, scale: number, alpha: number): void {
  const f = frames(`${part}/${coin}`), wreck = frames(`${part}/${pose.frame}`), shadow = frames(shadowFrame);
  if (!f || !wreck || !shadow || !(shadow.wL > 0) || !(alpha > 0)) return;
  const edgeName = `${part}/edge-${coin}`, edge = frames(edgeName);
  const w = wreck.wL * scale, cx = item.x + (1 / 2 - wreck.ax) * w * item.facing;
  const rx = w / 2 + f.wL * scale, ry = (rx * shadow.hL) / shadow.wL;
  for (let k = 0; k < FOX_RING.coins; k++) {
    const turn = (TURN * (k + 1 / 2)) / FOX_RING.coins, far = 1 + FOX_RING.sway * (((k * APART_SHARE) % 1) - 1 / 2);
    const x = cx + rx * far * Math.cos(turn) * item.facing, y = item.y + ry * far * Math.sin(turn);
    sink.picture(`${part}/${coin}`, x, y, f.wL * scale * item.facing, f.hL * scale, 0, WHITE, alpha, f.ax, f.ay);
    if (edge) sink.picture(edgeName, x, y, edge.wL * scale * item.facing, edge.hL * scale, 0, WHITE, alpha, edge.ax, edge.ay);
  }
}

/**
 * What his body holds behind it (./painter.ts, BigBody.behind): his loose coins, hung where his key names them, by
 * the big bodies' own painter wherever it paints him. A part that names no coin holds nothing.
 * The game's line of him (./index.ts) is not touched: it asks the big bodies' painter for his body, as before.
 */
function coinsBehind(part: PartName, deathKeys: number, cartTell: Clip): BigBody['behind'] {
  const coins = saddlesOf(part as SaddledPart).coins;
  if (coins === undefined) return undefined;
  const last = `death-${deathKeys}`;
  return (frames, shadow) => (item, sink, pose, scale, alpha) => {
    if (part === FOX_PART && item.picture === STRONGER_PICTURE) layRegalia(frames, item, sink, pose, scale, alpha, cartTell);
    layCoins(part, coins, last, shadow, frames, item, sink, pose, scale, alpha);
  };
}

// EN10-3 take 2. Pins at the base of the crown, measured from the feet in the original
// 521px Fox key space, not world units. It sits behind the ears; the rider layer's pin
// rides the same saddle. From death-2 he has tumbled off and the crown is loose in the spill.
const CROWN: Readonly<Record<string, readonly [number,number]>> = {
  'death-1':[97,-401],
  'entry-1':[93,-372], 'entry-2':[50,-392], 'entry-3':[1,-472], 'entry-4':[77,-396],
  'escape-1':[48,-529], 'escape-2':[87,-337], 'escape-3':[-1,-430],
  'flinch-1':[95,-391], 'flinch-2':[72,-388], 'flinch-3':[12,-481],
  'gore-recovery-1':[34,-427], 'gore-recovery-2':[45,-483], 'gore-recovery-3':[41,-446],
  'gore-strike-1':[96,-284], 'gore-strike-2':[64,-485],
  'gore-tell-1':[-20,-439], 'gore-tell-2':[72,-372], 'gore-tell-3':[74,-300],
  'headoff-1':[-81,-536], 'headoff-2':[-83,-538], 'headoff-3':[48,-481], 'headoff-4':[24,-537],
  'open-1':[3,-447], 'open-2':[-16,-447],
  'rider-caltrop-recovery-1':[43,-465], 'rider-caltrop-recovery-2':[53,-491], 'rider-caltrop-recovery-3':[57,-452],
  'rider-caltrop-strike-1':[49,-478], 'rider-caltrop-tell-1':[43,-460], 'rider-caltrop-tell-2':[55,-450], 'rider-caltrop-tell-3':[38,-484],
  'rider-knife-recovery-1':[28,-462], 'rider-knife-recovery-2':[35,-447], 'rider-knife-recovery-3':[63,-425],
  'rider-knife-strike-1':[36,-453], 'rider-knife-tell-1':[28,-496], 'rider-knife-tell-2':[-36,-470], 'rider-knife-tell-3':[-36,-465],
  'rider-rest-1':[34,-489], 'rider-rest-2':[64,-457], 'rider-ride-1':[48,-469], 'rider-ride-2':[55,-469],
};

// Hitch (x,y) in key pixels and share of the tilt limit. The swing never moves the
// world body or its cone. LR79: extra tell time holds the final swerving pose.
type Hitch = readonly [number,number,number];
const RUN_CART: Hitch = [-153,-158,0];
const SWERVE: readonly Hitch[] = [[-150,-163,0.25],[-165,-180,0.6],[-179,-203,1]];
const SWEEP: readonly Hitch[] = [[-176,-165,-1]];
const RIGHT: readonly Hitch[] = [[-168,-171,0.65],[-156,-149,-0.25],RUN_CART];
function hitchAt(item: WorldItem, now: number, cartTell: Clip): Hitch {
  if (item.card !== 'R4' || item.stateSince === undefined || item.until === undefined) return RUN_CART;
  const word = item.deadAt === undefined ? item.state : item.diedIn;
  const keys = word === 'tell' ? SWERVE : word === 'strike' ? SWEEP :
    word === 'recovery' || word === 'recover' ? RIGHT : undefined;
  if (!keys || item.until <= item.stateSince) return RUN_CART;
  const elapsed = Math.floor(item.deadAt ?? now) - item.stateSince;
  const index = word === 'tell' ? keyAt(cartTell, elapsed) : Math.floor(elapsed * keys.length / (item.until - item.stateSince));
  return keys[clamp(index,0,keys.length-1)]!;
}

function layRegalia(frames: FrameBook, item: WorldItem, sink: WorldSink, pose: BigPose, scale: number, alpha: number, cartTell: Clip): void {
  const unit = drawnLengthL('Boss') / 521, side = item.facing;
  const now = sink.now ?? 0;
  const hit = (item.flags & FLAG.flash) !== 0 ? hitLookOf(sink.flashing) : undefined;
  const tint = reducedHitTint();
  const lay = (key: string, x: number, y: number, rot: number, tall: number) => {
    const frame = frames(`${FOX_PART}/${key}`), rim = frames(`${FOX_PART}/edge-${key}`);
    if (!frame || !rim) return;
    sink.picture(`${FOX_PART}/${key}`, x, y, frame.wL*scale*side, frame.hL*scale*tall, rot, WHITE, alpha, frame.ax, frame.ay);
    sink.picture(`${FOX_PART}/edge-${key}`, x, y, rim.wL*scale*side, rim.hL*scale*tall, rot, WHITE, alpha, rim.ax, rim.ay);
    if (hit === 'white' || (hit === 'tint' && (item.hitAt === undefined || now - item.hitAt < tint.ticks))) {
      layShape(sink, frames, FOX_PART, key, frame, p => [p.wL*scale*side,p.hL*scale*tall], x, y, rot,
        hit === 'tint' ? tint.rgb : hitPulseRgb(), hit === 'tint' ? alpha*tint.alpha : alpha);
    }
  };
  // In death-3 the baked chest bursts; no second intact cart behind the wreck.
  if (pose.clip === DEATH && pose.key >= 2) return;
  const [cx,cy,turn] = pose.clip === DEATH ? RUN_CART : hitchAt(item,now,cartTell);
  lay('cart-1',item.x+cx*unit*side*scale,item.y+cy*unit*scale,turn*side*codeMotionOfBig().tiltRad,1);
  const pin = CROWN[pose.over?.frame ?? pose.frame];
  if (!pin) return;
  const tall = 1 + pose.squash, rot = pose.tilt*side;
  const x = pin[0]*unit*scale*side, y = (pin[1]*unit+(pose.over?.dy ?? 0))*scale*tall;
  lay('crown-1',item.x+x*Math.cos(rot)-y*Math.sin(rot),item.y+x*Math.sin(rot)+y*Math.cos(rot),rot,tall);
}

/**
 * How far the rider's layer is ever laid above its painted place, in L: the highest saddle of the mount's keys.
 * The body's one top adds it to the highest key (./index.ts).
 */
export function saddleRiseL(part: SaddledPart): number {
  let up = 0;
  for (const down of Object.values(saddlesOf(part).down)) up = Math.max(up, -down);
  return up;
}
