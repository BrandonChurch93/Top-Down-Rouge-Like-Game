// The word NODE_ENV and the build (the sheets builder's finding of Dec 10, 2026, 12:13 AM MT, MEASURED again
// by the tools' builder at 12:15 AM MT on f0a005e8).
//
// Vite reads the caller's NODE_ENV: with any word but `production` in it, `vite build` still says "building
// for production" and sets import.meta.env.DEV true, so the bundle is another one (MEASURED: 58 lines of the
// build's sum differ between NODE_ENV unset and NODE_ENV=development, and as many for NODE_ENV=test; none
// for NODE_ENV=production). And Vite's createServer, which tools/load-ts.mjs opens to load the rules, WRITES
// `development` into process.env.NODE_ENV of the tool's own process and leaves it there (MEASURED: undefined
// before openTs, "development" after it and after its close). A tool that loads the rules and then finds
// dist/ stale (tools/browser.mjs, ensureBuilt) therefore built a site with DEV true: by the sheets builder's
// measure 67 files asked before the Title where `npm run build` gives 43.
//
// So the build is made with no NODE_ENV of its caller, and the loader leaves the word as it found it.
// Nothing here reads a clock, a file or the network.

/** The word of the environment that Vite reads and writes. */
export const NODE_ENV = 'NODE_ENV';

/**
 * The environment the site is built in: the caller's, with NODE_ENV taken out, so that Vite sets the word
 * itself as `npm run build` in a clean shell does. The caller's own object is not changed.
 * @param {Record<string, string | undefined>} env
 * @returns {Record<string, string | undefined>}
 */
export function siteEnv(env) {
  const out = { ...env };
  delete out[NODE_ENV];
  return out;
}

/**
 * Runs a step that may write NODE_ENV into an environment, and puts the word back as it was found: taken
 * out where there was none, the old word where there was one. The step's own result is given, and the word
 * is put back also where the step throws.
 * @template T
 * @param {() => Promise<T>} step
 * @param {Record<string, string | undefined>} [env] the environment the step writes (the process's own)
 * @returns {Promise<T>}
 */
export async function keepingNodeEnv(step, env = process.env) {
  const had = Object.hasOwn(env, NODE_ENV);
  const word = env[NODE_ENV];
  try {
    return await step();
  } finally {
    if (had) env[NODE_ENV] = word;
    else delete env[NODE_ENV];
  }
}
