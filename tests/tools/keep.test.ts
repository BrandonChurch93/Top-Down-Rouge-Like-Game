// The pure parts of npm run keep: the size rule, where a copy may go, what may be copied.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { destinationOf, isRecordOf, tooLarge, underWork } from '../../tools/keep.mjs';

const cfg = JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', 'config/showcase.json'), 'utf8'));
const max: number = cfg.repo.maxFileMb;
const work: string = cfg.paths.work;

describe('the size rule of keep', () => {
  it('refuses a file as large as repo.maxFileMb of the config, and lets a smaller one through', () => {
    const limit = max * 2 ** 20;
    expect(tooLarge(limit, max)).toBe(true);
    expect(tooLarge(limit + 1, max)).toBe(true);
    expect(tooLarge(limit - 1, max)).toBe(false);
    expect(tooLarge(0, max)).toBe(false);
  });
});

describe('where a copy may go', () => {
  it('goes to the folder of a unit of the config', () => {
    for (const unit of Object.keys(cfg.units)) expect(destinationOf({ unit }, cfg)).toBe(`${cfg.paths.out}${unit}/`);
    expect(() => destinationOf({ unit: 'no-such-unit' }, cfg)).toThrow(/no unit/);
  });
  it('goes to deliver/, or to another folder of out/', () => {
    expect(destinationOf({ deliver: true }, cfg)).toBe(cfg.paths.deliver);
    expect(destinationOf({ to: 'deliver' }, cfg)).toBe(cfg.paths.deliver);
    expect(destinationOf({ to: `${cfg.paths.out}phase0` }, cfg)).toBe(`${cfg.paths.out}phase0/`);
    expect(destinationOf({ to: `${cfg.paths.out}phase0/` }, cfg)).toBe(`${cfg.paths.out}phase0/`);
  });
  it('goes nowhere else', () => {
    for (const to of [work, `${work}stills`, cfg.paths.out, 'src', 'kit', '../elsewhere', `${cfg.paths.out}a/b`, `${cfg.paths.out}../src`, '/tmp']) expect(() => destinationOf({ to }, cfg), to).toThrow();
    expect(() => destinationOf({}, cfg)).toThrow(/where to/);
    expect(() => destinationOf({ deliver: true, unit: 'sample' }, cfg)).toThrow(/once/);
  });
});

describe('what may be copied', () => {
  it('is an output under out/work/, named from the root or from out/work/', () => {
    expect(underWork(`${work}stills/a.png`, work)).toBe(`${work}stills/a.png`);
    expect(underWork('stills/a.png', work)).toBe(`${work}stills/a.png`);
    expect(underWork(`./${work}stills/../stills/a.png`, work)).toBe(`${work}stills/a.png`);
  });
  it('is nothing outside it', () => {
    for (const name of ['../kit/PROGRESS.md', `${work}../psnr/a.png`, '/etc/passwd', `${work}`, '../../x']) expect(() => underWork(name, work), name).toThrow(/not under/);
  });
  it('takes a record with its output and not as a second output', () => {
    const all = new Set(['a.png', 'a.png.json', 'b.json']);
    expect(isRecordOf('a.png.json', all)).toBe(true);
    expect(isRecordOf('b.json', all)).toBe(false);
    expect(isRecordOf('a.png', all)).toBe(false);
  });
});
