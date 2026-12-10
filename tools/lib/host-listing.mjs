// The host's listing of a tree, for the gate's line M15: every file of the commit with its size, asked of the
// host (GitHub's tree listing) and never fetched. The gate's first minutes read it once (tools/gate.mjs,
// remoteSizes): M15 sizes by it the files a sparse clone did not check out, and its search for a key fetches
// by name only the text files whose size it gives.
//
// WHY THIS FILE (work/OWED.md O1179): on Dec 9, 2026, 10:04 PM MT a phase 0 gate of main 988badfc read M15 FAIL
// by ONE answer of the host that came cut ("unexpected end of JSON input", after about ten seconds); the same
// call asked again a moment later answered whole. A listing is many calls, and a gate of a whole phase rides
// for hours before its last line says M15: so a call whose answer does not come whole is asked again, a named
// count of times, and what was asked again is said. A call that fails every time still stops the listing by
// name, and M15 is FAIL as before (the lead's ruling of Dec 5, 2026, 2:07 AM MT: "M15 FAIL where the host's
// listing could not" be read).
//
// Nothing here calls the host or git: the call is handed in (`api`), so the tests ride a host of their own.

/**
 * How many times a call of the listing is asked before the listing is given up.
 * PICK (kit/07-QUALITY-BAR.md l.47, M15: "No key or password is tracked"; no line of the plan says how often a
 * host that answers cut is asked again). Three: the cut answer seen was whole at the next try, three of four
 * by hand. No wait stands between the tries. To undo: 1, and a cut answer is FAIL at once, as it was.
 */
export const HOST_TRIES = 3;

/** The signs of a tree's name the gate's note prints: git's own short name. */
const SHORT = 8;

/** The first line of what was thrown. */
const said = (e) => String(e?.message ?? e).split('\n')[0];

/**
 * Every file of a tree with its size. A tree the host lists whole in one answer is one call; a tree too large
 * for that (the host says `truncated`) is listed folder by folder, each folder again whole where it can be.
 * @param {{ api: (sha: string, recursive: boolean) => { tree?: { path: string, type: string, sha: string, size?: number }[], truncated?: boolean }, tree: string, tries?: number }} m
 *   api: one call of the host for the tree of that name, whole (recursive) or its own entries alone; it throws
 *   where the host did not answer or the answer could not be read
 * @returns {{ sizes: Map<string, number>, calls: number, again: { call: string, tries: number, fault: string }[] }}
 *   calls: every call made, the ones asked again counted each time; again: the calls that answered only at a
 *   later try, with the try that answered and what the last failed one said
 */
export function listingOf({ api, tree, tries = HOST_TRIES }) {
  const sizes = new Map();
  const again = [];
  let calls = 0;
  const ask = (sha, recursive) => {
    const call = recursive ? `${sha}?recursive` : sha;
    let fault = '';
    for (let n = 1; n <= tries; n += 1) {
      calls += 1;
      try {
        const answer = api(sha, recursive);
        if (!Array.isArray(answer?.tree)) throw new Error('the answer holds no list of entries');
        if (n > 1) again.push({ call, tries: n, fault });
        return answer;
      } catch (e) {
        fault = said(e);
      }
    }
    throw new Error(`the call ${call} of the host's listing failed ${tries} times of ${tries}: ${fault}`);
  };
  const walk = (sha, prefix) => {
    const all = ask(sha, true);
    if (!all.truncated) {
      for (const e of all.tree) if (e.type === 'blob') sizes.set(prefix + e.path, e.size);
      return;
    }
    for (const e of ask(sha, false).tree) {
      if (e.type === 'blob') sizes.set(prefix + e.path, e.size);
      else if (e.type === 'tree') walk(e.sha, `${prefix}${e.path}/`);
    }
  };
  walk(tree, '');
  return { sizes, calls, again };
}

/**
 * The words of the gate's note for the calls that were asked again; empty where none was.
 * @param {{ calls: number, again: { call: string, tries: number, fault: string }[] }} m
 */
export function againWords({ calls, again }) {
  if (!again.length) return '';
  return `; ${again.length} of its ${calls} calls answered only when asked again (${again.map((a) => `${a.call.split('?')[0].slice(0, SHORT)}${a.call.includes('?') ? ', whole' : ''}: at try ${a.tries}, after "${a.fault}"`).join('; ')})`;
}
