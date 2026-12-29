// What the app lays of danger at the HUD-safe border, in the order it is drawn (rows O877 and O1372).
//
// The plan: game-plan/BALANCE-feel.md l.105 ("every off-screen attack MUST paint an always-on HUD-safe
// attack-entry chevron"), l.127 (always on, never hidden by `offscreen_arrows`: the boss's and the Runner's
// marker, "both Runner exit gate edge marks during a `9 L` Runner fight", the attack-entry chevrons), l.405
// (the HUD-safe rectangle on whose border each is pinned).
//
// Three readers, each pure and each held by its own tests: the attack-entry chevrons (src/ui/edge-marker.ts,
// entryChevrons; a boss's lane by its card, src/ui/lane-entry.ts), the marks of a ring's gates
// (src/ui/gate-marks.ts) and the boss's marker (edge-marker.ts, bossMarker). This is the ONE place that lays
// them together, so that the app's page (src/app/game.ts) asks one thing and a test can hold what it asks
// (tests/ui/border-danger.test.ts). Pure: no Pixi, no page, no clock.
import { proseNumber } from '../data/index';
import type { State } from '../sim/contract/index';
import type { BombardierOwn } from '../sim/boss/bombardier';
import { borderSpan, bossMarker, bossSafe, entryChevrons, OPPOSITE } from './edge-marker';
import type { SafeRect, Side } from './edge-marker';
import { GATE_MARKER, gateMarks } from './gate-marks';
import { CHEVRON_KIT_ROW, chevronsBeating, chevronsBeside, chevronsInKitLook, chevronStrength } from './lane-entry';
import { markerAside } from './marker-aside';
import type { LayoutElement } from './layouts';
import type { WindowLayout } from './window-rule';

type Box = [number, number, number, number];
const SIDES = Object.keys(OPPOSITE) as Side[];
const HALF = 2; // the middle of a box: half its side

/**
 * A gate's mark stood clear of the boss's marker (row O1372; the finding is floor reader 6's ridden measure,
 * tests/app/gate-marks-meet.test.ts: the Runner rides for a gate, so his marker and that gate's mark are pinned
 * toward one point of the border, and the mark lay hidden under the marker in three of the four windows).
 * PICK (BALANCE-feel.md l.405: each "pins its marker cleanly along that border", and no line says what two do
 * that are pinned at one place): THE BOSS'S MARKER HOLDS ITS PLACE, since it says where the one the player
 * chases is; the gate's mark goes along its own border to stand beside the marker, on the side its own place
 * lies from the marker's middle (the roomier side where the two middles are one), and on the other side where
 * that one runs past the border's end. The room between the two is the inset the plan keeps between a marker and
 * a part of the HUD (`edge_marker_inset_below_top_hud_L`, as clearOfHud keeps it), read by name. A mark nearer
 * the marker than that room is moved out to it, so it does not jump as the two come together. Nothing else of
 * the mark is changed: its arrow still points out through its border. To undo: the call in dangerOnBorder.
 * NOT HELD HERE: two gates' marks on each other, a gate's mark on a chevron (the order below), and a mark the
 * app's clearOfHud moves onto another after this.
 */
function besideMarker(gate: LayoutElement, marker: LayoutElement, state: State, lay: WindowLayout, safe: SafeRect): LayoutElement {
  const side = SIDES.find((s) => gate.name === `${GATE_MARKER}, ${s}` || gate.name === `boss edge marker, ${s}`);
  if (side === undefined || gate.pin !== marker.pin || gate.box === undefined || marker.box === undefined) return gate;
  const [gx, gy, gw, gh] = gate.box as Box;
  const [mx, my, mw, mh] = marker.box as Box;
  // Along the border and across it: a top or a bottom border lies along x.
  const lying = side === 'top' || side === 'bottom';
  const [at, size, his, hisSize] = lying ? [gx, gw, mx, mw] : [gy, gh, my, mh];
  const [across, deep, hisAcross, hisDeep] = lying ? [gy, gh, my, mh] : [gx, gw, mx, mw];
  if (!(across < hisAcross + hisDeep && hisAcross < across + deep)) return gate;
  const room = ((proseNumber('edge_marker_inset_below_top_hud_L') / state.view.h) * lay.heightPx) / lay.pxPerUnit;
  const after = his + hisSize + room;
  const before = his - room - size;
  if (at >= after || at <= before) return gate;
  const { low, high } = borderSpan(safe, side, state.view, lay);
  const fits = (place: number): boolean => place >= low && place + size <= high;
  const middle = at + size / HALF;
  const hisMiddle = his + hisSize / HALF;
  const first = middle > hisMiddle || (middle === hisMiddle && high - (his + hisSize) >= his - low) ? after : before;
  const second = first === after ? before : after;
  const place = fits(first) ? first : fits(second) ? second : null;
  if (place === null) return gate;
  return { ...gate, box: lying ? [place, gy, gw, gh] : [gx, place, gw, gh] };
}

