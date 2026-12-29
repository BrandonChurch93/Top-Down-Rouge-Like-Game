import { readFileSync } from 'node:fs';

// Factor repeated ordered field names, not records. Each call constructs a
// fresh object, including when adjacent rows contain identical data.
function moduleFor(value) {
  const counts = new Map();
  JSON.stringify(value, (_, row) => {
    if (row && typeof row === 'object' && !Array.isArray(row)) {
      const key = JSON.stringify(Object.keys(row));
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return row;
  });
  const names = new Map();
  const definitions = [];
  const field = key => key === '__proto__' ? '["__proto__"]' : JSON.stringify(key);
  function write(v) {
    if (typeof v === 'number') return Object.is(v, -0) ? '-0' : String(v);
    if (!v || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(write).join(',') + ']';
    const keys = Object.keys(v);
    const key = JSON.stringify(keys);
    const literal = cells => '{' + keys.map((k, i) => field(k) + ':' + cells[i]).join(',') + '}';
    const values = Object.values(v).map(write);
    // Rare shapes cost more in function setup than they save in parsing.
    if (counts.get(key) < 20 || keys.length > 32) return literal(values);
    if (!names.has(key)) {
      const name = 'row' + names.size;
      const args = keys.map((_, i) => 'v' + i);
      definitions.push('function ' + name + '(' + args.join(',') + '){return ' + literal(args) + '}');
      names.set(key, name);
    }
    return names.get(key) + '(' + values.join(',') + ')';
  }
  const root = write(value);
  return definitions.join('\n') + '\nexport default ' + root;
}

export function playerRecords() {
  return {
    name: 'local-play-records',
    enforce: 'post',
    transform(_code, id) {
      if (!/\/src\/data\/(enemy-cards|boss-cards)\.json$/.test(id)) return;
      return { code: moduleFor(JSON.parse(readFileSync(id, 'utf8'))), map: null, moduleSideEffects: false };
    },
  };
}
