// The painted bodies of the field. `installBodies()` names their painters in the register of src/world/
// (kind `enemy`, the body's id as the look, each form the body comes in), each for the pack that holds its frames:
// the line stands only while that pack's textures stand, so a body whose sheet is not loaded keeps the scene's
// stand-in, and every body not named here stays a stand-in and still flags itself.
import * as world from '../index';
import { frameInfo } from '../sheets/pack';
import { poseAt } from './clip';
import type { WorldKind, WorldPainter } from '../../contracts/world';
import { FROZEN_ITEM, THAWED_ITEM, frozenMarkOf, thawMarkOf } from './ice';
import { FURTHER_FROM, furtherPainter } from './further';
import { LORDS, LORD_FORM, lordBody, lordPainter } from './lord';
import { BATTLEMENT, battlementPainter } from './battlement';
import { hitCapped, paintedAs } from './plan';
import type { FrameBook } from './regular';
import { regularBody, regularPainter } from './regular';
import { chimeStaff } from './elite-la8';

/**
 * THE FORM THE ICE'S TWO PAINTERS ARE NAMED FOR (the scene's `status` items `frozen` and `thawed`): every form.
 * The scene's ask of Dec 5, 2026, 8:30 AM MT: its status item says its body's form from its next rev on (so that
 * a mark can be laid at a big form's heels), and the ice was named for the form '' alone. The register finds a
 * line of this word for the form '' as for a body's (../index.ts, lookFor), so today's item and the next rev's
 * reach the one painter. The painters read no form: what they draw is unchanged (ice.ts is not touched).
 */
export const STATUS_FORM = world.ANY;

/**
 * The bodies that have painted keys: the id of the data, the pack, the part of assets-src/ (part.json) and the
 * forms that wear these keys at the regular's own size.
 * PICK (work/SAMPLE-MAP.md l.41 and l.43, MEASURED there in the replays of LA1.1): the Boar Raider comes as
 * `regular`, as `event` (stampede, ring, ambush) and as the `helper` of a boss, the Gargoyle Hound as `regular`
 * and `event`, each on the regular's radius: one body, one painter. Since Dec 5, 2026 every painted regular is
 * named in all three (THE FORMS below).
 * The form `elite` (work/SAMPLE-MAP.md l.42 and l.44: the elite versions of both stand in LA1.1) is the same
 * body from its elite part: the regular's keys at the Elite's length, with the elite rim by code (P8).
 * The Ogre-Knight is a regular of the Heavy row (plan.ts, bodyOfPlan: `heavy`): the Heavy column's 27 keys.
 * The Brigand Crossbowman and the Warhorn Herald are 1x regulars from the knight's painter's parts.
 * The regular Battering Rammer is a regular of the Heavy row from the giants' painter's part.
 * `further`: the parts of the body's further pictures, in the order of its Bestiary entry's column, each with the
 * forms the pack names it for (further.ts; the mapper's row O1438): a regular's tougher form is the form `regular`
 * in the first of them (src/contracts/world.ts, WorldItem.picture; pipeline/art/PACK.md, "A body's form"). Held
 * against the packs by tests/world/bodies/tougher.test.ts.
 */
