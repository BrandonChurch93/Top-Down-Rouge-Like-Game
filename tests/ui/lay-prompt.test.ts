// THE BANISH PROMPT STANDS OVER THE LAID HAND ON A SHAPE WHOSE HAND IS LAID (the lead's cm260 of Dec 13, 2026,
// 5:58 AM MT: "THE PROMPT ITSELF IS NOT LAID ANEW ... on a laid shape the files of the prompt hold the LAID hand of
// that step under the prompt, and the pieces of the prompt (panel, crest, word, picture, sentence, the pair) stay
// as carried, not moved and not drawn anew, at the three Text sizes").
//
// The files are made by a script (src/ui/lay-prompt.mjs) and lie in src/ui/laid/banish_confirm/ under the carried
// files' names, so the page's door gives them (tests/app/hand-laid-door.test.ts). Held here: a file stands for
// every moment of the prompt at every Text size on every shape whose hand is laid, and each is what the script
// lays; under the prompt's layer it holds a laid hand of that shape at that size, whole and unmoved, and that
// hand is the laid one of the moment whose carried hand the carried prompt holds; from the layer on it holds the
// carried prompt's pieces, each as carried.
//
// No number of the game is typed here.
import './fit/limit-files';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';

const SCRIPT = 'src/ui/lay-prompt.mjs';
const MAKE = `make them: node ${SCRIPT}`;
const HAND = 'level_up';
const PROMPT = 'banish_confirm';
const LAID = 'src/ui/laid';
const CARRIED = 'src/ui/layouts';
/** The layer a file of the prompt lays between its hand and its panel, by its word in a layout file (src/ui/binders/level_up.ts `PANEL_DIM`). */
const PANEL = 'panel';
const NONE = 0;

/** A file as it lies on the disk: what it says of itself (`proposals`) beside what the page reads of it. */
type Said = LayoutFile & { proposals?: string[] };
const read = (path: string): Said => JSON.parse(readFileSync(path, 'utf8')) as Said;
const names = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : []);
const under = (file: Said): number => file.elements.map((el: LayoutElement) => el.dim).lastIndexOf(PANEL);
/** The laid hands, and the shapes they are laid for (a file's own word of its shape). */
const hands = names(`${LAID}/${HAND}`).map((name) => ({ name, file: read(`${LAID}/${HAND}/${name}`) }));
const shapes = new Set(hands.map((h) => h.file.shape));
/** The carried files of the prompt on a shape whose hand is laid. */
const carried = names(`${CARRIED}/${PROMPT}`).map((name) => ({ name, file: read(`${CARRIED}/${PROMPT}/${name}`) })).filter((p) => shapes.has(p.file.shape));

describe('the Banish prompt stands over the laid hand on a shape whose hand is laid', () => {
  it('a file of the prompt is laid for every carried one of a laid shape, and each is what the script lays', () => {
    expect(hands.length, 'the control: hands are laid').toBeGreaterThan(NONE);
    expect(carried.length, 'the control: the prompt is carried on a laid shape').toBeGreaterThan(NONE);
    expect(names(`${LAID}/${PROMPT}`), MAKE).toEqual(carried.map((p) => p.name));
    const check = spawnSync(process.execPath, [SCRIPT, '--check'], { encoding: 'utf8' });
    expect(`${check.status}: ${check.stdout}${check.stderr}`.trim(), MAKE).toMatch(/^0: /);
  });

  it('under the prompt\'s layer stands the laid hand of the moment the carried prompt holds, whole; from the layer on, the carried prompt\'s pieces as carried', () => {
    let asked = NONE;
    for (const { name, file } of carried) {
      if (!existsSync(`${LAID}/${PROMPT}/${name}`)) continue;
      const laid = read(`${LAID}/${PROMPT}/${name}`);
      const [at, was] = [under(laid), under(file)];
      expect(was, `the control: ${name} carries the prompt's layer over a hand`).toBeGreaterThan(NONE);
      expect(at, `${name}: the prompt's layer over a hand`).toBeGreaterThan(NONE);
      // The pieces of the prompt: the layer and all after it, as carried.
      expect(laid.elements.slice(at), `${name}: the prompt's pieces`).toEqual(file.elements.slice(was));
      // The hand under it: the laid hand of the one moment whose carried hand the carried prompt holds.
      const below = file.elements.slice(NONE, was);
      const moment = hands.filter((h) => h.file.shape === file.shape && h.file.text_scale === file.text_scale).filter((h) => JSON.stringify(read(`${CARRIED}/${HAND}/${h.name}`).elements) === JSON.stringify(below));
      expect(moment.map((h) => h.name).length, `${name}: one moment of the hand is carried under the prompt`).toBe([name].length);
      expect(laid.elements.slice(NONE, at), `${name}: the laid hand of ${moment[NONE]?.name}`).toEqual(moment[NONE]?.file.elements);
      // What the file says of itself is the prompt's; the hand's stand-ins are said after the prompt's own words.
      expect([laid.screen_id, laid.shape, laid.text_scale, laid.screen]).toEqual([file.screen_id, file.shape, file.text_scale, file.screen]);
      expect(laid.proposals, `${name}: the stand-ins of the hand are said`).toEqual([...(file.proposals ?? []), ...(moment[NONE]?.file.proposals ?? [])]);
      asked += 1;
    }
    expect(asked, MAKE).toBe(carried.length);
  });
});