/**
 * The danger marks of the border, the last on top: the attack-entry chevrons, the gates' marks, the boss's marker.
 * `form` is the composed boss's marker (edge-marker.ts, bossMarkerForm). `barShown`: the boss's block stands on
 * the screen (the screen laid is the boss's bar): the border is then laid from the view's own strip and the
 * boss's marker stands under his block; in the field the border is laid from the top row's share of the
 * window's height (`row`: src/ui/hud-top.ts, hudRowShare) and no boss's marker is laid, as it stood.
 * PICK (BALANCE-feel.md l.127 names the marks and no order among them): a gate's mark lies under the boss's
 * marker and over a chevron where they meet; a gate's mark that would lie over the boss's marker stands beside
 * it (besideMarker above); the app's `clearOfHud` moves each off the HUD as before. To undo: the order below.
 * `settle`: how the page settles the boss's marker clear of the HUD (the app's `clearOfHud`), told so that the
 * marker gives way to his own mark from where it will stand (`markerAside`); as handed where none is told.
 * `rows`: the rows of the page's kit (the register's `parts`). O1371: where they are handed and hold the
 * chevrons' row (lane-entry.ts, CHEVRON_KIT_ROW), each chevron is laid as the kit's picture alone
 * (`chevronsInKitLook`: BALANCE-feel.md l.127, "danger-coloured"), in its own room, on the boss's screen and
 * in the field; where none is handed or the row is not among them, the stand-in, as it stood. A WORKING LOOK
 * under the guard (the picture is "not approved" in the register). To undo: hand no rows.
 * `flashing`: the player's word of Flashing as the app tells it (src/app/core.ts `flashing()`). THE PULSE of
 * l.127 (the lead's sc80): where it is handed, the chevrons, in either look, are laid at the strength of the
 * step of the game's clock (lane-entry.ts, `chevronStrength`, `chevronsBeating`); where none is handed they
 * stand steady at full, as they stood. To undo: hand no word.
 */
export function dangerOnBorder(form: LayoutElement, state: State, lay: WindowLayout, barShown: boolean, row: number, settle: (marker: LayoutElement) => LayoutElement = (m) => m, rows?: Readonly<Record<string, { size: readonly [number, number] } | undefined>>, flashing?: string): LayoutElement[] {
  const share = barShown ? undefined : row;
  const cannon = barShown ? bossMarker(form, state, lay) : null;
  // Molten Crucible is shared. Hammer has a separate foot and can be
  // offscreen even when Cannon (the fight's primary body) is visible.
  const loop = barShown && state.boss?.own['bombardier.la6']
    ? state.boss.own.bombardier as unknown as BombardierOwn : undefined;
  const hammer = loop?.twin && loop.attack === 'barrel' && (loop.phase === 'tell' || loop.phase === 'strike')
    ? bossMarker(form, state, lay, undefined, loop.twin.id) : null;
  const bare = cannon ?? hammer;
  const gates = gateMarks(form, state, lay, share);
  const look = rows === undefined ? entryChevrons(form, state, lay, share) : chevronsInKitLook(entryChevrons(form, state, lay, share), CHEVRON_KIT_ROW, rows[CHEVRON_KIT_ROW]);
  const chevrons = chevronsBeating(look, chevronStrength(state.clock.tick, flashing));
  if (bare === null) return [...chevrons, ...gates];
  const safe = bossSafe(state.view, share);
  // O1811: the lord's marker stands aside from the start of his own mark (floor reader 6's src/ui/marker-aside.ts);
  // `settle` is where the page brings a marker clear of the HUD, so the marker is judged where it will stand.
  const marker = markerAside(bare, state, lay, safe, settle) ?? bare;
  if (cannon && hammer) {
    const other = markerAside(hammer, state, lay, safe, settle) ?? hammer;
    return [...chevrons, ...gates, besideMarker(other, marker, state, lay, safe), marker];
  }
  // O1371: a chevron on the lord's marker, or nearer it than the plan's inset, stands beside it along its own border (src/ui/lane-entry.ts `chevronsBeside`).
  return [...chevronsBeside(chevrons, marker, state, lay, safe), ...gates.map((gate) => besideMarker(gate, marker, state, lay, safe)), marker];
}
