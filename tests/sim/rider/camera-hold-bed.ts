// WHERE THE HOLD AT A TOP WALL BITES, AND WHERE HIS REST PLACE KEEPS THE WALL NEARER. What the tests of the
// camera at a top wall share (rows O3205, O3206 and O3215 of the keeper's list; found by floor reader 5,
// Dec 11, 2026, with the row of the field's view turned to the closest of field_zoom_start_choices).
// Two lines of the plan meet at a top wall:
//  - BALANCE-feel.md l.172, "Rest screen position": the camera rests with him camera_rest_y_landscape down
//    the rectangle shown (camera_rest_y_portrait in a window taller than wide);
//  - BALANCE-feel.md l.175, "At a map edge": "the camera clamps so the outer wall stops at
//    camera_wall_overscan_L ... inside the screen edge", read on the HUD-clear rectangle (the manager's rule
//    BUILD-39 1 (c); R96 for a tray): the wall's inner face stands no farther than that under the foot of
//    the top interface.
// The hold is a limit and no place of its own: where his rest place already shows less than the overscan past
// the wall, the camera rests on him and the wall's inner face stands nearer the foot than the overscan. That
// is so in a low window at a close view (the rectangle shown is the window's times the zoom). A test that
// reads the hold back from the window shown is a test of the windows where the hold bites; this file says
// which they are, from the settings and the view alone. No number is typed.
import { settingNumber } from '../../../src/data/index';
import { hudFoot } from '../../../src/sim/contract/index';
import type { Fixture } from '../../../src/sim/contract/index';

const OVER = settingNumber('camera_wall_overscan_L');
const BODY = settingNumber('rider_body_radius_L');

/** How far down the rectangle shown he rests, as a share of its height (BALANCE-feel.md l.172). */
const restShare = (f: Fixture): number => settingNumber(f.state.view.base.h > f.state.view.base.w ? 'camera_rest_y_portrait' : 'camera_rest_y_landscape');

/** The top of the rectangle shown when the camera rests on him where he stands, on the ground, in L. */
export const restTop = (f: Fixture): number => f.state.rider.pos.y - restShare(f) * f.state.view.h;

/**
 * How far a top wall's inner face stands under a foot of the top interface when he stands against that wall
 * and the camera rests on him, held by nothing, in L. `foot` is in L at 1.00x: the contract's hudFoot where
 * none is given. His pivot stands his body under the wall's inner face.
 */
export const restUnder = (f: Fixture, foot: number = hudFoot(f.state)): number => restShare(f) * f.state.view.h - foot * f.state.view.zoom - BODY;

/** True where the hold at a top wall bites under that foot: his rest place would show more than the overscan past the wall. */
export const holdBites = (f: Fixture, foot: number = hudFoot(f.state)): boolean => restUnder(f, foot) > OVER;
