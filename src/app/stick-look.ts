// The touch stick as it is drawn: a ring and a knob, by code, nothing painted.
// game-plan/BALANCE-feel.md l.274: "Look of the stick, ring (LR245, PROPOSAL): drawn by code, nothing painted. A
// pale cream line 3 pt wide at about 65% with a dark line 1 pt wide outside it at about 35%, the inside black at
// 10%; diameters 116, 145 and 174 pt for `small`, `medium` and `large`."
// l.275: "Look of the stick, knob (LR245, PROPOSAL): a dark iron disc at about 75% with a pale cream rim 2 pt wide,
// 40% of the ring's diameter (46, 58 and 70 pt). No red (the danger colour is reserved) and no gold. How strong it
// is and how it moves is a `build check`."
// game-plan/LEAD-RULINGS.md LR338: "Default `floating`: nothing is drawn until the first touch, and the ring
// appears where the thumb lands. `fixed`: the ring is drawn at rest."
// The lead's order of Dec 5, 2026, 7:49 PM MT (a row of the first ten minutes for a player by touch).
// And the ring and the knob under the aim thumb, in the same look (kit/addenda/064, rule 7): `aimDrawn`.
//
// This file says WHAT is drawn, as circles in the canvas's px; src/app/game.ts draws them. It holds no state.
import { settingNumber } from '../data/index';
import { proseNumber, touchStickPlace } from '../data/views';
import styles from '../data/ui/styles.json';
import type { WindowLayout } from '../ui/window-rule';
import { stickZoneTop } from './inputs/touch';

/** Per cent: a unit, not a number of the game. */
const PCT = 100;
/**
 * The plan's two sentences as the data holds them (src/data/views.json `prose`, the data's DV68: fourteen values
 * read from BALANCE-feel.md l.274 and l.275; a strength is the plan's per cent). tests/app/stick-look.test.ts
 * holds each to the plan's own line, which it reads from the file.
 * The ring's diameters are NOT read here: the ring is as wide as the stick reaches (BALANCE-feel.md l.271: the
 * radius of the size, src/app/open.ts `touchStickRadiusPt`), which the test holds to l.274's three diameters,
 * and the knob's to l.275's three by the share below.
 */
export const RING_LOOK = {
  linePt: proseNumber('touch_ring_line_pt'), lineShare: proseNumber('touch_ring_line_pct') / PCT,
  outerPt: proseNumber('touch_ring_outer_line_pt'), outerShare: proseNumber('touch_ring_outer_line_pct') / PCT,
  insideShare: proseNumber('touch_ring_inside_pct') / PCT,
} as const;
export const KNOB_LOOK = { discShare: proseNumber('touch_knob_disc_pct') / PCT, rimPt: proseNumber('touch_knob_rim_pt'), ofRing: proseNumber('touch_knob_of_ring_pct') / PCT } as const;

/**
 * The colours, by the plan's words. PICKS (BALANCE-feel.md l.274 and l.275 name colours in words and no value;
 * each is the kit's own colour nearest the word, src/data/ui/styles.json; to undo: change the row read here):
 * "pale cream" is the kit's light ink of an icon; the "dark line" outside is the focus ring's own dark line
 * (the same build: a line with a dark line outside it); "dark iron" is the kit's dark ink of an icon, since the
 * kit names no iron colour by a value; "black" is black.
 */
export const STICK_INK = { cream: styles.icon_colors.light, dark: styles.focus_ring.dark, iron: styles.icon_colors.dark, black: 'black' } as const;

/** One circle of the stick: its middle and radius in px; a face, a line, or both. A line's `width` lies half on each side of the radius. */
export interface StickCircle {
  part: 'inside' | 'line' | 'outer' | 'disc' | 'rim';
  x: number; y: number; r: number;
  fill?: { color: string; alpha: number };
  line?: { color: string; alpha: number; width: number };
}

const HALF = 2;

