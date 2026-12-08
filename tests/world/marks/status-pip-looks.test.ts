// MARKS 136: TWO OFFERS FOR A PIP ON PALE GROUND, on the working way (corner), dev alone.
// THE FAULT (MARKS 134, by eye, kit/FAULTS.md "one thing reads as another"): on pale ground a pip's pale
// middle is close to the ground's tone and the pip reads as an empty dark ring; the lead at 32 pixels on
// pale ground: "weak" (his ruling of Dec 7, 2026, 9:35 PM MT, which orders "at most two offers for the pip
// on pale ground (a wider pale middle; a Frost-blue middle), ONE sheet on the three grounds at true size, to
// me first, dev alone").
// WHAT IS BUILT: a pip's look, asked by name beside its way: `plain` (the pip as it was first), `wide` (a
// wider pale middle), `blue` (a Frost-blue middle). MARKS 139: THE BLUE ONE IS THE WORKING PIP, laid where
// none is asked (the lead's ruling of Dec 7, 2026, 10:36 PM MT); a working pick, Brandon's to refuse. Nothing
// of the game asks a look; the two not picked leave the code after his pick of the look.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  STATUS_MARK, STATUS_PIP, STATUS_PIP_LOOKS, STATUS_PIP_WAYS, layStatusPips, layStatusRow, statusMarkBox, statusPipFit, statusPipParts,
  type StatusPipLook,
} from '../../../src/world/marks/status';
import { recorder } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
/** The test's own: a mark's size in L, where a row stands, and how near two numbers are one. */
const SIZE = 2;
const AT = { x: 7, y: -3 };
const NEAR = 1e-9;

/** The most pips a mark of Chill may carry: one fewer than the stacks at which the foe freezes (by name). */
const most = (): number => Math.max(0, settingNumber('status_chill_stacks_to_freeze') - 1);
/** The pips of Chill in a look: their outlines (the first half of the parts) and their middles (the second). */
function pips(count: number, way: (typeof STATUS_PIP_WAYS)[number], pip?: StatusPipLook): { rims: ReturnType<typeof statusPipParts>; mids: ReturnType<typeof statusPipParts> } {
  const parts = pip === undefined ? statusPipParts('chill', count, way) : statusPipParts('chill', count, way, pip);
  return { rims: parts.slice(0, parts.length / 2), mids: parts.slice(parts.length / 2) };
}

