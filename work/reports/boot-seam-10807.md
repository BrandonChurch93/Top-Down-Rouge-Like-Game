# Keep the painter on the game side of the loading mark

On a9c5a74be247168ec623304e5d3988f93efc417a, the production screen script exceeded the 1,000,000-byte limit by 138 bytes. Giving the existing screen painter its own file leaves 48,240 bytes of headroom in the largest script. The trade is one more file on the game's existing preload list, not another loading stage.

## Why this cut

Only the build-time screenScript classifier changes. It recognizes src/ui/paint.ts by its complete path ending, beside strip-words.ts. A size cut could split mutually dependent binders. This cut follows the consumer of the composed screens and keeps the existing per-entry grouping, dependency rules, budgets, layout map, late tables and byte accounting.

In src/app/main.ts the game import follows boot.first(). In src/app/game.ts the painter is a static dependency; the ride fetcher's Kit import is type-only. The painter reads the composition and kit, never the app. Its Pixi base classes and TexturePool binding come from library imports; asset loading stays inside functions. No screen binder needs the painter to initialize.

I parsed the built imports and re-exports. The game imports both screens and painter. Only the game imports painter, whose ten static dependencies are screens, strip, one data file and seven library files. It has no dynamic imports. Screens cannot reach painter or game by static edges. Dependencies therefore evaluate before painter and painter before game, not at entry. Only index and world~index participate in a static cycle, outside this cut. All 667 scripts are reachable (711 distinct static edges, 623 dynamic).

## Evidence

The initial test-only sparse checkout lacked the registered font. Suite setup stopped there; that is not the budget failure. The following runs used a fresh checkout with the entire public tree, including the 577,864-byte Vollkorn face. Node 20.20.2, Vitest 5.1.2 (npm engine warning), one worker, no file parallelism or module cache. No tests changed.

- RED: tests/page/boot-mark-scripts.test.ts, exit 1 in 12.050 s. Eleven passed; only assertions 1 and 4 failed, both on screens~game-B_tf7OFH.js at 1,000,138 bytes. JSON SHA256 f88f6942a6092ca97c5459fd3c4d6c3470bf78a44a5d95eb46318394401ac40c.
- GREEN: identical 13 assertions passed in 8.134 s. JSON SHA256 2dd3018b3d7cd0c834bd95b5912acb2e494c9b5063c025783a23ef20d6098080.
- Controls: boot-mark.test.ts 27 and boot-mark-words.test.ts 39 passed in 2.008 s. JSON SHA256 4e7cca028933e342813439c0c4525a54b1514b0a77f90d27df5625205248f062. No skips, todos or as-marked exceptions in these three runs.

Default Vite 8.4.1 production build, 5.120 s, only the two group debugName advisories. Vite output alone: 1,127 files, 189,550,107 bytes, before the separate replay-copy step. The largest script is screens~game-O_7PBKEA.js at 951,760 bytes. Painter is painter~game-BmRkoAjS.js at 49,032 bytes.

| Set | Baseline files / bytes (independent base measurement) | After files / bytes |
| --- | ---: | ---: |
| Early static JS | 23 / 735,170 | 23 / 735,202 |
| First JS, excluding font | 49 / 9,133,680 | 50 / 9,134,398 |
| Game preload | 46 / 9,097,376 | 47 / 9,098,062 |
| Late JS | 617 / 77,135,155 | 617 / 77,135,155 |

The extra 32 early bytes are entry metadata: the URL table grew by 29 bytes and the index arrays by three. After omitting the first line and normalizing JS filename hashes and preload indices, the entry body matches the independent baseline (10,844 bytes, SHA256 aadde669f6a123896af18a19859e6f2d3907bec4e25dcd6bd14065b5cefeb666). The game preload set equals its entire static closure, including painter. The same three workers take the first list; no new dynamic import or early layout is needed. The page grew from 20,129 to 20,167 bytes. Its first list matches the entry and its direct dynamic roots with their static dependencies, plus the face; every listed size matches disk.

All late paths and bytes match the base, including 47 maps and 567 layout groups. SHA256 of the compact JSON array of path and [bytes, SHA256] pairs in path order: 5558d82dc0a8499a1987c392586d8807c126c0ebca09895e56de58c43dccf5cd.

No data or stored rides moved. Manifest data set 0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a; replays tree ff3db9474b6be2282921e8fa52a05237f39be1c7. This is build and graph evidence only, not browser, latency, gameplay or full-suite proof. The player-view sheet remains a separate check.
