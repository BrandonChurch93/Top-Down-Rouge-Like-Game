// The contrast screen of a painted danger mark against its floor (R37 of kit/REQUESTS.md, asked by the
// marks' painter, Q6; the lead's order of Dec 3, 2026, 4:31 AM MT). Pure: pictures in, numbers out.
//
// The screen is the plan's own, game-plan/GAME-PLAN-settings.md, `Paint dimensions and checks`: "Against the
// local clean floor underneath each visible dark-stroke pixel, take the stronger ratio of the rendered dark
// sample and its nearest rendered pale sample within 12 px ... Require a 10th-percentile ratio of at least
// 3:1 ..., at least 95% paired samples ... Sample unpaired dark pixels as dark alone, not missing data."
// Every number of that sentence is read from the plan's own words by `lawOf`; none is typed here.
//
// The method is the one of Q6's src/world/marks/dev/screen.py (agent/world-marks 55a287a8; its law is copied
// from research/round6/tools/mark_paint.py, function `contrast`), as Q6 worded it in its mail of Dec 3, 2026,
// 4:32 AM MT, step for step:
//   1. Two stills of one step, one replay, one window: one with the marks painted, one with the painted floor
//      and no mark. No mask and no ring.
//   2. A dark-edge pixel is a pixel the two stills differ in whose colour is the outer edge's (the palette's
//      `Dark outer rim`, or the edge named). A pale pixel is a changed pixel of `Bright interior motion`.
//   3. The floor of a dark-edge pixel is the bare still's pixel at the same place.
//   4. Its ratio is the WCAG ratio of the floor against the dark pixel; where a pale pixel lies within the
//      plan's distance, the better of that and the floor against the nearest pale pixel.
//   5. The plan's percentile of those ratios is taken twice, in colour and in grey (each of the three pixels
//      turned to its grey of equal luminance first); both must reach the plan's ratio, and the plan's share
//      of the dark-edge pixels must have their pale pixel.
// Where this differs from screen.py (MEASURED beside it on the same pictures; the report of MARKS FLOOR):
// the nearest pale pixel is found by its true distance here, where OpenCV's distance transform of mask 5 is
// an estimate of it; a pixel at the very limit can be paired by one and not by the other.

/** How near a channel must be to a palette colour to be read as it, of 255. PICK (R37 names no tolerance; the
 * plan's sentence has none): the one of Q6's screen.py, which a still of the game's page needs because the
 * painted colour is rounded on its way to the screen. Easy to undo: this one line. */
export const COLOUR_NEAR = 2;

/** A colour from six hex digits, with or without `#`. */
export function colourOf(hex) {
  const m = /^#?([0-9A-Fa-f]{6})$/.exec(String(hex).trim());
  if (!m) throw new Error(`"${hex}" is not a colour of six hex digits`);
  return [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16));
}

/** The six hex digits of a colour, in capitals. */
export const hexOf = (c) => c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();

/**
 * The numbers of the screen, read from the plan's own sentence under `Paint dimensions and checks`.
 * @param {string} plan the text of game-plan/GAME-PLAN-settings.md
 * @returns {{ near: number, percentile: number, least: number, paired: number, lands: string[], line: number }}
 */
