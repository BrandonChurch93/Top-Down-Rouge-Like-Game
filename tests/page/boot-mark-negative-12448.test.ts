import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextFile } from './boot-mark-sampling.mjs';

// The very predicate the checker sends to the page. No server, browser or runner here.
const root = 'https://game.invalid/';
const entry = root + 'entry.js';
const early = root + 'early.js';
const later = root + 'later.js';
const red = { listed: [entry, early, later], seen: [entry, early] };
const receipt = (name: string, responseStatus = 200, decodedBodySize = 50) => ({ name, responseStatus, decodedBodySize });

function observe(more: ReturnType<typeof receipt>[], width: number | null = null) {
  const entries = [receipt(entry), receipt(early), ...more];
  vi.stubGlobal('performance', { now: performance.now.bind(performance), getEntriesByType: (type: string) => type === 'resource' ? entries : [] });
  vi.stubGlobal('document', {
    querySelector: (selector: string) => {
      if (width === null) return null;
      if (selector === '#boot') return {};
      if (selector === '#boot i') return { getBoundingClientRect: () => ({ width }) };
      throw new Error(selector);
    },
  });
}

afterEach(() => vi.unstubAllGlobals());

describe('a file after the scripts still', () => {
  it('reaches the red still on a new listed file with the mark removed', () => {
    observe([receipt(later)]);
    expect(nextFile(['entry.js'], 2, 0, red)).toBe(true);
  });

  it('does not count a repeat, an unrelated file or a matching suffix on another origin', () => {
    observe([receipt(early), receipt(root + 'icon.png'), receipt('https://other.invalid/later.js')]);
    expect(nextFile(['entry.js'], 2, 0, red)).toBe(false);
  });

  it('rejects a failed or empty response even for a listed file', () => {
    observe([receipt(later, 404), receipt(later, 200, 0)]);
    expect(nextFile(['entry.js'], 2, 0, red)).toBe(false);
  });

  it('does not accept a red page that still has a mark', () => {
    observe([receipt(later)], 2);
    expect(nextFile(['entry.js'], 2, 0, red)).toBe(false);
  });

  it('still needs a mark on an ordinary page with a new file', () => {
    observe([receipt(later)]);
    expect(nextFile(['entry.js'], 2, 0)).toBe(false);
  });

  it('needs both another file and a full extra pixel on an ordinary page', () => {
    observe([receipt(later)], 11.25);
    expect(nextFile(['entry.js'], 3, 10.25)).toBe(false);
    expect(nextFile(['entry.js'], 2, 10.26)).toBe(false);
    expect(nextFile(['entry.js'], 2, 10.25)).toBe(true);
  });
});
