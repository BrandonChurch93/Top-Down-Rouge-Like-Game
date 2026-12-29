import type { BossFight, Enemy, State } from '../../sim/contract/index';
import { enemyById } from '../../sim/contract/index';
import { kitCardNumber, settingNumber } from '../../data/index';
import { mirrorOwn, SUN_MIRROR_FLANK_KEY } from '../../sim/boss/marksman-la4';
import { SUN_SHADE } from '../../world/floors/sun-mirror';
import { runnerOwn } from '../../sim/boss/runner';
import { marksmanOwn, type Shot } from '../../sim/boss/marksman';
import { thornOwn, THORN_STAKES_KEY } from '../../sim/boss/marksman-la2';
import { facingDeadShare } from './bodies';
import { bombardierOwn } from '../../sim/boss/bombardier';
import { holdStillKept } from '../../sim/boss/bombardier-la1';
import { CROSSFIRE_KEY, rimsOf } from '../../sim/boss/bombardier-la6';
import { CRACKED_STEP_PLATES_KEY, platesOwn } from '../../sim/boss/breaker-la6';
import { trampleOwn, TRAMPLE_KEY } from '../../sim/boss/bombardier-la7';
import { SAND_PLUNGE_COLLAPSE_KEY } from '../../sim/boss/runner-la4';
import { sandPlungeOf } from '../../world/burrow-wake';
import { ticksOf } from '../../sim/contract/ticks';
import { skylordOwn } from '../../sim/boss/skylord';
import { warlordOwn } from '../../sim/boss/warlord';
import { crewOwn } from '../../sim/boss/warlord-la5';
import { BREAK_THE_SQUARE_KEY, squareOwn } from '../../sim/boss/warlord-la8';
import { BARE_WING_VOLLEY, BARE_WING_VOLLEY_KEY, volleyOwn } from '../../sim/boss/skylord-la2';
import { BUCK_THE_DOWNDRAFT, BUCK_THE_DOWNDRAFT_KEY, downdraftOwn } from '../../sim/boss/skylord-la4';
import { breathOwn, onBreathFlank } from '../../sim/boss/skylord-la5';
import { dustKept } from '../../sim/boss/skylord-la7';
import { lookFor } from '../../world/index';
import { listAcidBackwash } from '../../world/acid-backwash';
import { rocApproach } from '../../world/roc-downdraft';
import { arbiterAngles, arbiterWall } from '../../world/arbiter-angles';
import { listBankBells } from '../../world/bank-bells';
import { chariotRails } from '../../world/chariot-rails';
import { cinderHuskOf } from '../../world/cinder-husk';
import { cutLooseOf } from '../../world/cut-loose';
import { emptyBanner } from '../../world/empty-banner';
import { captainMuster } from '../../world/captain-muster';
import { ettinSide } from '../../world/ettin-side';
import { frostBreathStage } from '../../world/frost-throat';
import { fusedGrooveState } from '../../world/fused-groove';
import { thornTie } from '../../world/thorn-string';
import { hartHinge } from '../../world/hart-hinge';
import { HOST_SQUARE, hostBreak, hostSquare } from '../../world/host-square';
import { pinShadowOf } from '../../world/pin-shadow';
import { platformPose } from '../../world/platform-crew';
import { SPORE_BUD, sporeBuds } from '../../world/spore-buds';
import { FALSE_MOORINGS_KEY, mooringsOwn } from '../../sim/boss/bombardier-la3';
import { wolfCut, wolfFollowThrough } from '../../world/wolf-count';
import { forgePose } from './forge-roles';
import { FLAG, type DrawItem } from './kinds';

