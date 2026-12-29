import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import type { WorldItem } from '../../../src/contracts/world';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { wallsOf } from '../../../src/world/marks/wall-cut';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { rush } from '../../../src/world/marks/rush';
import type { Card } from '../../../src/world/marks/shapes';
import { spill } from '../../../src/world/marks/spill';
import { item, outside, outline, recorder, type Part } from './raster';

const circle = { kind: 'round', x: 0, y: 0, r: 1.6, hole: 0 } as const;
const cone = { ...circle, kind: 'wedge', dir: 2.98, half: Math.PI * 55 / 360 } as const;
const hook = 'Giant Hook, inherited giant Swarmer move';
const push = 'Giant Shield Shove, inherited giant Heavy Shieldbearer move';

function paint(more: Partial<WorldItem>, card: Card, now: number, clip = false) {
  const row = item('hazard', { form: 'live', liveAt: 30, endAt: 50, ...more });
  const { sink, parts } = recorder(.01, now);
  sink.picture = (_frame, x, y, sx, sy, rot, tint, alpha) => sink.add('box', x, y, sx, sy, rot, tint, alpha);
  const into = clip ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink;
  if (more.rushLand) rush(row, into);
  else if (more.spillLand) spill(row, circle, into, (now - 30) / 20);
  else contact(row, card, into);
  eliteContact(row, card, into);
  return parts;
}

// Include the actual vertices: the tall corners of a diamond are not on
// its short axis, and the point of a wedge may straddle the -pi seam.
function rim(p: Part) {
  if (p.shape === 'box' || p.shape === 'disc') return outline(p, 32);
  if (p.shape === 'annulus') return outline({ ...p, shape: 'disc' }, 32);
  const at = (u: number, v: number) => ({
    x: p.x + u*p.sx*Math.cos(p.rot) - v*p.sy*Math.sin(p.rot),
    y: p.y + u*p.sx*Math.sin(p.rot) + v*p.sy*Math.cos(p.rot),
  });
  if (p.shape === 'tri') return [at(.5, 0), at(-.5, -.5), at(-.5, .5)];
  if (p.shape === 'diamond') return [at(0, -.5), at(.36, 0), at(0, .5), at(-.36, 0)];
  if (p.shape !== 'sector') throw new Error(p.shape);
  return Array.from({ length: 25 }, (_, i) => {
    const a = (i/12 - 1)*p.p0;
    return at(Math.cos(a), Math.sin(a));
  });
}

function inside(parts: Part[], card: Card) {
  expect(parts.length).toBeGreaterThan(0);
  const points = parts.flatMap(rim);
  expect(Math.max(...points.map(p => outside(card, p.x, p.y)))).toBeLessThan(1e-7);
}

it('snaps only the two Briar Thrall claw crops inside Giant Hook and trims the fallback at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const key = 'body-la2-giant-briar-thrall/hook-strike-2';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const attack = item('hazard', { form: 'live', contactLand: 'LA2', card: hook, liveAt: 30, endAt: 36 });
  const fan = { ...cone, r: 1.9 };
  const { sink, parts } = recorder(.01, 30);
  const hands: number[] = [];
  sink.picture = () => { throw Error('whole body on the contact'); };
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    hands.push(Math.sign(sy));
    const { w, h } = pack.frames[key]!;
    expect([x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx)))).toEqual([104, 153]);
    expect([y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy))).sort((a,b) => a-b)).toEqual([81, 130]);
    sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
  } };
  hold(cut);
  try {
    for (let now = 30; now < 36; now++) {
      hands.length = parts.length = 0;
      contact(attack, fan, { ...draw, now });
      expect(hands).toEqual([1, -1]);
      inside(parts, fan);
    }
    hands.length = parts.length = 0;
    contact(attack, fan, { ...draw, now: 36 });
    expect(parts).toHaveLength(0);
    const wall = -1.32;
    contact(attack, fan, cutSink({ ...draw, now: 33 }, lessOf([[1, 0, wall]]), .001));
    expect(hands).toHaveLength(0);
    inside(parts, fan);
    expect(Math.min(...parts.flatMap(rim).map(p => p.x))).toBeGreaterThanOrEqual(wall - 1e-7);
  } finally { drop(cut); }
});

