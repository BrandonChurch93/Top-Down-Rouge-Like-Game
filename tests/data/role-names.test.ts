// Names the plan gives in code marks in the words of a role, a land rule or the animation set, that no table of
// settings holds: each stands in the data under the plan's own name, read from the plan's line that bears it,
// so that the hands of the enemies ask for them by name and no longer by place (src/sim/enemies/glamour.ts
// l.97, formation.ts l.69: "To undo: ... when the data names it"). No value of the game is typed here: a value is held to the figures of the words it was
// read from, and to another line of the plan where the plan says the same thing twice.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { behaviourAttackHas, behaviourAttackNumber, landRuleAttackNumber, settingNumber, settings, views } from '../../src/data';
import type { BehaviourAttackCard, BehaviourAttackMeasure, LandRuleAttackCard, LandRuleAttackMeasure, SettingName } from '../../src/data';
import settingsProvenance from '../../src/data/provenance/settings.json';
import viewsProvenance from '../../src/data/provenance/views.json';

type NameProv = { field: string; read: string; file: string; line: number };
const prov = settingsProvenance as unknown as Record<string, { file: string; line: number; source: string; words: string; nameIsAPick?: string; nameIsThePlans?: string } | undefined>;
const vprov = viewsProvenance as unknown as {
  behaviourAttacks: { file: string; cards: Record<string, { names: Record<string, NameProv> }>; behaviourField: { name: string; lines: Record<string, { line: number; cards: string[] }> } };
  landRuleAttacks: { cards: Record<string, { names: Record<string, NameProv> } | undefined> };
};
const figures = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const planLine = (file: string, line: number) => fs.readFileSync(path.join(process.cwd(), file), 'utf8').split('\n')[line - 1]!;
const marked = (name: string) => '`' + name + '`';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

/** A setting under the plan's own name: a number, on the plan's words that bear the name in code marks. */
function holdsPlansName(name: SettingName): void {
  const p = prov[name];
  expect(p, `${name} is no setting of the data`).toBeDefined();
  expect(settings[name].kind, name).toBe('number');
  expect(p!.words, name).toContain(marked(name));
  expect(figures(p!.words.slice(p!.words.indexOf(marked(name)))), name).toContain(settingNumber(name));
  expect(planLine(p!.file, p!.line), name).toContain(p!.words);
  expect(p!.nameIsAPick, name).toBeUndefined();
  expect(p!.nameIsThePlans, name).toBeTruthy();
}

