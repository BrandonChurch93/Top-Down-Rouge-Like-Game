/**
 * THE IRON SNARES AND THE MAW OF THE PIT (game-plan/GAME-PLAN-catalogue.md l.23: "Toothed iron traps left in the
 * rider's wake.", the picture WE4-3; l.188, the Maw of the Pit; game-plan/BALANCE-weapons.md l.603 to l.640,
 * Weapon 10: "Traps dropped behind the knight root and Bleed what steps in. Maw of the Pit places four snares in a
 * ring round the knight that pull foes in and bite three times."; l.134: "armed 0.30 s after landing", "a snap is
 * live for 0.10 s"; game-plan/SOUND.md l.303 to l.307, W029 to W033: "a flat heavy clank, a short slither of
 * chain, then two quick dry clicks as its spring locks", the snap, an unsprung snare going, the Maw's pull, its
 * bite). THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "THE LOOKS OF THE WEAPONS THAT HAVE NO LINE ... one weapon
 * at a time, base and evolved together ... Each new look goes on the list of looks that wait on my look".
 *
 * THE ITEM the scene hands (src/contracts/world.ts, kind shape, a circle: x, y its middle, size its radius,
 * state the rules' phase, stateSince and until the rules' ticks, endAt and keptUntil on a shape the rules let
 * go), of the rules' ONE shape a snare (src/sim/weapons/iron_snares.ts, `snare<n>`):
 *   - WAITING: its radius the circle that springs it; in the phase `tell` from the tick it lands until it arms,
 *     `armed` after, to the end of its armed life;
 *   - SPRUNG: its radius the circle that bites (Area scales it), live from the tick it sprang until its last
 *     bite and its pull are through. `stateSince` is the tick the snare LANDED in both, so the tick it sprang is
 *     read back from `until` by the ticks a sprung snare of its form is live (the rules' own sum, from the data).
 *
 * WHAT IS LAID. THE TRAP ITSELF, the weapon's own icon cut by script (assets-src/fx-snare; evolved, the Maw's
 * jaws, assets-src/fx-maw), on the rules' place. Both irons fit the trigger, not the larger area of the bite.
 * IT LANDS over the rules' tell (it comes down
 * onto its place and stands fainter until it arms) and stands whole once armed. PICK: this tell IS drawn, where
 * every other weapon's is not (weapons.ts, notTell): what is laid is no shape on the floor before a blow, it is
 * the trap, a thing the knight dropped, and the sound of its landing is the plan's (W029).
 * THE SNAP: the jaws shut (the picture drawn lower than it is high, on its place) and an OPEN BURST is thrown
 * from the circle that springs it out to the circle that hits: strokes of the trap's pale iron, wedges of its
 * dark iron between them, bare floor between those. Never a closed ring and never a glow on the floor: both are
 * danger's alone (game-plan/LEAD-RULINGS.md l.377). THE MAW shuts for the live ticks of each of its bites and
 * opens between two; for the ticks of its pull, strokes run in toward the jaws from the pull's radius.
 * The plain iron stays shut without the burst while its catch is rooted. Otherwise the spent trap fades.
 *
 * THE CAP (BALANCE-weapons.md l.1211: "ground effects (Censer smoke, Plague Mire pools, snares, Fireball scorch)
 * never draw above this opacity anywhere, so a ground danger mark under them reads"): nothing is laid over
 * `most`, and no two parts lie over each other: the strokes begin where the iron's circle ends and stand apart.
 * THE COLOURS of the strokes are the trap's own, MEASURED by the cut: greys, never the danger colour (l.1212).
 * No added light is laid. This file reads no clock and keeps no memory.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { eased } from './hatchets';
import { ringLeft } from './pyre';
import type { FrameBook, SettingsOf } from './steel';

export const SNARE_LOOK = 'iron_snares';
/** The rules' id of the evolved form (src/sim/contract/types.ts, Slot.form): the Maw of the Pit. */
export const MAW_FORM = 'evolved';
export const SNARE_PART = 'fx-snare';
/** The radius the trap's part is cut for (assets-src/fx-snare/part.json, size.setting): the circle that springs a snare. */
export const SNARE_PART_SETTING = 'w_snares_trigger_radius_L';
export const SNARE_FRAME = `${SNARE_PART}/open`;
export const MAW_PART = 'fx-maw';
/** The radius the jaws' part is cut for (assets-src/fx-maw/part.json, size.setting): the circle the Maw's jaws bite in. */
export const MAW_PART_SETTING = 'w_snares_snap_radius_L_evolved';
export const MAW_FRAME = `${MAW_PART}/open`;