describe('a pip\'s looks: the working one and the two not picked', () => {
  // The lead's ruling of Dec 7, 2026, 10:36 PM MT: "BLUE is the working pip". The plain and the wide pip stay in the code until Brandon's pick of the look.
  it('names its looks, and the look laid where none is asked is the blue one, part for part; the plain pip is still the pip as it was', { timeout: LIMIT_MS }, () => {
    expect([...STATUS_PIP_LOOKS]).toEqual(['plain', 'wide', 'blue']);
    expect(STATUS_PIP.look).toBe('blue');
    for (const way of STATUS_PIP_WAYS) for (let n = 1; n <= most(); n++) {
      expect(statusPipParts('chill', n, way, 'blue'), `${way}, ${n}`).toEqual(statusPipParts('chill', n, way));
      expect(statusPipFit('chill', n, way, 'blue'), `${way}, ${n}`).toEqual(statusPipFit('chill', n, way));
      // The working pip: its middle of the pip's own blue and of the pip's radius.
      for (const m of pips(n, way).mids) {
        expect(m.colour).toBe(STATUS_PIP.blue);
        expect(m.sx).toBeCloseTo(STATUS_PIP.r, 9);
      }
      // The plain pip, asked by name: its middle of the mark's own tone and of the pip's radius.
      for (const m of pips(n, way, 'plain').mids) {
        expect(m.colour).toBe(STATUS_MARK.chill.mid);
        expect(m.sx).toBeCloseTo(STATUS_PIP.r, 9);
      }
    }
  });

  it('wide: the middle is wider and of the same tone, the outline the marks\' own about it, as many pips at the same height', { timeout: LIMIT_MS }, () => {
    expect(STATUS_PIP.wideR).toBeGreaterThan(STATUS_PIP.r);
    for (const way of STATUS_PIP_WAYS) for (let n = 1; n <= most(); n++) {
      const plain = pips(n, way);
      const wide = pips(n, way, 'wide');
      expect(wide.mids.length, `${way}, ${n}`).toBe(plain.mids.length);
      expect(wide.rims.length, `${way}, ${n}`).toBe(plain.rims.length);
      wide.mids.forEach((m, i) => {
        expect(m.shape).toBe('disc');
        expect(m.sx, `${way}, ${n}`).toBeCloseTo(STATUS_PIP.wideR, 9);
        expect(m.sy).toBeCloseTo(STATUS_PIP.wideR, 9);
        expect(m.colour).toBe(STATUS_MARK.chill.mid);
        const rim = wide.rims[i]!;
        expect(rim.colour).toBe(STATUS_MARK.outline);
        expect(rim.sx).toBeCloseTo(STATUS_PIP.wideR + STATUS_MARK.rim, 9);
        expect(rim.x).toBeCloseTo(m.x, 9);
        expect(rim.y).toBeCloseTo(m.y, 9);
      });
    }
  });

  it('wide: every pip stays within the mark\'s painted box, and two stand at least the room apart', { timeout: LIMIT_MS }, () => {
    const box = statusMarkBox('chill');
    for (const way of STATUS_PIP_WAYS) for (let n = 1; n <= most(); n++) {
      const { rims } = pips(n, way, 'wide');
      expect(rims.length, `${way}, ${n}`).toBe(n);
      for (const r of rims) {
        expect(r.x - r.sx, `${way}, ${n}: left`).toBeGreaterThanOrEqual(box.x0 - NEAR);
        expect(r.x + r.sx, `${way}, ${n}: right`).toBeLessThanOrEqual(box.x1 + NEAR);
        expect(r.y + r.sy, `${way}, ${n}: foot`).toBeLessThanOrEqual(box.y1 + NEAR);
        expect(r.y - r.sy, `${way}, ${n}: head`).toBeGreaterThanOrEqual(box.y0 - NEAR);
      }
      for (let i = 1; i < rims.length; i++) expect(rims[i]!.x - rims[i]!.sx - (rims[i - 1]!.x + rims[i - 1]!.sx), `${way}, ${n}: between`).toBeGreaterThanOrEqual(STATUS_PIP.room - NEAR);
    }
  });

  it('wide, under: the flake is laid smaller than over plain pips, its foot clear of the wider ones', { timeout: LIMIT_MS }, () => {
    const box = statusMarkBox('chill');
    for (let n = 1; n <= most(); n++) {
      const plain = statusPipFit('chill', n, 'under', 'plain');
      const wide = statusPipFit('chill', n, 'under', 'wide');
      expect(wide.k, `${n}`).toBeLessThan(plain.k);
      const head = Math.min(...pips(n, 'under', 'wide').rims.map((r) => r.y - r.sy));
      expect(head - (wide.dy + box.y1 * wide.k), `${n}: the room over the pips`).toBeGreaterThanOrEqual(STATUS_PIP.room - NEAR);
      expect(wide.dy + box.y0 * wide.k, `${n}: the head where it was`).toBeCloseTo(box.y0, 9);
    }
  });

  it('blue: the plain pip\'s places and sizes, its middle in the pip\'s blue, which is none of the mark\'s own tones', { timeout: LIMIT_MS }, () => {
    expect([STATUS_MARK.chill.mid, STATUS_MARK.chill.light, STATUS_MARK.outline]).not.toContain(STATUS_PIP.blue);
    // A blue: its blue the greatest of the three, its red the least.
    const [r, g, b] = [(STATUS_PIP.blue >> 16) & 0xff, (STATUS_PIP.blue >> 8) & 0xff, STATUS_PIP.blue & 0xff];
    expect(b).toBeGreaterThan(g);
    expect(g).toBeGreaterThan(r);
    for (const way of STATUS_PIP_WAYS) for (let n = 1; n <= most(); n++) {
      const plain = pips(n, way);
      const blue = pips(n, way, 'blue');
      expect(blue.rims, `${way}, ${n}`).toEqual(plain.rims);
      expect(blue.mids.map((m) => ({ ...m, colour: 0 })), `${way}, ${n}`).toEqual(plain.mids.map((m) => ({ ...m, colour: 0 })));
      for (const m of blue.mids) expect(m.colour).toBe(STATUS_PIP.blue);
      expect(statusPipFit('chill', n, way, 'blue'), `${way}, ${n}`).toEqual(statusPipFit('chill', n, way));
    }
  });

  it('a row and a mark\'s pips hand the look on: asked, that look is laid; not asked, the working one', { timeout: LIMIT_MS }, () => {
    const shown = ['bleed', 'chill', 'shock'];
    const row = (pip?: StatusPipLook) => {
      const { sink, parts } = recorder();
      if (pip === undefined) layStatusRow(sink, shown, AT.x, AT.y, SIZE, 1, false, { chill: most() });
      else layStatusRow(sink, shown, AT.x, AT.y, SIZE, 1, false, { chill: most() }, STATUS_PIP.way, pip);
      return parts;
    };
    const plain = row('plain');
    const blue = row('blue');
    expect(row()).toEqual(blue);
    expect(row()).not.toEqual(plain);
    expect(blue.length).toBe(plain.length);
    expect(blue.filter((p) => p.colour === STATUS_PIP.blue).length).toBe(most());
    expect(plain.filter((p) => p.colour === STATUS_PIP.blue).length).toBe(0);
    const wide = row('wide');
    expect(wide.length).toBe(plain.length);
    expect(wide.filter((p) => p.shape === 'disc' && Math.abs(p.sx - STATUS_PIP.wideR * SIZE) < NEAR && p.colour === STATUS_MARK.chill.mid).length).toBe(most());
    // The mark's own pips, alone.
    for (const pip of ['wide', 'blue'] as const) {
      const { sink, parts } = recorder();
      expect(layStatusPips(sink, 'chill', AT.x, AT.y, SIZE, most(), 1, STATUS_PIP.way, pip)).toBe(most() * 2);
      const want = statusPipParts('chill', most(), STATUS_PIP.way, pip);
      parts.forEach((p, i) => {
        expect(p.colour).toBe(want[i]!.colour);
        expect(p.sx).toBeCloseTo(want[i]!.sx * SIZE, 9);
        expect(p.x).toBeCloseTo(AT.x + want[i]!.x * SIZE, 9);
      });
    }
  });

  it('a word that is no look lays the working pip and never throws', { timeout: LIMIT_MS }, () => {
    for (const none of ['', 'gold', 'WIDE', undefined, null, 3]) {
      const pip = none as unknown as StatusPipLook;
      expect(() => statusPipParts('chill', 1, STATUS_PIP.way, pip)).not.toThrow();
      expect(statusPipParts('chill', 1, STATUS_PIP.way, pip), String(none)).toEqual(statusPipParts('chill', 1, STATUS_PIP.way));
      expect(statusPipParts('chill', 1, STATUS_PIP.way, pip), String(none)).toEqual(statusPipParts('chill', 1, STATUS_PIP.way, STATUS_PIP.look));
      expect(statusPipFit('chill', 1, 'under', pip), String(none)).toEqual(statusPipFit('chill', 1, 'under'));
    }
  });
});