export const PAINTED: readonly { readonly id: string; readonly pack: string; readonly part: string; readonly forms: readonly string[]; readonly elite?: true; readonly further?: readonly { readonly part: string; readonly forms: readonly string[] }[] }[] = [
  { id: 'enemy_la1_boar_raider', pack: 'la1', part: 'body-la1-boar-raider', forms: ['regular', 'event', 'helper'] },
  { id: 'enemy_la1_gargoyle_hound', pack: 'la1', part: 'body-la1-gargoyle-hound', forms: ['regular', 'event', 'helper'] },
  // THE FORMS (the lead's word of Dec 5, 2026, 3:56 AM MT: "the forms' lines are YOURS, a line a form ... and no
  // new picture"): every painted regular is named as `regular`, as `event` and as `helper`. The earlier pick (the
  // form `regular` alone until a replay measured the radius of the others) is answered by the rules themselves:
  // src/sim/enemies/bodies.ts, bodyDef, makes an event's body and a helper as the regular's whole (class, radii,
  // gait, cards turn on `elite` alone), held by tests/world/bodies/forms.test.ts. As a guard of the Keep's
  // Warlord (src/sim/boss/warlord.ts l.75: Swarmer, Pack Flanker, Heavy Shieldbearer) the Boar Raider, the Hound
  // and the Ogre-Knight are `helper`s.
  { id: 'enemy_la1_ogre_knight', pack: 'la1', part: 'body-la1-ogre-knight', forms: ['regular', 'event', 'helper'], further: [{ part: 'body-la1-ogre-knight-tougher', forms: ['regular'] }] },
  { id: 'enemy_la1_boar_raider', pack: 'la1', part: 'body-la1-boar-raider-elite', forms: ['elite'], elite: true },
  { id: 'enemy_la1_gargoyle_hound', pack: 'la1', part: 'body-la1-gargoyle-hound-elite', forms: ['elite'], elite: true },
  { id: 'enemy_la1_ogre_knight', pack: 'la1', part: 'body-la1-ogre-knight-elite', forms: ['elite'], elite: true },
  // THE BRIGAND CROSSBOWMAN AND THE WARHORN HERALD, after the lines that stood (the places in this list are
  // read by tests). The mapper's row O1183; the lead's word of Dec 5, 2026, 12:18 AM MT. Painted by the knight's painter, in its folders (part.json: 23 whole keys and their outline
  // pair, no flash frame; BODIES 7, 863f81f8); their lines are this folder's. Each is a 1x regular of its
  // class's own row of the size table and of the regular's column of the clip table, with one card of its role
  // (`Single Bolt, Skirmisher`; `Rally, War Banner`), timed where the rules time it (plan.ts, cardTicks).
  // (game-plan/ENEMIES-rosters.md, Land 1, 4. Brigand Crossbowman, `First met: Level 2`, and 6. Warhorn Herald,
  // `First met: Level 4`.) In the three forms, as the Ogre-Knight: THE FORMS above.
  // NOT THIS PAINTER'S: the quarrel in flight (the Crossbowman's keys hold it on the bow and off it; the shot
  // is the scene's missile) and the Rally's ring and links (marks of the ground).
  // THE TOUGHER FORM of both (the knight's painter's parts `<part>-tougher`; O1438): the first further picture, for the form `regular`.
  { id: 'enemy_la1_brigand_crossbowman', pack: 'la1', part: 'body-la1-brigand-crossbowman', forms: ['regular', 'event', 'helper'], further: [{ part: 'body-la1-brigand-crossbowman-tougher', forms: ['regular'] }] },
  { id: 'enemy_la1_brigand_crossbowman', pack: 'la1', part: 'body-la1-brigand-crossbowman-elite', forms: ['elite'], elite: true },
  { id: 'enemy_la1_warhorn_herald', pack: 'la1', part: 'body-la1-warhorn-herald', forms: ['regular', 'event', 'helper'], further: [{ part: 'body-la1-warhorn-herald-tougher', forms: ['regular'] }] },
  // THE REGULAR BATTERING RAMMER, after the lines that stood. The lead's order of Dec 5, 2026, 3:44 AM MT ("packed
  // (81 frames) and still a disc"); settled with the giants' painter at 3:52 AM MT: painted by the giants' painter,
  // in its folder (assets-src/body-la1-battering-rammer/), his line is this folder's. A regular of the Heavy row
  // by his roster Size (plan.ts, bodyOfPlan: `heavy`; game-plan/ENEMIES-rosters.md, Land 1, 7. Battering Rammer,
  // `Size: 1.4x`), as the Ogre-Knight: the Heavy column's 27 keys, his walk at the Walk rate, his one card
  // `Ram, Telegraphed Charger`.
  // (ENEMIES-rosters.md, the same entry, `First met: Level 3`.) In the three forms, as the Ogre-Knight.
  // NOT THIS PAINTER'S: the charge lane and its band (marks of the ground) and the dust at his feet
  // (game-plan/ENEMIES-behaviours.md l.209: "Paint dust at the feet separately from the body").
  { id: 'enemy_la1_battering_rammer', pack: 'la1', part: 'body-la1-battering-rammer', forms: ['regular', 'event', 'helper'], further: [{ part: 'body-la1-battering-rammer-tougher', forms: ['regular'] }] },
  // THE SIEGE SAPPER, after the lines that stood. The lead's order of Dec 5, 2026, 3:44 AM MT and his yes to the
  // look of 8:24 AM MT. A 1x regular of Light health at a Run (game-plan/ENEMIES-rosters.md, Land 1, 5. Siege
  // Sapper), on the regular's column of the clip table, with the one card of his role `Lit Fuse, Sapper`
  // (game-plan/ENEMIES-behaviours.md l.278 to l.287): his part holds the wind-up's three keys and, until the
  // scene's item of the blast stands, no key of the strike or the recovery, where the painter lays nothing
  // (regular.ts: a name the book does not hold is not drawn; the rules take his body off at the blast).
  // In the three forms, as the Ogre-Knight.
  // NOT THIS PAINTER'S: the blast's circle on the ground (a mark of the ground).
  { id: 'enemy_la1_siege_sapper', pack: 'la1', part: 'body-la1-siege-sapper', forms: ['regular', 'event', 'helper'] },
  // THE ROOKERY GARGOYLE, after the lines that stood. The lead's order of Dec 5, 2026, 3:44 AM MT and his yes to
  // the look of 8:27 AM MT. A 1x regular of Light health at a Run (game-plan/ENEMIES-rosters.md, Land 1, 8.
  // Rookery Gargoyle, `First met: Level 4`), the first Flier: it plays the Flier's column of the clip table
  // (plan.ts, flierClipTable; game-plan/ENEMIES-behaviours.md l.622 to l.629) with the one card of its role
  // `Dive, Flier` (l.438 to l.447), is drawn its own drawn length over its ground point while it flies and comes
  // down over the dive (clip.ts, flightOf; regular.ts), and idles on its six wingbeats (its part holds no idle key).
  // In the three forms, as the Ogre-Knight.
  // NOT THIS PAINTER'S: the landing ring of the Dive (a mark of the ground). The shadow under it is the shared one.
  { id: 'enemy_la1_rookery_gargoyle', pack: 'la1', part: 'body-la1-rookery-gargoyle', forms: ['regular', 'event', 'helper'], further: [{ part: 'body-la1-rookery-gargoyle-tougher', forms: ['regular'] }] },
  // THE CAMP LOOTER, after the lines that stood. The lead's order of Dec 5, 2026, 3:44 AM MT and his yes to the
  // look of 1:52 PM MT ("Picks 1 to 4 all YES"). A 1x regular of Light health at a Run that bursts into a Sprint
  // when chased (game-plan/ENEMIES-rosters.md, Land 1, 10. Camp Looter, l.115), on the regular's column of the clip
  // table with the one card of his role `Back Kick, Plunderer` (game-plan/ENEMIES-behaviours.md l.486 to l.500).
  // THE SPRINT plays the run's four keys at the Sprint's own rate (plan.ts, bodyOfPlan: `burst`; clip.ts,
  // BodyClips.burst), read off the speed the scene hands; no key of its own. No coin in the air on any key.
  // In the three forms, as the Ogre-Knight.
  // NOT THIS PAINTER'S: the stray coins he drops (a row of the effects painter, bounded by the lead).
  { id: 'enemy_la1_camp_looter', pack: 'la1', part: 'body-la1-camp-looter', forms: ['regular', 'event', 'helper'], further: [{ part: 'body-la1-camp-looter-tougher', forms: ['regular'] }] },
  // THE CARRION CROW-SWARM, after the lines that stood. The lead's order of Dec 5, 2026, 3:44 AM MT and his
  // rulings of 1:52 PM and 4:05 PM MT: ONE CROW A BODY (the sweep itself is the flock; the rules stay: 12 to 20
  // bodies, the band alone hurts), seen from above and turned to its heading by code (regular.ts, headingOf),
  // hung over its ground point by a share of its drawn length (clip.ts, LEVEL_HANG), drawn loose off its place by its id
  // with its shadow (regular.ts, looseOf). A body of Fodder health and the one card of its event `Crow Sweep,
  // Carrion Crow-Swarm event only` (game-plan/ENEMIES-behaviours.md l.112 to l.121; plan.ts, sweepClipTable):
  // the card's 5 / 3 / 3, two keys of a hit and three of a death, and no key of a walk, an idle or an arrival
  // (clip.ts, sweepClipsOf: outside an act it beats on the strike's loop). No elite of it (l.121).
  // In the three forms, as the Ogre-Knight (the rules form it as an event's body).
  // NOT THIS PAINTER'S: the Stampede lane and its arrowheads (marks of the ground).
  { id: 'enemy_la1_carrion_crow_swarm', pack: 'la1', part: 'body-la1-carrion-crow-swarm', forms: ['regular', 'event', 'helper'] },
];

