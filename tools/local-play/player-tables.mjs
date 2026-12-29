import { pack, unpack } from '../../pipeline/art/layout-packing.mjs';

// Eager, default-only JSON imports. For unit cards, the earlier playerRecords
// transform remains the fallback when JSON cannot round-trip a number.
const tables = new Set([
  'attack-cards', 'boss-cards', 'catalogue', 'enemy-cards', 'enemy-card-measures', 'first-run', 'kit-cards',
  'levels', 'rosters', 'settings', 'sound', 'sound-triggers', 'tables', 'text',
  'views', 'weapons',
]);

export function playerTables() {
  const packed = new Map();
  return [{
    name: 'local-play-pack-tables',
    enforce: 'pre',
    transform(code, id) {
      const data = /\/src\/data\/([^/]+)\.json$/.exec(id);
      if (!tables.has(data?.[1]) && !id.endsWith('/src/data/plan-tables/SCREENS-menus.json') &&
          !id.endsWith('/src/data/ui/kit_parts.json') && !id.endsWith('/src/ui/part-edges.json') &&
          !id.endsWith('/public/assets/ui/kit/register.json')) return;
      // Receive the player's already narrowed first-run, kit and cue data
      // before Vite turns JSON into JS. Never reload the full disk versions.
      // Leave non-round-trippable numbers to Vite.
      let safe = true;
      const value = JSON.parse(code, (_, v) => {
        if (typeof v === 'number' && (!Number.isFinite(v) || Object.is(v, -0))) safe = false;
        return v;
      });
      if (safe) packed.set(id, pack(value, 32));
    },
  }, {
    name: 'local-play-unpack-tables',
    enforce: 'post',
    transform(_code, id) {
      const payload = packed.get(id);
      if (!payload) return;
      packed.delete(id);
      const { bytes, data } = payload;
      const code = 'export default /* @__PURE__ */ (' + unpack.toString() + ')(' + bytes + ',"' + data + '");';
      return { code, map: null, moduleSideEffects: false };
    },
  }];
}
