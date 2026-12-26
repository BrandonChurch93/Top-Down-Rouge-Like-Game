// The beats of a middle boss's attacks, the ends of its marks and its own moments, said as the contract's
// events (contract 3: V1 and V6, `attackBeat`; V2 and V7, `hazardEnded`; V3, `bossBeat`;
// src/sim/contract/events.ts; README l.420 to l.422 and l.457 name the boss as their sender). This file is
// the ONE sender of the three for a giant, the Breaker and the five roles: no card, role or signature file
// emits one itself (tests/sim/boss/beats.test.ts reads every file of the folder for it). The lords have
// their own (lords/beats.ts, lords/frame.ts), which this file does not touch.
//
// THE SEAM (the lead's YES of Dec 3, 2026, 12:58 PM MT to the mail of 12:54 PM MT):
//  1. A kit card's beats, BY LOOKING. The frame (index.ts) calls `sayMarks` and `sayAct` round the module's
//     three steps (move, damage, rest). A mark is a hazard of owner 'boss':
//       - one that stands now and did not at the last look says its 'tell', or its 'strike' when it was laid
//         live; its 'preview' in the tell's place while its mark is a preview (types.ts, HazardMark.preview);
//       - one that stood as a preview and stands in its tell with the key cleared says its 'tell';
//       - one that stood as a tell and stands live says its 'strike', on the tick it goes live, hit or miss;
//       - one that stood and stands no more says `hazardEnded`.
//     `attack` is Hazard.attack: a card owes only to lay its hazards with the kit's own name of the card (the
//     data's sound keys are keyed by it: 'Breaker Charge', 'Swoop', never the land's name of it) and with
//     `card`, its code. A card's 'recovery', and the 'tell' and 'strike' of a card the data says lays no mark
//     (attack-cards.json, `lays: false`: the Warlord's W1 and W2), are read off what the body plays
//     (Enemy.act as the frame writes it): `hazard` -1, `pos` the body's.
//  2. A signature's beats: the same looking, where its hazard carries the signature's name. A beat of a
//     signature that lays no hazard is said by the signature's own file through `sayBeat`.
//  3. A moment that is no attack's beat (`bossBeat`): `sayMoment`, called where the moment happens by the
//     file that owns it. `moment` is the cue's id of the plan's sound list, or the short name the data keys
//     it by; it is sent only where the data pairs it with that body, so a cue of a family named at one
//     place sounds for the bodies that have it and for no other.
//
// THE MEMORY is in the fight's own bag (`BeatsOwn`, plain values, so a checkpoint holds it): what stood at
// the last look, and how far the attack under way has been said. The looks before a step find what another
// module's step did since (the rider's step 10 spends a hazard that landed; the sweep takes a spent one
// out); the looks after it, what the boss did.
//
// `hit` of `hazardEnded`: true where the mark was spent by a step that is not the boss's, found at the next
// look (a tick after the hit: the rider's step 10 runs after this module's step 6); false where the boss
// ended it, and at a Rise again.
// PICK (ENEMIES-bosses.md l.196 "every tell and strike of its own is spent" at a Rise again; the event has
// one `hit`): at a Rise again every mark ends as not hit, the one that felled him too, as the lords say it
// (lords/beats.ts): `riderHit` has said the blow. To undo: `sayMarks(..., true)` in the frame's `rest`.
// PICK (events.ts l.123 "one event a hazard"; a staying mark that hit and stands on is ended by the boss
// later): such a mark ends as not hit; `riderHit` names the hazard that landed. To undo: keep the ids of
// the hazards a `riderHit` named and say `hit` by them.
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, attackCards, kitCards, soundEnds, soundTriggerLines, soundTriggers } from '../../data/index';
import { wholeOf } from '../contract/index';
import type { AttackBeat, Ctx, DamageClass, DataId, Hazard, State, Tick, Vec } from '../contract/index';
import { placeOf } from './lords/beats';

/** A mark at one look: its hazard's id, the name it carries, and how it stood. */
export type StoodMark = {
  id: number;
  attack: string;
  phase: 'tell' | 'live';
  /** True while the hazard's mark is a preview (types.ts, HazardMark.preview). */
  preview: boolean;
};

