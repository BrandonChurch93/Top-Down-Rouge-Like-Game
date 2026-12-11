// `weapon_mark_colour_rule` MEASURED on the weapons' own pictures (game-plan/BALANCE-weapons.md l.1212: "never
// the danger colour (rule): no weapon effect uses the enemy danger mark colour or its dark outer border"). The
// rule is words, so no line of the game reads it; my list of the settings no file names said of it "not
// measured for every weapon's effect". This is that measure, of letters and of pixels, not of a running screen:
//   - the danger colours are the rows of the plan's own table (game-plan/GAME-PLAN-settings.md l.195 on, the
//     table of `danger_mark_palette`), read from the data by the heads of its columns;
//   - a weapon's pictures are the pieces of every part of assets-src/ whose size is a setting of the file
//     that holds the rule (part.json, `size.setting`): no weapon is named here, the data's record says which;
//   - a painted pixel is every pixel of a piece that is not clear.
// What is held: under the palette the plan sets (`danger_mark_palette`), no painted pixel of a weapon's piece
// is one of that palette's colours. What is only told, line by line: under every palette, how many painted
// pixels of each piece lie nearer to its core stroke or its fill than those two lie to each other (the plan's
// own yard: two colours it lays in one mark). No number is typed for "near".
// NOT measured here: a part with no setting for its size (the frost, the pulse of the blade and the others that
// are laid by code or sized otherwise), a colour a painter lays by code, and a screen.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { planTable, settingWord } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';
import { decodePng } from '../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that decodes pictures names its own time limit.
const DECODES_PICTURES_MS = 240_000;

const prov = settingsProvenance as unknown as Record<string, { file: string; line: number } | undefined>;
const here = (p: string): URL => new URL(`../../${p}`, import.meta.url);
type Rgb = readonly [number, number, number];
const far = (a: Rgb, b: Rgb): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The rows of the plan's table of danger palettes: each palette's name and its colours by the head of their column. */
function palettes(): { name: string; colours: { head: string; hex: string; rgb: Rgb }[] }[] {
  const table = planTable('GAME-PLAN-settings').tables.find((t) => (t.header[0] ?? '').includes('`danger_mark_palette`'));
  if (!table) throw new Error('GAME-PLAN-settings has no table of danger palettes');
  return table.rows.map((row) => {
    const name = /`([^`]+)`/.exec(row[0] ?? '')?.[1];
    if (!name) throw new Error(`a row of the danger palettes names no palette: ${row[0]}`);
    const colours = row.flatMap((cell, i) => {
      const m = /^`#([0-9A-Fa-f]{6})`$/.exec(cell.trim());
      return m ? [{ head: table.header[i]!, hex: `#${m[1]!.toUpperCase()}`, rgb: [0, 2, 4].map((o) => Number.parseInt(m[1]!.slice(o, o + 2), 16)) as unknown as Rgb }] : [];
    });
    return { name, colours };
  });
}

/** The pieces of every part whose size is a setting of the file that holds the rule. */
function weaponPieces(ruleFile: string): { part: string; setting: string; piece: string; file: string }[] {
  const out: { part: string; setting: string; piece: string; file: string }[] = [];
  for (const part of readdirSync(here('assets-src')).sort()) {
    if (!existsSync(here(`assets-src/${part}/part.json`))) continue;
    const said = JSON.parse(readFileSync(here(`assets-src/${part}/part.json`), 'utf8')) as { size?: { setting?: string }; frames?: { name: string; file: string }[] };
    const setting = said.size?.setting;
    if (!setting || prov[setting]?.file !== ruleFile) continue;
    for (const f of said.frames ?? []) if (f.file.endsWith('.png')) out.push({ part, setting, piece: f.name, file: `assets-src/${part}/${f.file}` });
  }
  return out;
}