/** Role timers are authoritative. No second clock or retained counter on the scene. */
export function bossBodyCues(it: DrawItem, state: State, fight: BossFight, e: Enemy, alpha: number): void {
  if (fight.stage !== 'fight') return;
  const now = state.clock.tick;
  if (it.look === 'enemy_la7_briar_boggart' && e.id === fight.enemyId && it.picture !== 2) {
    // A blocked planting leaves the slab in hand. Only the real barrier
    // owns it, not the Smash timer or the presence of a shelter strip.
    const slab = state.field.barriers?.find(b => b.what === 'stone' && b.owner === 'boss' && b.ownerId === e.id);
    if (slab) {
      it.stonePlanted = true;
      if (it.state === 'opening' || it.state === 'tantrum' || it.state === 'recovery')
        it.facing = slab.shape.x < e.pos.x ? -1 : 1;
    }
  }
  if (it.look === 'enemy_la4_great_roc' && e.id === fight.enemyId && fight.own[BUCK_THE_DOWNDRAFT_KEY]) {
    const role = skylordOwn(fight), beat = role.inter, gust = downdraftOwn(fight);
    if (beat?.name === BUCK_THE_DOWNDRAFT && gust.shown && !gust.bucked &&
        (beat.part === 'tell' || beat.part === 'recovery')) {
      // The first loop may hold the cone before either downstroke.
      it.rocGust = beat.part === 'tell' ? 0 : progress(now, role);
      it.angle = gust.dir;
      if (Math.abs(Math.cos(gust.dir)) > facingDeadShare()) it.facing = Math.cos(gust.dir) < 0 ? -1 : 1;
    }
  }
  // The first lock drops the keg immediately, so there is no post-lock hunt.
  // Show it during the wind-up only while the rider has held the entire count.
  if (it.look === 'enemy_la1_powder_badger' && it.state === 'windup') {
    const kept = holdStillKept(fight);
    if (kept && kept.still > 0) {
      const lob = bombardierOwn(fight);
      if (lob.attack === 'lob' && kept.still >= state.clock.tick - lob.from) {
        it.state = 'lost';
        it.stateSince = lob.from;
        it.until = lob.until;
      }
    }
  }
  if (it.look === 'enemy_la1_powder_badger' && it.card === 'Bo1') {
    const lost = holdStillKept(fight)?.lost;
    if (lost !== undefined && lost >= 0) {
      // Hold Still cancels the next throw, not the rings already in flight.
      // The same hunt spans their tell and strike, ending at the yelp.
      it.state = 'lost';
      it.stateSince = lost;
      it.until = bombardierOwn(fight).lob.ends;
    }
  }
  // Empty Basin snaps to a legal causeway, not the Baron's aim at the rider.
  if (it.card === 'B6' && it.look === 'enemy_la3_the_drowned_baron') {
    const stem = state.hazards.find(h => h.card === 'B6' && h.owner === 'boss' &&
      h.own['part'] === 'stem' && h.phase === (it.state === 'tell' ? 'tell' : 'live'));
    if (stem?.shape.kind === 'box') {
      it.basinArm = 'stem';
      it.angle = Math.atan2(stem.shape.hy, stem.shape.hx);
    }
  }
  if (it.look === 'enemy_la6_basalt_behemoth' && fight.open && fight.own[CRACKED_STEP_PLATES_KEY] &&
      platesOwn(fight).broke) it.armourBreak = true;
  if (it.card === 'W1' && it.state === 'strike' && it.look === 'enemy_la2_the_horned_warden' &&
      state.hazards.some(h => h.owner === 'boss' && h.ownerId === e.id && h.card === 'W1' &&
        h.phase === 'live' && (h.own['part'] === 'left' || h.own['part'] === 'right'))) {
    it.antlerFork = true;
  }
  if (it.look === 'enemy_la6_twin_forge_wardens') {
    forgePose(it, fight, e);
    if (fight.own[CROSSFIRE_KEY]) {
      const rim = rimsOf(state, fight).find(r => r.id === e.id);
      if (rim) {
        // A later shell still marks Hammer's boots while the first flashes his armour.
        const struck = rim.foot && e.id !== fight.enemyId &&
          bombardierOwn(fight).blasts.some(b => b.attack === 'lob' && b.twin);
        it.forgeRim = struck ? 'both' : rim.foot ? 'tell' : 'blast';
      }
    }
  }
  if (fight.own['warlord.la6']) it.emptyBanner = emptyBanner(fight, e, now);
  else if (e.form === 'helper' && fight.own['warlord']) it.emptyBanner = captainMuster(state, e);
  if (it.look === 'enemy_la2_dire_wolf') {
    // Broken Hunt belongs to the boss. The guard's ordinary act can still be
    // recovering, and its feet can move away from the already locked bite.
    const cut = wolfCut(state, e);
    if (cut && cut.lane.shape.kind === 'box') {
      const box = cut.lane.shape, live = cut.lane.phase === 'live';
      it.wolfCount = cut.count;
      it.card = 'Cut-in, Pack Flanker';
      it.state = live ? 'strike' : 'tell';
      it.stateSince = cut.from;
      it.until = live ? cut.lane.endAt : cut.lane.liveAt;
      it.angle = Math.atan2(box.hy, box.hx);
      if (box.hx !== 0) it.facing = box.hx < 0 ? -1 : 1;
      if (live) it.liveBox = box;
    } else {
      const pose = wolfFollowThrough(fight, e);
      if (pose) {
        it.card = 'Cut-in, Pack Flanker';
        it.state = pose.state;
        it.stateSince = pose.from;
        it.until = pose.until;
        it.angle = Math.atan2(pose.dy, pose.dx);
        if (pose.dx !== 0) it.facing = pose.dx < 0 ? -1 : 1;
        it.liveBox = undefined;
      }
    }
  }
  if (e.form === 'helper' && fight.own['bombardier.la4']) {
    const t = cinderHuskOf(state, e.id, alpha);
    if (t !== undefined) {
      it.state = 'cinderHusk';
      it.t = t;
    }
  }
  if (e.id !== fight.enemyId) return;
  if (it.look === 'enemy_la7_deaths_head_moth' && it.state === 'perch' && fight.own.skylord) {
    // The attack card is gone at touchdown. Keep the last pass's bearing
    // until lift-off; the separate dust search faces its cloud instead.
    const { x0, y0, x1, y1 } = skylordOwn(fight).lane;
    it.angle = Math.atan2(y1 - y0, x1 - x0);
    if (Math.abs(x1 - x0) > facingDeadShare() * Math.hypot(x1 - x0, y1 - y0)) it.facing = x1 < x0 ? -1 : 1;
  }
  if (it.look === 'enemy_la7_deaths_head_moth' && it.state === 'beat') {
    // Search the cloud even if the rider crosses behind the landed wings.
    // Only the next Swoop gets a fresh aim.
    const dust = dustKept(fight);
    const cloud = dust?.clouds.find(c => c.id === dust.lost?.cloud);
    if (cloud) {
      const dx = cloud.x - e.pos.x;
      it.angle = Math.atan2(cloud.y - e.pos.y, dx);
      it.facing = dx < 0 ? -1 : 1;
    }
  }
  if ((it.look === 'enemy_la1_fox_plunder_rider' || it.look === 'enemy_la7_hob_horse_thief' ||
       it.look === 'enemy_la6_ashen_tithe_rider') &&
      it.state === 'shied' && fight.own.runner) {
    // Keep the rear on the last stride. The Hob's shadow stays behind
    // its horse; Greed Turn twists the collector, not the whole hound.
    it.angle = runnerOwn(fight).head;
    const dx = Math.cos(it.angle);
    if (Math.abs(dx) >= facingDeadShare()) it.facing = dx < 0 ? -1 : 1;
  }
  if (fight.own[BREAK_THE_SQUARE_KEY]) {
    const square = squareOwn(fight), role = warlordOwn(fight);
    // A broken door can still owe a marked Reave. Wait for the actual stand.
    if (fight.open && role.inter?.part === 'stand' && square.broke === role.loop)
      it.astrolabe = { phase: 'loose', t: progress(now, role) };
    else if (square.formed && square.align)
      it.astrolabe = { phase: 'align', t: progress(now, square.align) };
    else if (role.phase === 'tell' && role.attack === 'call')
      it.astrolabe = { phase: 'call', t: progress(now, role) };
  }
  if ((it.look === 'enemy_la8_treasury_chariot' || it.look === 'enemy_la7_hob_horse_thief' ||
       it.look === 'enemy_la1_fox_plunder_rider') &&
      it.state === 'gate' && fight.own.runner) {
    // The mount may steer around a pillar. The rider points at the exit.
    const { gate, from } = runnerOwn(fight);
    if (gate) {
      it.angle = Math.atan2(gate.y - it.y, gate.x - it.x);
      it.stateSince = from;
    }
  }
  // Leap the Rail carries the horse past the rider. Keep its forelegs on
  // the impact side when the attack card clears and the wheel lifts.
  if (it.look === 'enemy_la8_treasury_chariot' && fight.own.runner &&
      (it.state === 'gored' || (it.card === 'R3' && (it.state === 'tell' || it.state === 'strike')))) {
    const dx = Math.cos(runnerOwn(fight).aim);
    if (Math.abs(dx) > facingDeadShare()) it.facing = dx < 0 ? -1 : 1;
  }
  // On equal release ticks keep the first leg: the Archer aims at the
  // mirror, not along the outgoing reflection or at the moving rider.
  // A close exit from Reload substitutes Tracking Burst for the Keep fan.
  // A crossing can put the second lock on the other side before bolt one fires.
  const trackLock = it.look === 'enemy_la1_brigand_quarrelmaster' ||
    it.look === 'enemy_la8_arbiter_of_rays' || it.look === 'enemy_la6_ruin_arbalester' ||
    it.look === 'enemy_la4_jackal_sun_archer';
  if ((it.look === 'enemy_la2_briar_huntmistress' || trackLock) && it.card === 'M2' && fight.own.marksman &&
      (it.state === 'tell' || it.state === 'strike')) {
    // The act aims at the newest lock. At release the bow must recoil along
    // the firing line instead, even when two later warnings already exist.
    const role = marksmanOwn(fight);
    const cinder = it.look === 'enemy_la6_ruin_arbalester';
    let firing: Shot | undefined, pending: Shot | undefined;
    for (const shot of role.shots) {
      if (trackLock && shot.attack === 'burst' && shot.liveAt > now &&
          (!pending || (cinder ? shot.liveAt < pending.liveAt : shot.liveAt > pending.liveAt))) pending = shot;
      if (shot.attack === 'burst' && shot.liveAt <= now && now < shot.endAt &&
          (!firing || shot.liveAt > firing.liveAt)) firing = shot;
    }
    // The burst stays in strike across all three bolts. Crank the stock
    // between flights, even if a later lock has already crossed the bow.
    if (cinder && it.state === 'strike' && !firing && pending) {
      it.state = 'tell';
      it.stateSince = pending.endAt - ticksOf(settingNumber('marksman.burst.gap_s'));
      it.until = pending.liveAt;
    }
    // Fixed Angles can snap
    // the sceptre to a compass stop while its halo previews the next one.
    const aim = firing ?? pending;
    if (it.look === 'enemy_la8_arbiter_of_rays' && firing) it.arbiterRelease = firing.liveAt;
    if (aim) it.angle = Math.atan2(aim.y1 - aim.y0, aim.x1 - aim.x0);
    if (!trackLock || Math.abs(Math.cos(it.angle)) > facingDeadShare()) it.facing = Math.cos(it.angle) < 0 ? -1 : 1;
  }
  if (it.look === 'enemy_la7_lantern_courtier' && it.state === 'tell' && fight.own.marksman &&
      (it.card === 'M1' || it.card === 'M4')) {
    // The wall can switch sides or widen at close range. Never fill its gap.
    const attack = it.card === 'M4' ? 'wall' : 'fan';
    it.courtierFan = marksmanOwn(fight).shots.filter(s => s.attack === attack && now < s.liveAt)
      .map(s => Math.atan2(s.y1 - s.y0, s.x1 - s.x0));
  }
  if (it.look === 'enemy_la7_lantern_courtier' && it.card === 'M2' && fight.own.marksman &&
      (it.state === 'tell' || it.state === 'strike')) {
    // The rider can cross behind the far arch between locks. Show each
    // new line, then return the bow to the first release for the second
    // half of the remaining hold. Never turn with an arrow in flight.
    const { shots, burst } = marksmanOwn(fight);
    const first = shots.find(s => s.attack === 'burst');
    const latestAt = burst.began + ticksOf((burst.shown - 1) * settingNumber('marksman.burst.gap_s'));
    const shot = it.state === 'strike' || (first && now - latestAt >= first.liveAt - now)
      ? first : shots.find(s => s.attack === 'burst' && s.nth === burst.shown - 1);
    if (shot) {
      const dx = (shot.bent?.mx ?? shot.x0) - e.pos.x;
      const dy = (shot.bent?.my ?? shot.y0) - e.pos.y;
      if (Math.abs(dx) > facingDeadShare() * Math.hypot(dx, dy)) it.facing = dx < 0 ? -1 : 1;
      it.run = shot.nth;
      it.arc = shot.bent ? (shot.nth % 2 ? -1 : 1) : 0;
      // The first segment is the actual flight direction at the string.
      // A straight fallback supplies the same endpoints without a bend.
      // Later pieces have their own liveAt, but the arrow has already
      // left the string. Only rearm for the next whole bolt.
      const release = shot.bent?.from ?? shot.liveAt;
      // End the short nock trace at this lock's mouth, not at the rider
      // or the origin of a subsequent piece of the same curve.
      it.x2 = shot.bent?.mx ?? shot.x0;
      it.y2 = shot.bent?.my ?? shot.y0;
      if (it.state === 'strike' && now < release) it.lureNocked = true;
      if (now <= release) it.angle = Math.atan2(shot.y1 - shot.y0, shot.x1 - shot.x0);
    }
  }
  if (it.look === 'enemy_la6_the_ashen_monarch' && (it.picture === 2 || it.picture === 3) && it.card === 'A6' &&
      (it.state === 'tell' || it.state === 'strike')) {
    // The disk stays on the lock even if the rider crosses behind him.
    // Only the live sector, not the whole printed fan, turns the lance.
    for (const h of state.hazards) {
      if (h.ownerId !== e.id || h.card !== 'A6' || h.phase === 'spent') continue;
      if (h.shape.kind === 'circle') {
        it.hungDisk = h.shape;
        if (h.shape.x !== e.pos.x) it.facing = h.shape.x < e.pos.x ? -1 : 1;
        if (h.phase === 'live') it.hungChain = 'censer';
      } else if (h.phase === 'live' && h.shape.kind === 'sector') {
        it.facing = Math.cos(h.shape.dir) < 0 ? -1 : 1;
        it.hungChain = 'lance';
      }
    }
  }
  if (it.look === 'enemy_la2_hollowmoon_owl' && fight.enemyId === e.id && fight.own[BARE_WING_VOLLEY_KEY]) {
    const role = skylordOwn(fight), beat = role.inter;
    // Touchdown clears the card. Keep the talons on the completed pass
    // rather than mirroring back toward the rider as the bite ends.
    if (role.phase === 'perch') {
      const { x0, y0, x1, y1 } = role.lane;
      it.angle = Math.atan2(y1 - y0, x1 - x0);
      if (Math.abs(x1 - x0) > facingDeadShare() * Math.hypot(x1 - x0, y1 - y0)) it.facing = x1 < x0 ? -1 : 1;
    }
    // The second perch is vulnerable even while the six quills are winding up.
    // Follow their locked fan, not the rider crossing the Owl's facing line.
    if (role.phase === 'beat' && beat?.name === BARE_WING_VOLLEY &&
        (beat.part === 'tell' || beat.part === 'strike' || beat.part === 'recovery' ||
          (beat.part === 'stand' && fight.open))) {
      // A counter can replace recovery after the body act was stamped.
      // Take the won opening's clock immediately, without replaying release.
      it.card = beat.part === 'stand' ? '' : BARE_WING_VOLLEY;
      it.state = beat.part === 'stand' ? 'wingStagger' : beat.part;
      it.stateSince = role.from;
      it.until = role.until;
      const owl = volleyOwn(fight);
      it.angle = owl.face;
      it.arc = beat.part === 'recovery' ? -owl.stripped * Math.PI / 2 : 0;
      it.facing = Math.cos(it.angle) < 0 ? -1 : 1;
    }
  }
  if (it.card === 'S4' && fight.own.skylord) {
    const role = skylordOwn(fight);
    const owl = it.look === 'enemy_la2_hollowmoon_owl';
    const descending = owl || it.look === 'enemy_la5_crag_wyvern_matriarch' || it.look === 'enemy_la6_ember_wyrm';
    if (owl) it.run = role.dive;
    // The act keeps the first aim. Bank out on that bearing, then turn
    // above the field before the talons descend. Never follow a preview.
    if (it.state === 'strike' || (descending && it.state === 'tell' && progress(now + alpha, role) >= .5)) {
      const { x0, y0, x1, y1 } = role.lane;
      const dx = x1 - x0, dy = y1 - y0;
      it.angle = Math.atan2(dy, dx);
      if (Math.abs(dx) > facingDeadShare() * Math.hypot(dx, dy)) it.facing = dx < 0 ? -1 : 1;
    }
  }
  if (it.card === 'Bo1' && it.state === 'tell' && fight.own.bombardier) {
    it.lobThrown = bombardierOwn(fight).lob.thrown;
  }
  if (it.look === 'enemy_la7_spore_duchess' && fight.own[TRAMPLE_KEY]) {
    it.wiltOwed = trampleOwn(fight).owed;
  }
  if (it.look === 'enemy_la2_rotcap_sporemother' && fight.open && fight.own.bombardier) {
    const stand = bombardierOwn(fight).inter;
    if (stand?.part === 'stand' && stand.instead && stand.next === 'roll') it.backdraftBloom = 'seam';
  }
  if (it.look === 'enemy_la2_reliquary_hart') it.hartHinge = hartHinge(fight, e, now, state.rider.pos);
  if (it.look === 'enemy_la5_mammoth_bull') {
    it.platformCrew = platformPose(fight);
    // A flank hit can open the platform after the recovery act was stamped.
    // Start the banner drop on that hit, not at the old recovery's last pose.
    if (fight.open && it.platformCrew === 'silent') {
      const role = warlordOwn(fight);
      if (role.inter?.part === 'stand') {
        it.stateSince = role.from;
        it.until = role.until;
      }
    }
    if (it.platformCrew === 'tell' || it.platformCrew === 'strike') it.platformLines = crewOwn(fight).lines;
    // The crew locks with the Bull. Turning the picture after the rider
    // swaps the tusks and the exposed rump without turning either bolt.
    if (it.state === 'beat' && it.platformCrew && it.platformCrew !== 'watch' &&
        (it.platformCrew !== 'silent' || fight.open))
      it.facing = Math.cos(it.angle) < 0 ? -1 : 1;
  }
  if (it.look === 'enemy_la5_avalanche_ettin') it.ettinSide = ettinSide(fight);
  it.cutLoose = cutLooseOf(state, e.id, alpha);
  it.groove = fusedGrooveState(fight, e.id, now);
  if (it.look === 'enemy_la2_briar_huntmistress' && fight.own[THORN_STAKES_KEY]) {
    it.thornTie = thornTie(fight, now);
    const vine = thornOwn(fight);
    if (vine.earned && it.card === 'M2' && it.state === 'strike') it.thornSnap = vine.snap?.tick;
  }
  if (it.look === 'enemy_la3_marsh_gas_ferryman' && fight.open && fight.own[FALSE_MOORINGS_KEY]) {
    const role = bombardierOwn(fight);
    // A vented pocket stays in the fight forever. Only the replacement
    // stand is its payoff, never a later self-blast or loop opening.
    if (role.inter?.part === 'stand' && role.inter.instead && role.inter.next !== 'blasted' &&
        mooringsOwn(fight).pockets.some(p => p.by === 'trench' && p.state === 'vented')) {
      it.rackVent = progress(now + alpha, role);
    }
  }
  it.arbiterAngles = arbiterAngles(fight, now);
  if (it.card === 'M4') it.arbiterWall = arbiterWall(fight, now);
  if (it.card === 'M4' && fight.own.marksman && it.state === 'tell' &&
      (it.look === 'enemy_la4_jackal_sun_archer' || it.look === 'enemy_la6_ruin_arbalester')) {
    const wall = marksmanOwn(fight);
    // The way-out check can switch sides or widen the gap. Keep the bow
    // with the accepted lock even when the horse crosses during the draw.
    if (wall.attack === 'wall' && wall.phase === 'tell') {
      it.angle = wall.aim;
      if (Math.abs(Math.cos(it.angle)) > facingDeadShare()) it.facing = Math.cos(it.angle) < 0 ? -1 : 1;
      it.horizonBarrage = wall.shots.filter(s => s.attack === 'wall' && s.liveAt > now)
        .map(s => Math.atan2(s.y1 - s.y0, s.x1 - s.x0));
    }
  }
  const breath = frostBreathStage(fight, e.id);
  if (breath) {
    const role = skylordOwn(fight);
    it.breathFlank = onBreathFlank(e.pos, state.rider.pos, breathOwn(fight).dir, settingNumber('matriarch.breath_cone_deg'));
    it.state = breath;
    it.card = 'S3';
    it.stateSince = role.from;
    it.until = role.until;
    it.facing = Math.cos(it.angle) < 0 ? -1 : 1;
  }
}

