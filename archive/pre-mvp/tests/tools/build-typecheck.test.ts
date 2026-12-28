// Keep the whole type check on both paths without running a second build inside the tests.
import { readFileSync } from 'node:fs';
import { parseSync } from 'vite';
import { expect, it, vi } from 'vitest';
import { at, readJson } from '../../tools/lib.mjs';

const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const flags = ['--noEmit', '--singleThreaded'];
const literal = (value: string) => ({ type: 'Literal', value });

it('runs the local compiler single-threaded between plan generation and bundling', () => {
  expect(readJson('package.json').scripts.build.trim().split(/\s+/)).toEqual(['node', 'tools/build.mjs']);
  const file = at('tools/build.mjs');
  const parsed = parseSync(file, readFileSync(file, 'utf8'));
  expect(parsed.errors).toEqual([]);
  const steps = parsed.program.body.flatMap((node) => {
    if (node.type !== 'ExpressionStatement' || node.expression.type !== 'CallExpression') return [];
    const { callee, arguments: args } = node.expression;
    return callee.type === 'Identifier' && callee.name === 'run' ? [args] : [];
  });
  expect(steps.map(([label]) => label.type === 'Literal' && label.value)).toEqual(['plan values', 'tsc', 'vite build']);
  expect(steps[1]).toMatchObject([
    literal('tsc'),
    { type: 'MemberExpression', object: { name: 'process' }, property: { name: 'execPath' } },
    { type: 'ArrayExpression', elements: [
      { type: 'CallExpression', callee: { name: 'at' }, arguments: ['node_modules', 'typescript', 'bin', 'tsc'].map(literal) },
      ...flags.map(literal),
    ] },
  ]);
});

it('keeps npm test fail-fast from the plan check through single-threaded tsc to Vitest', () => {
  const command: string = readJson('package.json').scripts.test;
  expect(command.split('&&').map((step) => step.trim().split(/\s+/))).toEqual([
    ['node', 'tools/plan-values.mjs', '--check'],
    ['tsc', ...flags],
    ['vitest', 'run'],
  ]);
});
