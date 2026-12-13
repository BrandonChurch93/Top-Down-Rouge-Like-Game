// THE SWITCH THAT TELLS THE DRIVEN DRIVE AS THE PLAYED GAME IS TOLD (row O3102 of work/OWED.md: "the played
// picture memory check gets a switch of its own that tells the drive as the played game does (the door in
// src/app/game.ts where the world is told that a sheet is on the card); the recording drive keeps the ruling
// of Dec 6; no bound moves"). The ruling (the lead, Dec 6, 2026, 9:51 PM MT): the driven drive is never told
// that a sheet is on the card, so its unpacked pictures stay and a recording is the same whether or not its
// card was lost. A check that measures what a PLAYER's page holds rides the driven drive, so it measured a
// page that kept what a played page lets go. The switch is `card=told` in the address (src/app/mode.ts
// `GameAsk.cardTold`), OFF by default; the shipped page's address names no word. Laid by the sheets builder
// with the apps builder's yes of Dec 11, 2026, 2:50 PM MT. The words of the address are read from the page's
// own table (`GAME_QUERY`), the modes from the config; the shipped page's ask alone is typed whole, as it stood before the switch. What a page then holds needs a
// browser: tests/doorways/picture-memory-check.mjs. No number of the game, no word of it.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import type { Texture } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { GAME_QUERY, parseAddress, parseGameAsk } from '../../src/app/mode';
import type { Mode } from '../../src/app/mode';
import { WorldBoot } from '../../src/app/world';
import type { WorldDoor } from '../../src/app/world';
import showcase from '../../config/showcase.json';

const MODES = showcase.modes as Mode[];
const DRIVEN = MODES.filter((mode) => parseGameAsk(`?${GAME_QUERY.word}=${GAME_QUERY.value}`, mode).drive === 'driven');
const ON = `${GAME_QUERY.card}=${GAME_QUERY.told}`;
const GAME = `${GAME_QUERY.word}=${GAME_QUERY.value}`;
const read = (path: string): string => readFileSync(path, 'utf8');

/** The one line of the game where the world is given its card, and the word after its comma: who is told. */
const DOOR = /world\.card\(\(sheet\) => \{ stage\?\.renderer\.texture\.initSource\(sheet\.source\); \}, (.+)\);/g;
const doors = (): string[] => [...read('src/app/game.ts').matchAll(DOOR)].map((found) => found[1]!);
/** That word asked as the game asks it: of the drive and of what the page handed on. */
const told = (driven: boolean, dev: { cardTold?: boolean }): boolean => (new Function('driven', 'dev', `return (${doors()[0]!});`) as (driven: boolean, dev: object) => unknown)(driven, dev) as boolean;

const NAMES = ['shared', 'first', 'second'];
const sheet = (name: string): Texture => ({ label: name }) as unknown as Texture;
const nameOf = (sent: Texture): string => (sent as unknown as { label: string }).label;
/** Turns of the queue awaited after a land is asked: more than the app's door chains (a patience of the test, no number of the game). */
const TURNS = 8;
/** What a made-up door hears of a land laid on the card by a world whose page says `tells`. */
const heard = async (tells: boolean): Promise<string[]> => {
  const log: string[] = [];
  const sheets = NAMES.map(sheet);
  const door: WorldDoor = { ready: Promise.resolve(true), enter: () => Promise.resolve(true), leave: () => {}, faults: () => [], sheets: () => sheets, carded: (s: Texture) => { log.push(`told ${nameOf(s)}`); } };
  const world = new WorldBoot(() => door);
  world.card((s) => { log.push(`sent ${nameOf(s)}`); }, tells);
  void world.begin('made_up_land');
  for (let i = 0; i < TURNS; i++) await Promise.resolve();
  return log;
};

