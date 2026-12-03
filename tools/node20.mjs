// Node 20 has no Map.groupBy and no Object.groupBy (they came with Node 21). vitest's reporters call
// Map.groupBy when a test fails, so on the pinned Node 20 a failing run stopped with
// "Map.groupBy is not a function" and hid which test failed. vite.config.ts imports this file, so every
// way of starting vitest gets the two functions; on a Node that has them nothing is changed.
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