/** One line of the register as a body's folder hands it over: the painter is made once the frames can be asked. */
export interface BodyLine {
  readonly pack: string;
  readonly look: string;
  readonly form: string;
  readonly painter: (frames: FrameBook) => WorldPainter;
}

/**
 * The open hook of the big bodies (src/world/bodies/big/, lent to the giants' painter): where that folder has an
 * index.ts that exports `BODIES: readonly BodyLine[]`, `installBodies()` names those lines after its own. Read
 * where it stands: with no such file this is an empty list and the build is the same.
 */
const BIG = import.meta.glob<{ BODIES?: readonly BodyLine[] }>('./big/index.ts', { eager: true });

const keepElites = new Map<string, WorldPainter>();
/** An aborted elite group has no registered line. Only offer its own
 * painter while the same Keep enemy's regular atlas is actually here. */
export function keepEliteFallback(look: string): WorldPainter | null {
  const elite = PAINTED.find(b => b.pack === 'la1' && b.id === look && b.elite);
  if (!elite) return null;
  const plain = PAINTED.find(b => b.id === look && b.forms.includes('regular'));
  if (!plain || !frameInfo(plain.part + '/idle-1')) return null;
  let paint = keepElites.get(look);
  if (!paint) {
    paint = regularPainter(regularBody(look, elite.part, true), frameInfo);
    keepElites.set(look, paint);
  }
  return paint;
}

