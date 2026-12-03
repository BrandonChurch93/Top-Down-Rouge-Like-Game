// The pure parts of npm run status: the house rule of a name, the numbers that go on, the draft.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { addressesNotAllowed, clockLines, draftStatus, fitEdge, longestWindowEdge, nextScreenshotNumber, phasesTable, picturesAsked, plainWords, scoreLines, screenshotName, whatOf } from '../../tools/status-lib.mjs';

const ROOT = join(import.meta.dirname, '..', '..');
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8');
const cfg = JSON.parse(read('config/showcase.json'));
const progress = read('kit/PROGRESS.md');
const clock = JSON.parse(read('kit/CLOCK.json'));

describe('the name of a screenshot', () => {
  const pattern: string = cfg.export.files.screenshot;
  it('follows the pattern of the config, with a number of two digits and the size', () => {
    const { width, height } = cfg.windows.wide;
    const name = screenshotName(pattern, 3, 'test scene, wide screen: frame 120', width, height);
    expect(name).toBe(`${cfg.name} - Screenshot 03 - Test Scene Wide Screen Frame 120 - ${width}x${height}.png`);
    expect(name).toBe(`${pattern.replace('<NN>', '03').replace('<Description>', 'Test Scene Wide Screen Frame 120').replace('<Resolution>', `${width}x${height}`)}.png`);
  });
  it('keeps only plain words, so that no two parts of a name run together', () => {
    expect(plainWords('a/b\\c: "d" - e_f.png')).toBe('A B C D E F Png');
    expect(screenshotName(pattern, 12, 'x - y', 2, 1)).not.toMatch(/Screenshot 12 - .* - .* - /);
  });
  it('refuses a name with no number or no words', () => {
    expect(() => screenshotName(pattern, 0, 'a', 1, 1)).toThrow();
    expect(() => screenshotName(pattern, 1, ' - ', 1, 1)).toThrow();
    expect(() => screenshotName('Dusk Knight - Screenshot', 1, 'a', 1, 1)).toThrow();
  });
  it('says what a still shows from its record, or from its file name', () => {
    expect(whatOf('x.png', { scene: 'test', window: 'wide', frame: 120, diagnostic: null }, cfg.windows)).toBe(plainWords(`test scene ${cfg.windows.wide.name} frame 120`));
    expect(whatOf('x.png', { scene: 'test', window: 'wide', frame: 0, diagnostic: 'standins' }, cfg.windows)).toMatch(/Standins View$/);
    expect(whatOf('test-scene-wide-frame-120.png', null, cfg.windows)).toBe('Test Scene Wide Frame 120');
  });
});

describe('the numbers that go on', () => {
  it('start after the highest number in Latest pictures of kit/PROGRESS.md', () => {
    const latest = progress.slice(progress.indexOf('## Latest pictures'), progress.indexOf('## Clock'));
    const numbers = [...latest.matchAll(/\bScreenshot (\d+)\b/g)].map((m) => Number(m[1]));
    expect(nextScreenshotNumber(progress)).toBe(Math.max(0, ...numbers) + 1);
  });
  it('read only that section, and take the highest', () => {
    const text = '## Status\n\nScreenshot 40\n\n## Latest pictures\n\n- `Dusk Knight - Screenshot 07 - A - 1x1.png`, `Dusk Knight - Screenshot 11 - B - 1x1.png`\n- `Dusk Knight - Preview 30 - C - 1x1.mp4`\n\n## Clock\n\nScreenshot 99\n';
    expect(nextScreenshotNumber(text)).toBe(12);
    expect(nextScreenshotNumber('## Latest pictures\n\nnone\n')).toBe(1);
  });
});

describe('the size of a copy', () => {
  it('never makes a still larger, and keeps its shape', () => {
    const { width, height } = cfg.windows.phoneUpright;
    const edge = longestWindowEdge(cfg);
    expect(edge).toBe(Math.max(...Object.values(cfg.windows as Record<string, { width?: number; height?: number }>).flatMap((w) => (typeof w === 'object' && w.width ? [w.width, w.height!] : []))));
    expect(fitEdge(width, height, edge)).toEqual({ width, height, scaled: false });
    expect(fitEdge(width, height, edge * 2)).toEqual({ width, height, scaled: false });
    const half = fitEdge(width, height, Math.floor(height / 2));
    expect(half.scaled).toBe(true);
    expect(Math.max(half.width, half.height)).toBe(Math.floor(height / 2));
    expect(half.width).toBe(Math.round(width * (Math.floor(height / 2) / height)));
  });
  it('asks for as many pictures as kit/shared/status.md says', () => {
    const asked = picturesAsked(read('kit/shared/status.md'));
    expect(asked.min).toBeLessThanOrEqual(asked.max);
    expect(read('kit/shared/status.md')).toContain(`(${asked.min} to ${asked.max} small images)`);
    expect(() => picturesAsked('no such line')).toThrow();
  });
});

