import { ImportType, initSync, parse } from 'es-module-lexer';

initSync();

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
        // Rolldown already parsed the chunk. Only import spans are needed here,
        // not a second JS object graph for every literal in the game data.
        const [imports] = parse(code, chunk.fileName);
        const loaders = new Map();
        const pieces = [];
        let at = 0;
        for (const { t, n: path, s, ss, se } of imports) {
          // The lexer can also resolve a static template. Keep only quoted
          // import() literals, leaving static, meta and phase imports alone.
          if (t !== ImportType.Dynamic || (code[s] !== '"' && code[s] !== "'") || ss < at) continue;
          if (!path?.startsWith('./') || !names.has(path.slice(2))) continue;
          if (!loaders.has(path)) loaders.set(path, '__dkScreen' + loaders.size);
          pieces.push(code.slice(at, ss), loaders.get(path), '(()=>', code.slice(ss, se), ')');
          at = se;
        }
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
