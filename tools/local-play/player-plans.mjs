import { parseSync, Visitor } from 'vite';

// Narrow the generated registry in production builds only. Keep its
// imports, lookup function and original cells; Vite drops unused JSON.
const needed = new Set([
  'BALANCE-feel', 'ENEMIES-animation', 'ENEMIES-behaviours',
  'GAME-PLAN-settings', 'GAME-PLAN-systems', 'SCREENS-menus',
]);

/** @returns {import('vite').Plugin} */
export function playerPlans() {
  return {
    name: 'local-play-plan-tables',
    enforce: 'pre',
    transform(code, id) {
      if (!/\.[cm]?[jt]s$/.test(id) || !code.includes('planTable') || id.includes('/node_modules/')) return;
      const { program, errors } = parseSync(id, code);
      if (errors.length) this.error(errors[0].message);
      if (id.endsWith('/src/data/plan-tables.ts')) {
        const registry = program.body.flatMap(n => n.declarations ?? [])
          .find(n => n.id.name === 'planTableFiles')?.init;
        let map = registry;
        while (map?.type === 'TSAsExpression') map = map.expression;
        const rows = map?.properties?.filter(p => needed.has(p.key.value));
        if (rows?.length !== needed.size) this.error('Player plan registry no longer matches the generated tables');
        return code.slice(0, map.start) + '{' + rows.map(p => code.slice(p.start, p.end)).join(',') + '}' + code.slice(map.end);
      }

      // Guard every caller in the player graph before types disappear. The
      // body painter passes a parameter restricted to a literal union.
      const allowed = new Set();
      const check = name => {
        if (!needed.has(name)) this.error('Unlisted or dynamic player plan table: ' + (name ?? id));
      };
      new Visitor({
        ImportSpecifier(n) {
          if (n.imported.name === 'planTable' && n.local.name === 'planTable') allowed.add(n.local.start);
        },
        CallExpression(n) {
          if (n.callee.name !== 'planTable') return;
          allowed.add(n.callee.start);
          const arg = n.arguments[0];
          if (arg?.type === 'Literal') return check(arg.value);
          const fn = program.body.find(f => f.type === 'FunctionDeclaration' && f.start < n.start && n.end < f.end);
          const union = fn?.params.find(p => p.name === arg?.name)?.typeAnnotation?.typeAnnotation;
          if (union?.type !== 'TSUnionType') return check();
          for (const t of union.types) check(t.literal?.value);
        },
        Identifier: n => {
          if (n.name === 'planTableNames' || (n.name === 'planTable' && !allowed.has(n.start))) {
            this.error('Untracked plan table access in ' + id);
          }
        },
      }).visit(program);
    },
  };
}
