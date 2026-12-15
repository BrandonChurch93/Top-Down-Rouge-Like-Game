// THE SWEEP OF SMALL CHANGES (rows O2686 and O2699): how well the tests of the marks hold the code of the marks.
// A small change is made to one file of src/world/marks in a SHADOW of the tree (a copy; the true tree is never
// written), the tests that reach the changed statement are ridden there, and a change no test catches is listed.
// The order: instr.mjs (which test reaches which statement, into cov.tsv by a ride of the shadow s0), mut.mjs
// (the list of changes of one file), run.mjs (the fast pass; with `heavy` the slow pass), kill.mjs (new test
// files asked of what stood), show.mjs, final.mjs and unreached.mjs (reads alone).
// The shadows, cov.tsv and durs.txt are made by hand in the work folder; no file here makes them.
// As ridden for those rows: the rides keep a cache of their own in each shadow (--fsModuleCachePath).
//
// Shared: read a file of src/world/marks, parse it, and find the statements that a function holds.
import { parseAst } from 'rolldown/parseAst';
import { readFileSync } from 'node:fs';

import { fileURLToPath } from 'node:url';

/** The root of the tree this file lies in (five folders up), without a slash at its end. */
export const REAL = fileURLToPath(new URL('../../../../../', import.meta.url)).replace(/\/$/, '');
/** The work folder: the lists, the reach, the times, the results and the SHADOWS lie here. Never in a commit.
 *  The stored rows say `killed` and `survived`; the record says caught and stood for the same. */
export const A = process.env.MUTANTS_DIR ?? `${REAL}/out/work/marks/a20`;
export function parse(rel) {
  const code = readFileSync(`${REAL}/${rel}`, 'utf8');
  if (/[^\x00-\x7F]/.test(code)) throw new Error(`${rel}: not plain ASCII; offsets not proven`);
  return { code, ast: parseAst(code, { lang: 'ts' }) };
}
const FN = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);
/** Walk with the chain of parents; `visit(node, parents, key)`; types (TS*) are not entered. */
export function walk(node, visit, parents = [], key = '') {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { for (const n of node) walk(n, visit, parents, key); return; }
  if (typeof node.type !== 'string') return;
  if (node.type.startsWith('TS') && !['TSAsExpression', 'TSNonNullExpression', 'TSSatisfiesExpression', 'TSTypeAssertion'].includes(node.type)) return;
  visit(node, parents, key);
  parents.push(node);
  for (const k of Object.keys(node)) {
    if (k === 'type' || k === 'typeAnnotation' || k === 'returnType' || k === 'typeParameters' || k === 'typeArguments') continue;
    walk(node[k], visit, parents, k);
  }
  parents.pop();
}
export const inFunction = (parents) => parents.some((p) => FN.has(p.type));
/** The statements that are counted: every statement of a block or of a switch's case inside a function, and the body of an arrow that is an expression. */
export function points(ast) {
  const out = [];
  walk(ast, (n, parents) => {
    const p = parents[parents.length - 1];
    if (!p) return;
    if ((p.type === 'BlockStatement' && p.body.includes(n)) || (p.type === 'SwitchCase' && p.consequent.includes(n))) {
      if (inFunction(parents)) out.push({ kind: 'stmt', start: n.start, end: n.end });
    } else if (p.type === 'ArrowFunctionExpression' && p.body === n && n.type !== 'BlockStatement') {
      out.push({ kind: 'arrow', start: n.start, end: n.end });
    }
  });
  out.sort((a, b) => a.start - b.start || b.end - a.end);
  out.forEach((o, i) => { o.id = i; });
  return out;
}
export const lineOf = (code, pos) => code.slice(0, pos).split('\n').length;