/** The fight's memory of what it has said (the head of this file). A type, not an interface: it lies in the fight's bag of plain values. */
export type BeatsOwn = {
  /** The fight's body, kept so that the ends of its marks are said under it after it is gone; null before it enters. */
  who: { id: number; body: DataId } | null;
  /** The marks that stood at the last look, in the order of the state's list. */
  marks: StoodMark[];
  /** The code of the card whose attack was last under way; '' before the first. */
  card: string;
  /** Whether that attack's 'tell' and 'strike' are said (a card that lays no mark) and its 'recovery'. */
  told: boolean;
  struck: boolean;
  recovered: boolean;
  /** The name and the class of the mark last said, for the class of its card's 'recovery'. */
  last: { attack: string; class: DamageClass | 'none' } | null;
  /**
   * The id of the copy a land's rule laid for the fight's body, while it stands (index.ts, sayCopy): kept so
   * that its end is said once. Absent where none stands, and for a body the data pairs no fading with.
   */
  copy?: number;
  /**
   * Set once the cuffs of a giant have clinked in the rest now running (index.ts, sayTrot); absent outside a
   * rest, before the clink, and for a body the data pairs no such clank with.
   */
  clinked?: true;
};

export function beatsBegin(): BeatsOwn {
  return { who: null, marks: [], card: '', told: false, struck: false, recovered: false, last: null };
}

/** What the fight's body plays on this tick, as the frame wrote it into Enemy.act; `attack` is the kit's own name of the card. */
export interface Playing {
  state: 'move' | 'tell' | 'strike' | 'recover';
  /** The card's code, '' in a phase of no attack and in a signature's own beat. */
  card: string;
  attack: string;
  /** The tick the phase ends: a tell's is the tick its strike begins. */
  until: Tick;
  /**
   * True where a signature's beat plays in this card's place (beat.ts, Beat.instead): the beat's marks carry
   * the beat's own name, so the card's tell and strike are said off the act, as a card's that lays no mark.
   */
  standIn?: boolean;
}

/** The codes of the kit cards that lay no mark (attack-cards.json: every row of a boss's table that plays the card says `lays: false`). */
const BARE: ReadonlySet<string> = /* @__PURE__ */ (() => {
  const lays = new Map<string, boolean>();
  for (const b of attackCards.bosses) for (const a of b.attacks) if (a.kitCard !== undefined) lays.set(a.kitCard, (lays.get(a.kitCard) ?? false) || a.lays);
  const out = new Set<string>();
  for (const [code, any] of lays) if (!any) out.add(code);
  return out;
})();

/**
 * The bodies and moments the data pairs under `bossBeat`, as the data joins them: the lines that start a cue
 * (soundTriggers) and the lines that end a loop (soundEnds: a moment may only end one, as the moth's cloud
 * that is gone ends its loop, and starts nothing).
 */
const MOMENTS: ReadonlySet<string> = /* @__PURE__ */ (() => {
  const out = new Set<string>();
  for (const lines of Object.values(soundTriggers.cues)) for (const l of lines) if (l.trigger === 'bossBeat') out.add(l.key);
  for (const lines of Object.values(soundEnds.ends)) for (const l of lines) if (l.trigger === 'bossBeat') out.add(l.key);
  return out;
})();

/**
 * The bodies, cards and beats the data pairs under `attackBeat`, as the data joins them (body, the kit's own
 * name of the card, the beat): the lines that start a cue and the lines that end a loop.
 */
const BEATS: ReadonlySet<string> = /* @__PURE__ */ (() => {
  const out = new Set<string>();
  for (const lines of Object.values(soundTriggers.cues)) for (const l of lines) if (l.trigger === 'attackBeat') out.add(l.key);
  for (const lines of Object.values(soundEnds.ends)) for (const l of lines) if (l.trigger === 'attackBeat') out.add(l.key);
  return out;
})();

/**
 * Whether the data keys a line to this beat of this card for this body: by the body or by every body, by
 * the card or by every card (the data's word for any in a part of a key). `attack` is the kit's own name of
 * the card, as Hazard.attack carries it.
 */
export function keyedBeat(body: DataId, attack: string, beat: AttackBeat): boolean {
  for (const who of [body, SOUND_KEY_ANY]) {
    for (const what of [attack, SOUND_KEY_ANY]) if (BEATS.has(who + SOUND_KEY_JOIN + what + SOUND_KEY_JOIN + beat)) return true;
  }
  return false;
}

/** The kit's own name of a card by its code; '' where the code is no kit card's (a giant's inherited move: the frame names it). */
export function kitNameOf(code: string): string {
  return (kitCards as Record<string, { name: string } | undefined>)[code]?.name ?? '';
}