/**
 * The trap's own two greys, MEASURED by the cut (assets-src/fx-snare/pieces/index.json; held to it by
 * tests/world/effects/snares.test.ts): the middle colours of its pale and of its dark iron. The pale shows on a
 * dark floor, the dark on a pale paving.
 */
export const SNARE_CUT = { pale: 0xd5cfc8, dark: 0x3d3734 } as const;
// Height of fx-flail/chain in the common pack, even before its sheet arrives.
const LINK_HEIGHT = 0.140654;
/** The ember in the Maw's jaws, MEASURED by its cut (assets-src/fx-maw/pieces/index.json): the icon's own paint, laid by no code; an amber and no red. */
export const MAW_CUT = { ember: 0xfbab17 } as const;

/** THE PICKS of the look, each one line (none is a number of the game: shares and counts). */
export const SNARES = {
  /** PICK: until it arms the trap stands at this share of an armed trap's strength: the arming is seen. */
  unarmed: 0.6,
  /** PICK: the trap comes down onto its place over this share of its tell, from `dropR` of its own radius above it, out of nothing. */
  land: 0.5,
  dropR: 0.6,
  /** PICK: shut, the jaws are drawn at this share of the picture's height (no picture of a shut trap is cut: a take, asked of the lead). */
  shut: 0.55,
  /** PICK: the strokes of the burst, evenly round; each as wide as this share of the iron's radius. */
  spokes: 8,
  spokeWide: 0.16,
  /** Iron splinters follow the full-reach wedges over the ticks of a snap. */
  burstFrom: 0.4,
  /** PICK: a wedge of dark iron between two strokes: this share of the half angle between them, at this share of the strokes' strength. */
  wedge: 0.5,
  wedgeAlpha: 0.6,
  /** Strokes of the Maw's pull, evenly spaced; width as a share of the iron radius. */
  streaks: 8,
  streakWide: 0.12,
} as const;

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** What the painter is handed by whoever names it (index.ts), each read by name from the data. */
export interface SnareFacts {
  /** The plan's most opacity of a ground effect (`weapon_ground_alpha_max`). */
  readonly most: number;
  /** The radius the trap's part is cut for (SNARE_PART_SETTING) and the jaws' (MAW_PART_SETTING). */
  readonly trapRadiusL: number;
  readonly mawRadiusL: number;
  /** The ticks from a snare's landing to its arming (`w_snares_armed_after_s`). */
  readonly armTicks: number;
  /** The ticks a snap or a bite is live (`w_snares_hit_s`). */
  readonly hitTicks: number;
  /** The Maw's bites, the ticks between two, the ticks of its pull and the pull's radius (`w_snares_bites_evolved`, `w_snares_bite_gap_s_evolved`, `w_snares_pull_s_evolved`, `w_snares_pull_radius_L_evolved`). */
  readonly bites: number;
  readonly biteGapTicks: number;
  readonly pullTicks: number;
  readonly pullRadiusL: number;
}

/** A turn that is a snare's own: two side by side do not throw one burst the same way round. The numbers are a hash's, not the game's. */
function turnOf(id: number): number {
  const v = Math.sin((Number(id) || 0) * 12.9898 + 78.233) * 43758.5453;
  return (v - Math.floor(v)) * TURN;
}

// Limit a radial stroke by the inner wall faces, allowing for its half
// width. For a wedge, bound the outward projection of its whole arc.
function reach(item: WorldItem, angle: number, radius: number, pad: number, half = 0): number {
  const b = item.bounds;
  if (!b) return radius;
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const limit = (gap: number, dir: number) => {
    if (gap >= radius+pad) return;
    const outward = half ? Math.cos(Math.max(0, Math.acos(dir)-half)) : dir;
    if (outward > 0) radius = Math.min(radius, (gap-pad)/outward);
  };
  if (b.x0 !== null) limit(item.x-b.x0, -dx);
  if (b.x1 !== null) limit(b.x1-item.x, dx);
  if (b.y0 !== null) limit(item.y-b.y0, -dy);
  if (b.y1 !== null) limit(b.y1-item.y, dy);
  return radius;
}

/**
 * The painter of the look's one circle. It reads the item and the sink and nothing else. `settings`: the
 * player's Effect brightness, which the burst and the pull answer to (an effect, BALANCE-weapons.md l.1209);
 * the iron is a thing on the ground and is laid as it is (as the hatchet, the stone and the falcon are).
 */