export function lawOf(plan) {
  const lines = plan.split('\n');
  const head = lines.findIndex((l) => /^#+\s+Paint dimensions and checks\s*$/.test(l));
  if (head < 0) throw new Error('the plan has no heading "Paint dimensions and checks"');
  let end = lines.findIndex((l, i) => i > head && /^#+\s/.test(l));
  if (end < 0) end = lines.length;
  const at = lines.findIndex((l, i) => i > head && i < end && /paired samples/.test(l));
  if (at < 0) throw new Error('under "Paint dimensions and checks" no line names the paired samples');
  const line = lines[at];
  const need = (re, what) => {
    const m = re.exec(line);
    if (!m) throw new Error(`the plan's line ${at + 1} does not say ${what}`);
    return m;
  };
  const near = need(/nearest rendered pale sample within (\d+(?:\.\d+)?) px/, 'how near a pale sample must be');
  const ratio = need(/(\d+)(?:st|nd|rd|th)-percentile ratio of at least (\d+(?:\.\d+)?):1/, 'the percentile and its ratio');
  const paired = need(/at least (\d+(?:\.\d+)?)% paired samples/, 'the share of paired samples');
  const lands = need(/ on ((?:LA\d+, )*LA\d+) and the land with the lowest central-floor median luminance \([^)]*?(LA\d+)\)/, 'the lands the screen is asked on');
  return {
    near: Number(near[1]),
    percentile: Number(ratio[1]),
    least: Number(ratio[2]),
    paired: Number(paired[1]) / 100,
    lands: [...lands[1].split(', '), lands[2]],
    line: at + 1,
  };
}

/**
 * The two colours of a palette the screen reads, from the plan's table of palettes as the data holds it
 * (src/data/plan-tables/GAME-PLAN-settings.json), the columns found by their heads.
 * @param {{ tables: { header: string[], rows: string[][] }[] }} planTables @param {string} name
 * @returns {{ name: string, rim: number[], bright: number[] }}
 */
export function paletteOf(planTables, name) {
  const found = (planTables?.tables ?? []).filter((t) => /^Palette \(`danger_mark_palette`\)/.test(t.header?.[0] ?? ''));
  if (found.length !== 1) throw new Error(`the data holds ${found.length} tables of palettes (the head "Palette (\`danger_mark_palette\`)")`);
  const table = found[0];
  const row = table.rows.find((r) => String(r[0]).startsWith(`\`${name}\``));
  if (!row) throw new Error(`the plan's table of palettes has no row ${name}`);
  const cell = (head) => {
    const i = table.header.indexOf(head);
    const m = i < 0 ? null : /#([0-9A-Fa-f]{6})/.exec(row[i]);
    if (!m) throw new Error(`the row ${name} of the plan's table of palettes names no colour under "${head}"`);
    return colourOf(m[1]);
  };
  return { name, rim: cell('Dark outer rim'), bright: cell('Bright interior motion') };
}

/** The linear value of an sRGB channel, 0 to 255 (IEC 61966-2-1, as WCAG reads it). */
const linear = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
const LINEAR = Float64Array.from({ length: 256 }, (_, v) => linear(v));

/** The relative luminance of a colour (WCAG). */
export const luminance = (r, g, b) => LINEAR[r] * 0.2126 + LINEAR[g] * 0.7152 + LINEAR[b] * 0.0722;

/** The grey channel of equal luminance, 0 to 255: what a colour becomes on a screen with no colour. */
export function greyOf(r, g, b) {
  const y = luminance(r, g, b);
  const v = y <= 0.0031308 ? y * 12.92 : 1.055 * y ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, v)) * 255);
}

/** The WCAG contrast ratio of two luminances. */
export const ratioOf = (y, z) => (Math.max(y, z) + 0.05) / (Math.min(y, z) + 0.05);

/** The p-th percentile of numbers, between neighbours by a straight line (as numpy's does). */
export function percentileOf(values, p) {
  if (values.length === 0) return NaN;
  const sorted = Float64Array.from(values).sort();
  const at = (p / 100) * (sorted.length - 1);
  const low = Math.floor(at);
  const high = Math.min(sorted.length - 1, low + 1);
  return sorted[low] + (sorted[high] - sorted[low]) * (at - low);
}

/**
 * The screen of one pair of stills.
 * @param {{ width: number, height: number, data: Uint8Array }} marked the still with the marks painted (RGBA)
 * @param {{ width: number, height: number, data: Uint8Array }} bare the same still with no mark (RGBA)
 * @param {{ rim: number[], bright: number[], law: { near: number, percentile: number, least: number, paired: number }, tolerance?: number }} how
 * @returns {{ passed: boolean, dark: number, pale: number, colour: number, grey: number, paired: number, faults: string[] }}
 */