/** The code of the kit card of this name; '' where no kit card carries it. */
export function kitCodeOf(name: string): string {
  for (const [code, card] of Object.entries(kitCards as Record<string, { name: string }>)) if (card.name === name) return code;
  return '';
}

/** Whether the data says a card of this code lays no mark: its tell and strike are said off the body's act. */
export function laysNoMark(code: string): boolean {
  return BARE.has(code);
}

/** The class an event says of a mark: the hit's class, 'none' for a mark that hurts nothing (events.ts l.127 to l.130). */
function classOf(h: Hazard): DamageClass | 'none' {
  return h.effect === undefined ? h.class : 'none';
}

/**
 * One beat that lays no hazard with it (`hazard: -1`), at the place given. For the frame's own use and for a
 * signature's file whose beat has no hazard; a beat of a hazard is never said here (the looking says it).
 */
export function sayBeat(ctx: Ctx, body: { id: number; body: DataId }, attack: string, cls: DamageClass | 'none', beat: AttackBeat, pos: Vec, liveAt?: Tick): void {
  ctx.emit({
    type: 'attackBeat', id: body.id, hazard: -1, body: body.body, attack, class: cls, beat, pos: { x: pos.x, y: pos.y },
    ...(liveAt === undefined ? {} : { liveAt }),
  });
}

/**
 * A beat that is sent only where a cue needs it (events.ts l.14: "'lock' and 'end' are sent only by a card
 * whose cue needs them"): said as sayBeat says it where the data keys a line to this body, card and beat
 * (keyedBeat), and not at all where it does not. Says whether it was sent. The ONE place a role's file asks
 * the data for a beat of its own; the beats of a hazard the looking says are not said here.
 */
export function sayKeyedBeat(ctx: Ctx, body: { id: number; body: DataId }, attack: string, cls: DamageClass | 'none', beat: AttackBeat, pos: Vec, liveAt?: Tick): boolean {
  if (!keyedBeat(body.body, attack, beat)) return false;
  sayBeat(ctx, body, attack, cls, beat, pos, liveAt);
  return true;
}

/** Whether the data pairs a moment with this body, or with every body: what `sayMoment` sends by. For a file that keeps a memory for a moment and would keep none for a body that never says it. */
export function keyedMoment(body: DataId, moment: string): boolean {
  return MOMENTS.has(body + SOUND_KEY_JOIN + moment) || MOMENTS.has(SOUND_KEY_ANY + SOUND_KEY_JOIN + moment);
}

/**
 * A moment of the boss that no attack's beat carries. Each word is a cue's id of the plan's sound list (or
 * the short name the data keys the moment by); it is sent where the data pairs it with this body, or with
 * every body, and nowhere else. A cue is named at ONE place of the folder (beats.test.ts holds it).
 */
export function sayMoment(ctx: Ctx, body: { id: number; body: DataId }, ...moments: readonly string[]): void {
  for (const moment of moments) {
    if (!keyedMoment(body.body, moment)) continue;
    ctx.emit({ type: 'bossBeat', id: body.id, body: body.body, moment });
  }
}

/**
 * The loose chain worn on a body (game-plan/sound/cues.tsv, B429, the family chain_body: "the body coils,
 * steps or flies"; game-plan/SOUND.md l.1947: the Ogre's chain rattle, the Gargoyle Hound's chain clatter,
 * the Iron Juggernaut's waist chain, the Ember Wyrm's collar chains). The family's bodies are played by
 * more than one file (the frame plays a Breaker's and a giant's, skylord-la6.ts the Ember Wyrm's), so the
 * moment is named here, at one place, and each file calls this where its body coils, steps or flies (the
 * lead's ruling of Dec 4, 2026, 8:58 PM MT). Said for a body the data keys the cue to, for no other.
 */
export function sayChain(ctx: Ctx, body: { id: number; body: DataId }): void {
  sayMoment(ctx, body, 'B429');
}

/**
 * The word of Hazard.own by which a file says that a hazard is a further piece of ONE mark it laid as
 * several hazards (a bent line laid as straight capsules: the Lantern Courtier's Lure Bolts,
 * game-plan/boss-cards/LA7-gloaming-glade.md l.76, "the 0.25 L Bolt line drawn as an arc"): its value is the
 * id of the mark's first hazard, which carries no word. The file that lays the pieces writes it
 * (`own: { [PIECE_OF]: first.id }`); the look below reads it, and nothing else of the rules does.
 */
