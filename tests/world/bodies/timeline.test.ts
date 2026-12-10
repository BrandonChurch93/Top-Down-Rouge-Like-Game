// The timeline of each painted body's clips for section 11 of game-plan/ENEMIES-animation.md: one row a
// frame at the rules' step on the upright phone, exported to the body's assets-src/<part>/proof/ and held
// there: the test builds it again from src/world/bodies/clip.ts and fails where the committed file parts from
// it (BODIES_WRITE=1 writes it). The lines of section 11 that a regular's close strike is held to (1, 2, 3, 7;
// lines 4 and 6 and the rim accent of 5 need a ground mark, which this card has none of: l.116) are ticked on
// the rows themselves, not on the code that made them.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { attackAt, clipsOf, frameOf, poseAt } from '../../../src/world/bodies/clip';
import type { Moment } from '../../../src/world/bodies/clip';
import { bodyOfPlan, codeMotionOfRegular, drawnLengthL, stepHz } from '../../../src/world/bodies/plan';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const BODIES = [
  { id: 'enemy_la1_boar_raider', name: 'Boar Raider', part: 'body-la1-boar-raider' },
  { id: 'enemy_la1_gargoyle_hound', name: 'Gargoyle Hound', part: 'body-la1-gargoyle-hound' },
  { id: 'enemy_la1_ogre_knight', name: 'Ogre-Knight', part: 'body-la1-ogre-knight' },
] as const;
const m = codeMotionOfRegular();
const hz = stepHz();