export function screenOf(marked, bare, how) {
  if (marked.width !== bare.width || marked.height !== bare.height) throw new Error(`the two stills are not of one size (${marked.width}x${marked.height} and ${bare.width}x${bare.height})`);
  const { width, height } = marked;
  const tolerance = how.tolerance ?? COLOUR_NEAR;
  const out = marked.data;
  const base = bare.data;
  const is = (i, c) => Math.abs(out[i] - c[0]) <= tolerance && Math.abs(out[i + 1] - c[1]) <= tolerance && Math.abs(out[i + 2] - c[2]) <= tolerance;
  const pale = new Uint8Array(width * height);
  const dark = [];
  let pales = 0;
  for (let p = 0, i = 0; p < width * height; p++, i += 4) {
    if (out[i] === base[i] && out[i + 1] === base[i + 1] && out[i + 2] === base[i + 2]) continue;
    if (is(i, how.rim)) dark.push(p);
    if (is(i, how.bright)) { pale[p] = 1; pales++; }
  }
  if (dark.length === 0) return { passed: false, dark: 0, pale: pales, colour: NaN, grey: NaN, paired: 0, faults: [`no pixel of the dark edge #${hexOf(how.rim)} was found among the pixels the marks changed`] };
  const reach = Math.floor(how.law.near);
  const limit = how.law.near * how.law.near;
  const colour = new Float64Array(dark.length);
  const grey = new Float64Array(dark.length);
  let paired = 0;
  for (let n = 0; n < dark.length; n++) {
    const p = dark[n];
    const x = p % width;
    const y = (p - x) / width;
    // The nearest pale pixel within the plan's distance, by its true distance; the first met wins a tie.
    let best = -1;
    let bestD = Infinity;
    if (pales) {
      for (let dy = -reach; dy <= reach; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= height) continue;
        for (let dx = -reach; dx <= reach; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= width) continue;
          const d = dx * dx + dy * dy;
          if (d > limit || d >= bestD || !pale[yy * width + xx]) continue;
          bestD = d;
          best = yy * width + xx;
        }
      }
    }
    const i = p * 4;
    const floor = [base[i], base[i + 1], base[i + 2]];
    const edge = [out[i], out[i + 1], out[i + 2]];
    const lit = best < 0 ? null : [out[best * 4], out[best * 4 + 1], out[best * 4 + 2]];
    if (lit) paired++;
    const one = (floorY, edgeY, litY) => (litY === null ? ratioOf(floorY, edgeY) : Math.max(ratioOf(floorY, edgeY), ratioOf(floorY, litY)));
    colour[n] = one(luminance(...floor), luminance(...edge), lit ? luminance(...lit) : null);
    const g = (c) => { const v = greyOf(...c); return luminance(v, v, v); };
    grey[n] = one(g(floor), g(edge), lit ? g(lit) : null);
  }
  const result = { dark: dark.length, pale: pales, colour: percentileOf(colour, how.law.percentile), grey: percentileOf(grey, how.law.percentile), paired: paired / dark.length };
  const faults = [];
  if (result.colour < how.law.least) faults.push(`the ${how.law.percentile}th percentile in colour is ${result.colour.toFixed(2)}:1, under ${how.law.least}:1`);
  if (result.grey < how.law.least) faults.push(`the ${how.law.percentile}th percentile in grey is ${result.grey.toFixed(2)}:1, under ${how.law.least}:1`);
  if (result.paired < how.law.paired) faults.push(`${(result.paired * 100).toFixed(1)}% of the dark edge has its pale edge within ${how.law.near} px, under ${how.law.paired * 100}%`);
  return { passed: faults.length === 0, ...result, faults };
}

/** What the command says once, so that nobody chases a difference to a script that estimates the distance (the lead, Dec 3, 2026, 4:49 AM MT). */
export const noteOf = (law) => `the nearest pale pixel is found by its true distance (the plan's "within ${law.near} px"): a script that estimates the distance (OpenCV's distance transform, as src/world/marks/dev/screen.py) can pair a dark pixel at the very limit that this does not; this measure is the gate's`;

/** One line of a screen, as the command says it. */
export function lineOf(name, palette, rim, law, r) {
  const num = (v) => (Number.isFinite(v) ? `${v.toFixed(2)}:1` : 'not measured');
  return `${r.passed ? 'PASS' : 'FAIL'}  ${name}: palette ${palette}, outer edge #${hexOf(rim)}; dark edge ${r.dark} px, pale edge ${r.pale} px; ` +
    `${law.percentile}th percentile ${num(r.colour)} in colour, ${num(r.grey)} in grey (at least ${law.least}); ` +
    `${(r.paired * 100).toFixed(1)}% of the dark edge has its pale edge within ${law.near} px (at least ${law.paired * 100}%); overflow not measured here`;
}
