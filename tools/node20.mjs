// Node 20 has no Map.groupBy and no Object.groupBy (they came with Node 21) and no Promise.withResolvers
// (Node 22). vitest's reporters call Map.groupBy when a test fails, so on the pinned Node 20 a failing run
// stopped with "Map.groupBy is not a function" and hid which test failed; its review of snapshots in watch
// mode calls Promise.withResolvers. vite.config.ts imports this file, so every way of starting vitest gets
// the three functions; on a Node that has them nothing is changed.
// The runner (vitest) names in its own package.json a newer Node than this build runs (row O3294):
// tests/tools/node20-engines.test.ts reads the runner's files and is red where the runner calls, with no
// guard of its own, a thing this Node lacks that this file does not give.
if (typeof Map.groupBy !== 'function') {
  Object.defineProperty(Map, 'groupBy', {
    configurable: true,
    writable: true,
    value: function groupBy(items, keyOf) {
      const groups = new Map();
      let index = 0;
      for (const item of items) {
        const key = keyOf(item, index++);
        const list = groups.get(key);
        if (list) list.push(item);
        else groups.set(key, [item]);
      }
      return groups;
    },
  });
}
if (typeof Object.groupBy !== 'function') {
  Object.defineProperty(Object, 'groupBy', {
    configurable: true,
    writable: true,
    value: function groupBy(items, keyOf) {
      const groups = Object.create(null);
      let index = 0;
      for (const item of items) {
        const key = keyOf(item, index++);
        if (key in groups) groups[key].push(item);
        else groups[key] = [item];
      }
      return groups;
    },
  });
}
if (typeof Promise.withResolvers !== 'function') {
  Object.defineProperty(Promise, 'withResolvers', {
    configurable: true,
    writable: true,
    // `this` is the class the promise is made of, as the language says: a class that extends Promise gets its own.
    value: function withResolvers() {
      let resolve;
      let reject;
      const promise = new this((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    },
  });
}