type FloorItem = (kind: 'prop' | 'warning' | 'ring', id: number, x: number, y: number, size: number) => DrawItem;
type Seen = (x: number, y: number, size: number) => boolean;

function progress(tick: number, role: { from: number; until: number }): number {
  return Math.max(0, Math.min(1, (tick - role.from) / Math.max(1, role.until - role.from)));
}

/** Neutral ground goes under real hazards. Use the role's locked positions, not the rider's current aim. */
export function bossFloorCues(state: State, fight: BossFight, reduceMotion: boolean, seen: Seen, add: FloorItem): void {
  const now = state.clock.tick;
  const flags = reduceMotion ? FLAG.reduceMotion : 0;
  const square = hostSquare(fight, now, state.enemies);
  const floor = square ?? chariotRails(state);
  if (floor && lookFor('ring', floor.look, '')) {
    Object.assign(add('ring', fight.fight, floor.x, floor.y, floor.size), floor, { flags });
  }
  if (fight.stage === 'fight' && fight.own[BREAK_THE_SQUARE_KEY]) {
    const host = squareOwn(fight), role = warlordOwn(fight);
    // Posts vanish on entry through the door. The guards can still hit while
    // Reave finishes and through both openings, until another square forms.
    const released = !host.formed && host.broke >= 0;
    for (const e of state.enemies) {
      if (e.gone || !e.contact) continue;
      const walking = square && e.post && (e.pos.x !== e.post.x || e.pos.y !== e.post.y);
      if (!walking && !(released && role.guards.some(g => g.id === e.id))) continue;
      const it = add('ring', e.id, e.pos.x, e.pos.y, e.radius);
      it.look = HOST_SQUARE;
      it.state = 'hostContact';
    }
    const split = hostBreak(fight, now);
    if (split) Object.assign(add('ring', fight.fight, split.x, split.y, split.size), split,
      { flags, t: reduceMotion ? .5 : split.t });
  }
  const sign = pinShadowOf(state, fight);
  if (fight.own[SUN_MIRROR_FLANK_KEY]) {
    const sight = mirrorOwn(fight).sight;
    const archer = sight && enemyById(state, fight.enemyId);
    if (sight && archer && !archer.gone && lookFor('warning', SUN_SHADE, '')) {
      // Earlier arrows can still be firing. Shade follows the gold face
      // that staggers() tests, never the current recoil or sprite mirror.
      const { x, y } = archer.pos;
      const it = add('warning', sight.hazard, x, y, settingNumber('sunarcher.flank_range_L'));
      it.look = SUN_SHADE;
      it.angle = Math.atan2(y - sight.fy, x - sight.fx);
    }
  }
  if (sign && lookFor('warning', sign.look, '')) {
    Object.assign(add('warning', 0, sign.x, sign.y, sign.size), sign, { flags });
  }
  for (const bud of sporeBuds(fight, now)) {
    if (!seen(bud.x, bud.y, bud.r)) continue;
    const it = add('prop', -1, bud.x, bud.y, bud.r);
    it.look = SPORE_BUD;
    it.t = bud.grown;
    it.flags = flags;
  }
  if (state.meta.level.land === 3) {
    const prop = (id: number, x: number, y: number, size: number) => add('prop', id, x, y, size);
    listBankBells(state, prop, reduceMotion);
    listAcidBackwash(state, prop);
  }
  if (fight.own[SAND_PLUNGE_COLLAPSE_KEY] !== undefined) {
    const role = runnerOwn(fight), beat = role.inter;
    const plunge = sandPlungeOf(state);
    if (plunge === 'dig' && beat) {
      for (const shape of beat.neutral) {
        if (shape.kind !== 'circle') continue;
        const it = add('warning', 0, shape.x, shape.y, shape.r);
        it.look = 'burrow';
        it.shape = shape.kind;
        it.t = progress(now, role);
        it.flags = flags;
      }
    } else if (plunge === 'collapse' && now - role.from < ticksOf(.32)) {
      // The counter spends the neutral circle immediately. Fold its sand
      // into the stationary claws, never into the escaping ridge.
      const body = enemyById(state, fight.enemyId);
      if (body && !body.gone) {
        const it = add('warning', 0, body.pos.x, body.pos.y, settingNumber('goldthief.burrow_ring_L'));
        it.look = 'burrow';
        it.sandPlunge = plunge;
        it.t = (now - role.from) / ticksOf(.32);
        it.flags = flags;
      }
    }
  }
  if (fight.own[BUCK_THE_DOWNDRAFT_KEY] !== undefined) {
    const role = skylordOwn(fight), beat = role.inter, gust = downdraftOwn(fight);
    if (beat?.name === BUCK_THE_DOWNDRAFT && gust.shown && !gust.bucked &&
      (beat.part === 'tell' || beat.part === 'recovery')) {
      for (const shape of beat.neutral) {
        if (shape.kind !== 'sector') continue;
        const it = add('warning', 0, shape.x, shape.y, shape.rOuter);
        it.look = 'roc-downdraft';
        if (fight.ring) it.rocReach = rocApproach(state, fight.ring, shape);
        it.shape = shape.kind;
        it.size2 = shape.rInner;
        it.angle = shape.dir;
        it.arc = shape.halfAngle;
        it.value = gust.outside ? 1 : 0;
        // The Cry tests distance from the body, but the gust starts at its chest.
        const roc = enemyById(state, fight.enemyId);
        if (!gust.outside && roc) {
          const radius = kitCardNumber('S3', 'Strike', 'to_L');
          it.x2 = roc.pos.x + radius * Math.cos(shape.dir);
          it.y2 = roc.pos.y + radius * Math.sin(shape.dir);
        }
        it.t = beat.part === 'tell' ? 0 : progress(now, role);
        it.flags = flags;
      }
    }
  }
}
