// The mutants of one file of src/world/marks. Usage: node mut.mjs <file.ts>  -> mutants/<file>.json
// Nothing is written into any tree here: a mutant is a place and a new text.
import { mkdirSync, writeFileSync } from 'node:fs';
import { A, parse, points, walk, inFunction, lineOf } from './ast.mjs';
const f = process.argv[2];
const rel = `src/world/marks/${f}`;
const { code, ast } = parse(rel);
const pts = points(ast);
const out = [];
const add = (op, start, end, text) => {
  if (code.slice(start, end) === text) return;
  // The innermost counted statement about it.
  let pt = null;
  for (const p of pts) if (p.start <= start && end <= p.end && (!pt || p.end - p.start <= pt.end - pt.start)) pt = p;
  out.push({ n: out.length, op, start, end, text, was: code.slice(start, end), line: lineOf(code, start), point: pt ? pt.id : null });
};
const opAt = (left, right, op) => {
  const gap = code.slice(left.end, right.start);
  const at = gap.indexOf(op);
  if (at < 0 || gap.includes('//') || gap.includes('/*')) return null;
  return [left.end + at, left.end + at + op.length];
};
const SWAP = { '+': ['-'], '-': ['+'], '*': ['/'], '/': ['*'], '%': ['*'], '<': ['<=', '>='], '<=': ['<', '>'], '>': ['>=', '<='], '>=': ['>', '<'], '===': ['!=='], '!==': ['==='], '==': ['!='], '!=': ['=='] };
const ASSIGN = { '+=': '-=', '-=': '+=', '*=': '/=', '/=': '*=' };
const NUMBERS = f !== 'numbers.ts';
walk(ast, (n, parents, key) => {
  const p = parents[parents.length - 1];
  const inside = inFunction(parents);
  if (n.type === 'BinaryExpression' && SWAP[n.operator]) {
    const at = opAt(n.left, n.right, n.operator);
    if (at) for (const to of SWAP[n.operator]) add(`${n.operator} to ${to}`, at[0], at[1], to);
  } else if (n.type === 'LogicalExpression' && (n.operator === '&&' || n.operator === '||')) {
    const at = opAt(n.left, n.right, n.operator);
    if (at) add(`${n.operator} to ${n.operator === '&&' ? '||' : '&&'}`, at[0], at[1], n.operator === '&&' ? '||' : '&&');
  } else if (n.type === 'UnaryExpression' && (n.operator === '-' || n.operator === '!') && code[n.start] === n.operator) {
    add(`${n.operator} dropped`, n.start, n.start + 1, '');
  } else if (n.type === 'IfStatement' || n.type === 'ConditionalExpression') {
    add('test to true', n.test.start, n.test.end, 'true');
    add('test to false', n.test.start, n.test.end, 'false');
  } else if (n.type === 'Literal' && typeof n.value === 'number' && NUMBERS) {
    if (p && (p.type === 'TSLiteralType' || p.type === 'TSEnumMember')) return;
    const v = n.value;
    const to = v === 0 ? '1' : v === 1 ? '0' : Number.isInteger(v) ? String(v + 1) : String(v * 2);
    add('number changed', n.start, n.end, to);
  } else if (n.type === 'Literal' && typeof n.value === 'boolean') {
    add('boolean turned', n.start, n.end, String(!n.value));
  } else if (n.type === 'ExpressionStatement' && inside && ['CallExpression', 'AssignmentExpression', 'UpdateExpression'].includes(n.expression.type)) {
    add('statement taken out', n.start, n.end, ';');
  } else if (n.type === 'AssignmentExpression' && ASSIGN[n.operator]) {
    const at = opAt(n.left, n.right, n.operator);
    if (at) add(`${n.operator} to ${ASSIGN[n.operator]}`, at[0], at[1], ASSIGN[n.operator]);
  } else if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.type === 'Identifier' && n.callee.object.name === 'Math' && n.callee.property.type === 'Identifier') {
    const to = { min: 'max', max: 'min', floor: 'ceil', ceil: 'floor', cos: 'sin', sin: 'cos' }[n.callee.property.name];
    if (to) add(`Math.${n.callee.property.name} to Math.${to}`, n.callee.property.start, n.callee.property.end, to);
  } else if (n.type === 'UpdateExpression' && !(p && p.type === 'ForStatement' && key === 'update')) {
    const at = code.indexOf(n.operator, n.start);
    if (at >= 0 && at < n.end) add(`${n.operator} turned`, at, at + 2, n.operator === '++' ? '--' : '++');
  } else if (n.type === 'ReturnStatement' && n.argument && inside && n.argument.type !== 'Literal') {
    // not mutated here: the operators above reach what it returns
  }
});
mkdirSync(`${A}/mutants`, { recursive: true });
writeFileSync(`${A}/mutants/${f}.json`, JSON.stringify(out));
const by = {};
for (const m of out) by[m.op.replace(/^(\S+) to .*/, (s) => s)] = (by[m.op] || 0) + 1;
console.log(f, out.length, 'mutants;', 'no point (top level):', out.filter((m) => m.point === null).length);