export const PIECE_OF = 'pieceOf';

/** The mark a hazard belongs to: the one its word names (PIECE_OF), its own where it carries no number there. */
function markOf(h: Hazard): number {
  const of = h.own[PIECE_OF];
  return typeof of === 'number' ? of : h.id;
}

/**
 * The look at the marks: what changed since the last one is said, and the memory is set to what stands.
 * `silent` are hazards that are pieces of another's mark and say nothing of their own. The frame names
 * none (index.ts, sayFight: the Quake's band was laid as pieces until a hazard's shape might hold a hole, and
 * is one hazard now). `hit` is what `hazardEnded` says of a mark found gone at this look.
 *
 * A mark laid as several hazards (PIECE_OF) is ONE mark here: it stands while any of its hazards stands, it
 * is live from the look that finds the first of them live, and its beats are said under the first of its
 * hazards that stands (the state's list is in id order). So it says one tell, one strike and one end.
 * PICK (game-plan/boss-cards/LA7-gloaming-glade.md l.76; src/sim/contract/events.ts, hazardEnded: "a lasting
 * thing is gone"): the end is said when the LAST piece is gone, not the first, since the plan names no
 * moment for it and a loop ended while a piece still hurts would end early. To undo: end it with its first
 * hazard, by leaving a piece out of `stands` below.
 */
export function sayMarks(state: State, ctx: Ctx, mem: BeatsOwn, silent: readonly number[], hit: boolean): void {
  const who = mem.who;
  if (who === null) return;
  const before = new Map<number, StoodMark>();
  for (const m of mem.marks) before.set(m.id, m);
  const now: StoodMark[] = [];
  const marks = new Map<number, StoodMark>();
  const stands = new Map<number, Hazard>();
  for (const h of state.hazards) {
    if (h.owner !== 'boss' || h.phase === 'spent' || silent.includes(h.id)) continue;
    const id = markOf(h);
    const mark = marks.get(id);
    if (mark) {
      // A further piece of a mark that stands: it can only make the mark live.
      if (h.phase === 'live') mark.phase = 'live';
      continue;
    }
    // A mark whose first hazard is gone stays live, if it was, while a further piece stands, though that piece
    // be in its tell: the mark's strike is said once. A hazard that is its own mark reads as it always did.
    const was = id === h.id ? undefined : before.get(id);
    const stood: StoodMark = { id, attack: h.attack, phase: was?.phase === 'live' ? 'live' : h.phase, preview: h.mark?.preview === true };
    stands.set(id, h);
    marks.set(id, stood);
    now.push(stood);
  }
  if (now.length === 0 && mem.marks.length === 0) return;
  for (const m of mem.marks) {
    if (!stands.has(m.id)) ctx.emit({ type: 'hazardEnded', attack: m.attack, hit, id: who.id, body: who.body });
  }
  const say = (h: Hazard, beat: AttackBeat): void => {
    const cls = classOf(h);
    mem.last = { attack: h.attack, class: cls };
    ctx.emit({
      // The mark's place, for the sound: the shape is read WHOLE, by name (the contract's 3C, wholeOf; row
      // O1849). A place is asked, not whether a spot of it hurts: a band with a hole sounds from its middle.
      type: 'attackBeat', id: who.id, hazard: h.id, body: who.body, attack: h.attack, class: cls, beat, pos: placeOf(wholeOf(h.shape)),
      // "On a 'tell' whose sender knows it" (events.ts): the hazard holds the tick its strike goes live.
      ...(beat === 'tell' || beat === 'preview' ? { liveAt: h.liveAt } : {}),
    });
  };
  for (const m of now) {
    const h = stands.get(m.id)!;
    const old = before.get(m.id);
    // events.ts: 'preview' "when such an outline is first shown", and 'tell' for such a mark "when its fill starts".
    if (!old) say(h, m.phase === 'tell' ? (m.preview ? 'preview' : 'tell') : 'strike');
    else if (old.phase === 'tell' && m.phase === 'live') say(h, 'strike');
    else if (old.preview && !m.preview && m.phase === 'tell') say(h, 'tell');
  }
  mem.marks = now;
}

