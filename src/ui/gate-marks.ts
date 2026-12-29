// The edge marks of a ring's gates (O1372): the Runner's two exit gates, each pinned on the HUD-safe border
// while its place on the ring's wall lies outside the HUD-safe rectangle.
//
// The plan: game-plan/BALANCE-feel.md l.127, always on (never hidden by `offscreen_arrows`): "both Runner exit
// gate edge marks during a `9 L` Runner fight (agreed with `ENEMIES-bosses.md`)"; l.405: "Any tracked boss,
// Runner, Runner exit gate, off-screen cued attack lane, chest, or elite whose centre lies outside this HUD-safe
// rectangle pins its marker cleanly along that border." game-plan/ENEMIES-bosses.md l.127 (lead ruling LR83:
// "the Runner's gate marks are always on"), l.540 ("two gates on opposite sides, at the top and the bottom of
// the ring (LR277), drawn as barred gaps in the wall"). work/CAMERA.md l.41 gives the marks to the app.
//
// What is read: the contract's ring of the fight that stands (src/sim/contract/types.ts, BossRing, B6 (b):
// `gates`, "each at the angle `dir` from the ring's centre and open or barred ... Absent = a wall with no
// gate"), written by the Runner's own module from the tick of the lock (src/sim/boss/runner.ts). No role is
// asked: a ring that holds gates has their marks, and today the Runner's alone holds any.
//
// PICK, THE FORM, A WORKING LOOK AND NOT A FINISHED ONE (the screens app builder's pick of Dec 10, 2026, 2:01 AM
// MT; BALANCE-feel.md l.127 and l.405 name the marks and no form, and no composed file holds one): the composed
// boss's marker (`boss edge marker, right` of boss_warning), its backing and its guide arrow, with the kit's
// `icon.gate` where the boss's mark stands. The Gold-Thief's chosen exit also carries his coin. Drawn from rows the kit
// holds (public/assets/ui/kit/register.json, `icon.gate`, the portcullis the Runner's bar shows in its tile:
// src/ui/layouts/boss_bar/bar_runner_*.json); nothing new is painted. It waits on the look sample. To undo:
// GATE_PIECE and gateMarkForm.
//
// Pure: the state, the window and the composed form in; the marks out. No Pixi, no page, no clock. The border,
// the pin and the placing are src/ui/edge-marker.ts's own.
import { cos, sin } from '../core/math';
import type { State } from '../sim/contract/index';
import { bossStands } from './bind';
import { hudSafe, isChevronPart, pinOnBorder, place } from './edge-marker';
import type { LayoutElement } from './layouts';
import type { WindowLayout } from './window-rule';

/** The name a gate's mark is laid under, its side after it (as `boss edge marker, right`). */
export const GATE_MARKER = 'gate edge marker';
/** The name of the part of a gate's mark that is its picture of a gate. */
export const GATE_MARK = 'gate mark';
/** The kit's piece a gate's mark shows: the PICK above. */
export const GATE_PIECE = 'icon.gate';

/** A gate of the ring: its place on the wall in L of the ground, its bearing from the ring's centre, and whether it is open. */
export interface GatePlace { x: number; y: number; dir: number; open: boolean }

/**
 * The gates that may carry a mark, in the ring's own order: those of the locked ring of a fight that stands
 * (src/ui/bind.ts, bossStands: the stages a boss's bar and his marker stand through). None before the lock (the
 * warning's ring is where it would lock, and holds no gate: runner.ts lays them on the tick of the lock), none
 * when the fight is over. A gate's place is the point of the wall at its bearing.
 */
export function gatesToMark(state: State): GatePlace[] {
  if (state.boss === null || !bossStands(state)) return [];
  const ring = state.boss.ring;
  if (ring === null || !ring.locked || ring.gates === undefined) return [];
  return ring.gates.map((gate) => ({ x: ring.x + cos(gate.dir) * ring.r, y: ring.y + sin(gate.dir) * ring.r, dir: gate.dir, open: gate.open }));
}

/**
 * The form of a gate's mark, from the composed boss's marker: every part of it as it is, but the boss's mark
 * (the one part with a picture of the kit that is neither the backing nor the arrow), which asks the gate's
 * piece in the same box. The composed form is not written on.
 */
export function gateMarkForm(form: LayoutElement, thiefExit = false): LayoutElement {
  const made = structuredClone(form);
  made.children = (made.children ?? []).map((child) => (child.part !== undefined && !isChevronPart(child) ? { ...child, name: GATE_MARK, part: GATE_PIECE } : child));
  if (thiefExit) {
    const box = made.children.find(child => child.name === GATE_MARK)?.box;
    if (box) {
      const [x, y, w, h] = box as [number, number, number, number];
      const size = 0.72 * Math.min(w, h);
      made.children.push({ name: 'Runner exit', part: 'icon.coin', box: [x + w - size, y - size / 2, size, size] });
    }
  }
  return made;
}

/**
 * The marks of the ring's gates, as elements to lay over the HUD: one for each gate whose place lies outside
 * the HUD-safe rectangle, pinned on its border where the boss's marker would stand for a body there, its arrow
 * pointing out to the gate; none for a gate inside the rectangle. Always on: no setting is asked.
 * `form` is the composed boss's marker (src/ui/edge-marker.ts, bossMarkerForm). `stripShare` as entryChevrons
 * takes it: the top row's share of the window's height where no boss's block stands on the screen; with none
 * given the border is laid from the view's own strip (the boss's block), as the boss's marker's is.
 * Both pins can be visible throughout the Smuggler's, Gold-Thief's or Tithe-Rider's last run. Badge the unbarred
 * one before placing it so the coin turns with the gate, clear of the guide arrow.
 */
export function gateMarks(form: LayoutElement, state: State, lay: WindowLayout, stripShare?: number): LayoutElement[] {
  const gates = gatesToMark(state);
  if (gates.length === 0) return [];
  const view = state.view;
  const safe = hudSafe(view, stripShare === undefined ? view.base.hudTop : stripShare * view.base.h);
  const out: LayoutElement[] = [];
  for (const gate of gates) {
    const pin = pinOnBorder(safe, gate);
    if (pin === null) continue;
    const level = state.meta.start.level;
    const chosen = gate.open && (level.startsWith('LA3.') || level.startsWith('LA4.') || level.startsWith('LA6.'));
    out.push(place(gateMarkForm(form, chosen), `${GATE_MARKER}, ${pin.side}`, pin, pin.side, view, lay, () => true, safe));
  }
  return out;
}