/**
 * The circles of a stick whose middle stands at `middle`, of radius `reachPx`, with the finger at `finger`
 * (null: no finger, the knob rests in the middle); `pxPerPt` turns the plan's pt into the canvas's px.
 * PICKS (the plan gives the widths and the diameters and not which edge a diameter is measured at, nor how the
 * knob moves: "how it moves is a `build check`"):
 * (a) the ring's diameter is the cream line's OUTER edge, the stick's own reach, so the dark line lies wholly
 *     outside the reach and the cream line wholly inside it;
 * (b) the knob's diameter is its rim's outer edge; the rim reads at the knob's own share;
 * (c) the knob's middle is where the finger is, and never farther from the ring's middle than the reach: at the
 *     reach it stands on the ring's line;
 * (d) the ring is drawn where the STEERING middle stands, at once: in the chase (src/app/inputs/touch.ts) it
 *     comes after the finger on the same move, with no easing, since the plan gives no rate.
 * To undo any of them: this one function.
 */
export function stickCircles(middle: { x: number; y: number }, finger: { x: number; y: number } | null, reachPx: number, pxPerPt: number): StickCircle[] {
  const ring = RING_LOOK, knob = KNOB_LOOK;
  const line = ring.linePt * pxPerPt, outer = ring.outerPt * pxPerPt, rim = knob.rimPt * pxPerPt;
  const dx = finger === null ? 0 : finger.x - middle.x, dy = finger === null ? 0 : finger.y - middle.y;
  const far = Math.sqrt(dx * dx + dy * dy);
  const k = far > reachPx ? reachPx / far : 1;
  const at = { x: middle.x + dx * k, y: middle.y + dy * k };
  const disc = reachPx * knob.ofRing;
  return [
    { part: 'inside', x: middle.x, y: middle.y, r: reachPx, fill: { color: STICK_INK.black, alpha: ring.insideShare } },
    { part: 'line', x: middle.x, y: middle.y, r: reachPx - line / HALF, line: { color: STICK_INK.cream, alpha: ring.lineShare, width: line } },
    { part: 'outer', x: middle.x, y: middle.y, r: reachPx + outer / HALF, line: { color: STICK_INK.dark, alpha: ring.outerShare, width: outer } },
    { part: 'disc', x: at.x, y: at.y, r: disc, fill: { color: STICK_INK.iron, alpha: knob.discShare } },
    { part: 'rim', x: at.x, y: at.y, r: disc - rim / HALF, line: { color: STICK_INK.cream, alpha: knob.discShare, width: rim } },
  ];
}

/** What the page knows of the stick at a drawing. */
export interface StickNow {
  /** The ride takes steering (no hand, no pause, no menu over it). */
  riding: boolean;
  /** The window is a touch one. */
  touch: boolean;
  /** The player's `touch_stick_mode`, as the settings' word. */
  mode: string;
  /** The stick's middle while a finger is on it, else null (TouchStick.middle). */
  middle: { x: number; y: number } | null;
  /** Where that finger is, else null. */
  finger: { x: number; y: number } | null;
  /** Where the fixed stick stands at rest. */
  rest: { x: number; y: number };
  reachPx: number;
  pxPerPt: number;
}

/** The word of the mode whose ring is drawn at rest (LR338). */
export const FIXED = 'fixed';

/**
 * THE FIXED STICK AT REST IS DRAWN AT HALF STRENGTH (the lead's ruling of Dec 5, 2026, 8:56 PM MT, on a sheet of
 * the fixed stick at rest over a foe, where a foe under the knob was "a dark shape one can miss": "in the fixed
 * mode, while NO finger is down, the whole stick (ring, its dark line, the inside, the knob and its rim) is
 * drawn at half the plans strength; from the step a finger lands it is drawn at the plans strength, and at half
 * again from the step the finger lifts; no easing. The floating stick is untouched").
 * THE HALF IS THE DATA'S (the same ruling: "The half is ONE named value in one place of your folder", "a row
 * owed to the data"; laid by the data builder as `touch_stick_rest_strength`, his mail of Dec 6, 2026, 10:12 AM
 * MT): the share of the plan's strength (BALANCE-feel.md l.274, l.275) each part is drawn at, read by its name.
 */
