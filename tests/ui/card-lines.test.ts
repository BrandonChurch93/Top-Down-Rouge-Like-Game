// The lines of a card are the data's: the rank cards of text.json, the steps of the relics' settings, the
// relics' table for the partners. No value is typed here; each is read from src/data/.
import { describe, expect, it } from 'vitest';
import { rankCards, relics, settingNumber, settings, weapons } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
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
    const [gold] = bodyLines('gold', null, land, land);
    expect(gold!.vars['amount']).toBe(settingNumber('full_build_gold') * (STEP + settingNumber('land_gold_step') * (land - STEP)));
    expect(partnerLine('heal', null)).toBeNull();
    expect(partnerLine('gold', null)).toBeNull();
  });
});