export function ironSnare(book: FrameBook, settings: SettingsOf, facts: SnareFacts): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.shape !== 'circle' || !(item.size > 0)) return;
    const most = clamp01(facts.most);
    const maw = item.form === MAW_FORM;
    // Borrow the other cut only for its silhouette. Timing and pull still
    // belong to the cast, even when one of the sheets is unavailable.
    let name = maw ? MAW_FRAME : SNARE_FRAME;
    let frame = book(name);
    if (!frame) {
      name = maw ? SNARE_FRAME : MAW_FRAME;
      frame = book(name);
    }
    if (!frame) {
      name = 'fx-flail/chain';
      frame = book(name);
    }
    // Any snare can resume before either jaw arrives, with no Flail in
    // the loadout to supply the chain. Use resident steel for both rails.
    if (!frame) {
      name = 'fx-knife/knife';
      frame = book(name);
    }
    if (!frame) return;
    const ironR = Math.min(item.size, facts.trapRadiusL);
    const scale = ironR / (name === MAW_FRAME ? facts.mawRadiusL : facts.trapRadiusL);
    const left = ringLeft(item, sink);
    if (!(left > 0) || !(most > 0)) return;
    const now = sink.now ?? item.endAt ?? item.until ?? 0;
    const born = item.stateSince ?? now;
    // one trap lies the other way round than its neighbour (the picture mirrored about its own middle)
    const side = (Number(item.id) || 0) % 2 === 0 ? 1 : -1;
    const iron = (y: number, high: number, alpha: number): void => {
      if (!(alpha > 0)) return;
      if (name === SNARE_FRAME || name === MAW_FRAME) {
        // The Maw bites down toward its planted lower jaw. Keep the bottom
        // edge at the same world Y through all three bites and the hold.
        const ay = maw && high < 1 ? 1 - (1 - frame.ay) / high : frame.ay;
        sink.picture(name, item.x, y, frame.wL * side * scale, frame.hL * high * scale, 0, WHITE, alpha, frame.ax, ay, false);
        return;
      }
      // Two painted iron rails with inward teeth when neither jaw cut stands.
      const rise = ironR * high;
      // Match the lower edge of the resident rail (.52 offset + half its height).
      if (maw) y += (.52 + .34 / 2) * (ironR - rise);
      for (const jaw of [-1, 1]) {
        const dir = name === 'fx-knife/knife' ? jaw : 1;
        sink.picture(name, item.x, y + jaw * .52 * rise, dir * 1.4 * ironR, .34 * rise, 0, WHITE, alpha, frame.ax, frame.ay, false);
        for (let tooth = -1; tooth <= 1; tooth++) {
          sink.add('tri', item.x + tooth * .45 * ironR, y + jaw * .31 * rise,
            .42 * rise, .34 * ironR, -jaw * Math.PI / 2, SNARE_CUT.pale, alpha);
        }
      }
    };

    if (item.state === 'tell') {
      // LANDING: down onto its place out of nothing, then still and faint until it arms.
      const u = facts.armTicks > 1 ? clamp01((now - born) / (facts.armTicks - 1)) : 1;
      const down = SNARES.land > 0 ? eased(clamp01(u / SNARES.land)) : 1;
      const top = item.bounds?.y0;
      const y = item.y - ironR * SNARES.dropR * (1 - down);
      iron(top == null ? y : Math.max(top + ironR, y), 1, most * SNARES.unarmed * Math.max(down, 1 / Math.max(1, facts.armTicks)) * left);
      return;
    }
    if (item.state === 'armed') {
      iron(item.y, 1, most * left);
      // Cinder Fall washes the dark iron into the paving. Pick out the two
      // toothed edges, not a second danger ring, under the same ground cap.
      if (item.look === 'stormward_snares' && item.endAt === undefined &&
          sink.markOver?.(item.x - ironR, item.y - ironR, item.x + ironR, item.y + ironR)) {
        const strength = most * clamp01(settings(sink).brightness);
        const rake = -side * .43, c = Math.cos(rake), s = Math.sin(rake);
        for (const jaw of [-1, 1]) {
          const rim = jaw * .65 * ironR;
          sink.add('box', item.x - rim * s, item.y + rim * c, 1.04 * ironR, .09 * ironR, rake, 0x8cdaff, strength);
          for (let tooth = -1; tooth <= 1; tooth++) {
            const u = tooth * .4 * ironR, v = jaw * (.6 - .12 * tooth * tooth) * ironR;
            sink.add('tri', item.x + u * c - v * s, item.y + u * s + v * c, .42 * ironR, .32 * ironR,
              rake - jaw * Math.PI / 2, 0xb9efff, strength);
          }
        }
      }
      return;
    }
    if (item.state === 'held') {
      // The burst can catch feet beyond the jaws. Join each surviving
      // catch to the iron, not to the rider or the old burst perimeter.
      const wire = item.snareCatches && book('fx-flail/chain');
      for (const foot of item.snareCatches ?? []) {
        const dx = foot.x - item.x, dy = foot.y - item.y;
        // The closed jaws already cover this hub. Running every chain
        // through it stacks full-strength strips over the same patch of
        // telegraph and Mire. Start at the hub and keep the foot fixed.
        const distance = Math.hypot(dx, dy);
        const hub = ironR * SNARES.shut;
        if (distance <= hub) continue;
        const length = distance - hub;
        const angle = Math.atan2(dy, dx);
        const mid = .5 * (1 + hub / distance);
        const x = item.x + dx * mid, y = item.y + dy * mid;
        if (wire) {
          sink.picture('fx-flail/chain', x, y, length, wire.hL, angle, WHITE, most, wire.ax, wire.ay, false);
          continue;
        }
        // Keep the links inside the same strip as the optional painted chain.
        sink.add('box', x, y, length, LINK_HEIGHT, angle, SNARE_CUT.dark, most);
        const links = Math.max(1, Math.round(length / LINK_HEIGHT));
        for (let i = 0; i < links; i++) {
          const t = (hub + length * (i + .5) / links) / distance;
          sink.add('box', item.x + dx * t, item.y + dy * t, length / links * .35,
            LINK_HEIGHT * (i % 2 ? .45 : .85), angle, SNARE_CUT.pale, most);
        }
      }
      iron(item.y, SNARES.shut, most);
      return;
    }

    // SPRUNG. The ticks a sprung snare of this form is live (the rules' sum), and so the tick it sprang.
    const bites = maw ? Math.max(1, facts.bites) : 1;
    const gap = maw ? facts.biteGapTicks : 0;
    const span = Math.max((bites - 1) * gap + facts.hitTicks, maw ? facts.pullTicks : 0);
    const sprungAt = (item.until ?? now) + 1 - span;
    const gone = item.endAt !== undefined;
    const into = gone ? span - 1 : Math.max(0, now - sprungAt);
    const bite = gap > 0 ? Math.min(bites - 1, Math.floor(into / gap)) : 0;
    const biting = gone || into - bite * gap < facts.hitTicks;
    iron(item.y, biting ? SNARES.shut : 1, most * left);
    // A lethal catch leaves no root to hold the jaws. Fade only the
    // closed iron, not a full-radius strike after the last live bite.
    if (gone) return;

    const bright = clamp01(settings(sink).brightness);
    const strength = most * bright * left;
    if (!(strength > 0)) return;
    const turn = turnOf(item.id);
    // The entire snap hurts on tick one. Only the loose splinters travel.
    const room = item.size - ironR;
    if (room > 0 && biting) {
      const spent = facts.hitTicks <= 1 ? 1 : clamp01((into - bite * gap) / (facts.hitTicks - 1));
      const tip = ironR + room * (SNARES.burstFrom + (1 - SNARES.burstFrom) * spent);
      const wide = ironR * SNARES.spokeWide;
      const between = TURN / SNARES.spokes;
      const half = (between / 2) * SNARES.wedge;
      for (let k = 0; k < SNARES.spokes; k++) {
        const a = turn + k * between;
        const edge = a + between/2;
        const far = reach(item, edge, item.size, 0, half);
        if (far > ironR) sink.add('sector', item.x, item.y, far, far, edge, k%2 ? SNARE_CUT.pale : SNARE_CUT.dark, strength * SNARES.wedgeAlpha, half, ironR / far);
        // Leave the radial gaps for the inward pull on evolved bites.
        if (maw) continue;
        const long = reach(item, a, Math.sqrt(tip*tip-wide*wide/4), wide/2) - ironR;
        if (long > 0) sink.add('fade', item.x + Math.cos(a) * (ironR + long / 2), item.y + Math.sin(a) * (ironR + long / 2), long, wide, a, SNARE_CUT.pale, strength);
      }
    }
    // THE MAW'S PULL: strokes running in from the pull's radius toward the jaws, for the ticks of the pull.
    const way = facts.pullRadiusL - facts.mawRadiusL;
    if (maw && way > 0 && into < facts.pullTicks) {
      const v = (into + 1) / facts.pullTicks;
      const head = facts.pullRadiusL - way * eased(v);
      // New arrivals can still be pulled at the rim on the last tick. Only the inner end moves.
      const between = TURN / SNARES.streaks;
      const wide = ironR * SNARES.streakWide;
      for (let k = 0; k < SNARES.streaks; k++) {
        const a = turn + k * between;
        const len = reach(item, a, facts.pullRadiusL, wide / 2) - head;
        if (len > 0) sink.add('fade', item.x + Math.cos(a) * (head + len / 2), item.y + Math.sin(a) * (head + len / 2), len, wide, a, k % 2 === 0 ? SNARE_CUT.pale : SNARE_CUT.dark, strength);
      }
    }
  };
}