describe('the draft of the status text', () => {
  const table = phasesTable(progress);
  // The draft is tried on the table's own rows with the states set here (the first done, the rest still to
  // come), so that the test does not hang on how far the build stands in kit/PROGRESS.md today.
  const phases = table.map((p, i) => ({ ...p, status: i === 0 ? 'done' : 'pending' }));
  const units = [{ unit: 'sample', state: 'not started', rounds: '0', score: '', lowestOfFive: '' }];
  const draft = (over: Record<string, unknown> = {}) => draftStatus({ time: 'TIME MT', phases, currentPhase: phases[0]!.phase, files: ['a.png', 'b.png'], clock, units, cfg, commit: 'abc1234', branch: 'main', workingCopyUp: false, landed: [], ...over });

  it('reads every phase of the table of kit/PROGRESS.md', () => {
    expect(table.map((p) => p.phase)).toEqual(cfg.phases.map((p: { id: number }) => p.id));
    for (const p of table) { expect(p.name.length).toBeGreaterThan(0); expect(p.receives.length).toBeGreaterThan(0); expect(p.status).toMatch(/^(done|in progress|pending)$/); }
  });
  it('reads a status cell that goes on with a date', () => {
    const rows = phasesTable('## Phases\n\n| Phase | Plain summary | Brandon receives | Status |\n|---|---|---|---|\n| 0 | A: b | c | done (Dec 2, 2026) |\n| 1 | D: e | f | in progress (since Dec 2, 2026, 6:15 PM MT) |\n| 2 | G: h | i | pending |\n');
    expect(rows.map((r: { status: string }) => r.status)).toEqual(['done', 'in progress', 'pending']);
    expect(rows[1].statusCell).toBe('in progress (since Dec 2, 2026, 6:15 PM MT)');
  });
  it('follows the order of kit/shared/status.md', () => {
    const text = draft();
    const order = ['Decision needed:', 'Status (TIME MT): Phase', 'What landed:', 'Attached: a.png, b.png', 'Phases remaining:', 'Open items:', 'Renders / ElevenLabs credits used:', 'Links (optional):'];
    let at = -1;
    for (const head of order) { const i = text.indexOf(head); expect(i, head).toBeGreaterThan(at); at = i; }
    for (const p of phases.slice(1)) expect(text).toContain(`- Phase ${p.phase} (${p.name}): ${p.summary} | You receive: ${p.receives}`);
    expect(text).not.toContain(`- Phase ${phases[0]!.phase} (`);
  });
  it('leaves a later phase that is done out of the phases remaining, and says none when none remains', () => {
    const second = phases[1]!;
    const third = phases[2]!;
    const text = draft({ phases: phases.map((p) => (p.phase === second.phase ? { ...p, status: 'done' } : p)) });
    expect(text).not.toContain(`- Phase ${second.phase} (`);
    expect(text).toContain(`- Phase ${third.phase} (${third.name}): ${third.summary} | You receive: ${third.receives}`);
    expect(draft({ phases: phases.map((p) => ({ ...p, status: 'done' })) })).toContain('Phases remaining:\n- none');
  });
  it('gives the hours of the game and of the film apart, and the score line', () => {
    const text = draft();
    const q = clock.quality;
    expect(clockLines(clock)).toEqual([
      `Quality hours, game: ${q.usedGameHours.toFixed(2)} used, ${(q.gameHours - q.usedGameHours).toFixed(2)} left of ${q.gameHours}`,
      `Quality hours, film: ${q.usedFilmHours.toFixed(2)} used, ${(q.filmHours - q.usedFilmHours).toFixed(2)} left of ${q.filmHours}`,
    ]);
    for (const l of [...clockLines(clock), ...scoreLines(units, cfg)]) expect(text).toContain(l);
    expect(scoreLines([{ ...units[0]!, score: '8.5' }, { ...units[0]!, unit: 'land-1', score: '7' }], cfg)).toEqual(['Project score: 7 of 10', `Lowest unit: land-1 (${cfg.units['land-1'].name}) at 7`]);
  });
  it('never writes the address of a working copy', () => {
    const up = draft({ workingCopyUp: true });
    expect(up).toContain("put in by the lead's hand");
    expect(addressesNotAllowed(up)).toEqual([]);
    expect(addressesNotAllowed(draft())).toEqual([]);
    expect(draft()).toContain('No live address exists yet');
  });
  it('gives the live address of the config when there is one, with the words of its button', () => {
    const live = 'https://dusk.example/';
    const withLive = { ...cfg, hosting: { ...cfg.hosting, liveAddress: live } };
    const text = draft({ cfg: withLive });
    expect(text).toContain(`${cfg.export.liveButtonText}: ${live}`);
    expect(addressesNotAllowed(text, [live])).toEqual([]);
    expect(addressesNotAllowed(text).map((f) => f.address)).toEqual([live]);
  });
});
