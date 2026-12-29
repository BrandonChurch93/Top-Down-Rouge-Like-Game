import { parseSync, Visitor } from 'vite';

// Preserve whole needs, including all cells, metadata and ordering. Only the
// standalone graph gets this projection, never the generated data or hash.
const needs = new Set(['enemies', 'weapons']);

export function playerFirstRun() {
  return {
    name: 'local-play-first-run',
    enforce: 'pre',
    transform(code, id) {
      if (id.endsWith('/src/data/first-run.json')) {
        const rows = Object.entries(JSON.parse(code)).filter(([key]) => needs.has(key));
        if (rows.length !== needs.size) this.error('Missing first-run player data');
        return JSON.stringify(Object.fromEntries(rows));
      }
      if (!/\.[cm]?[jt]sx?$/.test(id) || id.includes('/node_modules/')) return;
      const registry = id.endsWith('/src/data/first-run.ts');
      if (!registry && code.includes('first-run.json')) this.error('Direct first-run JSON access in ' + id);
      if (!code.includes('firstRun')) return;
      const { program, errors } = parseSync(id, code);
      if (errors.length) this.error(errors[0].message);
      const contract = id.endsWith('/src/sim/contract/data.ts');
      const pool = id.endsWith('/src/sim/cards/pool.ts');
      const helper = pool && program.body.find(n => n.type === 'FunctionDeclaration' &&
        n.id?.name === 'tableOf' && n.params[0]?.name === 'need');
      const allowed = new Set();
      const allow = n => allowed.add(n.start);
      const check = n => {
        if (n?.type !== 'Literal' || !needs.has(n.value)) this.error('Untracked first-run need in ' + id);
      };
      // The same spelling on RunStart is a boolean, not the table registry.
      // Guard both direct reads and reads through SimData.tables.firstRun.
      new Visitor({
        ImportSpecifier(n) {
          if (n.imported.name === 'firstRun' && n.local.name === 'firstRun') allow(n.local);
        },
        VariableDeclarator(n) {
          if (registry && n.id.name === 'firstRun') allow(n.id);
        },
        TSPropertySignature(n) {
          if (n.key.name === 'firstRun' && (contract || id.endsWith('/src/sim/contract/types.ts'))) allow(n.key);
        },
        TSTypeQuery(n) {
          if (contract && n.exprName.name === 'firstRun') allow(n.exprName);
        },
        Property(n) {
          if (n.key.name === 'firstRun' && ((contract && n.shorthand) || typeof n.value.value === 'boolean')) allow(n.key);
        },
        MemberExpression(n) {
          const obj = n.object;
          if (!n.computed && n.property.name === 'firstRun' && (obj.name === 'start' || obj.property?.name === 'start')) allow(n.property);
          const ref = obj.type === 'MemberExpression' ? obj.property : obj;
          if ((ref.name ?? ref.value) !== 'firstRun') return;
          allow(ref);
          if (helper && helper.start < n.start && n.end < helper.end && n.computed && n.property.name === 'need') return;
          check(n.property);
        },
        // tableOf is the only indirect reader. Reject escaping the helper
        // or passing a nonliteral need rather than guessing its runtime value.
        FunctionDeclaration(n) {
          if (n === helper) allow(n.id);
        },
        CallExpression(n) {
          if (pool && n.callee.name === 'tableOf') {
            allow(n.callee);
            check(n.arguments[0]);
          }
        },
        Identifier: n => {
          if ((n.name === 'firstRun' || (pool && n.name === 'tableOf')) && !allowed.has(n.start)) {
            this.error('Untracked first-run access in ' + id);
          }
        },
        Literal: n => {
          if (n.value === 'firstRun' && !allowed.has(n.start)) this.error('Untracked first-run key in ' + id);
        },
      }).visit(program);
    },
  };
}