it('swings the chained Dread Toadback chest only on a live, unobstructed R4', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const key = 'field-loot/chest_war';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const rear = { ...cone, half: Math.PI / 3 };
  const attack = item('hazard', { form: 'live', swingLand: 'LA3', card: 'R4', liveAt: 30, endAt: 50 });
  const { sink, parts } = recorder(.01, 40);
  const pictures: string[] = [];
  sink.picture = (name, x, y, w, h, rot, tint, alpha, _ax, ay) => {
    pictures.push(name);
    const foot = (ay! - .5) * h;
    sink.add('box', x + foot * Math.sin(rot), y - foot * Math.cos(rot), w, h, rot, tint, alpha);
  };
  hold(cut);
  try {
    contact(attack, rear, sink);
    expect(pictures).toEqual([key]);
    expect(parts.some(p => p.shape === 'disc')).toBe(true);
    inside(parts, rear);
    parts.length = 0;
    const wall = -1.15;
    contact(attack, rear, cutSink(sink, lessOf([[1, 0, wall]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    expect(Math.min(...parts.flatMap(rim).map(p => p.x))).toBeGreaterThanOrEqual(wall - 1e-7);
    contact({ ...attack, form: 'tell' }, rear, sink);
    expect(pictures).toEqual([key]);
  } finally { drop(cut); }
});

it('keeps painted R4 weights inside the late live cone along the rail', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const boss = 'field-loot/chest_boss', war = 'field-loot/chest_war';
  const cut = { ...pack, frames: { [boss]: pack.frames[boss]!, [war]: pack.frames[war]! } };
  // LA3.7 tick 580: the outer end of the sweep is beyond the ring.
  const edge = { ...cone, half: Math.PI / 3, x: .18, y: 8.43, r: 3, dir: .067 };
  const ring = { x: 0, y: 0, r: 9 };
  hold(cut);
  try {
    for (const swingLand of ['LA2', 'LA3', 'LA4', 'LA6'] as const) {
      const near = item('hazard', { form: 'live', card: 'R4', swingLand, paintCut: { ring }, liveAt: 566, endAt: 584 });
      const { sink, parts } = recorder(.01, 580);
      const pictures: string[] = [];
      sink.picture = (name, x, y, w, h, rot, tint, alpha, _ax, ay = .5) => {
        pictures.push(name);
        const foot = (ay - .5) * h;
        sink.add('box', x + foot * Math.sin(rot), y - foot * Math.cos(rot), w, h, rot, tint, alpha);
      };
      contact(near, edge, cutSink(sink, wallsOf(near, true, edge.r, .001)![0]!, .001));
      expect.soft(pictures, swingLand).toEqual([swingLand === 'LA2' ? boss : war]);
      if (pictures.length) {
        inside(parts, edge);
        expect(Math.max(...parts.flatMap(rim).map(p => Math.hypot(p.x, p.y)))).toBeLessThan(ring.r);
      }
    }
  } finally { drop(cut); }
});

it('paints the Highdawn Coffer Flare with the chest star only inside its live cone', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const key = 'fx-rings/star';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const rear = { ...cone, half: Math.PI / 3 };
  const attack = item('hazard', { form: 'live', swingLand: 'LA8', card: 'R4', liveAt: 30, endAt: 50 });
  const { sink, parts } = recorder(.01, 40);
  const pictures: string[] = [];
  sink.picture = (name, x, y, w, h, rot, tint, alpha) => {
    pictures.push(name);
    sink.add('box', x, y, w, h, rot, tint, alpha);
  };
  hold(cut);
  try {
    contact(attack, rear, sink);
    expect(pictures).toEqual([key]);
    inside(parts, rear);
    contact(attack, rear, cutSink(sink, lessOf([[1, 0, 0]]), .001));
    contact({ ...attack, form: 'tell' }, rear, sink);
    expect(pictures).toEqual([key]);
  } finally { drop(cut); }
  parts.length = 0;
  contact(attack, rear, sink);
  expect(pictures).toEqual([key]);
  inside(parts, rear);
});

it('keeps real cuts, shields, cart weights and landing debris in the hitting shape', () => {
  for (const land of ['LA1','LA2','LA3','LA4','LA5','LA6','LA7','LA8']) {
    for (const tick of [30, 40, 49.99]) {
      inside(paint({ contactLand: land, card: hook }, cone, tick), cone);
      if (land !== 'LA1') {
        const rear = { ...cone, half: Math.PI / 3 };
        inside(paint({ swingLand: land, card: 'R4' }, rear, tick), rear);
        inside(paint({ spillLand: land, card: 'R1' }, circle, tick), circle);
        inside(paint({ spillLand: land, card: 'M3' }, circle, tick), circle);
      }
      if (['LA2','LA3','LA4','LA7'].includes(land)) {
        const shield = { ...cone, half: Math.PI * 70 / 360 };
        inside(paint({ contactLand: land, card: push }, shield, tick), shield);
      } else inside(paint({ contactLand: land, card: 'G3' }, circle, tick), circle);
    }
  }
});

it('leaves the hole and safe angles open as Warcry, Slam and split Quake advance', () => {
  for (const crestLand of ['LA1','LA2','LA3','LA4','LA5','LA6','LA7','LA8']) {
    for (const [inner, outer] of [[0, .04], [1.1, 1.7], [4.2, 4.33]] as const) {
      const band = { ...circle, hole: inner, r: outer };
      inside(paint({ crestLand, card: 'G1' }, band, 34), band);
      const dir = -2.89, half = .75 * Math.PI;
      const slam = { ...cone, r: outer, hole: inner, dir, half };
      inside(paint({ crestLand, card: 'G4', part: { inner, outer, angle: dir, arc: half } },
        { ...cone, r: 5, dir, half }, 45), slam);
      const piece = { ...slam, half: .54 };
      inside(paint({ crestLand, card: 'B3', mark: 'ticks' }, piece, 43), piece);
    }
  }
});

const rushLane = { kind: 'lane', x: 7, y: 5, x2: -7, y2: -9, r: .7 } as const;
const angle = -2.37, c = Math.cos(angle), s = Math.sin(angle);
const liveCapsule = { x0: 2 - .6*c, y0: 1 - .6*s, x1: 2, y1: 1, r: .7 };
const lash = 'Chain-Collar Lash, Houndmaster';
const stampede = 'Acid Stampede, Bile-Belly Troll';
const belch = 'Belly Belch, Bile-Belly Troll';
const lunge = 'Triple Briar Lunge, Alpha Dire Wolf';
const cleave = 'Glacial Cleave, Frost Giant Jarl';
const snare = 'Fairy Ring Snare, Armillary Countess';

function inBox(parts: Part[], half: number, w: number, what: string) {
  expect(parts.length, what).toBeGreaterThan(0);
  const points = parts.flatMap(rim);
  expect(Math.max(...points.map(p => Math.abs((p.x-2)*c + (p.y-1)*s))), what).toBeLessThan(half + 1e-7);
  expect(Math.max(...points.map(p => Math.abs((p.y-1)*c - (p.x-2)*s))), what).toBeLessThan(w + 1e-7);
}

it('keeps seven elite heads on the actual swept box, not the forecast or the previous step', () => {
  for (const card of [lash, lunge, stampede, 'Obsidian Lance-Charge, Obsidian Scarab-Guard',
    'Twin-Blade Rush, Dread Champion', 'Glamour Spear-Vault, Huntsman of the Glade',
    'Cardinal Bastion March, Judicator of the Gate']) {
    expect(paint({ card }, rushLane, 40)).toHaveLength(0);
    for (const half of [.025, .42]) for (const tick of [30, 40, 49.9]) {
      const liveBox = { x: 2, y: 1, hx: half*c, hy: half*s, w: .45 };
      inBox(paint({ card, liveBox }, rushLane, tick), half, liveBox.w, card);
    }
  }
});

it('fits the harmless links from the planted end to the back of the collar, including the first step', () => {
  const liveBox = { x: 2, y: 1, hx: .3*c, hy: .3*s, w: .4 };
  const head = paint({ card: lash, liveBox }, rushLane, 41);
  for (const length of [0, .01, 2.3]) {
    const d = -.3 - length + .4;
    const lane = { ...rushLane, square: true, x: 2+d*c, y: 1+d*s, x2: 2+3*c, y2: 1+3*s, r: .4 };
    const parts = paint({ card: lash, liveBox }, lane, 41);
    expect(parts.slice(-head.length)).toEqual(head);
    const links = parts.slice(0, -head.length);
    if (!length) { expect(links).toHaveLength(0); continue; }
    const along = links.flatMap(rim).map(p => (p.x - 2)*c + (p.y - 1)*s);
    expect(Math.min(...along)).toBeCloseTo(-.3 - length, 7);
    expect(Math.max(...along)).toBeCloseTo(-.3, 7);
  }
});

it('breaks a complete fissure at once even when it ends short of its own width', () => {
  for (const card of ['Judgement Halberd-Cross, Judicator of the Gate', 'Horn-Toss Fissure, Obsidian Scarab-Guard']) {
    for (const span of [0, 1.2]) {
      const reach = span ? .35 : .09;
      const lane = { ...rushLane, x: 2-span*c, y: 1-span*s, x2: 2+span*c, y2: 1+span*s,
        square: true, r: .35, way: angle, reach };
      inBox(paint({ card, mark: 'fissure' }, lane, 38), span + reach, .35, card);
      expect(paint({ card, mark: 'lane' }, lane, 38)).toHaveLength(0);
    }
  }
});

it('puts the elite blows in the right cone, pool, hollow echo or moving slab of ice', () => {
  const echo = { ...circle, hole: 1.4, r: 2.1 };
  const fan = { ...cone, half: 65*Math.PI/360, r: 2.4 };
  for (const tick of [30, 39, 49.99]) {
    for (const card of ['Frost-Wake Drag, Frost Giant Jarl', 'X-Cleave Finish, Dread Champion'])
      inside(paint({ card }, fan, tick), fan);
    for (const meta of [{ card: 'Mire Grasp, Coven Mire-Witch' }, { card: belch },
      { card: belch, mark: 'patch' }, { card: stampede, mark: 'patch' }])
      inside(paint(meta, circle, tick), circle);
    inside(paint({ card: snare }, echo, tick), echo);
    const part = { inner: 1.1, outer: 1.38 };
    inside(paint({ card: cleave, part }, { ...circle, r: 3 }, tick), { ...circle, hole: part.inner, r: part.outer });
  }
  expect(paint({ card: snare }, circle, 35)).toHaveLength(0);
  expect(paint({ card: snare, look: 'circle.Graze', mark: 'spot' }, circle, 35)).toHaveLength(0);
  expect(paint({ card: 'Tri-Orb Barrage, Brimstone Warlock', state: 'cinderBurst' }, circle, 35)).toHaveLength(0);
  expect(paint({ card: stampede }, circle, 35)).toHaveLength(0);
  // The two pools have one stationary art key; the lifetime edge counts down separately.
  expect(paint({ card: belch, mark: 'patch' }, circle, 30)).toEqual(paint({ card: stampede, mark: 'patch' }, circle, 49));
  expect(paint({ card: belch, mark: 'patch' }, circle, 50)).toHaveLength(0);
});

it('keeps the claws on the cap and the charge, gore and swoop art inside even a clipped first step', () => {
  for (const rushLand of ['LA1','LA2','LA3','LA4','LA5','LA6','LA7','LA8']) {
    for (const tick of [30, 40, 49.9]) {
      inside(paint({ rushLand, card: 'G2', liveCapsule, pounceAngle: angle }, rushLane, tick),
        { kind: 'round', x: 2, y: 1, r: .7, hole: 0 });
      for (const half of [.025, .5]) for (const card of ['B1', 'R3', 'S4']) {
        const liveBox = { x: 2, y: 1, hx: half*c, hy: half*s, w: .7 };
        inBox(paint({ rushLand, card, liveBox }, rushLane, tick), half, .7, rushLand + ' ' + card + ' at ' + tick);
      }
    }
  }
});

it('paints only the live ground pass and stills the accents, not the simulation clock', () => {
  for (const [meta, card] of [
    [{ contactLand: 'LA1', card: hook }, cone],
    [{ spillLand: 'LA8', card: 'M3' }, circle],
    [{ crestLand: 'LA2', card: 'G1' }, circle],
    [{ swingLand: 'LA3', card: 'R4' }, { ...cone, half: Math.PI / 3 }],
    [{ rushLand: 'LA1', card: 'G2', liveCapsule, pounceAngle: angle }, rushLane],
    [{ rushLand: 'LA8', card: 'B4', liveBox: { x: 1, y: 3, hx: .2, hy: .4, w: .7 } }, rushLane],
    [{ card: lunge, liveBox: { x: 1, y: 3, hx: .2, hy: .4, w: .7 } }, rushLane],
    [{ card: cleave, part: { inner: 1.1, outer: 1.35 } }, circle],
    [{ card: snare }, { ...circle, r: 2.1, hole: 1.4 }],
    [{ card: 'Chain-Snare Orbit, Huntsman of the Glade' }, circle],
    [{ card: 'X-Cleave Finish, Dread Champion' }, circle],
    [{ card: 'Tri-Orb Barrage, Brimstone Warlock', look: 'circle.Graze' }, circle],
    [{ card: belch }, circle],
  ] as const) {
    expect(paint(meta, card, 29)).toHaveLength(0);
    expect(paint(meta, card, 50)).toHaveLength(0);
    for (const extra of [{ seen: 'spent' }, { form: 'tell' }, { edges: true }, { line: true }, { lordMark: true }] as const)
      expect(paint({ ...meta, ...extra }, card, 40)).toHaveLength(0);
    expect(paint(meta, card, 30)).not.toEqual(paint(meta, card, 40));
    expect(paint({ ...meta, flags: REDUCE_MOTION_BIT }, card, 31)).toEqual(paint(meta, card, 40));
  }
});

it('clips the diamond tips and withholds uncuttable pictures along walls and cast seams', () => {
  for (const meta of [{ spillLand: 'LA8', card: 'M3' }, { contactLand: 'LA1', card: 'G3' }]) {
    const clipped = paint(meta, circle, 40, true);
    inside(clipped, circle);
    expect(Math.min(...clipped.flatMap(rim).map(p => p.x))).toBeGreaterThanOrEqual(-1e-7);
  }
  const { sink, parts } = recorder(.01, 40);
  cutSink(sink, lessOf([[1, 0, 0]]), .001).add('diamond', 0, 0, 2, 1, 0, 0, 1);
  const points = parts.flatMap(rim);
  expect(Math.min(...points.map(p => p.x))).toBeCloseTo(0);
  expect(Math.max(...points.map(p => p.x))).toBeCloseTo(.72);
  expect(Math.max(...points.map(p => p.y))).toBeCloseTo(.5);
});
