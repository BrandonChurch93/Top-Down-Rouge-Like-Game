// Where the touch stick stands when its place is fixed (views.touchStickPlace, reader touchStickPlace(family)),
// asked for by the agent of the screens and the app on Dec 4, 2026 (the mapper's O926) so that the page places
// the ring without typing a number. Every expected value is read from the made data, its record and the plan's
// own line; none is typed.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settings, touchStickPlace, touchStickRadiusPt, views } from '../../src/data/index';
import type { FieldNumberFamily } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and one
// file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

const prov = (viewsProvenance as unknown as { touchStickPlace: { file: string; line: number; how: string; where: string; names: Record<string, { mark?: string; raw?: string; words?: string }> } }).touchStickPlace;
const place = views.touchStickPlace;

describe('the fixed place of the touch stick', () => {
  it('stands on the one sentence of its ruling, with its file, its line and how it was read', () => {
    expect(prov.file.startsWith('game-plan/')).toBe(true);
    expect(prov.line).toBeGreaterThan(0);
    expect(prov.how).toBeTruthy();
    const line = readFileSync(new URL(`../../${prov.file}`, import.meta.url), 'utf8').split('\n')[prov.line - 1]!;
    expect(line.startsWith(`| ${place.ruling} |`)).toBe(true);
    expect(line.includes(place.raw)).toBe(true);
    for (const n of Object.values(prov.names)) if (n.raw !== undefined) expect(place.raw.includes(n.raw)).toBe(true);
    expect(place.raw.startsWith('`' + place.mode + '`')).toBe(true);
    expect(settings[place.ofSetting].kind).toBe('word');
  }, READS_MADE_DATA_MS);

  it('gives every family of the sentence its place: the same distance from the bottom, and across what the sentence says of it', () => {
    expect(place.families.length).toBeGreaterThan(0);
    const ats = new Set<string>();
    for (const family of place.families) {
      const p = touchStickPlace(family)!;
      expect(p, family).not.toBeNull();
      expect(p.fromBottom_pt, family).toBe(place.fromBottom_pt);
      expect(p.fromBottom_pt, family).toBe(Number(prov.names.fromBottom_pt!.raw));
      expect(p.at, family).toBe(place.across[family]!.at);
      expect(prov.names[p.at]!.mark, family).toBe('<families>');
      // a distance from an edge stands only where the sentence gives one for that place across
      const named = prov.names[`${p.at}.fromLeft_pt`];
      if (named) expect(p.fromLeft_pt, family).toBe(Number(named.raw));
      else expect(p.fromLeft_pt, family).toBeUndefined();
      ats.add(p.at);
    }
    expect(ats.size).toBeGreaterThan(1);
    expect([...ats].some((a) => prov.names[`${a}.fromLeft_pt`] !== undefined)).toBe(true);
    expect([...ats].some((a) => prov.names[`${a}.fromLeft_pt`] === undefined)).toBe(true);
  }, READS_MADE_DATA_MS);

  it('gives no place to a family the sentence does not name', () => {
    const others = views.fieldNumberSizes.families.filter((f) => !(place.families as readonly string[]).includes(f));
    expect(others.length).toBeGreaterThan(0);
    for (const family of others) expect(touchStickPlace(family), family).toBeNull();
    expect(touchStickPlace('a family the plan does not name' as FieldNumberFamily)).toBeNull();
  }, READS_MADE_DATA_MS);

  it('holds the line\'s own sum and the largest ring of the stick\'s sizes; the centre does not move with the size', () => {
    expect(place.fromBottom_pt).toBe(place.marginUnderLargestRing_pt + place.largestRingAcross_pt / 2);
    const radii = views.touchStickSize.order.map((w) => touchStickRadiusPt(w));
    expect(touchStickRadiusPt(place.largestSize)).toBe(Math.max(...radii));
    expect(Math.round(2 * touchStickRadiusPt(place.largestSize))).toBe(place.largestRingAcross_pt);
    expect(place.centreMovesWithSize).toBe(false);
    expect(place.raw.includes(prov.names.centreMovesWithSize!.words!)).toBe(true);
  }, READS_MADE_DATA_MS);
});
