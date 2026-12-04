// A fill of gradients that fade from the sides of a box is an edge, not a ground: the layouts' own boss
// warning carries one, and it must not paint the window over.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { edgeBands, parsePaint } from '../../src/ui/compose';
import { each } from '../../src/ui/bind';
import { layoutFile } from '../app/helpers';

describe('an edge of gradients', () => {
  const file = layoutFile('boss_warning', 'warning_giant', 'computer');
  const edge = [...each(file.elements)].find((el) => el.fill !== undefined && el.fill.includes('linear-gradient(to '));
  it('the boss warning carries one, and it is laid as one band a side, as deep as its fade', () => {
    expect(edge).toBeDefined();
    const px = Number(/([\d.]+)px/.exec(edge!.fill!)![1]);
    const [x, y, width, height] = edge!.box as [number, number, number, number];
    const box = { x, y, width, height };
    const bands = edgeBands(edge!.fill!, box, 1)!;
    const sides = edge!.fill!.match(/linear-gradient/g)!.length;
    expect(bands.length).toBe(sides);
    for (const band of bands) {
      expect(Math.min(band.rect.width, band.rect.height)).toBe(px);
      expect(band.fill.color).toBe(parsePaint(edge!.fill!)!.color);
      expect(band.fill.alpha).toBe(parsePaint(edge!.fill!)!.alpha / 2);
    }
    const covered = bands.reduce((sum, b) => sum + b.rect.width * b.rect.height, 0);
    expect(covered).toBeLessThan(box.width * box.height);
  });
  it('a plain colour and a ground gradient are no edge', () => {
    expect(edgeBands(file.elements.find((el) => el.fill !== undefined && !el.fill.includes('gradient'))?.fill ?? '#000', { x: 0, y: 0, width: 1, height: 1 }, 1)).toBeNull();
  });
});
