// Blighted Mire. Decoration is fixed in world space; none of these pools is
// a rules-owned puddle, danger mark or collision surface.
import type { WorldPainter } from '../../contracts/world';
import { mix32 } from '../../core/rng';
import { settingWord } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { lineNumber } from '../bodies/plan';
import { FLAG } from '../sheets/words';
import { frameInfo, lay } from '../sheets/pack';
import { deckOf, keepShare } from './layout';

const part = 'floor-la3/';
const unit = (value: number): number => value / 0x100000000;
const gateKey = ticksOf(lineNumber('lord_gate_key_every_s'));

// The packed planks run north–south. Stagger their butt joints along the
// grain, keyed to world columns rather than the left side of the camera.
const joints = [0, .42, -.21, .14, -.38, .27, -.08, .39, -.32, .04, -.23, .31, -.16] as const;

// ENEMIES-lords:211,858. The phase changes before the flukes hit. Leave the
// plug seated through the crown lift; the next key exposes the bed.
const basin: WorldPainter = (item, sink) => {
  if (!item.lordRing) return;
  const { x, y } = item.lordRing;
  let drain = item.picture === 3 ? 1 : 0;
  if (drain && item.state === 'break' && item.stateSince !== undefined && sink.now !== undefined) {
    const t = sink.now - item.stateSince;
    drain = t < gateKey ? 0 : item.flags & FLAG.reduceMotion ? 1 : Math.min(1, (t - gateKey) / gateKey);
  }
  // Four short, equally worn channels, never the directional T of B6.
  if (drain) for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    const u = Math.cos(a), v = Math.sin(a);
    sink.add('box', x + u * 1.87, y + v * 1.87, 2.54, .44, a, 0x201f1a, .51 * drain);
    // Lay the Mire wall flat on either bank, broken courses facing out.
    // Keep the recessed bed between them visible under the last water.
    for (const side of [-1, 1]) {
      const across = side * .24;
      sink.picture('props-la3/long', x + u * 1.87 - v * across, y + v * 1.87 + u * across,
        2.68, .34, side < 0 ? a : a + Math.PI, 0xb7b69e, .85 * drain, .5, .5);
    }
    sink.picture(part + 'pool_' + i, x + u * 1.8, y + v * 1.8, 2.5, .27, a, 0xbad4cd, .65 * drain, .5, .5);
  }
  sink.add('disc', x, y, .86, .86, 0, 0x191e1a, .73);
  const split = Math.min(1, drain * 4);
  for (let i = 0; i < 8; i++) {
    const a = (i + .5) * Math.PI / 4;
    const gap = split * (i % 2 ? .34 : .46);
    const px = x + gap * Math.cos(a), py = y + gap * Math.sin(a);
    sink.add('sector', px, py, .84, .84, a, i % 2 ? 0x716e5c : 0x84816d, .68, .37, gap);
    sink.add('sector', px, py, .75, .75, a, 0x37382e, .61, .37, .91);
    if (split) {
      const rim = .56 + gap;
      sink.picture('props-la3/medium', x + rim * Math.cos(a), y + rim * Math.sin(a),
        .68, .47, a + Math.PI / 2, 0xb7b69e, .87 * split, .5, .5);
    }
  }
  sink.picture(part + 'pool_2', x, y, 7.4 - 6 * drain, 5.4 - 4.3 * drain, 0, 0xbdd6cf, .83, .5, .5);
};

export const paintMire: WorldPainter = (item, sink) => {
  const tile = part + 'base';
  const base = frameInfo(tile);
  if (!base) return;
  const left = item.x - item.x2 / 2, right = left + item.x2;
  const top = item.y - item.y2 / 2, bottom = top + item.y2;
  const pitch = base.wL;
  sink.add('box', item.x, item.y, item.x2 + 2 * pitch, item.y2 + 2 * pitch, 0, 0x55493d, 1);
  for (let j = Math.floor(top / pitch); j * pitch < bottom; j++) {
    for (let i = Math.floor(left / pitch); i * pitch < right; i++) {
      sink.picture(tile, i * pitch, j * pitch, pitch, pitch, 0, 0xffffff, 1, 0, 0);
    }
  }

  const deck = deckOf(item.bounds);
  const ring = item.lordRing;
  function scatter(step: number, reach: number, salt: number, density: number,
    draw: (x: number, y: number, h: number) => void): void {
    for (let j = Math.floor((top - reach) / step); j * step < bottom + reach; j++) {
      for (let i = Math.floor((left - reach) / step); i * step < right + reach; i++) {
        const hash = mix32(mix32(i + salt) ^ Math.imul(j, 0x9e3779b1));
        if (unit(hash) >= density) continue;
        const x = (i + .1 + .8 * unit(mix32(hash + 1))) * step;
        const y = (j + .1 + .8 * unit(mix32(hash + 2))) * step;
        draw(x, y, mix32(hash + 3));
      }
    }
  }
  const keep = keepShare(sink.quality ?? settingWord('graphics_quality'));
  scatter(4.4, 3, 124, .82, (x, y, h) => {
    if (ring && Math.hypot(x - ring.x, y - ring.y) < 5) return;
    lay(sink, part + 'pool_' + h % 4, x, y, .78 + .55 * unit(h), !!(h & 32));
  });
  if (!deck) scatter(6.4, 2.5, 327, .58, (x, y, h) => {
    if (ring && Math.hypot(x - ring.x, y - ring.y) < 5) return;
    const angle = h & 16 ? .47 : -.53;
    lay(sink, part + 'boards_' + h % 4, x, y, 1, false, angle);
  });
  scatter(1.57, 1, 161, .53 * keep, (x, y, h) => {
    if (ring && Math.hypot(x - ring.x, y - ring.y) <= ring.r + 1) return;
    lay(sink, part + 'rush_' + h % 8, x, y, .56 + .4 * unit(h), !!(h & 32));
  });
  if (ring) basin(item, sink);
  // The bridge is open along x. Rails and gates are separate solid items.
  const board = frameInfo(part + 'deck');
  if (deck && board) {
    const rows = Math.ceil((deck.y1 - deck.y0) / (1.3 * board.hL));
    const height = (deck.y1 - deck.y0) / rows;
    for (let col = Math.floor(left / board.wL); col * board.wL < right; col++) {
      const offset = joints[(col % joints.length + joints.length) % joints.length]! * height;
      const x = col * board.wL;
      let y = deck.y0;
      for (let row = 0; row < rows; row++) {
        // Cover the ragged transparent tips, never the water beyond the rails.
        const last = row === rows - 1;
        const next = last ? deck.y1 : deck.y0 + (row + 1) * height + offset;
        const flip = (row + col) & 1;
        sink.picture(part + 'deck', x, y, flip ? -board.wL : board.wL,
          next - y + (last ? 0 : .12 * height), 0, 0xc1bfaf, 1, flip, 0);
        y = next;
      }
    }
  }
};
