// Data readers shared by local development tools.

export function levelsOfData(levels) {
  const lands = Array.isArray(levels?.lands) ? levels.lands : [];
  return {
    lands: lands.map((/** @type {any} */ l) => String(l.code)),
    levels: lands.flatMap((/** @type {any} */ l) => (Array.isArray(l.levels) ? l.levels : []).map((/** @type {any} */ v) => `${l.code}.${v.level}`)),
  };
}

export function seamsLedger(tsv) {
  const lines = String(tsv).split('\n').filter((l) => l.trim() !== '' && !l.startsWith('#'));
  if (lines.length === 0) return [];
  const head = lines[0].split('\t').map((c) => c.trim());
  return lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((c, i) => [head[i] ?? `col${i}`, c.trim()])));
}

export function testsOf(report, root = '') {
  const out = [];
  const cut = root && !root.endsWith('/') ? `${root}/` : root;
  for (const f of Array.isArray(report?.testResults) ? report.testResults : []) {
    const file = cut && String(f.name).startsWith(cut) ? String(f.name).slice(cut.length) : String(f.name);
    for (const t of Array.isArray(f.assertionResults) ? f.assertionResults : []) {
      out.push({ file, titles: [...(t.ancestorTitles ?? []), t.title].map(String), status: String(t.status) });
    }
  }
  return out;
}

export const PACKS_PROOF_DIST = 'out/work/packs/dist';
