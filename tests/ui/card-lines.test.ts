// The lines of a card are the data's: the rank cards of text.json, the steps of the relics' settings, the
// relics' table for the partners. No value is typed here; each is read from src/data/.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { rankCards, relicCardDescKey, relicCardLineKeys, relics, settingNumber, settings, weapons } from '../../src/data/index';
import type { RelicId, SettingName } from '../../src/data/index';
import linesOfPlan from '../../src/data/provenance/views.json';
import { bodyLines, partnerLine, relicTags } from '../../src/ui/card-lines';
import { hasWords, words } from '../../src/ui/words';

const cards = rankCards as Record<string, { weaponId: string; rank: number; lines: { key: string; fills: Record<string, string | number> }[] }>;
const relicIds = Object.keys(relics.items);
/** One rank to the next, one place of a list to the next: a count, not a value of the game. */
const STEP = 1;
/** A share written as a percentage. */
const PER_CENT = 100;
/** The one tag made from another setting than the relic's own (game-plan/GAME-PLAN-text.md l.957). */
const QUIVER_SHARE_TAG = 'card.relic.quiver.extra_damage';
const first = <T>(list: T[]): T => list[0]!;

describe('the lines of a card', () => {
  it('a weapon above rank one shows the stat tags of its rank card, each with its fills', () => {
    for (const card of Object.values(cards)) {
      const lines = bodyLines('weapon', card.weaponId, card.rank, card.rank);
      expect(lines.map((l) => l.key)).toEqual(card.lines.map((l) => l.key));
      for (const [i, line] of lines.entries()) {
        expect(line.vars).toEqual(card.lines[i]!.fills);
        expect(words(line.key, line.vars)).not.toMatch(/[{}]/);
      }
    }
  });

  it('a new weapon, which has no rank card, shows its description', () => {
    for (const id of Object.keys(weapons)) {
      const key = `card.weapon.${id}.desc`;
      const ranks = Object.values(cards).filter((c) => c.weaponId === id).map((c) => c.rank);
      if (!hasWords(key) || ranks.length === 0) continue;
      const newRank = Math.min(...ranks) - STEP;
      expect(bodyLines('weapon', id, newRank, newRank)).toEqual([{ key, vars: {} }]);
    }
  });

  it('a relic shows its description, then tags whose values are the steps of its setting', () => {
    for (const id of relicIds) {
      const short = id.replace(/^relic_/, '');
      const raw = (settings[id as SettingName] as { raw: Record<string, string> }).raw;
      const ranks = Object.keys(raw);
      ranks.forEach((_, i) => {
        const lines = bodyLines('relic', id, i + STEP, ranks.length);
        expect(first(lines).key).toBe(`card.relic.${short}.desc`);
        for (const line of lines.slice(STEP)) {
          expect(line.key.startsWith(`card.relic.${short}.`)).toBe(true);
          expect(words(line.key, line.vars)).not.toMatch(/[{}]/);
        }
      });
    }
  });

  it('a relic of one value a rank shows, at each rank, that value less the rank before', () => {
    for (const id of relicIds) {
      const raw = (settings[id as SettingName] as { raw: Record<string, string> }).raw;
      const cells = Object.values(raw);
      if (cells.some((c) => c.includes('/'))) continue;
      cells.forEach((cell, i) => {
        const tags = relicTags(id, i + STEP).filter((t) => Object.keys(t.vars).length > 0 && t.key !== QUIVER_SHARE_TAG);
        const step = Number(cell) - (i === 0 ? 0 : Number(cells[i - STEP]));
        if (step === 0) { expect(tags).toEqual([]); return; }
        expect(tags.length).toBe(STEP);
        expect(Number(first(Object.values(first(tags).vars)))).toBeCloseTo(step);
      });
    }
  });

  it("a relic's tag lines stand in the order of the plan's rows, for every relic and every rank (GAME-PLAN-text.md l.951-977)", () => {
    const rows = (linesOfPlan as unknown as { relicCardLines: { relics: Record<string, { desc: number; lines: number[] }> } }).relicCardLines.relics;
    let shown = 0;
    let two = 0;
    for (const id of relics.order) {
      const order = relicCardLineKeys(id);
      // The data's order is the plan's: the description's row, then each tag's row below the one before.
      const at = [rows[id]!.desc, ...rows[id]!.lines];
      expect(at.length).toBe(order.length + STEP);
      at.forEach((line, i) => { if (i > 0) expect(line, `${id}: row ${i} of the plan`).toBeGreaterThan(at[i - STEP]!); });
      Object.keys((settings[id as SettingName] as { raw: Record<string, string> }).raw).forEach((_, i) => {
        const lines = bodyLines('relic', id, i + STEP, i + STEP);
        expect(first(lines).key).toBe(relicCardDescKey(id));
        const keys = lines.slice(STEP).map((l) => l.key);
        // Every tag shown is a tag of the relic, once, and they stand as the plan's rows do.
        const places = keys.map((k) => order.indexOf(k as (typeof order)[number]));
        for (const [n, place] of places.entries()) {
          expect(place, `${id} rank ${i + STEP}: ${keys[n]}`).toBeGreaterThanOrEqual(0);
          if (n > 0) expect(place).toBeGreaterThan(places[n - STEP]!);
        }
        shown += keys.length;
        if (keys.length > STEP) two += STEP;
      });
    }
    expect(shown).toBeGreaterThan(0);
    // The order is seen only where a card shows two tags: there are such cards.
    expect(two).toBeGreaterThan(0);
  });

  it('the two the manager named: Projectile speed stands before Pierce, Critical chance before Better chests', () => {
    const named: [RelicId, string, string][] = [
      ['relic_fletching', 'card.relic.fletching.proj_speed', 'card.relic.fletching.pierce'],
      ['relic_gamblers_bones', 'card.relic.gamblers_bones.crit', 'card.relic.gamblers_bones.chests'],
    ];
    for (const [id, before, after] of named) {
      const both = Object.keys((settings[id] as { raw: Record<string, string> }).raw)
        .map((_, i) => relicTags(id, i + STEP).map((t) => t.key))
        .filter((keys) => keys.includes(before) && keys.includes(after));
      expect(both.length, `${id}: a rank that shows both`).toBeGreaterThan(0);
      for (const keys of both) expect(keys.indexOf(before)).toBeLessThan(keys.indexOf(after));
    }
  });

  it('a relic of several values a rank: each tag with a blank shows the step of one value of the cell, each value once, a percentage where the blank is {pct}', () => {
    for (const id of relics.order) {
      const setting = settings[id as SettingName] as { raw: Record<string, string>; unit?: string };
      const cells = Object.values(setting.raw).map((c) => c.split('/').map((p) => Number(p.trim())));
      if (first(cells).length === STEP) continue;
      const units = (setting.unit ?? '').split(' / ');
      cells.forEach((cell, i) => {
        const steps = cell.map((v, k) => v - (i === 0 ? 0 : cells[i - STEP]![k]!));
        const left = steps.map((_, k) => k);
        for (const tag of relicTags(id, i + STEP)) {
          const [blank, value] = Object.entries(tag.vars)[0] ?? [];
          if (blank === undefined) continue;
          const k = left.find((n) => Math.abs(steps[n]! - Number(value)) < Number.EPSILON * PER_CENT && (blank !== 'pct' || /^(%|Percentage)/.test(units[n] ?? '')));
          expect(k, `${id} rank ${i + STEP}: ${tag.key} = ${String(value)}`).toBeDefined();
          left.splice(left.indexOf(k!), STEP);
        }
      });
    }
  });

  it('the partner line of a relic names the weapons of its row, and of a weapon the relic that lists it', () => {
    for (const id of relicIds) {
      const names = (relics.items as Record<string, { name: string; cells: Record<string, string> }>)[id]!.cells['Evolves']!.split(',').map((n) => n.trim()).filter((n) => n !== '');
      const line = partnerLine('relic', id);
      if (names.length === 0) { expect(line).toBeNull(); continue; }
      expect(Object.values(line!.vars)).toEqual(names);
      expect(hasWords(line!.key)).toBe(true);
      for (const [weapon, row] of Object.entries(weapons as Record<string, { armoury: Record<string, string> }>)) {
        if (!names.includes(row.armoury['Shown name']!)) continue;
        const back = partnerLine('weapon', weapon);
        expect(back).toEqual({ key: 'run.card.partner_evolve', vars: { relic: (relics.items as Record<string, { name: string }>)[id]!.name } });
      }
    }
  });

  it("Quiver's extra shot damage is the change of its share from the rank before, a whole percentage", () => {
    const shares = settings.quiver_extra_hit_share.value as number[];
    shares.forEach((share, i) => {
      const tag = relicTags('relic_quiver', i + STEP).find((t) => t.key === QUIVER_SHARE_TAG);
      const pct = i === 0 ? 0 : Math.round((share / shares[i - STEP]! - STEP) * PER_CENT);
      if (pct === 0) expect(tag).toBeUndefined(); else expect(tag!.vars).toEqual({ pct });
    });
  });

  it('a fallback shows its one line and no partner', () => {
    const land = Object.keys(settings.relic_whetstone.raw).length;
    expect(bodyLines('heal', null, land, land)).toEqual([{ key: 'run.card.fallback_heal_text', vars: { pct: settingNumber('full_build_heal') * PER_CENT } }]);
    // The Gold card names whole gold, rounded down (game-plan/BALANCE.md l.697; rows O3243 and O3246; the build's
    // Gold gain is left out here: tests/app/gold-card-names-its-gold.test.ts holds it on the page).
    const [gold] = bodyLines('gold', null, land, land);
    expect(gold!.vars['amount']).toBe(Math.floor(settingNumber('full_build_gold') * (STEP + settingNumber('land_gold_step') * (land - STEP))));
    expect(partnerLine('heal', null)).toBeNull();
    expect(partnerLine('gold', null)).toBeNull();
  });
});