describe('no weapon\'s picture holds the danger colour (weapon_mark_colour_rule, game-plan/BALANCE-weapons.md l.1212)', () => {
  const rule = prov['weapon_mark_colour_rule'];

  it('the rule stands where the data says, and the plan\'s table gives each palette a rim, a core, a fill and a bright colour', () => {
    expect(rule, 'weapon_mark_colour_rule').toBeDefined();
    expect(settingWord('weapon_mark_colour_rule')).toBe('never the danger colour');
    const all = palettes();
    expect(all.map((p) => p.name)).toContain(settingWord('danger_mark_palette'));
    for (const p of all) {
      expect(new Set(p.colours.map((c) => c.hex)).size, p.name).toBe(p.colours.length);
      for (const word of ['Dark outer rim', 'Core stroke', 'Translucent fill', 'Bright interior motion']) expect(p.colours.filter((c) => c.head.startsWith(word)), `${p.name}: ${word}`).toHaveLength(1);
    }
  }, DECODES_PICTURES_MS);

  it('under the palette the plan sets, no painted pixel of a weapon\'s piece is one of the palette\'s colours; how near the pieces come under each palette is told', () => {
    const all = palettes();
    const set = settingWord('danger_mark_palette');
    const pieces = weaponPieces(rule!.file);
    expect(pieces.length, 'the pieces of the weapons\' parts').toBeGreaterThan(0);
    const yard = new Map(all.map((p) => [p.name, far(p.colours.find((c) => c.head.startsWith('Core stroke'))!.rgb, p.colours.find((c) => c.head.startsWith('Translucent fill'))!.rgb)] as const));
    const marks = all.flatMap((p) => p.colours.map((c) => ({ ...c, palette: p.name, mark: c.head.startsWith('Core stroke') || c.head.startsWith('Translucent fill') })));
    const whole = new Map<string, number>();
    let painted = 0;
    for (const piece of pieces) {
      const img = decodePng(readFileSync(here(piece.file)), piece.file) as { width: number; height: number; data: Uint8Array };
      const same = marks.map(() => 0), near = marks.map(() => 0);
      let n = 0;
      for (let i = 0; i < img.data.length; i += 4) {
        if (img.data[i + 3] === 0) continue;
        n++;
        const px: Rgb = [img.data[i]!, img.data[i + 1]!, img.data[i + 2]!];
        for (let k = 0; k < marks.length; k++) {
          const d = far(px, marks[k]!.rgb);
          if (d === 0) same[k]!++;
          if (marks[k]!.mark && d < yard.get(marks[k]!.palette)!) near[k]!++;
        }
      }
      painted += n;
      expect(n, `${piece.file}: painted pixels`).toBeGreaterThan(0);
      // held: the palette the plan sets
      marks.forEach((m, k) => { if (m.palette === set) expect(same[k], `${piece.file}: pixels that are ${m.hex} (${m.head}, the palette ${m.palette})`).toBe(0); });
      // told: every palette
      for (const p of all) {
        const of = marks.map((m, k) => ({ m, k })).filter((x) => x.m.palette === p.name);
        const nearAll = of.reduce((s, x) => s + near[x.k]!, 0), sameAll = of.reduce((s, x) => s + same[x.k]!, 0);
        whole.set(p.name, (whole.get(p.name) ?? 0) + nearAll);
        if (nearAll > 0 || sameAll > 0) console.log(`${piece.part}/${piece.piece} (${piece.setting}), palette ${p.name}: of ${n} painted pixels ${nearAll} near its core or fill (${(100 * nearAll / n).toFixed(1)} in 100), ${sameAll} one of its four colours`);
      }
    }
    for (const p of all) console.log(`palette ${p.name}${p.name === set ? ' (the plan\'s set value)' : ''}: ${whole.get(p.name)} of ${painted} painted pixels of ${pieces.length} pieces of ${new Set(pieces.map((x) => x.part)).size} parts near its core or fill (nearer than ${yard.get(p.name)!.toFixed(1)}, the way from its core to its fill)`);
  }, DECODES_PICTURES_MS);
});
