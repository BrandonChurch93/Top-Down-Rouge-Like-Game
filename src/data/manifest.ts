// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import manifestJson from './MANIFEST.json';

/** The hash of the whole data set. A replay file names it. */
export const DATA_SET_HASH: string = /* @__PURE__ */ (() => manifestJson.dataSetHash)();
export const PLAN_COMMIT: string = /* @__PURE__ */ (() => manifestJson.planCommit)();