/** Every further picture of the painted bodies: the body, the form, the picture's number in its entry and its part. */
export function furtherPictures(): { id: string; form: string; picture: number; part: string }[] {
  return PAINTED.flatMap((b) => (b.further ?? []).flatMap((f, n) => f.forms.map((form) => ({ id: b.id, form, picture: FURTHER_FROM + n, part: f.part }))));
}

/**
 * Every line `installBodies()` names: the regulars' here, then the lords' (lord.ts: a lord's body in the scene's
 * form of it, by his phase), then the boss that flies (battlement.ts), then the big bodies'. Each painter by
 * itself, as its file makes it: `bodyLines()` lays the line's form round it. Read by `bodyLines()` and by the
 * dev page's lever of a boss's hit (dev/dev.ts, bossHit: the whole white as it stood before the cap).
 */
export function plainLines(): BodyLine[] {
  const own = PAINTED.flatMap((b) => {
    const body = regularBody(b.id, b.part, b.elite === true);
    // the further pictures (further.ts): the same body from another part, for the forms the row names it for
    const further = (b.further ?? []).map((f) => ({ forms: f.forms, body: regularBody(b.id, f.part, b.elite === true) }));
    return b.forms.map((form): BodyLine => {
      const mine = further.map((f) => (f.forms.includes(form) ? f.body : null));
      return { pack: b.pack, look: b.id, form, painter: mine.some((m) => m !== null) ? (frames) => furtherPainter(body, mine, frames) : (frames) => regularPainter(body, frames) };
    });
  });
  const lords = LORDS.map((l): BodyLine => {
    const body = lordBody(l.id, l.part, l.land);
    return { pack: l.pack, look: l.id, form: LORD_FORM, painter: (frames) => lordPainter(body, frames) };
  });
  // THE BATTLEMENT GARGOYLE (battlement.ts: land 1's boss, a flier with a painter of its own; the lead's order of
  // Dec 5, 2026, 4:09 PM MT: "THIS BOSS INTO LAND 1S PACK").
  const fliers: BodyLine[] = [{ pack: BATTLEMENT.pack, look: BATTLEMENT.id, form: BATTLEMENT.form, painter: (frames) => battlementPainter(frames) }];
  // The Ember Wyrm's only part is the hit target of a fallen slab (skylord.ts, lieBlock).
  // The hot-slab solid already draws it. Claim the target so the field fallback can't draw a second Wyrm.
  const slabTarget: BodyLine = { pack: 'la6', look: 'enemy_la6_ember_wyrm', form: 'part', painter: () => () => {} };
  // The bell on the bank is drawn at the breach, not as a second Captain.
  const bellTarget: BodyLine = { pack: 'la3', look: 'enemy_la3_drowned_bell_captain', form: 'part', painter: () => () => {} };
  const staff: BodyLine = { pack: 'la8', look: 'enemy_la8_chime_caller', form: 'part',
    painter: frames => (item, sink) => chimeStaff(item, sink, frames) };
  return [...own, ...lords, ...fliers, ...Object.values(BIG).flatMap((m) => m.BODIES ?? []), slabTarget, bellTarget, staff];
}

