// Right-facing field cuts are anchored at the feet. No additional registration:
// presence in the live frame book is the lifetime of a fallback.
import type { PictureBend, WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { gustLA4 } from '../marks/gust-la4';
import { mothDust as diveDust } from './dive-la7';
import { sentinelLanding, sentinelRelease } from './dive-la8';
import { rocChickLanding } from './dive-la4';
import { lancerDust } from './ram-field';
import { drakeLanding, wyrmBank } from './dive-la6';
import { matriarchDescent, wyvernDrop } from './dive-la5';
import { owlLanding } from './dive-la2';
import { mosquitoLanding, queenDescent } from './dive-la3';
import { duchessSpores, mothSearchEyes } from './vulnerable-la7';
import { snagFace, staggerSeams } from './vulnerable-la8';
import { mendFrostbow, mortarSoot } from './vulnerable-la5';
import { duchessHem, lowerGreatCap } from '../glade-bomb';
import { nockLure } from './boss-la7';
import { fallenSilk, plantHerald } from '../herald-stilts';
import { paintArbiterAngles } from '../arbiter-angles';
import { horizonBarrage } from './boss-la4';
import { paintRackVent } from '../mire-bomb';
import { crackedShoulder, forgeBreath } from './vulnerable-la6';
import { paintBloomSeam } from '../backdraft-bloom';
import { bowThread } from '../thorn-string';
import { latticeSwing, snagLink, unburdened } from '../chain-snag';
import { paintEmptySeraph } from '../seraph-carry';
import { emptyRoller, rocTalons } from './release-la4';
import { overturnedRoller, paintCinderHusk } from '../cinder-husk';
import { paintCutLoose } from '../cut-loose';
import { paintEmptyBanner } from '../empty-banner';
import { ettinHeads, ettinRushFace, paintEttinSide } from '../ettin-side';
import { frostThroat } from '../frost-throat';
import { fusedGroove } from '../fused-groove';
import { rushHeel, slagFan } from './boss-la6';
import { titheExit } from './travel-la6';
import { hobEscape, hobGate, hobStride } from './travel-la7';
import { chariotExit } from './travel-la8';
import { paintHartHinge } from '../hart-hinge';
import { paintPlatformCrew } from '../platform-crew';
import { commandGlove, paintHuntHand, paintWolfCount } from '../wolf-count';
import { isLordLook, usesToughField } from '../sheets/levels';
import { frameInfo, type FrameInfo } from '../sheets/pack';
import { FLAG } from '../sheets/words';
import { archonAttack, terraceWings } from './archon-attack';
import { baronAttack } from './baron-attack';
import { cargoLA2 } from './cargo-la2';
import { cargoLA3 } from './cargo-la3';
import { cargoLA7 } from './cargo-la7';
import { bossLethalCut } from './fall-boss';
import { fieldArrival, fieldBend, fieldFall, fieldHit, fieldPace } from './field-bends';
import { bowlDrive } from './release-la6';
import { gaitOf, isFlier, paceCycle } from './pace-clock';
import { wingBeat } from './wing-clock';
import { fuseForge } from './fuse-forge';
import { forgePrimary, isForgePrimary } from './forge-primary';
import { chariotCues, hostMace, hostRings, titanImpact } from './boss-la8';
import { fuseLate } from './fuse-late';
import { fuseWood } from './fuse-wood';
import { liveBurst } from './live-burst';
import { glamourCopy, glamourStep } from './glamour-copy';
import { ambushSnap } from './shell-snap';
import { monarchAttack } from './monarch-attack';
import { furnaceReturn } from './lord-la6';
import { pharaohAttack } from './pharaoh-attack';
import { paintPharaohSeam } from './pharaoh-seam';
import { queenAttack } from './queen-attack';
import { sovereignAttack, sovereignFall } from './sovereign-attack';
import { wardenAttack } from './warden-attack';
import { wardenGateCut } from './lord-la2';
import { eliteLA2 } from './elite-la2';
import { eliteLA3 } from './elite-la3';
import { eliteLA4 } from './elite-la4';
import { eliteLA5 } from './elite-la5';
import { eliteLA6, spreadBlades } from './elite-la6';
import { eliteLA7, spearVault, vaultFeathers } from './elite-la7';
import { bareHalberd, brokenChimePose, chimeReforming, chimeReleased, chimeStaff, eliteLA8, marchRecovery, settleBastion, turnHalberd } from './elite-la8';
import { bareThornBow, rangedLA2 } from './ranged-la2';
import { rangedLA3, toadRelease } from './ranged-la3';
import { acidLip, hydraRelease, watchFlare } from './boss-la3';
import { rangedLA4 } from './ranged-la4';
import { rangedLA5 } from './ranged-la5';
import { rimeDraw } from './bolt-la5';
import { citadelSignal, rangedLA6, ruinSupport } from './ranged-la6';
import { rangedLA7 } from './ranged-la7';
import { rangedLA8 } from './ranged-la8';
import { iceTint, noteBody } from './ice';
import { huntEntry } from './hunt-entry';
import { cantorLaunch } from './bolt-la8';
import { wispLaunch } from './bolt-la7';
import {
  bodyRadiusL, drawnLengthL, edgeAndShadow, HIT_LOOK,
  hitLookOf, reducedHitTint, stepHz,
} from './plan';
import { eliteLines, frozenOf, SHADOW_FRAME } from './regular';
import { paintTreantSeam } from './treant-seam';

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const painters = new WeakMap<FrameInfo, WorldPainter>();
const cargo: Readonly<Partial<Record<string, typeof cargoLA2>>> = {
  enemy_la2_relic_stag: cargoLA2, enemy_la3_sunken_peddler: cargoLA3, enemy_la7_gilded_hob: cargoLA7,
};
// Only a committed attack gets a warning. A pacing partner or a body in
// a scripted crossing must not borrow another fighter's tell.
const reinforcementCards = new Set([
  'Lit Fuse, Sapper', 'Single Bolt, Skirmisher', 'Hook, Swarmer', 'Cut-in, Pack Flanker',
  'Shield Shove, Heavy Shieldbearer', 'Acid Glob and Puddle, LA3 Venom Toad',
]);
const rangedAttacks: Readonly<Partial<Record<string, typeof rangedLA2>>> = {
  '2': rangedLA2, '3': rangedLA3, '4': rangedLA4, '5': rangedLA5,
  '6': rangedLA6, '7': rangedLA7, '8': rangedLA8,
};
const eliteAttacks: Readonly<Partial<Record<string, typeof eliteLA6>>> = {
  '2': eliteLA2, '3': eliteLA3, '4': eliteLA4, '5': eliteLA5,
  '6': eliteLA6, '7': eliteLA7, '8': eliteLA8,
};
const fuseSeams: Readonly<Partial<Record<string, typeof fuseWood>>> = {
  '2': fuseWood, '3': fuseWood, '4': fuseForge, '5': fuseForge, '6': fuseForge,
  '7': fuseLate, '8': fuseLate,
};
const lordAttacks: Readonly<Partial<Record<string, typeof wardenAttack>>> = {
  '2': wardenAttack, '3': baronAttack, '4': pharaohAttack, '5': sovereignAttack,
  '6': monarchAttack, '7': queenAttack, '8': archonAttack,
};

export function fieldPainter(look: string): WorldPainter | null {
  if (!/^enemy_la[2-8]_/.test(look)) return null;
  const key = 'field-' + look.slice(6, 9) + '/' + look;
  const frame = frameInfo(key);
  if (!frame || !(frame.w > 0 && frame.h > 0)) {
    // The standing sheet can be absent while the other poses are resident.
    // Keep the canonical stem for actions. Prefer a stride for moving bodies;
    // never stand a regular or boss on its fallen cut.
    const poses = isLordLook(look)
      ? ['_phase2', '_phase3', '_tell', '_strike', '_open', '_fall']
      : ['_stride', '_tell', '_strike', '_open'];
    for (const suffix of poses) {
      const alternate = key + suffix;
      const cut = frameInfo(alternate);
      if (cut && cut.w > 0 && cut.h > 0) return (item, sink) => draw(key, cut, item, sink, alternate);
    }
    return null;
  }
  let paint = painters.get(frame);
  if (!paint) {
    paint = (item, sink) => draw(key, frame, item, sink);
    painters.set(frame, paint);
  }
  return paint;
}

function styles() {
  const rows = ['Fodder', 'Medium', 'Heavy', 'Elite', 'Boss', 'Lord'].map(name =>
    ({ r: bodyRadiusL(name), h: drawnLengthL(name) }));
  return {
    giant: { r: bodyRadiusL('Giant'), h: drawnLengthL('Giant') },
    rows, edge: edgeAndShadow(), lines: eliteLines(), hit: reducedHitTint(), hz: stepHz(),
    arrival: ticksOf(settingNumber('arrival_grace_s')),
    flinch: ticksOf(settingNumber('boss_flinch_s')),
    stop: ticksOf(settingNumber('boss_death_hitstop_s')),
    finaleStep: ticksOf(settingNumber('lord_death_key_every_s')),
    fall: ticksOf(settingNumber('boss_death_fall_s')), lordRadius: bodyRadiusL('Lord'),
  };
}
let style: ReturnType<typeof styles> | undefined;

// Resolve against the live group, not the cached standing frame. A partial
// group must not alternate between the authored death and the generic fall.
function finaleCut(base: string, step: number) {
  const prefix = base.replace('field-', 'finale-') + '_k';
  for (let i = 1; i <= 6; i++) {
    const frame = frameInfo(prefix + i);
    if (!frame || !(frame.w > 0 && frame.h > 0)) return;
  }
  const key = prefix + step;
  return { key, frame: frameInfo(key)! };
}

// Crossfire shares a catalogue body and health bar. The Hammer is the
// Bombardier's part, even on its dead item after the fight has cleared.
function forgeStand(base: string, item: WorldItem) {
  if (base !== 'field-la6/enemy_la6_twin_forge_wardens') return;
  const role = item.form === 'part' ? '_hammer' : item.form === 'boss' ? '_cannon' : null;
  if (!role) return;
  const dread = item.picture === 2 && base.replace('/', '-dread/') + role;
  const key = dread && frameInfo(dread) ? dread : base + role;
  const frame = frameInfo(key);
  if (frame && frame.w > 0 && frame.h > 0) return { key, frame };
}

function striking(state: string | undefined): boolean {
  return state === 'strike' || state === 'charge' || state === 'slam';
}

function releasing(item: WorldItem, state: string | undefined, since: number | undefined, at: number): boolean {
  if (sentinelLanding(item)) return false;
  // The empty hand drops through R1. The standing cut carries the next shaft.
  if (state === 'recover' && item.look === 'enemy_la5_rime_javelineer' &&
      item.card === 'Single Bolt, Skirmisher' && since !== undefined && item.until !== undefined)
    return at >= since && at - since < (item.until - since) / 3;
  // Keep the planted fork for R1, including a lethal flank hit during the stop.
  if (marchRecovery(item, state) && since !== undefined && item.until !== undefined)
    return at >= since && at - since < (item.until - since) / 3;
  // Erupt already shows the whole breakout. Set the claws down when the
  // fissure clears instead of holding a second rise over safe boards.
  if (item.card === 'Erupt, Burrower' &&
      (item.look === 'enemy_la2_root_creeper' || item.look === 'enemy_la3_mud_lurker')) return false;
  if (item.card === 'Double Break, elite Burrower' && item.look === 'enemy_la2_root_creeper') return false;
  // Antler Rush brakes on arrival, including a short run into the rim.
  if (item.look === 'enemy_la2_the_horned_warden' && item.card === 'W1') return false;
  // Turnback can face back across the lane one tick into the skid.
  // Settle on the planted fists, not a mirrored strike before the new tell.
  if (item.look === 'enemy_la6_iron_juggernaut' && item.card === 'Turnback Ram, elite Telegraphed Charger') return false;
  // The lance and lowered horns only lead a live front. Plant immediately
  // when scenery cuts the lane, even in the middle of the planned rush.
  if ((item.look === 'enemy_la8_dawn_lancer' || item.look === 'enemy_la5_glacial_ram') &&
      item.form === 'regular' && item.card === 'Ram, Telegraphed Charger') return false;
  // Guard falls on the first recovery tick. A held shove would show a
  // raised shield for six ticks in which frontal blows already land in full.
  if (item.card === 'Shield Shove, Heavy Shieldbearer' && (item.look === 'enemy_la5_icebound_huskarl' ||
      (item.look === 'enemy_la8_marble_praetor' && item.form === 'regular'))) return false;
  // The Marshal can turn toward a rider behind him on recovery. Both
  // attacks already held the strike through the last live row or cone.
  if (item.look === 'enemy_la6_marshal_of_ruin' && (item.card === 'W4' || item.card === 'W3')) return false;
  // These are sustained attacks. Lower the blades at the Champion's pivot
  // and the spear as the Huntsman skids, on the first safe tick.
  if (item.look === 'enemy_la6_dread_champion' || spearVault(item)) return false;
  return (state === 'recover' || state === 'recovery') && since !== undefined && at >= since && at - since < 6;
}

// Keep the last attack painting, not its live effects or a running attack clock.
function lethalAttack(item: WorldItem, base: string): string | undefined {
  const { deadAt, diedIn, stateSince, until } = item;
  if (deadAt === undefined || !diedIn || (stateSince !== undefined && deadAt < stateSince) ||
      (until !== undefined && deadAt > until)) return;
  if (diedIn === 'tell') {
    // EN16-4 has a crimson shaft baked into the draw. Once interrupted,
    // collapse from the empty recurve instead; launched bolts paint separately.
    if (item.look === 'enemy_la4_sun_cult_archer' && item.form === 'regular' &&
        item.card === 'Single Bolt, Skirmisher') return base + '_strike';
    return base + '_tell';
  }
  if (!(item.flags & FLAG.stunned) && (striking(diedIn) || releasing(item, diedIn, stateSince, deadAt) || plantedCross(item, diedIn))) {
    return base + '_strike';
  }
}

// The shield stays down until the whole counter window ends, not just
// the six ticks of release shared by ordinary attacks.
function plantedCross(item: WorldItem, state: string | undefined): boolean {
  return state === 'recover' && item.card === 'Judgement Halberd-Cross, Judicator of the Gate';
}

/** Keep the moving cut's hinge, even when a wing changes from upstroke to
 * downstroke. Limit only compression along its rotated rows, not the sweep. */
function struckPose(pose: PictureBend | undefined, hit: PictureBend, rot: number): PictureBend {
  if (!pose) return hit;
  const span = pose.to - pose.from;
  if (!span) return pose;
  const dx = pose.dx + hit.dx, dy = pose.dy + hit.dy;
  const nx = -Math.sin(rot), ny = Math.cos(rot);
  const depth = dx * nx + dy * ny;
  const restore = depth / span < -.9 ? -.9 * span - depth : 0;
  return { ...pose, dx: dx + restore * nx, dy: dy + restore * ny };
}

function draw(key: string, frame: FrameInfo, item: WorldItem, sink: WorldSink, alternate?: string): void {
  if (item.pose === 'under') return;
  const rocDive = item.look === 'enemy_la4_great_roc' && item.form === 'boss' &&
    (item.card === 'S1' || item.card === 'S4');
  if (item.pose === 'out') {
    // The shadow travels to the launch rim. Follow the simulated
    // ground point, including a shortened lane or a cancelled second dive.
    if ((item.look !== 'enemy_la6_ember_wyrm' && item.look !== 'enemy_la2_hollowmoon_owl' &&
        item.look !== 'enemy_la3_bloodfen_mosquito_queen' && item.look !== 'enemy_la7_deaths_head_moth' &&
        item.look !== 'enemy_la4_great_roc' && item.look !== 'enemy_la5_crag_wyvern_matriarch') ||
        item.form !== 'boss' ||
        (item.card !== 'S1' && item.card !== 'S4') || item.state !== 'tell' ||
        item.deadAt !== undefined || item.flags & FLAG.leaving) return;
    const shadow = frameInfo(SHADOW_FRAME);
    if (!shadow) return;
    const { edge, rows } = style ??= styles();
    const { stateSince, until } = item;
    const t = stateSince !== undefined && until !== undefined && until > stateSince &&
      sink.now !== undefined && !(item.flags & FLAG.reduceMotion)
      ? Math.max(0, Math.min(1, 2 * (sink.now - stateSince) / (until - stateSince))) : 1;
    const row = rows.find(v => v.r >= item.size) ?? rows[rows.length - 1]!;
    const bodyLength = row.h * item.size / row.r;
    const full = Math.min(bodyLength, item.size * 2.45);
    const share = (full + (rows[0]!.h - full) * t) / edge.shadowWL;
    sink.picture(SHADOW_FRAME, item.x, item.y, shadow.wL * share, shadow.hL * share,
      0, edge.shadowRgb, edge.aloftShadowAlpha, shadow.ax, shadow.ay);
    if (item.look === 'enemy_la5_crag_wyvern_matriarch') matriarchDescent(item, sink, key, bodyLength);
    if (item.look === 'enemy_la3_bloodfen_mosquito_queen') queenDescent(item, sink, key, bodyLength);
    // Foldwing and both legs of Four-Eye Cross Dive clear the field between
    // the high V and the talons-first descent. Keep the shadow on the ground.
    if (item.look === 'enemy_la2_hollowmoon_owl' &&
        stateSince !== undefined && until !== undefined && until > stateSince && sink.now !== undefined) {
      const phase = clamp((sink.now - stateSince) / (until - stateSince));
      const rising = phase < .5;
      const altitude = rising ? phase * 2 : (1 - phase) * 4;
      if (altitude >= 1) return;
      const base = item.picture === 2 ? key.replace('/', '-dread/') : key;
      // Only the middle of the flight is shadow-only. Resolve on each draw
      // so a newly resident wing pose takes over at the current altitude.
      const action = base + (rising ? '_tell' : '_strike');
      const pose = frameInfo(action) ? action : frameInfo(base) ? base : key;
      const cut = frameInfo(pose);
      if (!cut) return;
      const scale = bodyLength / Math.max(cut.h, cut.w / 1.3);
      const climb = item.flags & FLAG.reduceMotion ? 0 : altitude * 1.3;
      const y = item.y - bodyLength * (climb + (rising ? .42 : 0));
      sink.picture(pose, item.x, y, item.facing * cut.w * scale, cut.h * scale,
        0, 0xffffff, clamp((1 - altitude) * 2), frame.ax, frame.ay);
    }
    // Only the bronze feet break the silhouette in the last dive key.
    // Keep them on the travelling shadow until the strike cut takes over.
    if (rocDive && stateSince !== undefined && until !== undefined && until > stateSince &&
        sink.now !== undefined && sink.now >= until - (until - stateSince) / 4 && sink.now < until) {
      const scale = full / Math.max(frame.h, frame.w / 1.3);
      // The detached feet point up in the cut. Lock them down the actual
      // dive, including the bank onto the perpendicular Sun-Cross lane.
      const strike = (item.picture === 2 ? key.replace('/', '-dread/') : key) + '_strike';
      const turn = item.angle + Math.PI / 2;
      const w = item.facing * frame.w * scale;
      // The strike sockets are centred at 175, not the 320px cut's midpoint.
      const offset = (175 - 160) * w / 320;
      rocTalons(sink, strike, item.x - offset * Math.cos(turn), item.y - offset * Math.sin(turn),
        w, frame.h * scale, turn, 1);
    }
    if (item.look === 'enemy_la6_ember_wyrm') wyrmBank(item, sink, key, bodyLength);
    return;
  }
  if (item.form === 'part' && item.look === 'enemy_la8_chime_caller') return chimeStaff(item, sink, frameInfo);
  if (paintCinderHusk(item, sink)) return;
  const forge = forgeStand(key, item);
  if (forge) {
    key = forge.key;
    frame = forge.frame;
  }
  const baseKey = key;
  const s = style ??= styles();
  const now = sink.now ?? 0;
  const dead = item.deadAt !== undefined;
  const elite = item.form === 'elite' || item.form === 'namedElite' || item.form === 'veteran';
  const boss = item.form === 'boss' || !!forge;
  const giant = item.form === 'giant';
  const big = boss || giant || item.form === 'lord';
  const lord = item.form === 'lord' || (!forge && item.form === 'boss' && item.size >= s.lordRadius);
  // Picture 2 on an ordinary boss means stronger, not a second phase.
  let anchor = frame;
  const phasedLord = lord && (item.picture === 2 || item.picture === 3);
  const gateCut = phasedLord && item.state === 'break' ? wardenGateCut(item, now, baseKey) : undefined;
  if (phasedLord) {
    const phaseKey = gateCut ?? key + '_phase' + item.picture;
    const cut = frameInfo(phaseKey);
    if (cut && cut.w > 0 && cut.h > 0) {
      key = phaseKey;
      frame = cut;
      anchor = cut;
    }
  }
  // A missing standing phase must never borrow phase one's action or footprint.
  const residentLift = lord && item.look === 'enemy_la6_the_ashen_monarch' &&
    item.picture === 2 && item.state === 'break' && key === baseKey;
  const canAct = !phasedLord || key !== baseKey || gateCut === baseKey;
  const figure = 'pale' in item && item.pale !== undefined;
  // These dives clear obstacles, but the painted body skims the moving
  // hit band. Flight height would put it over a rider who dodged above it.
  const skim = !dead && item.form === 'boss' && item.state === 'strike' && (
    rocDive ||
    (item.look === 'enemy_la5_crag_wyvern_matriarch' && (item.card === 'S1' || item.card === 'S4')) ||
    (item.look === 'enemy_la2_hollowmoon_owl' && (item.card === 'S1' || item.card === 'S4')) ||
    (item.look === 'enemy_la3_bloodfen_mosquito_queen' && (item.card === 'S1' || item.card === 'S4')) ||
    (item.look === 'enemy_la7_deaths_head_moth' && (item.card === 'S1' || item.card === 'S4')) ||
    (item.look === 'enemy_la6_ember_wyrm' && (item.card === 'S1' || item.card === 'S4'))
  );
  const air = !skim && (item.pose === 'air' || item.state === 'aloft');
  const held = !dead && (item.flags & FLAG.stunned) !== 0;
  const active = !dead && !figure && !item.glamour && !held && !(item.flags & FLAG.leaving);
  const targetable = active && !(item.flags & FLAG.untargetable);
  const regular = targetable && item.form === 'regular';
  const called = item.form === 'event' || item.form === 'helper';
  const recruit = called && item.fieldRecruit === true && item.huntEntry === undefined &&
    item.raiseRise === undefined && item.splitterAge === undefined && item.clearedAt === undefined;
  // A Dive remains committed above its mark, even while the flier cannot be hit.
  const reinforcement = (targetable && called && item.card !== undefined && reinforcementCards.has(item.card)) ||
    (recruit && (active && item.card === 'Dive, Flier' || targetable && item.card === 'Ram, Telegraphed Charger'));
  // A Forge-Warden's standing key already includes its tier.
  const dread = !forge && item.form === 'boss' && item.picture === 2 && !lord;
  // A Breaker's wallStun and a Runner's shied can both be real openings.
  // The fight's flag, not the pose name or the recovery timer, decides.
  // Perch vulnerability must not hide the Owl's folded tell or wing snap.
  const volley = item.look === 'enemy_la2_hollowmoon_owl' && item.card === 'Bare-Wing Volley' &&
    (item.state === 'tell' || item.state === 'strike');
  const openBoss = !volley && boss && !lord && !figure && (!dead || item.state === undefined) && !air &&
    (item.flags & FLAG.open) !== 0 && !(item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) &&
    item.state !== 'dying' && item.state !== 'break';
  const openLord = lord && !figure && !dead && (item.flags & FLAG.open) !== 0 &&
    !(item.flags & (FLAG.stunned | FLAG.leaving)) && item.state !== 'break' &&
    item.state !== 'wallStun' && item.state !== 'dying';
  // Only 'tell' warns of an attack; 'entry' is the ring warning. The act
  // warns from its first tick (wind is still zero), including named veterans.
  if (item.state === 'tell' && !dead && !openLord && !openBoss && canAct) {
    const canTell = lord ? !(item.flags & (FLAG.stunned | FLAG.leaving))
      : boss || reinforcement || (targetable && (giant || ambushSnap(item))) ||
        ((item.form === 'regular' || elite) && !(item.flags & FLAG.leaving));
    if (canTell) {
      // The rush braces the pine across the chest; a raised club warns of the slam.
      const brace = bareThornBow(item) || ettinRushFace(item) !== undefined;
      const tellKey = key + (brace && frameInfo(key + '_strike') ? '_strike' : '_tell');
      const cut = frameInfo(tellKey);
      if (cut && cut.w > 0 && cut.h > 0) {
        key = tellKey;
        frame = cut;
      }
    }
  }
  const row = giant ? s.giant : s.rows.find(v => v.r >= item.size) ?? s.rows[s.rows.length - 1]!;
  const length = row.h * (item.size > 0 ? item.size / row.r : 1);
  const quiet = (item.flags & FLAG.reduceMotion) !== 0;
  const crossing = item.glamour?.step && !dead && !held && !quiet && !item.state
    ? glamourStep(item.glamour, item.x, item.y, item.facing) : undefined;
  const face = crossing?.face ?? (active ? ettinRushFace(item) : undefined) ?? item.facing;
  const elapsed = now - (item.stateSince ?? now);
  const duration = (item.until ?? 0) - (item.stateSince ?? 0);
  const phase = duration > 0 && item.stateSince !== undefined ? clamp(elapsed / duration) : 0.5;
  const mudDig = item.digProgress !== undefined && item.look === 'enemy_la3_mud_lurker' &&
    !dead && !figure && !(item.flags & (FLAG.leaving | FLAG.untargetable));
  // The scene keeps a blast, not an attacker. It owns no shadow, live
  // outline, freeze box or six-tick release hold after detonation.
  if (!dead && !figure && (item.state === 'strike' || item.state === 'recover') &&
      liveBurst(item, sink, baseKey, length, phase)) return;
  const roaming = item.kind === 'enemy' && (item.form === 'regular' || elite || recruit) &&
    !dead && !figure && !item.glamour && !item.card && item.state === undefined &&
    item.clearedAt === undefined && item.huntEntry === undefined && item.splitterAge === undefined &&
    item.raiseRise === undefined && item.rallyRise === undefined && item.digProgress === undefined &&
    !(item.flags & (FLAG.leaving | FLAG.untargetable | FLAG.open));
  const orbit = roaming && isFlier(item.look, elite);
  const free = roaming && !held && !quiet && item.heldSince === undefined;
  const bossBody = boss || lord;
  const hitAt = big ? item.flinchAt ?? item.hitAt : item.hitAt;
  const canReact = canAct && targetable && !quiet && item.heldSince === undefined &&
    item.state !== 'entry' && item.state !== 'break' && item.state !== 'dying';
  const hitAge = canReact && hitAt !== undefined ? now - hitAt : -1;
  const flight = free && orbit ? wingBeat(item, now) : undefined;
  let lean = 0, stretch = 1, lift = orbit ? .16 : air ? .42 : 0;
  let cycle: number | undefined, travelStride: number | undefined, idleBeat: number | undefined;
  let walker = item;
  let fallProgress: number | undefined, lastStroke: number | undefined;
  let bowlPhase: number | undefined;
  let tierResolved = false;
  let finale = false;
  let floatingCape = false;
  let alpha = !lord && item.flags & FLAG.untargetable ? s.edge.contourAlpha : 1;
  if (dead || item.state === 'dying') {
    // Lords play the fall while alive in the dying phase. deadAt starts
    // their final fade, not a second fall from an upright pose.
    const age = now - (item.deadAt ?? now);
    const life = lord ? s.fall : big ? s.stop + s.fall : gaitOf(item.look, elite).deathTicks;
    if (dead && age >= life) return;
    const stop = big && !lord ? s.stop : 0;
    const fall = !dead ? phase : lord ? 1 : clamp((age - stop) / Math.max(1, life - stop));
    // Keep the struck pose through hitstop. All phases share a fallen cut
    // on the original footprint. It is already folded, so settle it at the
    // feet instead of flattening and rotating it a second time.
    // The Archon is still on one knee in K3 and K4. A late finale
    // must not lift him from the prone field cut back onto that knee.
    const archon = lord && !dead && item.look === 'enemy_la8_the_dawn_archon';
    const landing = archon && duration > 0 ? 4 * s.finaleStep / duration : 0.35;
    const cut = lord ? finaleCut(baseKey, dead ? 6 : 1 + Math.min(5, Math.floor(Math.max(0, elapsed) / s.finaleStep))) : undefined;
    // The pennants and pending births snap off on the lethal tick.
    const down = !cut && (fall >= landing || ruinSupport(item)) ? frameInfo(baseKey + '_fall') : undefined;
    if (cut) {
      // The keys carry the action. No added shake, hit or squash,
      // including under Reduce Motion. The dead item may no longer say phase 3.
      finale = true;
      key = cut.key;
      frame = anchor = cut.frame;
      lift = 0;
      if (item.look === 'enemy_la3_the_drowned_baron') {
        // The last two cuts are cloth on the surface, then only bubbles.
        // Clear the wake before the gems sweep in, not again on deadAt.
        if (dead) return;
        const bubbles = key.endsWith('_k6');
        floatingCape = bubbles || key.endsWith('_k5');
        if (bubbles) {
          const rise = clamp(elapsed / s.finaleStep - 5);
          if (!quiet) lift = .045 * rise;
          alpha *= 1 - rise * rise * (3 - 2 * rise);
        }
      }
    } else if (down && down.w > 0 && down.h > 0) {
      key = baseKey + '_fall';
      frame = anchor = down;
      lift = 0;
      if (!quiet) stretch -= 0.08 * (1 - clamp((fall - landing) / 0.22));
    } else if (archon && fall < landing) {
      // Fold the guard immediately, keeping his feet planted and his
      // shoulders high enough to meet the kneeling cuts until K5.
      const step = Math.max(0, elapsed) / s.finaleStep;
      stretch -= .09 * clamp(step / 2) + .12 * clamp(step - 2);
      if (!quiet) lean = -.08 * clamp(step / 3);
    } else {
      // These slim Highdawn cuts otherwise stand straight through the first
      // impact flash. Start the fold immediately, keeping the painted
      // landing and the full fade on their original beats.
      const struckOnDeath = dead && !quiet && item.hitAt === item.deadAt &&
        (item.look === 'enemy_la8_choir_cantor' || item.look === 'enemy_la8_marble_acolyte');
      const drop = struckOnDeath ? .32 + .68 * clamp(fall / landing) : clamp(fall / landing);
      const wave = (item.form === 'regular' || elite || recruit) && item.splitterAge === undefined;
      if (dead && !lord && (wave || boss) && !figure && !item.glamour && !(item.flags & FLAG.leaving)) {
        const struck = boss ? bossLethalCut(item, baseKey) : lethalAttack(item, baseKey);
        if (struck) {
          // The live attack is scaled on its plain canvas. A Dread boss has
          // already selected its own paint, including the role of either Twin.
          const pose = frameInfo(dread ? struck.replace('-dread/', '/') : struck);
          if (pose && pose.w > 0 && pose.h > 0) {
            key = struck;
            frame = pose;
            tierResolved = boss;
          }
        } else if (wave && !item.diedIn && item.lastMoveSpeed !== undefined) {
          // The scene stops dead bodies. Sample their final live foot or wing
          // just once in simulation time, regardless of how late we draw.
          const last = item.deadAt! - 1;
          const hovering = isFlier(item.look, elite);
          if (hovering) lift = .16;
          if (!quiet && !(item.flags & FLAG.stunned)) {
            const live = { ...item, speed: item.lastMoveSpeed, heldTicks: item.lastMoveHeldTicks,
              deadAt: undefined, state: undefined };
            if (hovering) {
              lastStroke = wingBeat(live, last).cycle;
              lift += .032 * Math.sin(2 * Math.PI * lastStroke);
            } else {
              const age = live.since === undefined ? -1 : last - live.since - (live.heldTicks ?? 0);
              const arriving = !air && age >= 0 && age < s.arrival &&
                fieldArrival(live, baseKey, face * frame.w, frame.h, 0, age / s.arrival);
              if (!arriving) lastStroke = paceCycle(live, last);
            }
          }
        }
        if (!quiet && !(item.flags & FLAG.stunned) && drop > 0 && fall < landing) fallProgress = drop;
      }
      lean = quiet ? 0 : -0.95 * fall * fall;
      stretch -= (quiet ? 0.12 : 0.57) * fall;
      // Freeze the drive at impact, then yield to the painted landing on its normal beat.
      if (item.card === 'Bo2' && item.diedIn === 'strike' && key.endsWith('_twin_forge_wardens_hammer_strike') &&
          item.deadAt !== undefined && item.stateSince !== undefined && duration > 0) {
        bowlPhase = clamp((item.deadAt - item.stateSince) / duration);
        const weight = (1 - drop) * (quiet ? .35 : 1);
        lean += (.24 - .13 * bowlPhase) * weight;
        stretch += .07 * (1 - bowlPhase) * weight;
      }
      lift *= 1 - (dead && !lord ? drop : fall);
    }
    if (dead) alpha *= 1 - (lord ? clamp(age / life) : clamp((fall - 0.4) / 0.6));
  } else if (item.digProgress !== undefined && !figure && item.look === 'enemy_la2_root_creeper') {
    // Brace on the root mound, hook the beak down, then pull the back
    // below the claws. Keep the last targetable tick above the wake.
    const beat = item.digProgress * 3;
    const brace = clamp(beat), hook = clamp(beat - 1), sinkIn = clamp(beat - 2);
    lift = 0;
    lean = quiet ? .09 : -.10 * brace + .36 * hook - .18 * sinkIn;
    stretch = quiet ? .84 : 1 - .14 * brace - .19 * hook - .42 * sinkIn;
  } else if (mudDig) {
    // Keep both claws planted. Brace, fold the head down, then bob once.
    const beat = item.digProgress! * 3;
    const dip = clamp(beat - 1);
    const bob = clamp(beat - 2);
    const depth = .12 * clamp(beat) + .34 * dip + .24 * bob - .12 * Math.sin(Math.PI * bob);
    stretch = 1 - depth * (quiet ? .35 : 1);
  } else if (item.digProgress !== undefined && !figure && item.look === 'enemy_la4_dune_wyrmling') {
    // Plant the foreclaws, tip the snout, then fold into the sand. Keep
    // the crest and shadow until the first genuinely buried tick.
    const p = item.digProgress;
    const tuck = clamp(3 * p), plunge = clamp((3 * p - 1) / 2);
    lean = quiet ? .08 : .14 * tuck + .28 * plunge;
    stretch = quiet ? .82 : 1 - .12 * tuck - .53 * plunge * plunge;
  } else if (item.digProgress !== undefined && !figure && item.look === 'enemy_la5_ice_burrower') {
    // Coil, tip the toothed jaw down, then sink the dorsal plates into
    // the seam. Keep the last vulnerable key above the travelling ice.
    const beat = item.digProgress * 3;
    const coil = clamp(beat), tip = clamp(beat - 1), sinkIn = clamp(beat - 2);
    lift = 0;
    lean = quiet ? .13 : -.08*coil + .42*tip - .13*sinkIn;
    stretch = quiet ? .78 : 1 - .12*coil - .27*tip - .29*sinkIn;
  } else if (item.raiseRise !== undefined && !figure) {
    // Contact grace doesn't stop pursuit. Apply the rise here, then give
    // the stride clock and regional gait the same walking pose. Hit and
    // freeze rendering still see the original birth state.
    key = baseKey;
    lift = 0;
    stretch = quiet ? 1 : item.raiseRise;
    if (targetable && !quiet && (item.speed ?? 0) > 0) {
      walker = { ...item, raiseRise: undefined };
      cycle = paceCycle(walker, now);
    }
  } else if (openLord) {
    // The open window starts on recovery tick zero, before the usual release
    // hold expires. These cuts share the standing phase's canvas and feet.
    // A missing cut stays planted on that phase instead of replaying a hit.
    const openKey = key + '_open';
    const cut = canAct && frameInfo(openKey);
    if (cut && cut.w > 0 && cut.h > 0) {
      key = openKey;
      if (alternate) frame = cut;
    }
    lift = 0;
  } else if (!held) {
    const strike = striking(item.state);
    // A single-tick release can pass between draws, or go straight from tell to recovery.
    // Furnace Lance has already held its strike through the rear sparks.
    const lanceDown = lord && item.look === 'enemy_la6_the_ashen_monarch' && item.card === 'A1' &&
      item.state === 'recovery' && !phasedLord && targetable;
    const release = !lanceDown && (releasing(item, item.state, item.stateSince, now) || plantedCross(item, item.state));
    if ((strike || release) && !spreadBlades(item) && !openBoss && canAct && !(item.flags & FLAG.leaving)) {
      const strikeKey = key + (release && item.card === 'W1' && item.look === 'enemy_la3_drowned_bell_captain'
        ? '_tell' : '_strike');
      const cut = frameInfo(strikeKey);
      if (cut && cut.w > 0 && cut.h > 0) {
        key = strikeKey;
        frame = cut;
      }
    }
    const speed = item.speed ?? 0;
    const entry = huntEntry(item);
    const seconds = (now - (item.since ?? 0) - (item.heldTicks ?? 0)) / s.hz;
    const strideSpeed = quiet ? speed : hobStride(item, speed);
    const beat = seconds * Math.PI * 2 * (speed > 0 ? Math.min(4, 1.6 + strideSpeed * 0.34) : 0.68) + item.id * 2.4;
    const stride = Math.sin(beat);
    if (openBoss || (item.state === 'break' && item.look === 'enemy_la7_the_gloaming_queen')) {
      // Keep the standing footprint. The Queen's gate has its own veil
      // and train bends, not the compressed silhouette of an opening.
      lean = 0;
    } else if (item.state === 'crouch') {
      lean = -0.1;
      stretch = 0.8;
    } else if (item.state === 'wallStun' || item.state === 'opening' || item.state === 'break' || item.flags & FLAG.open) {
      lean = -0.15 * (1 - phase);
      stretch = 0.88 + 0.08 * phase;
    } else if (item.state === 'tell' || item.state === 'windup' || item.state === 'windUp') {
      const load = rimeDraw(item, key) ? 0 : Math.min(1, phase * 1.4);
      lean = -0.16 * load;
      stretch -= 0.12 * load;
    } else if (strike) {
      lean = 0.24 - 0.13 * phase;
      stretch += 0.07 * (1 - phase);
    } else if (lanceDown) {
      lean = furnaceReturn(phase);
    } else if (item.state === 'recover' || item.state === 'recovery' || item.state === 'recoil') {
      lean = 0.11 * (1 - phase) - 0.12 * Math.sin(Math.PI * phase);
      stretch -= 0.08 * (1 - phase);
    } else if (orbit) {
      // The silhouette rises, but the shadow follows only the ground point.
      if (flight) lift += .032 * Math.sin(2 * Math.PI * flight.cycle);
    } else if (speed > 0 && !entry && !crossing) {
      cycle = paceCycle(item, now);
      travelStride = stride;
    } else if (!entry && !crossing) idleBeat = beat;
    if (crossing) {
      lean = crossing.lean;
      stretch = crossing.stretch;
      lift = 0;
      key = baseKey;
    }
    if (entry) {
      stretch = entry.stretch;
      lean = entry.lean;
      lift = 0;
      key = baseKey;
    }
    // Don't change the footprint before selecting a regional hit, or
    // reintroduce a whole-body kick after a short hit has already settled.
    if (!roaming && !bossBody && hitAge >= 0 && hitAge < .12 * s.hz) {
      const kick = 1 - hitAge / (.12 * s.hz);
      lean -= 0.12 * kick;
      stretch -= 0.055 * kick;
    }
    if (quiet) {
      lean *= 0.35;
      stretch = 1 + (stretch - 1) * 0.35;
      lift = orbit ? .16 : air ? .42 : 0;
    }
  }
  if (item.sandPlunge && targetable && !openBoss) {
    // Claw into the loose sand, then spring up at the locked Landing.
    // The wake alone paints the submerged interval (pose 'under').
    const digging = item.sandPlunge === 'dig';
    const pose = baseKey + (digging ? '_tell' : '_strike');
    const cut = frameInfo(pose);
    if (cut && cut.w > 0 && cut.h > 0) {
      key = pose;
      frame = cut;
      if (!quiet) {
        const claw = Math.sin(phase * 6 * Math.PI);
        lean = digging ? .16*phase + .035*claw : -.19*(1-phase);
        stretch = digging ? 1 - .18*phase + .035*claw : 1 + .12*Math.sin(Math.PI*phase);
      }
    }
  }
  if (!dead && !figure && chimeReforming(item)) {
    const cut = frameInfo(baseKey + '_strike');
    if (cut && cut.w > 0 && cut.h > 0) {
      key = baseKey + '_strike';
      frame = cut;
    }
  }
  if (alternate) {
    if (lord && key === baseKey) key = alternate;
    anchor = frame;
  }
  // A planted arrival owns the standing footprint until the real grace
  // ends. Do not suppress a stride unless the regional pose actually exists.
  const scale = length / Math.max(frame.h, frame.w / 1.3);
  const w = face * frame.w * scale;
  const age = item.since === undefined ? -1 : now - item.since - (item.heldTicks ?? 0);
  const arrival = free && !air && !orbit && key === baseKey && age >= 0 && age < s.arrival
    ? fieldArrival(item, key, w, frame.h * scale * stretch, face * lean, age / s.arrival) : undefined;
  // The Mammoth's ranks and the Marshal's ash guards step together only
  // once the row moves. Keep their feet on the band, without helper shadows.
  if (figure && (item.look === 'enemy_la5_icebound_huskarl' || item.look === 'enemy_la6_obsidian_knight') && !quiet &&
      item.stateSince !== undefined && elapsed >= 0) {
    const gait = gaitOf(item.look, false).move;
    if (gait && gait !== 'flight') cycle = (elapsed * gait.burst) % 1;
  }
  // W4's rise owns the shoulders, not the feet. Use the chase clock for
  // the paw cut so it keeps its phase when the summoning strike ends.
  const takeoff = regular && canAct && !quiet && item.state === 'recover' && sentinelLanding(item) && duration > 0
    ? sentinelRelease(phase) : undefined;
  if (takeoff) lift = takeoff.lift;
  const stroke = flight?.cycle ?? cycle ?? lastStroke ?? (item.huntStride ? paceCycle(item, now) : undefined);
  // Giants follow their own travel beat, not the regular's wave gait.
  const giantStep = giant && !quiet && travelStride !== undefined && travelStride < 0;
  if (!arrival && (takeoff?.folded || giantStep || (stroke !== undefined && stroke < .5))) {
    const next = key + '_stride';
    const cut = frameInfo(next);
    if (cut && cut.w > 0 && cut.h > 0) key = next;
  }
  if (!arrival && idleBeat !== undefined) {
    const amount = quiet ? .35 : 1;
    stretch += .018 * Math.sin(idleBeat) * amount;
    lean += .012 * Math.cos(idleBeat) * amount;
  }
  // The tier changes only the paint. Keep the resolved pose's footprint,
  // including its fall, even when only some tougher cuts are loaded.
  const veteran = item.form === 'veteran' || (item.form === 'namedElite' && (item.flags & FLAG.veteran) !== 0);
  const tier = veteran ? 'veteran' : dread ? 'dread' : usesToughField(item) ? 'tough' : null;
  // Death keeps the opening on the standing footprint only until the
  // fallen cut replaces it. The fallen cut still gets its normal tier.
  // The wolf owns the lunge. Keep the Thane's forearm out instead of
  // swapping her to the horizontal spear and back on each wolf's release.
  const counting = targetable && !openBoss && item.huntHand && item.look === 'enemy_la2_wolfmother_thane';
  if (counting && frameInfo(baseKey + '_tell')) key = baseKey + '_tell';
  if (openBoss && key === baseKey) {
    // Resolve each tier independently. Missing Dread open falls back to
    // Dread standing, never a normal open or a lord's phase cut.
    const stand = dread ? baseKey.replace('/', '-dread/') : baseKey;
    // The first opposing head pull catches the pine across the chest.
    // Only then does the Ettin plant it in the snow for the stagger.
    const wrench = item.look === 'enemy_la5_avalanche_ettin' && item.state === 'quarrel' &&
      !quiet && phase < .2 && frameInfo(stand + '_strike');
    const cut = frameInfo(stand + '_open');
    if (wrench && wrench.w > 0 && wrench.h > 0) key = stand + '_strike';
    else if (cut && cut.w > 0 && cut.h > 0) key = stand + '_open';
    else if (dread) {
      const fallback = frameInfo(stand);
      if (fallback && fallback.w > 0 && fallback.h > 0) key = stand;
    }
  } else if (tier && !tierResolved && !(veteran && !dead && (chimeReleased(item) || bareHalberd(item) ||
      (item.chimeRecall && key.endsWith('_strike'))))) {
    const tierKey = key.replace('/', '-' + tier + '/');
    const cut = frameInfo(tierKey);
    if (cut && cut.w > 0 && cut.h > 0) key = tierKey;
  }
  // Let a resident boss opening or tier-specific pose win before replacing
  // the absent standing key. The alternate already supplied its own canvas.
  if (alternate && key === baseKey) key = alternate;
  // Both feet and shoulders use the same cycle. Keep the planted foot
  // grounded; only unsupported cuts need the old whole-body bob.
  // Lords walk into range on the fight's own clock, not the wave stride.
  // Resolve that cut while the soles are still at the ground point; a
  // missing phase or an unsupported walk keeps the ordinary travel below.
  const approach = lord && item.state === 'approach';
  const march = approach && canAct && targetable && !quiet && !air && !item.card &&
    item.heldSince === undefined && travelStride !== undefined
    ? fieldBend(item, sink, key, item.x, item.y, w, frame.h * scale * stretch * (item.rallyRise ?? 1),
      face * lean, lord, boss, elite) : undefined;
  const pace = march ?? arrival ?? (cycle === undefined ? undefined
    : fieldPace(walker, key, w, frame.h * scale * stretch, face * lean, cycle));
  if (!pace && travelStride !== undefined) {
    const amount = quiet ? .35 : 1;
    lean += .045 * (1 + travelStride) * amount;
    stretch += .036 * travelStride * amount;
    if (!quiet) lift += .055 * Math.max(0, travelStride);
  }
  let h = frame.h * scale * stretch * (item.rallyRise ?? 1), rot = face * lean;
  const turning = item.starTurn && !dead && !figure && bareHalberd(item) &&
    !(item.flags & (FLAG.stunned | FLAG.leaving)) && frameInfo(baseKey + '_strike');
  if (turning) {
    key = baseKey + '_strike';
    rot = 0;
    h = frame.h * scale;
  }
  const x = item.x, y = item.y - lift * length;
  if (regular && item.state === 'strike' && item.card === 'Single Bolt, Skirmisher' &&
      key.endsWith('/enemy_la7_will_o_wisp_strike')) {
    ({ h, rot } = wispLaunch(w, h, rot, phase, quiet));
  }
  if (regular && item.state === 'strike' && item.card === 'Single Bolt, Skirmisher' &&
      key.endsWith('/enemy_la8_choir_cantor_strike')) {
    ({ h, rot } = cantorLaunch(w, h, rot, phase, quiet));
  }
  if (item.glamour) glamourCopy(item.glamour, sink, key, item.x, item.y, w, h, rot, y - item.y);
  if (active && !quiet && spearVault(item)) vaultFeathers(item, sink, h, phase);
  // Mirror Court and Last Court copies share the Queen's look and form.
  // The scene's pale wash is their only silhouette, not a grounded body.
  if (item.ettinSide) paintEttinSide(item, sink);
  const shadow = figure || floatingCape ? null : frameInfo(SHADOW_FRAME);
  // The talons skid only when the last pass ends. Throw sand back
  // along the spent lane, not into the rider's clear path ahead.
  if (openBoss && active && !quiet && item.look === 'enemy_la4_great_roc' &&
      item.state === 'perch' && duration > 0 && elapsed >= 0 && phase < .2) {
    const t = phase * 5;
    for (const side of [-1, 1]) {
      const a = item.angle + Math.PI + side * .58;
      const d = item.size * (.34 + .93 * t);
      gustLA4(sink, item.x + d * Math.cos(a), item.y + d * Math.sin(a),
        a, item.size * (1 + t), 1 - t * t, item.id + side);
    }
  }
  // Follow the locked lane even when the sprite faces across it. The
  // recovery starts at the actual stop, including a shortened rush.
  if (regular && !quiet && item.look === 'enemy_la4_dune_scorpion' &&
      item.card === 'Ram, Telegraphed Charger' && (item.state === 'strike' || item.state === 'recover') &&
      duration > 0 && elapsed >= 0 && phase < 1 / 3) {
    const t = phase * 3, brake = item.state === 'recover';
    const c = Math.cos(item.angle), s = Math.sin(item.angle);
    const back = item.size * (brake ? .3 : 1.25 + t);
    for (const side of [-1, 1]) {
      const out = side * item.size * (.84 + t * (brake ? 1.1 : .5));
      gustLA4(sink, x - c * back - s * out, y - s * back + c * out,
        item.angle + side * (brake ? Math.PI / 2 : 2.8), item.size * (2 + t), 1 - t*t, item.id + side);
    }
  }
  if (shadow) {
    // Last Court: only the real caster plants a shadow. Set it before
    // the doubles bow, and keep it planted through the gap between fans.
    const court = item.card === 'G8' && item.look === 'enemy_la7_the_gloaming_queen';
    const footfall = item.card === 'G7' && item.look === 'enemy_la7_the_gloaming_queen';
    const plant = footfall ? 1 : court && item.state === 'tell' ? (quiet ? 1 : clamp(phase * 3))
      : court && item.state === 'strike' ? 1 : 0;
    let share = Math.min(length, item.size * 2.45) / s.edge.shadowWL * (1 + .45 * plant);
    if (finale && item.look === 'enemy_la7_the_gloaming_queen') {
      // K5 loses the train. Only the bluebell's leaves (about a third
      // of the cut) cast a shadow in K6, including the post-ring fade.
      const fold = key.endsWith('_k6') ? 1 : !quiet && key.endsWith('_k5') ? clamp(elapsed / s.finaleStep - 4) : 0;
      share += (Math.abs(w) / (3 * s.edge.shadowWL) - share) * fold;
    }
    sink.picture(SHADOW_FRAME, item.x, item.y, shadow.wL * share, shadow.hL * share,
      0, s.edge.shadowRgb, alpha * (air || orbit ? s.edge.aloftShadowAlpha : s.edge.shadowAlpha), shadow.ax, shadow.ay);
  }
  // R44: broken sand curls around the Priest's boots, not a fourth
  // spawn circle. The three accepted ground marks stay with their hazards.
  if (regular && item.look === 'enemy_la4_mirage_priest' && item.card === 'Raise, Summoner' &&
      item.state === 'tell' && duration > 0 && elapsed >= 0 && elapsed < duration) {
    const turn = quiet ? .5 : phase;
    const radius = item.size * (1.7 - .32 * turn);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 2 * (turn * .7 + i / 5);
      const dx = Math.cos(a), dy = Math.sin(a);
      const cx = item.x + radius * dx, cy = item.y + radius * .45 * dy;
      const tangent = Math.atan2(.45 * dx, -dy);
      const span = radius * Math.hypot(.45 * dx, dy);
      gustLA4(sink, cx, cy, tangent, radius * 1.15, .65 + .35 * turn, item.id + i);
      sink.add('diamond', cx, cy + radius * .035, span * .81, radius * .105, tangent, 0x6e4024, .84);
      sink.add('diamond', cx, cy, span * .76, radius * .077, tangent, 0xffedbf, .95);
    }
  }
  if (regular && item.look === 'enemy_la2_night_owlkin') owlLanding(item, sink, elapsed, duration);
  if (active && item.look === 'enemy_la5_crag_wyvern' && (item.form === 'regular' || recruit))
    wyvernDrop(item, sink);
  if (item.look === 'enemy_la3_plague_mosquito' && (regular || reinforcement))
    mosquitoLanding(item, sink, elapsed, duration);
  if (regular && !quiet && item.look === 'enemy_la8_dawn_lancer' && duration > 0 && elapsed >= 0)
    lancerDust(item, sink, phase);
  if (active && item.form === 'regular' && item.look === 'enemy_la6_ash_drake')
    drakeLanding(item, sink, elapsed, duration);
  if (item.look === 'enemy_la4_desert_roc_chick' && targetable && (regular || recruit))
    rocChickLanding(item, sink, elapsed, duration);
  // A hit can spend the landing disk before paint. Follow the body clock
  // through each landing, including the Glade moth's two Echo Dive strikes.
  if ((item.look === 'enemy_la7_gorget_moth' && active && item.form === 'elite') ||
      ((item.look === 'enemy_la7_gorget_moth' || item.look === 'enemy_la8_winged_sentinel') &&
      (regular || (item.form === 'helper' && reinforcement))))
    diveDust(item, sink, elapsed, duration);
  if (item.look === 'enemy_la8_treasury_chariot' && item.state === 'gate' && !dead && !figure &&
      item.moveAngle !== undefined && item.speed && !quiet && frameInfo('fx-pulse/streak')) {
    // The attack angle can still be the last throw. Trail the actual
    // wheel tracks as it leaves the rails; flare only once through the
    // gate, when the departing cut and its wake fade together.
    const a = item.moveAngle, c = Math.cos(a), s = Math.sin(a);
    const through = (item.flags & FLAG.leaving) !== 0;
    const length = item.size * (through ? 2.8 : 1.45);
    for (const side of [-1, 1]) {
      const offset = side * item.size * .36;
      sink.picture('fx-pulse/streak', item.x - s * offset, item.y + c * offset,
        length, item.size * (through ? .4 : .21), a, 0xffcf64, alpha * (through ? .95 : .72), 1, .5);
    }
  }
  const skidCut = regular && item.card === 'Cut-in, Pack Flanker' &&
    (item.look === 'enemy_la8_brazen_eye_wheel' || item.look === 'enemy_la6_hellhound' ||
     item.look === 'enemy_la7_gloam_hound');
  const wideCut = skidCut || (regular && item.card === 'Cut-in, Pack Flanker' &&
    (item.look === 'enemy_la3_marsh_leech' || item.look === 'enemy_la4_jackal_raider'));
  if (active && item.liveBox && (item.look === 'enemy_la2_dire_wolf' || wideCut) && frameInfo('fx-pulse/streak')) {
    // cardBox can put the long axis across the lane during takeoff.
    // Keep the pointed end at the swept rear, even on a vertical cut.
    const { x, y, hx, hy, w } = item.liveBox;
    const along = Math.abs(hx * Math.cos(item.angle) + hy * Math.sin(item.angle));
    const across = Math.abs(hy * Math.cos(item.angle) - hx * Math.sin(item.angle));
    const depth = along > across ? along : w;
    const width = along > across ? w : across;
    // Both box dimensions are half-extents, including the wolf's opening sweep.
    sink.picture('fx-pulse/streak', x, y, 2 * depth, 2 * width, item.angle,
      item.look === 'enemy_la8_brazen_eye_wheel' ? 0xfff0cb : 0xffd89b, alpha * .85, .5, .5);
  }
  if (skidCut && !quiet && item.state === 'recover' && duration > 0 && elapsed >= 0 && phase < 1/3) {
    // Recovery borrows the strike cut. Kick sparks sideways from the stop,
    // never along the untravelled remainder of an interrupted Cut-in.
    const t = 3*phase;
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      const a = item.angle + side*(Math.PI/2 + .36*i);
      const d = item.size*(.55 + t*(1.1 + .35*i));
      const px = item.x + d*Math.cos(a), py = item.y + d*Math.sin(a);
      sink.add('diamond', px, py, .21, .092, a, 0x312330, 1-t);
      sink.add('diamond', px, py, .16, .055, a, 0xffefc3, 1-t);
    }
  }
  const land = item.look[8]!;
  let bend = fallProgress !== undefined ? fieldFall(item, key, w, h, rot, fallProgress)
    : mudDig ? { from: -.22 * h, to: -.83 * h, dx: w * (1 - stretch) * .31, dy: h * (1 - stretch) * .32 }
    // Only the mounted exit keeps its gait. Leaving is still non-combat:
    // no attack, targeting, flinch or live outline is restored.
    : (active || titheExit(item) || chariotExit(item) || (hobGate(item) && !!(item.flags & FLAG.leaving))) && (canAct || residentLift) && !(orbit && !flight)
    ? pace ?? (approach ? undefined : fieldBend(item, sink, key, x, y, w, h, rot, lord, boss, elite)) : undefined;
  if (bowlPhase !== undefined && !quiet) {
    const drop = fallProgress ?? 0;
    const drive = bowlDrive(w, h, rot, bowlPhase, 1 - drop);
    bend = bend ? { dx: drive.dx + bend.dx, dy: drive.dy + bend.dy,
      from: drive.from + (bend.from - drive.from) * drop, to: drive.to + (bend.to - drive.to) * drop } : drive;
  }
  if (takeoff) bend = takeoff.bend(h);
  if (hitAge >= 0 && (free || bossBody)) {
    const duration = bossBody ? s.flinch : gaitOf(item.look, elite).hitTicks;
    if (hitAge < duration) {
      const hit = fieldHit(item, key, w, h, rot, hitAge / duration, lord);
      if (hit) bend = struckPose(bend, hit, rot);
    }
  }
  if (!figure && !dead && item.card === 'Bo2' && item.state === 'strike' &&
      key === 'field-la4-dread/enemy_la4_cinder_dung_roller_strike') {
    bend = { ...(bend ?? { dx: 0, dy: 0, from: 0, to: 0 }), pins: emptyRoller };
  }
  if (!figure && !dead && (item.ettinSide || item.state === 'quarrel')) bend = ettinHeads(item, key, sink.now ?? 0, bend);
  if (turning) bend = turnHalberd(item, w, phase, quiet);
  if (item.chimeBroken && !figure && chimeReforming(item) && key === 'field-la8/enemy_la8_chime_caller_strike')
    bend = brokenChimePose(phase, quiet, bend);
  if (marchRecovery(item) && !dead && !figure && !quiet && canAct && !(item.flags & FLAG.leaving))
    bend = settleBastion(phase, bend);
  if (counting && key.endsWith('_tell')) bend = commandGlove(item.huntAim, w, h, rot, bend, item.huntReach);
  if (item.plantedStilts && !figure && !dead)
    bend = plantHerald(item.plantedStilts, key, x, y, w, h, rot, bend);
  if (finale && !dead && !quiet && item.look === 'enemy_la5_the_winter_sovereign')
    bend = sovereignFall(key, elapsed / s.finaleStep);
  if (!figure && elite && alpha === 1 && sink.shapeOf) {
    const lines = item.flags & FLAG.veteran || item.form === 'veteran' ? s.lines.ring : s.lines.rim;
    for (const line of lines) {
      const d = sink.pixelL ? line.px * sink.pixelL : line.l;
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        sink.shapeOf(key, x + d * Math.cos(a), y + d * Math.sin(a), w, h, rot, line.rgb, 1, anchor.ax, anchor.ay, false, bend);
      }
    }
  }
  const splitForge = isForgePrimary(item, key);
  if (item.forgeRim && !dead && !figure) {
    // Trace the actual mirrored, bent pose. The broken rim stays at the
    // boots, not at the centre of the other Warden's landing ring.
    const gold = 0xffe7a0;
    const bright = item.forgeRim !== 'tell' && !quiet && sink.flashing !== 'off' && sink.flashing !== 'reduced';
    const d = Math.max(.026, (sink.pixelL ?? 0) * 1.5);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, u = Math.cos(a), v = Math.sin(a);
      if (!splitForge) sink.shapeOf?.(key, x + d*u, y + d*v, w, h, rot, gold, alpha * (bright ? 1 : .7), anchor.ax, anchor.ay, false, bend);
      if (item.forgeRim !== 'blast') {
        const r = item.size;
        sink.add('box', item.x + r*u, item.y + .48*r*v, r*.32, d*1.6, Math.atan2(.48*u, -v), gold, alpha);
      }
    }
  }
  const tint = frozenOf(item) ? iceTint() : 0xffffff;
  if (item.emptyBanner) paintEmptyBanner(item, sink, key, x, y, w, h, rot, anchor.ax, anchor.ay, bend);
  if ((openBoss && !dead && overturnedRoller(item, sink, key, x, y, w, h, tint, alpha)) ||
      (item.card === 'R8' && terraceWings(item, sink, key, x, y, w, h, rot, tint, alpha, bend)) ||
      (item.censerOut && unburdened(item, sink, x, y, w, h, rot, tint, alpha)) ||
      (active && item.card === 'Bo3' && latticeSwing(item, sink, key, x, y, w, h, rot, tint, alpha, bend)) ||
      (item.seraphHeadOut && paintEmptySeraph(item, sink, x, y, w, h, rot, tint, alpha, bend)) ||
      (item.cutLoose && paintCutLoose(item, sink, key, w, h, tint, alpha, bend)) ||
      (item.card === 'D3' && paintPharaohSeam(item, sink, key, x, y, w, h, rot, tint, alpha))) {
    noteBody(sink, item.id, x, y - h / 2, Math.abs(w), h, alpha, held, false, !quiet);
    return;
  }
  if (item.thornTie && !dead && !figure) bowThread(item.thornTie, sink, key, x, y, w, h, rot, bend);
  // The Archon's braced wing becomes loose marble, then only the ring remains.
  // All six cuts share one foot anchor. Dissolve in place before each change;
  // the dead handoff still owns the final ring's fade.
  if (finale && !dead && !quiet && item.look === 'enemy_la8_the_dawn_archon' &&
      (key.endsWith('_k4') || key.endsWith('_k5'))) {
    const age = elapsed / s.finaleStep;
    const u = clamp(2 * (age - Math.floor(age)) - 1);
    if (u > 0) {
      const share = u*u*(3 - 2*u);
      const next = key.slice(0, -1) + (key.endsWith('_k4') ? '5' : '6');
      sink.picture(next, x, y, w, h, rot, tint, alpha * share, anchor.ax, anchor.ay);
      alpha *= 1 - share;
    }
  }
  const cut = (item.drumOut || (rocDive && skim)) && !dead && !figure
    ? rocTalons(sink, key, x, y, w, h, rot, alpha) : undefined;
  // The slab stays planted during the earned tantrum.
  // Keep the open bend and foot anchor, but show the empty fists landing
  // at both peaks of the hammer motion.
  if (openBoss && item.look === 'enemy_la7_briar_boggart' && item.state === 'tantrum' &&
      key.endsWith('_open') && item.stateSince !== undefined && item.until !== undefined &&
      now >= item.stateSince && now < item.until) {
    const beat = 2 * (now - item.stateSince) / (item.until - item.stateSince);
    const fists = key.slice(0, -5) + (quiet || beat % 1 >= .4 ? '_strike' : '_tell');
    if (frameInfo(fists)) key = fists;
  } else if (item.stonePlanted && !dread && !dead && !figure &&
      (item.state === 'rest' || item.state === 'recovery' || item.state === 'opening')) {
    // Both the idle club and the haul cut contain a second carved slab
    // at the boss's feet. Keep the haul bend but reach with empty fists
    // until the field actually releases the standing stone.
    const hands = baseKey + '_strike';
    if (frameInfo(hands)) key = hands;
  }
  const rising = active && item.state === 'entry' && item.look === 'enemy_la7_spore_duchess';
  // The Dread cut has a fully lit crown baked into it. Once lifted,
  // only the carried or planted cap should show the fuse count.
  const lifting = dread && !dead && !figure && item.card === 'Bo4' && item.state === 'tell' &&
    key === 'field-la7-dread/enemy_la7_spore_duchess_tell' && frameInfo(baseKey + '_tell');
  if (lifting) key = baseKey + '_tell';
  if (rising) duchessHem(item, sink, false);
  // B2 and B3 share the raised-fists cut. Only Smash carries the stone.
  // Both fists (80,48 and 235,20 in 320×304) sit above the full bend
  // threshold. Lay the spiral behind them until the floor takes over.
  if (!dead && !figure && item.card === 'B2' && item.state === 'tell' &&
      key === 'field-la7/enemy_la7_briar_boggart_tell' && frameInfo('props-la7/pillar')) {
    const v = (24 / 304 - 1) * h;
    const gx = x - v * Math.sin(rot) + (bend?.dx ?? 0);
    const gy = y + v * Math.cos(rot) + (bend?.dy ?? 0);
    sink.picture('props-la7/pillar', gx, gy, .42 * h, .8 * h,
      rot + Math.sign(w) * (Math.PI / 2 - .18), tint, alpha, .5, .5);
  }
  if (item.snagRoot && openBoss && key.endsWith('_open'))
    snagLink(item.snagRoot, sink, x, y, w, h, rot);
  // Never stamp the pair, including its hit silhouette, over each individual target.
  if (!splitForge || !forgePrimary(item, sink, key, x, y, w, h, rot, tint, alpha))
    sink.picture(key, x, y, w, h, rot, tint, alpha, anchor.ax, anchor.ay, false, cut, bend);
  // EN17-2: the khopesh holds back while the sand tail spins up. Keep
  // the curls on the painted hem; regular Shell Snap has no floor mark.
  if (regular && !quiet && item.look === 'enemy_la4_sand_wraith' && item.card === 'Shell Snap, Splitter' &&
      item.state === 'tell' && duration > 0 && elapsed >= 0 && elapsed < duration) {
    const turn = Math.PI * 2 * phase * (1 + phase);
    for (let i = 0; i < 2; i++) {
      const a = turn + i * Math.PI;
      const u = w * (.08 + (.22 - .08 * i) * Math.cos(a));
      const v = h * (-.23 + .11 * i + .045 * Math.sin(a));
      gustLA4(sink, x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot),
        rot + Math.atan2(.24 * Math.cos(a), -Math.sign(w) * Math.sin(a)),
        h * (.35 - .1 * i), alpha * (.62 + .38 * phase), item.id + i);
    }
  }
  if (rising) duchessHem(item, sink, true);
  if (lifting) lowerGreatCap(item, sink, now, x, y, w, h);
  if (active && item.look === 'enemy_la7_lantern_courtier') nockLure(item, sink, key, x, y, w, h, rot, alpha, bend);
  if (counting && item.huntHand === 'interrupt' && key.endsWith('_tell')) paintHuntHand(sink, x, y, w, h, rot, bend);
  if (!dead && !figure) {
    if (hobGate(item)) hobEscape(item, sink, x, y, w, h, rot, bend);
    if (item.card === 'W1' && item.stateSince !== undefined && key.endsWith('/enemy_la3_drowned_bell_captain_tell') &&
        releasing(item, item.state, item.stateSince, now))
      watchFlare(sink, now - item.stateSince, x, y, w, h, rot, bend);
    if (active && item.hydraAcid && key.endsWith('/enemy_la3_fen_hydra_spawn_tell'))
      acidLip(sink, x, y, w, h, rot, anchor.ax, anchor.ay, bend);
    if (item.hydraFan && key.endsWith('/enemy_la3_fen_hydra_spawn_strike'))
      hydraRelease(item.hydraFan, sink, x, y, w, h, rot, anchor.ax, anchor.ay, bend, item.card);
    if (item.backdraftBloom === 'seam' && key.endsWith('_open')) paintBloomSeam(item, sink, x, y, w, h, rot, bend);
    if (item.armourBreak && key.endsWith('_open')) crackedShoulder(item, sink, x, y, w, h, rot, bend);
    if (item.rackVent !== undefined && key.endsWith('_open'))
      paintRackVent(sink, item.rackVent, quiet, x, y, w, h, rot, bend);
    if (item.look === 'enemy_la7_deaths_head_moth') mothSearchEyes(item, sink, key, x, y, w, h, rot, bend);
    if (item.look === 'enemy_la7_hollow_herald' && openBoss) fallenSilk(item, sink);
    if (item.look === 'enemy_la5_frostbow_draugr' && item.state === 'beat' && openBoss && key.endsWith('_open'))
      mendFrostbow(item, sink, x, y, w, h, rot, alpha, bend);
    if (item.look === 'enemy_la5_icebound_mortarman' && openBoss && key.endsWith('_open') &&
        (item.state === 'blasted' || item.state === 'beat'))
      mortarSoot(item, sink, x, y, w, h, rot, alpha, bend);
    if (item.look === 'enemy_la8_smoke_chain_bearer' && openBoss && key.endsWith('_open'))
      snagFace(item, sink, x, y, w, h, rot, alpha, bend);
    if (active && item.look === 'enemy_la7_spore_duchess') duchessSpores(item, sink, key, x, y, h, rot, bend);
    if (item.look === 'enemy_la8_gold_seam_titan' && item.state === 'drumStagger' && openBoss && key.endsWith('_open'))
      staggerSeams(item, sink, x, y, w, h, rot, alpha, bend);
    if (item.state === 'wallStun') titanImpact(item, sink);
    if (active && item.look === 'enemy_la8_treasury_chariot')
      chariotCues(item, sink, x, y, w, h, rot, bend, hitAge / s.flinch);
    if (item.astrolabe || item.card === 'W4') hostRings(item, sink, key, x, y, w, h, rot, bend);
    if (active && item.card === 'W3') hostMace(item, sink, key, x, y, w, h, rot, bend);
    if (targetable && ruinSupport(item)) citadelSignal(item, sink, key, x, y, w, h, rot, bend);
    // The field painter admits enemy_laN_* only. Use its signed width so the
    // drawn weapon and the attacking hand flip together on a left-facing cut.
    if (regular || reinforcement) {
      const socket = rimeDraw(item, key) ||
        (land === '8' && item.card === 'Single Bolt, Skirmisher' && item.state === 'strike') ? bend : undefined;
      rangedAttacks[land]?.(item, sink, key, x + (socket?.dx ?? 0), y + (socket?.dy ?? 0), w, h, rot);
    }
    // A Plunderer always has a purse. Its optional extra coin is unrelated.
    // Follow the coffer through both pace and impact. The cargo painter
    // already applies its own Back Kick while the attack card is live.
    const load = free ? bend : undefined;
    if (regular) cargo[item.look]?.(item, sink, key, x + (load?.dx ?? 0), y + (load?.dy ?? 0), w, h, rot);
    if (elite && alpha === 1) {
      if (item.spit && bend && !quiet && key.endsWith('/enemy_la3_venom_toad_strike'))
        toadRelease(sink, item.spit, x, y, w, h, rot, bend);
      eliteAttacks[land]?.(item, sink, key, x, y, w, h, rot, bend);
      if (item.card === 'Deep Fuse, elite Sapper') fuseSeams[land]?.(item, sink, key, x, y, w, h, rot);
    }
    if (lord) lordAttacks[land]?.(item, sink, key, x, y, w, h, rot, bend);
    if (item.hartHinge) paintHartHinge(item, sink, key, x, y, w, h, rot, bend);
    if (item.platformCrew) paintPlatformCrew(item, sink, key, x, y, w, h, rot, alpha);
    if (item.card === 'S3') frostThroat(item, sink, key, x, y, w, h, rot, anchor.ax, anchor.ay);
    if (active && item.state === 'tell' && (item.card === 'B1' || item.card === 'B4') &&
        key.endsWith('/enemy_la6_basalt_behemoth_tell'))
      rushHeel(sink, x, y, w, h, rot, phase, quiet);
    if ((item.card === 'M1' || item.card === 'M4') && alpha === 1)
      slagFan(item, sink, key, x, y, w, h, rot, bend);
    if (item.groove) fusedGroove(item.groove, sink, x, y, w, h, rot, alpha, key, phase, quiet);
    if (item.arbiterAngles || item.arbiterWall || item.arbiterRelease !== undefined)
      paintArbiterAngles(item, sink, key, x + (bend?.dx ?? 0), y + (bend?.dy ?? 0), w, h, rot, phase);
    if (item.horizonBarrage && key.endsWith('/enemy_la4_jackal_sun_archer_tell'))
      horizonBarrage(item.horizonBarrage, sink, x, y, w, h, rot, bend, quiet ? 1 : phase);
    if (item.wolfCount) paintWolfCount(item, sink, Math.abs(w), h);
    if (item.card === 'G4') paintTreantSeam(item, sink);
  }
  if (!finale && !splitForge && item.flags & (FLAG.flash | FLAG.hitTint)) {
    const hit = hitLookOf(sink.flashing, item.form);
    const capped = hit === 'tint' || quiet || (item.flags & FLAG.hitTint) !== 0;
    if (hit !== 'none' && (!capped || item.hitAt === undefined || now - item.hitAt < s.hit.ticks)) {
      sink.shapeOf?.(key, x, y, w, h, rot, s.hit.rgb, alpha * (capped ? s.hit.alpha : HIT_LOOK.onAlpha), anchor.ax, anchor.ay, false, bend);
    }
  }
  if (forge && openBoss && !dead && key.endsWith('_open'))
    forgeBreath(item, sink, x, y, w, h, rot, alpha, bend);
  // The scene's frozen/thawed status item owns the crystal around this box.
  noteBody(sink, item.id, x, y - h / 2, Math.abs(w), h, alpha, held, false, !quiet);
}