function uprightPhonePxPerL(): number {
  const win = (JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { windows: Record<string, { width: number; height: number }> }).windows.phoneUpright!;
  return visibleArea(win.width, win.height, { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') }).pxPerL;
}
const px = uprightPhonePxPerL();

for (const B of BODIES) {
const FILE = `assets-src/${B.part}/proof/Dusk Knight - ${B.name} clips timeline upright phone.tsv`;
const body = bodyOfPlan(B.id);
const clips = clipsOf(body);
const hook = clips.attacks.values().next().value!;

/** How tall the body stands in L: the paint of its first idle key at the part's scale (a hound's drawn length lies along the ground). */
const standL = ((): number => {
  const read = <T>(file: string): T => JSON.parse(readFileSync(`assets-src/${B.part}/${file}`, 'utf8')) as T;
  const size = read<{ size: { px: number; L: number } }>('part.json').size;
  const tall = (read<{ keys: Record<string, { box: number[] }> }>('keys/index.json').keys['idle-1']!.box[3]! / size.px) * size.L;
  if (!(tall > 0 && tall <= drawnLengthL(body.className))) throw new Error(`${B.part}: idle-1 stands ${tall} L, over its class's drawn length`);
  return tall;
})();

interface Row { part: string; frame: number; s: number; clip: string; key: string; squashPct: number; tiltDeg: number; upPx: number; sidePx: number; alpha: number; flash: number }

/** The rows of one part: `count` frames from tick `from`, the moment of each given by `at`. */
function rows(part: string, from: number, count: number, at: (t: number) => { moment: Partial<Moment>; flash?: boolean }): Row[] {
  const out: Row[] = [];
  const lengthL = standL;
  for (let i = 0; i < count; i++) {
    const t = from + i;
    const a = at(t);
    const p = poseAt(clips, { id: 0, ...a.moment }, t);
    const h = lengthL * (1 + p.squash);
    out.push({
      part, frame: i, s: i / hz, clip: p.clip, key: frameOf(p), squashPct: p.squash * 100, tiltDeg: (p.tilt * 180) / Math.PI,
      upPx: h * Math.cos(p.tilt) * px, sidePx: h * Math.sin(p.tilt) * px, alpha: p.alpha, flash: a.flash ? 1 : 0,
    });
  }
  return out;
}

/** The page's own: where on the rules' clock each part of the timeline starts (any tick does; the walk's phase shows it). */
const BASE = 6000;
const whole = hook.times.tell + hook.times.strike + hook.times.recovery;
/** The walk before the tell and after the recovery: one stride of the gait each side, in whole ticks (a run's stride is not a whole count). */
const lead = Math.ceil(clips.move.ticks);
const parts: Row[][] = [
  rows('hook', BASE - lead, lead + whole + lead, (t) => {
    const a = attackAt(hook, t - BASE);
    return { moment: t < BASE || a.state === 'move' ? {} : { state: a.state, until: t + a.left, card: hook.card } };
  }),
  rows('walk', 0, 2 * lead, () => ({ moment: {} })),
  rows('idle', 0, Math.ceil(clips.idle.ticks), () => ({ moment: { speed: 0 } })),
  rows('arrival', BASE, clips.arrival.ticks + lead, () => ({ moment: { since: BASE } })),
  rows('hit', BASE - lead, lead + clips.hit.ticks + lead, (t) => ({ moment: t >= BASE ? { hitAt: BASE } : {}, flash: t >= BASE && t < BASE + m.flashTicks })),
  rows('death', BASE, clips.death.ticks, () => ({ moment: { deadAt: BASE } })),
];

const HEAD = ['part', 'frame', 'second', 'clip', 'key', 'squash_pct', 'tilt_deg', 'top_up_px', 'top_side_px', 'alpha', 'hit_flash'];
function tsv(): string {
  const lines = [
    `# ${B.id}, card ${hook.card}: one row a frame at ${hz} a second on the upright phone, ${px.toFixed(2)} px a L. Made by tests/world/bodies/timeline.test.ts from src/world/bodies/clip.ts; top_up_px and top_side_px are where the top of the drawn body (its first idle key, ${standL.toFixed(3)} L tall) stands over its feet.`,
    HEAD.join('\t'),
  ];
  for (const part of parts) for (const r of part) lines.push([r.part, r.frame, r.s.toFixed(4), r.clip, r.key, r.squashPct.toFixed(3), r.tiltDeg.toFixed(3), r.upPx.toFixed(2), r.sidePx.toFixed(2), r.alpha.toFixed(3), r.flash].join('\t'));
  return lines.join('\n') + '\n';
}

describe(`the timeline of the ${B.name} for section 11`, () => {
  const hookRows = parts[0]!;
  const tellStart = lead, tellEnd = lead + hook.times.tell, strikeEnd = tellEnd + hook.times.strike, recoveryEnd = strikeEnd + hook.times.recovery;

  it('is the committed file', () => {
    const now = tsv();
    if (process.env.BODIES_WRITE === '1') writeFileSync(FILE, now);
    expect(existsSync(FILE), `${FILE} is not there: BODIES_WRITE=1 writes it`).toBe(true);
    expect(readFileSync(FILE, 'utf8')).toBe(now);
  });

  it('line 1: the tell keys stand at the card\'s times of section 4, within one frame', () => {
    const table = hook.windup.starts.map((s) => s / hz);
    hook.windup.starts.forEach((_, k) => {
      const first = hookRows.findIndex((r) => r.key === `windup-${k + 1}`);
      expect(first).toBeGreaterThanOrEqual(0);
      expect(Math.abs((first - tellStart) / hz - table[k]!)).toBeLessThanOrEqual(1 / hz);
    });
    // and the tell is as long as the card says, taken up to the rules' whole tick (0.72 s is 44 ticks), never shorter
    expect((tellEnd - tellStart) / hz - hook.times.tellS).toBeGreaterThanOrEqual(-1e-9);
    expect((tellEnd - tellStart) / hz - hook.times.tellS).toBeLessThan(1 / hz);
    expect(hook.times.tell).toBe(ticksOf(hook.times.tellS));
  });

  it('line 2: in every 0.25 s window a moving layer shifts by one device pixel or more', () => {
    const win = Math.round(0.25 * hz);
    for (const part of parts) {
      if (part[0]!.part === 'death') continue; // a dead body lies still and fades: it is no hold of a living one
      for (let i = 0; i + win < part.length; i++) {
        const seg = part.slice(i, i + win + 1);
        const moved = seg.some((r) => r.key !== seg[0]!.key) || Math.max(...seg.map((r) => r.upPx)) - Math.min(...seg.map((r) => r.upPx)) >= 1 || Math.max(...seg.map((r) => r.sidePx)) - Math.min(...seg.map((r) => r.sidePx)) >= 1;
        expect(moved, `${part[0]!.part}, frames ${i} to ${i + win}`).toBe(true);
      }
    }
  });

  it('line 3: the snap is one frame, on the frame the tell ends', () => {
    expect(hookRows[tellEnd - 1]!.clip).toBe('windup');
    expect(hookRows[tellEnd]!.clip).toBe('strike');
    expect(hookRows[tellEnd]!.key).toBe('strike-1');
    expect(hookRows.filter((r) => r.clip === 'strike').length).toBe(hook.times.strike);
  });

  it('line 5: the flash lasts HitFlash and nothing else stands still for it', () => {
    const hit = parts[4]!;
    expect(hit.filter((r) => r.flash === 1).length / hz).toBeCloseTo(m.flashTicks / hz, 9);
  });

  it('line 7: no recovery key leans back toward the last tell pose', () => {
    const lastTell = hookRows[tellEnd - 1]!;
    const rec = hookRows.slice(strikeEnd, recoveryEnd);
    expect(rec.every((r) => r.clip === 'recovery')).toBe(true);
    // the tell leans away from the facing (under 0); the recovery never goes under upright, and never grows
    expect(lastTell.tiltDeg).toBeLessThan(0);
    for (let i = 0; i < rec.length; i++) {
      expect(rec[i]!.tiltDeg).toBeGreaterThanOrEqual(0);
      if (i > 0) expect(rec[i]!.tiltDeg).toBeLessThanOrEqual(rec[i - 1]!.tiltDeg + 1e-9);
      if (i > 0) expect(Number(rec[i]!.key.split('-')[1])).toBeGreaterThanOrEqual(Number(rec[i - 1]!.key.split('-')[1]));
    }
    expect(hookRows[recoveryEnd]!.clip).toBe('move');
  });
});
}