/**
 * Every line `installBodies()` names, each drawing as a body of its form.
 * THE HIT OF A BOSS AND OF A GIANT (plan.ts, HIT_CAPPED_FORMS, hitCapped, paintedAs; the lead's rulings of Dec 6,
 * 2026, 3:36 PM MT for a boss and 9:13 PM MT for a giant): a line of
 * such a form draws as a body of it, so its painter's hit is the capped pulse with Flashing on too. Every other
 * line is handed on as it is. No painter is edited: a lord's and the great bodies' read plan.ts's hitLookOf.
 */
export function bodyLines(): BodyLine[] {
  return plainLines().map((line): BodyLine => (hitCapped(line.form) ? { ...line, painter: (frames) => paintedAs(line.form, line.painter(frames)) } : line));
}

/** A dying body's own picture on the tick of its death, in L from its place at facing 1, and how long it dies. */
export interface DeathBox { readonly left: number; readonly right: number; readonly up: number; readonly down: number; readonly ticks: number }

/** The first key of a death, as the frames name it (clip.ts, frameOf). */
const FIRST_DEATH_KEY = 'death-1';
/** A part's death as its painter plays it: its length, and how far over its place the body is drawn on its first tick (a Flier's lift, 0 of a body of the ground). */
const DEATHS = new Map<string, { ticks: number; liftL: number }>();

/**
 * The seam of the strike at a death (the manager's BUILD-47, point 2, ruled (b): "the flash and the splash at
 * its feet keep within the body's own picture and last no longer than the death"; agreed with the effects'
 * painter by mail, Dec 4, 2026, 6:17 to 6:30 AM MT, its form): the box of the picture a body of this folder
 * is drawn as on the tick of its death, in L from the item's place (item.x, item.y) at facing 1: its first
 * death key, trimmed to its paint as the pack holds it, at the scale the painter draws it (1: bodyLines names
 * every painter here on its part's own size). Each side a length, 0 or more. `ticks`: the death as the
 * painter plays it (clip.ts, `death`).
 * NULL where no painter of this folder answers that look and form, and while the body's pack is not entered
 * (the scene draws its stand-in then): the asker takes the disc of the item's radius.
 * NOT IN THE BOX: the lines laid round an elite by code (the rim, a veteran's ring: a few device px past the
 * key on every side), and the contact shadow under the feet. The big bodies (./big/, the giants' painter's)
 * are drawn at a scale of the item's own size, which a look and a form do not give: null here.
 * Reads the register's frames and changes nothing.
 */
