import { parseSync, Visitor } from 'vite';

const screen = /^(?:map_|layouts-|face-table-)/;

// Work after Rolldown has picked the export for each pose, while the
// import() and Vite preload marker are still paired. Only the native
// import is shared; its .then(m => m.<pose>) stays at the call site.
/** @returns {import('vite').Plugin} */
export function playerScreens() {
  return {
    name: 'local-play-screen-recovery',
    enforce: 'post',
    renderChunk: {
      order: 'post',
      handler(code, chunk) {
        const names = new Set(chunk.dynamicImports.map(file => file.split('/').pop()).filter(file => screen.test(file)));
        if (!names.size) return;
        const { program, errors } = parseSync(chunk.fileName, code);
        if (errors.length) this.error(errors[0].message);
        const loaders = new Map();
        const pieces = [];
        let at = 0;
        new Visitor({
          ImportExpression(node) {
            const path = node.source.value;
            if (node.source.type !== 'Literal' || typeof path !== 'string' || !path.startsWith('./') || !names.has(path.slice(2))) return;
            if (!loaders.has(path)) loaders.set(path, '__dkScreen' + loaders.size);
            pieces.push(code.slice(at, node.start), loaders.get(path), '(()=>', code.slice(node.start, node.end), ')');
            at = node.end;
          },
        }).visit(program);
        if (!loaders.size) return;
        // A fresh URL is relative to the original importer, even when the
        // whole game is under a subdirectory or this map was itself retried.
        const declarations = [...loaders].map(([path, id]) => {
          const literal = JSON.stringify(path);
          return 'const ' + id + '=window.__duskScreen(' + literal + ',n=>import(' + literal + '+"?retry="+n));';
        });
        return declarations.join('\n') + '\n' + pieces.join('') + code.slice(at);
      },
    },
  };
}
