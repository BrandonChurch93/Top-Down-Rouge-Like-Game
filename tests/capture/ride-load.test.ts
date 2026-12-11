// A ride loaded for a picture is DRAWN ONCE BEFORE ITS STEPS ARE TAKEN (found Dec 9, 2026, MT, on the build of
// main 988badfc with the lent tools of a38c2522: of the 37 set stills of the seven units, drawn twice by
// tools/views.mjs, three had another sha256 the second time, and one still of a ride, asked twice by one
// command, came as two pictures). MEASURED in the machine's Chromium on judged/la1-1-none-seed-20261202-
// phone-upright.json at step 38350 in the upright phone: the page asks for 76 files at the ride's load (the
// layouts of the window's family); the steps taken at once, before they come, give the picture 4fe34aadbfb9
// (four pages of four), the steps taken after one picture, two pictures, one second or eight seconds give
// 1e7bd7d568bd (each way), and tools/views.mjs, which took them a few calls later, gave 4fe34aadbfb9 and
// 796162cea823 by turns. The rules are the same each way (the checkpoints hold); what differs is where the
// field's damage numbers stand, which the scene lays at their birth (src/scenes/level/model.ts, stackNumbers)
// by what the page holds then. A picture waits for what the page asked for (src/app/game.ts, draw), so one
// picture before the first step is the ride as a player's page plays it, who rides after the files came.
// The parts with no browser in them: the order of the page's calls, on a page made up for the test, and that
// the two tools load a ride for a picture by this door alone. The pictures themselves are drawn in the
// machine's Chromium (node tools/views.mjs <unit>), not here.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { at } from '../../tools/lib.mjs';
import { loadRide, sha256, windowsAsked } from '../../tools/lib/game-page.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT; tests/capture/time-limits.test.ts), and this one reads two tools' text.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

/** The eight bytes a PNG begins with, and its first chunk's name: the file format's, no number of the game. */
const PNG_HEAD = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const FIRST_CHUNK = 'IHDR';

/** The head of a PNG that says a width and a height, as the page's gamePng gives a picture: a data URL. */
function pngUrl(width: number, height: number, mark: number): { url: string; bytes: Buffer } {
  const sizes = Buffer.alloc(FIRST_CHUNK.length * 3);
  sizes.writeUInt32BE(width, FIRST_CHUNK.length);
  sizes.writeUInt32BE(height, FIRST_CHUNK.length * 2);
  const bytes = Buffer.concat([Buffer.from(PNG_HEAD), sizes.subarray(0, FIRST_CHUNK.length), Buffer.from(FIRST_CHUNK, 'latin1'), sizes.subarray(FIRST_CHUNK.length), Buffer.from([mark])]);
  return { url: `data:image/png;base64,${bytes.toString('base64')}`, bytes };
}

/** A page made up for the test: it keeps the calls of window.showcase in their order and answers each by `answers`. */
function pageOf(answers: Record<string, (...given: unknown[]) => unknown>): { page: { evaluate(f: unknown, given?: unknown): Promise<unknown> }; said: [string, unknown[]][] } {
  const said: [string, unknown[]][] = [];
  return {
    said,
    page: {
      evaluate: (_f, given) => {
        const [name, handed] = given as [string, unknown[]];
        said.push([name, handed]);
        const answer = answers[name];
        if (answer === undefined) return Promise.reject(new Error(`the page made up for the test has no call ${name}`));
        try { return Promise.resolve(answer(...handed)); } catch (e) { return Promise.reject(e); }
      },
    },
  };
}

const window = (windowsAsked(null) as { name: string; width: number; height: number }[])[0]!;

describe('a ride loaded for a picture', () => {
  it('is drawn once before any step is taken: the load, then one picture, and nothing else', async () => {
    const replay = { name: 'a ride made up for the test' };
    const info = { steps: window.width };
    const drawn = pngUrl(window.width, window.height, 0);
    const made = pageOf({ loadReplay: () => info, gamePng: () => drawn.url });
    const loaded = await loadRide(made.page, replay);
    expect(made.said.map((s) => s[0])).toEqual(['loadReplay', 'gamePng']);
    expect(made.said[0]![1]).toEqual([replay]);
    expect(loaded.info).toEqual(info);
    expect(loaded.before).toEqual({ bytes: drawn.bytes.length, sha256: sha256(drawn.bytes), width: window.width, height: window.height });
  });

  it('asks that picture as the view\'s own pictures are asked (the interface off where the view draws none)', async () => {
    for (const picture of [{}, { interface: false }]) {
      const made = pageOf({ loadReplay: () => null, gamePng: () => pngUrl(window.width, window.height, 0).url });
      await loadRide(made.page, {}, picture);
      expect(made.said[1]).toEqual(['gamePng', [picture]]);
    }
  });

  it('draws nothing where the page refuses the ride, and says the page\'s own word', async () => {
    const made = pageOf({ loadReplay: () => { throw new Error('the page refuses this ride'); }, gamePng: () => pngUrl(window.width, window.height, 0).url });
    await expect(loadRide(made.page, {})).rejects.toThrow('the page refuses this ride');
    expect(made.said.map((s) => s[0])).toEqual(['loadReplay']);
  });

  it('gives the fault of a page that draws no picture after the load, and takes no ride as loaded', async () => {
    const made = pageOf({ loadReplay: () => null, gamePng: () => 'no picture' });
    await expect(loadRide(made.page, {})).rejects.toThrow(/PNG/);
  });
});

describe('the tools that draw a ride', () => {
  /** A call of the page's loadReplay by name, as a tool's text writes one. */
  const LOADS = /['"`]loadReplay['"`]\s*,/g;

  it('load it by this door alone: no tool of the views calls the page\'s loadReplay itself', () => {
    for (const tool of ['tools/views.mjs', 'tools/view.mjs', 'tools/walk.mjs', 'tools/rates.mjs', 'tools/judged.mjs']) {
      const text = readFileSync(at(tool), 'utf8');
      // The list of the calls a page must have (NEEDS) names it and hands it to nothing: `'loadReplay',` in a list.
      const calls = [...text.matchAll(/call\([^)\n]*?['"`]loadReplay['"`]/g)];
      expect(calls.map((c) => c[0]), tool).toEqual([]);
    }
    const views = readFileSync(at('tools/views.mjs'), 'utf8');
    expect(views).toMatch(/await loadRide\(opened\.page, replay, picture\)/);
    expect([...readFileSync(at('tools/lib/game-page.mjs'), 'utf8').matchAll(LOADS)].length).toBe(1);
  });
});