export function deathBoxL(look: string, form: string, frames: FrameBook | undefined = (world as Sheets).frameInfo): DeathBox | null {
  const b = PAINTED.find((p) => p.id === look && p.forms.includes(form));
  if (!b || !frames) return null;
  const f = frames(`${b.part}/${FIRST_DEATH_KEY}`);
  if (!f) return null;
  let death = DEATHS.get(b.part);
  if (death === undefined) {
    const body = regularBody(b.id, b.part, b.elite === true);
    // A Flier dies in the air (clip.ts, flightOf: every death falls from the flight's height): its picture
    // stands its pose's lift of its drawn length over its place on the tick of its death, as the painter lays it.
    const lift = poseAt(body.clips, { id: 0, deadAt: 0 }, 0).lift ?? 0;
    death = { ticks: body.clips.death.ticks, liftL: lift * body.drawnL };
    DEATHS.set(b.part, death);
  }
  // the anchor is a share of the frame and may lie off the paint (pack.ts, FrameInfo): no side under 0. A
  // Flier's picture ends over its place: its box reaches down to the place (its shadow) and no further.
  const side = (l: number): number => Math.max(0, l);
  return { left: side(f.wL * f.ax), right: side(f.wL * (1 - f.ax)), up: side(f.hL * f.ay + death.liftL), down: side(f.hL * (1 - f.ay) - death.liftL), ticks: death.ticks };
}

/** What the sheets add to src/world/index.ts (PACK, step 2): read where it stands, so this file builds before and after. */
interface Sheets {
  paint?(pack: string, kind: WorldKind, look: string, form: string, painter: WorldPainter): void;
  frameInfo?: FrameBook;
}

/**
 * Name the painters. Answers how many lines were named: 0 while the register has no `paint` (the sheets'
 * loader is not on this branch yet), and nothing is registered then, so no body is left undrawn.
 */
export function installBodies(register: Sheets = world as Sheets): number {
  const { paint, frameInfo } = register;
  if (!paint || !frameInfo) return 0;
  let named = 0;
  for (const line of bodyLines()) {
    paint(line.pack, 'enemy', line.look, line.form, line.painter(frameInfo));
    named++;
  }
  // The ice of the scene's `frozen` item (ice.ts, frozenMarkOf), once for each pack that holds painted bodies:
  // of the painted pieces where the register's frames hold them, else of code alone; it stands with the
  // bodies it is laid over. `status` is the scene's agent's word of
  // Dec 3, 2026, 12:56 PM MT (R78), a kind of the contract since T34's main (src/contracts/world.ts l.15 to
  // l.17); a scene that lists no such item never asks for it.
  // Both are named for EVERY form (STATUS_FORM), not for the form '' alone.
  for (const pack of new Set(bodyLines().map((line) => line.pack))) {
    paint(pack, FROZEN_ITEM.kind, FROZEN_ITEM.look, STATUS_FORM, frozenMarkOf(frameInfo));
    named++;
    // The thaw (BUILD-56 point 1; ice.ts, thawMarkOf): the scene's item `thawed`, asked of the lead on Dec 4,
    // 2026; a scene that lists no such item never asks for it, and the ice goes at once as before.
    paint(pack, THAWED_ITEM.kind, THAWED_ITEM.look, STATUS_FORM, thawMarkOf(frameInfo));
    named++;
  }
  return named;
}
