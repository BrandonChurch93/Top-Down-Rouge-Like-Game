// What the first playable run needs. Filled in pipeline/lib/firstrun.mjs as the reading of each table is written.
export function readFirstRun() {
  return { values: {}, provenance: {}, counts: {}, notParsed: [] };
}
