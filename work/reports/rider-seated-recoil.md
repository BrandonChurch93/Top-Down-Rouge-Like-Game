# Seated recoil — Phase 2 development

G1 / LR69: a hit flinches the seated knight, not the horse. The painter now leaves the seat and mount anchors in place. It passes the same world-space bend to the knight's ink, edge and silhouettes, including the two outline rings. The cape moves rigidly with the collar. The muzzle stays on the mount.

## Measurements and decisions

- The approved marks and larger knight key give a helm height of 0.46715553 L above the seat. In local down-positive coordinates the bend runs from 0 to −0.46715553 L. The test ruler reads the marks independently of the runtime calculation.
- The helm takes the planned 0.18 L at contact, 0.09 L halfway and zero at the end. The collar takes 65.9737% and the lance tip 50.6898% of that vector. Aim rotates the original reach about the unflinched middle before adding the tip displacement once, in world axes.
- The current Reduce Motion setting specifies 0.00 L; the warm flash and outline remain. The lethal white holds the struck key, then the fall uses its own keys without a seated bend. A rise does not replay stale recoil.
- No simulation, settings, clocks, stored rides, art or hitboxes changed. The shared optional drawing contract came from the separate contract branch.

## Checks

The initial sparse startup refusal was not a test result. With the required judged fixtures present, the first four seated-recoil cases all failed before implementation at seated-recoil.test.ts:40:76: the emitted horse x was 3.18 instead of 3 at contact, facing either way at halt and gallop.

Stock Vitest runs used one worker and no file parallelism. No skips or todos were added.

- 86 passed: seated-recoil, painter, aim, muzzle, lance, fall-eased and struck-outline.
- 94 passed: flash-offers, flash-shape, holy-three, frost, wing, wing-swing, hurt and reduce-motion.
- The painter comparisons cover both facings, two speeds, six bearings and four times, comparing mounted layers at identical times. Checks include the emitted shadow, wings, cape attachment, overlays, marked lance point, aimed origins, lethal hold, fall boundary and rise.
- Strict scoped TypeScript passed for the rider, contract type checks and first seven test files with the project environment and Vite client types. A first narrow invocation omitted the Vite ambient declarations and produced 12 glob-related diagnostics in world/bodies; no project configuration changed.

These are painter-call and attachment checks, not a renderer or pixel verdict. Joined renderer verification, full project checks and play review remain separate.
