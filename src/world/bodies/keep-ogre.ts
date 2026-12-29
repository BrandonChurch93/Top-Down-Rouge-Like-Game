import type { Texture } from 'pixi.js';
import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { bigPoseAt } from './big/big';
import { OGRE_PART, ogreBody } from './big/ogre';
import { bigPainter } from './big/painter';
import { drawnLengthL } from './plan';

const lookId = 'enemy_la1_siege_breaker_ogre';
const portrait = 'bestiary/' + lookId;
let still: Texture | null = null;
let pending: Promise<void> | undefined;
let painted: WorldPainter | undefined;
let dedicated: WorldPainter | undefined;

// LA1.1 does not load the Ogre-Knight. The Breaker's own transparent
// bestiary cut is a separate small file, independent of the fight sheet.
export function warmKeepOgre(base = './assets/'): Promise<void> {
  return pending ??= import('pixi.js').then(async ({ Assets }) => {
    const texture = await Assets.load<Texture>(base + portrait + '.webp');
    if (texture.width > 0 && texture.height > 0) still = texture;
  }).catch(() => { /* Keep the ordinary stand-in and the group's retry path. */ });
}

export function keepOgreFrame(name: string): Texture | null {
  return name === portrait ? still : null;
}

/** Ask after sight(), so the fallback cannot suppress the real group's retry. */
export function keepOgreFallback(look: string, form: string): WorldPainter | null {
  if (look !== lookId || form !== 'boss') return null;
  if (frameInfo(OGRE_PART + '/rest-1')) return dedicated ??= bigPainter(ogreBody(), frameInfo);
  if (!still) {
    if (typeof Image !== 'undefined') void warmKeepOgre();
    return null;
  }
  if (painted) return painted;
  const body = ogreBody();
  const hL = drawnLengthL('Boss');
  const cut = { hL, wL: hL * still.width / still.height, ax: .5, ay: 1 };
  // Keep the real charge's shortened run, attack lean, foot anchor,
  // shadow and death clock. No new collision, lane or impact layer.
  painted = bigPainter({
    ...body, part: 'bestiary',
    poseAt(at, now) {
      return { ...bigPoseAt(body.clips, at, now), frame: lookId };
    },
  }, name => name === portrait ? cut : frameInfo(name));
  return painted;
}