describe('the switch that tells a driven page of its card as a played page is told, in the address of the page', () => {
  it('the config names the modes the clauses below go through, and a driven one is among them', () => {
    expect(MODES.length).toBeGreaterThan(1);
    expect(DRIVEN.length).toBeGreaterThan(0);
  });

  it('OFF by default: an address that does not name the switch asks nothing of it, in every mode', () => {
    for (const mode of MODES) for (const search of ['', `?${GAME}`]) expect('cardTold' in parseGameAsk(search, mode), `${mode} ${search}`).toBe(false);
  });

  it('the shipped page: its address names no word, its mode is the visitor\'s, and its ask is what it was before the switch', () => {
    const shipped = parseAddress('', MODES);
    expect(shipped).toEqual({ mode: 'live', window: null, diagnostic: null });
    expect(parseGameAsk('', shipped.mode)).toEqual({ game: true, drive: 'clock', replay: null, save: true });
    expect(read('index.html')).not.toContain(`${GAME_QUERY.card}=`);
  });

  it('ON by its one word in the address, in every mode', () => {
    for (const mode of MODES) expect(parseGameAsk(`?${GAME}&${ON}`, mode).cardTold, mode).toBe(true);
  });

  it('any other value of the word is not the switch', () => {
    for (const mode of MODES) for (const value of ['', GAME_QUERY.ride, GAME_QUERY.page, GAME_QUERY.hand, GAME_QUERY.told.toUpperCase()]) expect('cardTold' in parseGameAsk(`?${GAME}&${GAME_QUERY.card}=${value}`, mode), `${mode} ${value}`).toBe(false);
  });

  it('the switch moves no other word of the ask: the drive stays the driven one, a save is kept only where it was asked', () => {
    for (const mode of MODES) for (const more of ['', `&${GAME_QUERY.save}=${GAME_QUERY.page}`, `&${GAME_QUERY.standIns}=${GAME_QUERY.ride}`, `&${GAME_QUERY.items}=${GAME_QUERY.hand}`]) {
      const { cardTold, ...rest } = parseGameAsk(`?${GAME}${more}&${ON}`, mode);
      expect(cardTold).toBe(true);
      expect(rest, `${mode} ${more}`).toEqual(parseGameAsk(`?${GAME}${more}`, mode));
    }
    for (const mode of DRIVEN) expect(parseGameAsk(`?${GAME}&${ON}`, mode).drive, mode).toBe('driven');
  });

  it('the other switches do not set it', () => {
    for (const mode of MODES) expect('cardTold' in parseGameAsk(`?${GAME}&${GAME_QUERY.save}=${GAME_QUERY.page}&${GAME_QUERY.standIns}=${GAME_QUERY.ride}&${GAME_QUERY.items}=${GAME_QUERY.hand}`, mode), mode).toBe(false);
  });

  it('the page hands the ask to the game, said only where the address said it', () => {
    expect(read('src/app/main.ts')).toContain('...(ask.cardTold === true ? { cardTold: true } : {})');
  });

  it('the game gives the world its card on one line, and that line asks the drive and the switch', () => {
    expect(doors()).toHaveLength(1);
    expect(doors()[0]).toContain('dev.cardTold');
  });

  it('who is told, by that line of the game: the played game always, the driven drive only with the switch', () => {
    expect(told(false, {})).toBe(true);
    expect(told(false, { cardTold: true })).toBe(true);
    expect(told(true, {})).toBe(false);
    expect(told(true, { cardTold: false })).toBe(false);
    expect(told(true, { cardTold: true })).toBe(true);
  });

  it('a driven page with the switch tells the door of each sheet after it is sent; without it the door hears nothing, as the ruling of Dec 6 says', async () => {
    expect(await heard(told(true, { cardTold: true }))).toEqual(NAMES.flatMap((n) => [`sent ${n}`, `told ${n}`]));
    expect((await heard(told(true, {}))).filter((line) => line.startsWith('told'))).toEqual([]);
    expect(await heard(told(true, {}))).toEqual(NAMES.map((n) => `sent ${n}`));
    expect(await heard(told(false, {}))).toEqual(await heard(told(true, { cardTold: true })));
  });
});
