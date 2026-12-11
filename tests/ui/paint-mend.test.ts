// THE MEND OF THE LIBRARY'S SURFACES (src/ui/paint.ts, `mendTargets`, `TARGETS_MENDED`): after a pop, what
// stood bound before the matching push is bound again where the library went back to something else. The
// kit builder's sight of Dec 10, 2026, 6:09 AM MT: the Achievements of the Codex with its rows over the header;
// the cause is in the library (a filter binds its picture and puts nothing on the stack a mask's picture pops
// to). The canvas itself is read by tests/app/page-check.mjs `only=cut`; here the mend's own steps are held on a
// keeper made up for the test, which goes back as the library's does: to the top of its own stack.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';

let mendTargets: typeof import('../../src/ui/paint').mendTargets;
let TARGETS_MENDED: boolean;
beforeAll(async () => {
  // The library asks the browser's name as it is read: a bare one stands in under Node, as in tests/ui/paint-fade.test.ts.
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  ({ mendTargets, TARGETS_MENDED } = await import('../../src/ui/paint'));
});

/** A keeper of surfaces that behaves as the library's: `bind` puts nothing on the stack, `pop` binds the stack's top. */
function keeper() {
  const stack: string[] = [];
  const bound: string[] = [];
  const targets = {
    renderSurface: null as string | null,
    getBindState() { return { target: this.renderSurface }; },
    bind(options: { target: unknown }) { this.renderSurface = options.target as string; bound.push(this.renderSurface); return this.renderSurface; },
    push(options: { target: string }) { stack.push(options.target); return this.bind(options); },
    pop() { stack.pop(); return this.bind({ target: stack[stack.length - 1]! }); },
    renderStart(options: { target: string }) { stack.length = 0; return this.push(options); },
  };
  return { renderer: { renderTarget: targets }, targets, bound, stack };
}

describe('the mend of the surfaces a renderer draws into', () => {
  it('is on', () => expect(TARGETS_MENDED).toBe(true));

  it('a picture drawn inside a filter\'s picture: after it the filter\'s picture is bound again, not the canvas', () => {
    const { renderer, targets } = keeper();
    mendTargets(renderer);
    targets.renderStart({ target: 'canvas' });
    targets.bind({ target: 'the list\'s picture' }); // the outer holder's filter binds and pushes nothing
    targets.push({ target: 'the fill\'s shape' }); // the inner mask's shape, drawn into a picture of its own
    expect(targets.renderSurface).toBe('the fill\'s shape');
    targets.pop();
    expect(targets.renderSurface).toBe('the list\'s picture');
  });

  it('unmended, the same steps end on the canvas: the fault as it stood', () => {
    const { targets } = keeper();
    targets.renderStart({ target: 'canvas' });
    targets.bind({ target: 'the list\'s picture' });
    targets.push({ target: 'the fill\'s shape' });
    targets.pop();
    expect(targets.renderSurface).toBe('canvas');
  });

  it('where the library goes back to what stood, nothing more is bound than the library binds', () => {
    const { renderer, targets, bound } = keeper();
    mendTargets(renderer);
    targets.renderStart({ target: 'canvas' });
    targets.push({ target: 'a shape' });
    targets.pop();
    expect(bound).toEqual(['canvas', 'a shape', 'canvas']);
  });

  it('pushes inside pushes go back each to its own; a new picture begins with nothing waiting', () => {
    const { renderer, targets } = keeper();
    mendTargets(renderer);
    targets.renderStart({ target: 'canvas' });
    targets.bind({ target: 'outer' });
    targets.push({ target: 'first' });
    targets.bind({ target: 'inner' });
    targets.push({ target: 'second' });
    targets.pop();
    expect(targets.renderSurface).toBe('inner');
    targets.pop();
    expect(targets.renderSurface).toBe('outer');
    // A picture that ended with a push still waiting (the root's is never popped): the next begins clean.
    targets.renderStart({ target: 'canvas' });
    targets.push({ target: 'a shape' });
    targets.pop();
    expect(targets.renderSurface).toBe('canvas');
  });

  it('is laid once on a keeper, and leaves alone a renderer that has no such keeper', () => {
    const { renderer, targets } = keeper();
    mendTargets(renderer);
    const pop = targets.pop;
    mendTargets(renderer);
    expect(targets.pop).toBe(pop);
    expect(() => mendTargets({})).not.toThrow();
    expect(() => mendTargets(null)).not.toThrow();
    const bare = { renderTarget: { push() { return 1; } } };
    const push = bare.renderTarget.push;
    mendTargets(bare);
    expect(bare.renderTarget.push).toBe(push);
  });
});