/**
 * The tell of a mark the land's rule laid for the fight's body (the cue B114 of game-plan/sound/cues.tsv:
 * "tell of a Briar Snag (0.60 s): after a completed Giant Hook, a root patch uncurls on the floor at the tip
 * of the fan"; the lead's word of Dec 12, 2026, 6:45 PM MT: "B114: the boss builder (J)"). Such a mark is
 * the enemies' (src/sim/enemies/lands/la2.ts, laySnag: owner 'enemies', its ownerId the giant's), so the
 * look above never sees it, and the enemies say a card's stage and no rule's mark. The frame calls this
 * where it has told the rule of an end (index.ts, ruleEnded), with the ids of the hazards that stood before
 * the telling: each mark laid since (not its site's rest), of the enemies', for this body, in its tell, says one 'tell' under
 * its own name, as a mark of the boss says it (the mark, its place read whole, the tick it goes live).
 * PICK (the data keys the giant's cue to its own body, `enemy_la2_giant_briar_thrall|Briar Snags|tell`, and
 * the land's cue to every body, `*|Briar Snags|tell`, A055: "Each time an enemy of the land starts the land
 * rule"; the lead's word names B114 alone): said where the data keys a line to THIS body, the mark's name
 * and the tell, and not by a line of every body, which is the enemies' to send for their own and would
 * send for every giant that carries a rule. To undo: ask keyedBeat in its place.
 */
export function sayRuleTells(state: State, ctx: Ctx, body: { id: number; body: DataId }, stood: ReadonlySet<number>): void {
  for (const h of state.hazards) {
    if (stood.has(h.id) || h.owner !== 'enemies' || h.ownerId !== body.id || h.phase !== 'tell') continue;
    const key = body.body + SOUND_KEY_JOIN + h.attack + SOUND_KEY_JOIN + 'tell';
    if (!BEATS.has(key)) continue;
    // ENEMIES-behaviours.md:523, lands/shared.ts:restSite. The snag's site holds
    // a point until expiry, never a live interval. Keep the slow patch's own tell.
    if (h.effect === 'none' && h.shape.kind === 'circle' && h.shape.r === 0 && h.liveAt === h.endAt
      && h.once && h.raw === 0 && !h.mark && soundTriggerLines('B114').some((line) => line.key === key)) continue;
    ctx.emit({ type: 'attackBeat', id: body.id, hazard: h.id, body: body.body, attack: h.attack, class: classOf(h), beat: 'tell', pos: placeOf(wholeOf(h.shape)), liveAt: h.liveAt });
  }
}

/**
 * The look at what the body plays: the 'recovery' of every card, once an attack, and the 'tell' and the
 * 'strike' of a card that lays no mark. A new attack begins with a tell or a strike of another card, or of
 * the same card after its recovery; a phase of no attack between a recovery's two parts (a stun laid over
 * an open recovery) does not begin one. A Rise again needs no word here: the body plays no attack while it
 * rests (ENEMIES-bosses.md l.196), which lets a cut tell be told again, and a cut recovery is followed by a tell.
 * A card that lays no mark and has no strike of its own time (W1, Call to Arms: ENEMIES-bosses.md l.492 "the
 * strike has no time of its own") says its 'strike' on the first tick of its recovery, before the recovery.
 * A card in whose place a signature's beat plays (`Playing.standIn`) is said the same way: its tell with the
 * beat's tell, its strike where the beat's strike ran through to its recovery.
 */
export function sayAct(ctx: Ctx, body: { id: number; body: DataId; pos: Vec; gone: boolean }, mem: BeatsOwn, playing: Playing): void {
  // A body that is gone plays nothing.
  if (body.gone) return;
  if (playing.state === 'move' || playing.card === '') {
    // No attack plays: a tell that was cut may be told again.
    mem.told = false;
    mem.struck = false;
    return;
  }
  if (playing.card !== mem.card || (playing.state !== 'recover' && mem.recovered)) {
    mem.card = playing.card;
    mem.told = false;
    mem.struck = false;
    mem.recovered = false;
  }
  const bare = playing.standIn === true || laysNoMark(playing.card);
  if (playing.state === 'tell') {
    if (bare && !mem.told) sayBeat(ctx, body, playing.attack, 'none', 'tell', body.pos, playing.until);
    mem.told = true;
    return;
  }
  if (bare && !mem.struck && !mem.recovered) sayBeat(ctx, body, playing.attack, 'none', 'strike', body.pos);
  mem.struck = true;
  if (playing.state !== 'recover' || mem.recovered) return;
  mem.recovered = true;
  sayBeat(ctx, body, playing.attack, mem.last !== null && mem.last.attack === playing.attack ? mem.last.class : 'none', 'recovery', body.pos);
}
