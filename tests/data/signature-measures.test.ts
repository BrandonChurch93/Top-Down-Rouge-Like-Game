// The measures of a boss's signature, the lords' march step, the clock of lingering ground and the paint of the danger
// marks, each under its name and from the plan's own line. No value of the game is typed here: a value is held to the
// figures of the words it was read from.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber, settingWord, settings, views } from '../../src/data';
import type { ProseValueName, SettingName } from '../../src/data';
import settingsProvenance from '../../src/data/provenance/settings.json';
import viewsProvenance from '../../src/data/provenance/views.json';

const prov = settingsProvenance as unknown as Record<string, { file: string; line: number; source: string; words: string; numberInAWord?: boolean; namedValue?: string; nameIsAPick?: string }>;
const figures = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the measures a signature writes without a name', () => {
  const byBoss: Record<string, SettingName[]> = {
    'game-plan/boss-cards/LA4-scorched-wastes.md': ['scorpion.spray_lines', 'scorpion.spray_line_wide_L', 'scorpion.spray_line_apart_deg', 'scorpion.spray_line_len_L', 'scorpion.spray_strike_s', 'scorpion.spray_clear_from_L', 'scorpion.spray_flank_within_L'],
    'game-plan/boss-cards/LA5-frostpeak-pass.md': ['ettin.blind_arc_deg', 'ettin.blind_from_L', 'ettin.blind_to_L', 'ettin.chunk.ring_L', 'ettin.chunk.tell_s', 'ettin.chunk.bearing_first_deg', 'ettin.chunk.bearing_second_deg', 'ettin.chunk.bearing_third_deg',
      'matriarch.breath_cone_deg', 'matriarch.breath_len_L', 'matriarch.breath_s', 'mammoth.crew_bolt_tell_s', 'mammoth.crew_bolt_len_L', 'mammoth.crew_bolt_wide_L', 'mammoth.crew_arc_deg', 'sled.cut_loose_tell_s', 'sled.cut_loose_arrival_grace_s'],
    'game-plan/boss-cards/LA7-gloaming-glade.md': ['boggart.stone_across_L', 'boggart.stone_min_from_L'],
    'game-plan/boss-cards/LA8-dawnreach-terrace.md': ['titan.drum_long_L', 'titan.drum_across_L', 'titan.drum_line_within_L'],
    'game-plan/ENEMIES-lords.md': ['lord_march_step_L'],
  };
  it('is a number of its land card, read from the card\'s words', () => {
    for (const [file, names] of Object.entries(byBoss)) for (const name of names) {
      const p = prov[name]!;
      expect(p.file, name).toBe(file);
      expect(p.source, name).toBe('prose');
      expect(settings[name].kind, name).toBe('number');
      if (!p.numberInAWord) expect(figures(p.words), name).toContain(settingNumber(name));
    }
  }, READS_MADE_DATA_MS);
  it('keeps the plan\'s own order where a line gives a run of measures', () => {
    expect(settingNumber('ettin.blind_from_L')).toBeLessThan(settingNumber('ettin.blind_to_L'));
    const bearings = (['first', 'second', 'third'] as const).map((w) => settingNumber(`ettin.chunk.bearing_${w}_deg`));
    expect(bearings).toEqual([...bearings].sort((a, b) => a - b));
    expect(new Set(bearings).size).toBe(bearings.length);
    // the three bearings are the three figures of the plan's words "at <n>, <n> and <n> degrees", in that order
    const line = prov['ettin.chunk.bearing_first_deg']!;
    expect(prov['ettin.chunk.bearing_third_deg']!.line).toBe(line.line);
    expect(figures(line.words)).toEqual(bearings);
    // the spray's lines stand evenly round the tip: the count times the angle between two is the whole turn
    expect(settingNumber('scorpion.spray_lines') * settingNumber('scorpion.spray_line_apart_deg')).toBe(360);
    expect(prov['scorpion.spray_lines']!.numberInAWord).toBe(true);
  }, READS_MADE_DATA_MS);
  it('reads the clock of lingering ground from the plan\'s "once a second"', () => {
    const p = prov.lingering_ground_every_s!;
    expect(p.file).toBe('game-plan/ENEMIES-bosses.md');
    expect(p.numberInAWord).toBe(true);
    expect(settings.lingering_ground_every_s.raw).toBe('a');
    expect(p.words).toContain('once a second');
    expect(settingNumber('lingering_ground_every_s')).toBe(settingNumber('scorpion.spray_lines') / settingNumber('scorpion.spray_lines'));
  }, READS_MADE_DATA_MS);
  it('reads the damage class of the spray\'s line and of the chunk\'s ring as the plan\'s word, a class the plan sets', () => {
    for (const name of ['scorpion.spray_class', 'ettin.chunk.class'] as SettingName[]) {
      const p = prov[name]!, word = settingWord(name);
      expect(settings[name].kind, name).toBe('word');
      expect(p.source, name).toBe('prose');
      expect(p.words, name).toContain(word);
      expect(p.namedValue, name).toBe(word.toLowerCase());
      // the word names a damage class: a setting of the plan, on the line of the class rally_strike_class names
      const cls = prov[word.toLowerCase()]!, rally = prov[settingWord('rally_strike_class').toLowerCase()]!;
      expect(settings[word.toLowerCase() as SettingName].kind, name).toBe('number');
      expect([cls.file, cls.line], name).toEqual([rally.file, rally.line]);
    }
    expect(prov['scorpion.spray_class']!.line).toBe(prov['scorpion.spray_strike_s']!.line);
    expect(prov['ettin.chunk.class']!.line).toBe(prov['ettin.chunk.ring_L']!.line);
  }, READS_MADE_DATA_MS);
});