describe('the measures a land rule\'s card names in code marks', () => {
  // The plan's own names on the cards of the land rules: each is a key of the card in views.landRuleAttacks,
  // read by the plan's words that bear the name.
  const named = views.landRuleAttacks.order.flatMap((card) => Object.entries(vprov.landRuleAttacks.cards[card]!.names)
    .map(([key, p]) => ({ card, key, p, name: /`([A-Za-z.]+)` \(/.exec(p.read)?.[1] })).filter((k) => k.name !== undefined));

  it('reads each by its name on the card\'s own line', () => {
    const names = named.map((k) => k.name!);
    for (const want of ['GlamourOffset', 'GlamourClearance', 'GlamourAppear', 'GlamourStep', 'GlamourDissolve']) expect(names, want).toContain(want);
    for (const { card, key, p, name } of named) {
      const words = planLine(p.file, p.line), at = words.indexOf(marked(name!));
      expect(at, `${card} ${key}`).toBeGreaterThanOrEqual(0);
      expect(figures(words.slice(at))[0], `${card} ${key}`).toBe(landRuleAttackNumber(card as LandRuleAttackCard, key as LandRuleAttackMeasure));
    }
  }, READS_MADE_DATA_MS);

  it('names the release of a file of the Geometric Formation twice in the plan, and the two agree', () => {
    const name = 'column_release_L' as SettingName;
    holdsPlansName(name);
    const cards = views.landRuleAttacks.order.filter((card) => Object.hasOwn(views.landRuleAttacks.cards[card].numbers, 'release_L'));
    expect(cards.length).toBe(1);
    expect(landRuleAttackNumber(cards[0]!, 'release_L' as LandRuleAttackMeasure)).toBe(settingNumber(name));
    // the card's line is another line of the plan than the setting's
    expect(vprov.landRuleAttacks.cards[cards[0]!]!.names['release_L']!.line).not.toBe(prov[name]!.line);
  }, READS_MADE_DATA_MS);
});

describe('an enemy\'s mirror', () => {
  const dead = 'enemy_mirror_deadzone_share' as SettingName, hold = 'enemy_mirror_hold_s' as SettingName;
  it('has its dead zone and its hold under the plan\'s own names, on one line of the animation set', () => {
    holdsPlansName(dead);
    holdsPlansName(hold);
    expect(prov[dead]!.file).toBe(prov[hold]!.file);
    expect(prov[dead]!.line).toBe(prov[hold]!.line);
    expect(settingNumber(dead)).toBeGreaterThan(0);
    expect(settingNumber(dead)).toBeLessThan(1);
    expect(settings[hold].unitInValue).toBe(hold.slice(hold.lastIndexOf('_') + 1));
    expect(settingNumber(hold)).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
});

describe('the names of the pictures of an enemy that no table of settings holds', () => {
  // game-plan/ENEMIES-behaviours.md: the death set (the row Steel), the Crow Sweep's Strike, the animation
  // set and the rule of a level's first tougher form. Each is the plan's own name, in code marks on its line.
  const names = ['steel_blood_fade_s', 'crow_sweep_pose_rate_per_s', 'enemy_facing_tilt_deg', 'enemy_squash_height_share', 'tier_first_beat_s'] as SettingName[];
  it('stand in the data under the plan\'s own names, each on the line that bears it', () => {
    for (const name of names) {
      holdsPlansName(name);
      expect(settingNumber(name), name).toBeGreaterThan(0);
    }
  }, READS_MADE_DATA_MS);

  it('says a time in seconds and a share in the hundredths the plan writes it in', () => {
    for (const name of names.filter((n) => n.endsWith('_s') && !n.endsWith('_per_s'))) expect(settings[name].unitInValue, name).toBe('s');
    // the plan writes the squash as "8% height": the number stands as the plan writes it, with its sign
    const squash = names.find((n) => n.endsWith('_share'))!;
    expect(prov[squash]!.words).toContain(`${settingNumber(squash)}${settings[squash].unitInValue}`);
  }, READS_MADE_DATA_MS);
});

// The Plunderer's burst (game-plan/ENEMIES-behaviours.md l.488, the role's own line): the two times stand under
// the plan's own names and the distance that starts it is a key of the role's card (src/sim/enemies/plunderer.ts
// l.20, "the body runs with no burst until it does").
describe('the Plunderer\'s burst', () => {
  const burst = 'plunderer_burst_s' as SettingName, rest = 'plunderer_burst_rest_s' as SettingName;
  const role = Object.entries(vprov.behaviourAttacks.behaviourField.lines).find(([, l]) => planLine(vprov.behaviourAttacks.file, l.line).includes(marked(burst)));

  it('stands in one line of the plan, the role\'s own, and that line gives its cards the distance that starts it', () => {
    expect(role, 'no behaviour\'s line bears the burst').toBeDefined();
    const [, line] = role!;
    holdsPlansName(burst);
    holdsPlansName(rest);
    expect(prov[burst]!.line).toBe(line.line);
    expect(prov[rest]!.line).toBe(line.line);
    for (const card of line.cards as BehaviourAttackCard[]) {
      const within = 'burstWithin_L' as BehaviourAttackMeasure;
      expect(behaviourAttackHas(card, within), card).toBe(true);
      const p = vprov.behaviourAttacks.cards[card]!.names[within]!;
      expect(p.field).toBe(vprov.behaviourAttacks.behaviourField.name);
      expect(p.line).toBe(line.line);
      expect(figures(planLine(p.file, p.line))).toContain(behaviourAttackNumber(card, within));
    }
  }, READS_MADE_DATA_MS);

  it('runs shorter than it rests, and the tougher tier rests a shorter time (the card\'s Changes: "shortens")', () => {
    const [, line] = role!;
    expect(settingNumber(burst)).toBeGreaterThan(0);
    expect(settingNumber(burst)).toBeLessThan(settingNumber(rest));
    for (const card of line.cards as BehaviourAttackCard[]) {
      const tougher = behaviourAttackNumber(card, 'tougher_burstRest_s' as BehaviourAttackMeasure);
      expect(tougher).toBeGreaterThan(0);
      expect(tougher).toBeLessThan(settingNumber(rest));
    }
  }, READS_MADE_DATA_MS);
});