export const REST_STRENGTH = settingNumber('touch_stick_rest_strength');

type Viewport = { width: number; height: number };

/**
 * The stick as drawn now, or nothing (LR338). Floating: nothing until a finger is on it, then the ring where
 * the thumb landed (and where the chase has drawn it since). Fixed: the ring at rest at its place, the knob in
 * its middle, at `REST_STRENGTH` of the plan's strength; and at the plan's strength, the knob with the finger,
 * while one is on it.
 * PICK (LR338 says when the ring appears and not when it goes): nothing is drawn while the ride takes no
 * steering (a hand, a pause, a menu), nor at rest in a window that is not a touch one. To undo: the first line.
 */
export function stickDrawn(now: StickNow, viewport?: Viewport): StickCircle[] {
  if (!now.riding) return [];
  if (now.middle !== null) return activeCircles(now, viewport);
  if (now.mode !== FIXED || !now.touch) return [];
  return stickCircles(now.rest, null, now.reachPx, now.pxPerPt).map((c) => ({
    ...c,
    ...(c.fill === undefined ? {} : { fill: { ...c.fill, alpha: c.fill.alpha * REST_STRENGTH } }),
    ...(c.line === undefined ? {} : { line: { ...c.line, alpha: c.line.alpha * REST_STRENGTH } }),
  }));
}

/** What the page knows of the aim thumb at a drawing (kit/addenda/064, rule 7). No mode, no place at rest, no window: it has none of them. */
export interface AimNow {
  /** The ride takes steering, as `StickNow.riding`. */
  riding: boolean;
  /** Where the ring stands while a thumb aims, else null: THE PAGE'S ONE WORD (src/app/game.ts `stickNow`). */
  middle: { x: number; y: number } | null;
  /** Where that thumb is, else null (Thumbs.aimFinger). */
  finger: { x: number; y: number } | null;
  reachPx: number;
  pxPerPt: number;
}

/**
 * THE RING AND THE KNOB UNDER THE AIM THUMB (kit/addenda/064-on-touch-a-second-thumb-aims-the-forward-weapons.md,
 * rule 7: "Under the aim thumb a ring and a knob are drawn by code in the look of the touch control
 * (`BALANCE-feel.md`, lines 274 and 275): no red, no gold. They float where the thumb lands, also when
 * `touch_stick_mode` is `fixed`: no second fixed place is drawn."; rule 5: "Its dead zone and its size are those
 * of the touch control"). The circles are the stick's own (`stickCircles`). With no aim thumb, nothing.
 * WHERE THE RING STANDS is the page's to say (`middle`): the lead's pr530 of Dec 16, 2026, 5:18 PM MT, the
 * anchor (`Thumbs.aimMiddle`), "the point the bearing and the dead zone are taken from".
 * PICKS (rule 7 gives the look and the place, and not when it goes nor how the knob moves), each by likeness to
 * the stick: nothing is drawn while the ride takes no steering (`stickDrawn`, its pick); the knob's middle is
 * where the thumb is and never farther from the ring's middle than the reach (`stickCircles`, pick (c)), so
 * back inside the dead zone the knob rests in the middle while the last direction told holds (rule 5; the blade
 * shows the aim). The ring does not come after the thumb: the anchor holds (rule 2).
 * For paint only, a viewport may pull the knob back to the last point on that same segment where the whole
 * disc fits. If none fits, keep the usual position. This changes neither the input nor the anchor and does
 * not try to fit the ring. To undo: this function.
 * A WORKING LOOK (rule 7: "Brandon's to refuse"); the mark that tells the two controls apart is the marks
 * painter's to offer, and none is drawn here.
 */