describe('the paint of the danger marks', () => {
  const names: ProseValueName[] = ['mark_fill_from_pct', 'mark_fill_release_pct', 'highlight_dark_rim_add_pt', 'highlight_mark_fill_add_pct', 'core_stroke_strength', 'danger_border_L', 'pale_edge_dark_share',
    'pale_edge_min_pt', 'front_surround_min_px', 'cone_arc_side_deg', 'cone_front_from', 'cone_front_run', 'cone_front_of', 'disk_front_from', 'disk_front_run', 'disk_front_of'];
  const where = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number }> } }).prose.values;
  it('is read by name from the plan\'s words', () => {
    for (const name of names) {
      const v = views.prose[name], n = proseNumber(name);
      expect(where[name]!.file, name).toMatch(/^game-plan\/(GAME-PLAN-settings|BALANCE-feel)\.md$/);
      expect(typeof n, name).toBe('number');
      if (name === 'pale_edge_dark_share') expect(v.raw).toContain('half'); else expect(figures(v.raw), name).toContain(n);
    }
  }, READS_MADE_DATA_MS);
  it('holds each front as the plan writes it: from, run and of', () => {
    for (const shape of ['cone', 'disk'] as const) {
      const from = proseNumber(`${shape}_front_from`), run = proseNumber(`${shape}_front_run`), of = proseNumber(`${shape}_front_of`);
      expect(from).toBeLessThan(of);
      expect(run).toBeLessThanOrEqual(of);
      expect(where[`${shape}_front_from`]!.line).toBe(where[`${shape}_front_of`]!.line);
    }
    expect(proseNumber('mark_fill_from_pct')).toBeLessThan(proseNumber('mark_fill_release_pct'));
  }, READS_MADE_DATA_MS);
  it('holds the two colours of a neutral cue as the plan writes them', () => {
    for (const name of ['neutral_cue_outer_rgb', 'neutral_cue_inner_rgb'] as const) {
      expect(settings[name].kind as string, name).toBe('colour');
      expect(settings[name].raw as string, name).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(prov[name]!.file).toBe('game-plan/GAME-PLAN-settings.md');
    }
    expect(settings.neutral_cue_outer_rgb.raw).not.toBe(settings.neutral_cue_inner_rgb.raw);
  }, READS_MADE_DATA_MS);
  it('reads how marks that overlap are ordered and washed as the plan\'s words, each in the code marks of its own setting', () => {
    for (const name of ['mark_draw_order', 'mark_overlap_paint'] as SettingName[]) {
      const p = prov[name]! as (typeof prov)[string] & { wordInCodeMarks?: boolean }, word = settingWord(name);
      expect(settings[name].kind, name).toBe('word');
      expect(p.file, name).toBe('game-plan/GAME-PLAN-settings.md');
      expect(p.wordInCodeMarks, name).toBe(true);
      expect(p.nameIsAPick, name).toBeUndefined();
      expect(p.words, name).toBe('`' + name + ' = ' + word + '`');
      expect(word, name).toMatch(/^[a-z]+(?:_[a-z]+)*$/);
    }
    // the wash's cap stands on the line of the wash's rule
    expect(prov.mark_overlap_wash_cap!.line).toBe(prov.mark_overlap_paint!.line);
    expect(Number.isInteger(settingNumber('mark_overlap_wash_cap'))).toBe(true);
  }, READS_MADE_DATA_MS);
});
