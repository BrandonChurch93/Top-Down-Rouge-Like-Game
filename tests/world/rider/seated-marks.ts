// Independent ruler: the marks behind the approved figure and the larger knight key
// (assets-src/rider/build-rig.py, knight_l and knight_px). No game setting lives here.
import marks from '../../../assets-src/rider/rig-marks.json';
import rig from '../../../src/world/rider/rig.json';

const { approved, knight } = marks;
const height = (approved.footY - approved.helmTopY) / (approved.muzzleX - approved.rumpX);
const pixelsPerL = (knight.footY - knight.helmTop[1]!) / height;
export const helmY = (knight.helmTop[1]! - knight.seat[1]!) / pixelsPerL;
export const collarShare = rig.collar[1]! / helmY;
export const tipShare = rig.lance[1]! / helmY;