export function aimDrawn(now: AimNow, viewport?: Viewport): StickCircle[] {
  if (!now.riding) return [];
  const circles = activeCircles(now, viewport);
  // Let charge arrows show through the moving knob. Keep the rim at full
  // strength and use thumb travel, not the edge-clamped paint position.
  if (now.middle && now.finger && now.reachPx > 0) {
    const distance = Math.hypot(now.finger.x - now.middle.x, now.finger.y - now.middle.y);
    const travel = Math.min(1, distance / now.reachPx);
    const disc = circles.find(c => c.part === 'disc');
    if (disc?.fill) disc.fill.alpha *= 1 - travel / HALF;
  }
  return circles;
}

// PICK: both thumbs need the whole rim visible without changing the bearing. Fit only the
// painted knob along its reach; the ring, the finger reading and the fixed rest stay put.
function activeCircles(now: AimNow, viewport?: Viewport): StickCircle[] {
  if (now.middle === null) return [];
  const circles = stickCircles(now.middle, now.finger, now.reachPx, now.pxPerPt);
  if (!viewport || !now.finger) return circles;
  const disc = circles.find(c => c.part === 'disc');
  if (!disc) return circles;

  // The disc includes the rim. Allow a few ulps so a tangent survives radius and position rounding.
  const { width, height } = viewport;
  const { r } = disc;
  const eps = 8 * Number.EPSILON * Math.max(width, height, r);
  const fits = (x: number, y: number) =>
    x >= r - eps && x <= width - r + eps && y >= r - eps && y <= height - r + eps;
  if (fits(disc.x, disc.y)) return circles;

  // Last possible point on the already reach-limited segment, not separate clamps that turn the bearing.
  const { x, y } = now.middle;
  const dx = disc.x - x, dy = disc.y - y;
  const tx = dx === 0 ? 1 : ((dx < 0 ? r : width - r) - x) / dx;
  const ty = dy === 0 ? 1 : ((dy < 0 ? r : height - r) - y) / dy;
  const t = Math.max(0, Math.min(1, tx, ty));
  const atX = x + t * dx, atY = y + t * dy;
  // If the segment never enters the inset, keep the old pose rather than invent a bearing.
  if (!fits(atX, atY)) return circles;
  for (const c of circles) {
    if (c.part !== 'disc' && c.part !== 'rim') continue;
    c.x = atX;
    c.y = atY;
  }
  return circles;
}

/**
 * Where the fixed stick's centre stands, in the canvas's px (LEAD-RULINGS.md LR338, as the data holds it:
 * `touchStickPlace`): the plan's pt inside the design box's bottom edge, and across in the middle of the box or
 * the plan's pt inside its left edge, by the window's family. "The centre does not move when the size changes":
 * no size is read here. One reading for the finger's landing (src/app/game.ts) and for the ring drawn at rest.
 * PICK (LR338 names the upright phone, the sideways phone and the iPad, and no other family): in a window of a
 * family it names no place for (the computer's, with a touch screen), the middle of the stick's zone, as the
 * stick rested everywhere before this. To undo: the first line.
 */
export function stickRest(win: { width: number; height: number; deviceScale: number }, lay: WindowLayout, splitAim = false): { x: number; y: number } {
  const place = touchStickPlace(lay.family);
  if (place === null) return { x: win.width / HALF, y: (stickZoneTop(win.height) + win.height) / HALF };
  const pxPerPt = lay.scale * win.deviceScale;
  // In split portrait play the right half belongs to aim, including the
  // old centre. Centre the fixed ring in the movement half instead.
  const middle = splitAim && lay.family === 'upright_phone' ? win.width / 4 : lay.block.x + lay.block.width / HALF;
  return {
    x: place.fromLeft_pt === undefined ? middle : lay.block.x + place.fromLeft_pt * pxPerPt,
    y: lay.block.y + lay.block.height - place.fromBottom_pt * pxPerPt,
  };
}
