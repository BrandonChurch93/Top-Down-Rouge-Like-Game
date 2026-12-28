# First fit after stage initialization

The original page-following Title stayed in landscape after a 1024×768 to 768×1024 resize delivered during stage creation. The fixed-window control correctly kept its 1024×768 backing and fitted the CSS box to 768×576. On bf9ca6bafb427ef5b99af9e746859e2687c1e4b1 the native Y11227 result was one pass and one failure, exit 1 in 8215 ms. The failing page kept the landscape RIDE hit box [24,276,456,100] across the first Title, the drained drawing and all 30 subsequent clock frames. A later turn through the attached listener yielded the correct portrait box.

## Change

In src/app/game.ts, createAppGame used the window read at core construction for the first fit after awaiting createStage. By the time the resize listener was registered, an intervening event was gone. The startup code now samples only a page-following window again before fitting, compares both dimensions, device scale, touch and all four insets, and updates the core only on change. It fits once and attaches the existing listener before the driven kit wait. A stage arriving after disposal has its watch stopped and renderer destroyed; disposal during the kit wait prevents subsequent listener installation. The established resize handler, inputs, clocks and contracts are unchanged.

## Evidence

The regression drives the actual app, core, createStage, Pixi initialization with a delayed browser extension, layout and window event listeners. It substitutes the GPU systems, scene, painter and external resources and measures submissions rather than pixels. The portrait first submission used 768×1024 backing and CSS; it contained no RIDE control while content loaded. The first Title that contained RIDE had [169.443,871.309,429.043,111.473] rounded, matching the post-listener portrait layout. All 30 following clock submissions matched. A 48-point left inset without dimension change moved the hit box to [61.475,279.856,438.911,96.252]. Unchanged and explicit-window controls retained layout identity. The tests also verify one initial fit, listener installation and removal, no post-destroy resize, disposal during stage creation, and a turn during a driven kit wait.

Serial stock Vitest 5.1.2 on Node v20.20.2, same retained installation and Boot10807 profile. Each selection ran once with maxWorkers=1, no file parallelism, fsModuleCache=false and native default, JSON and as-marked reporters. All three exits were zero, with empty stderr and no skipped, todo, as-marked, timeout or failed assertions.

| Selection | Ordinary passes | Elapsed ms | Native JSON SHA256 |
| --- | ---: | ---: | --- |
| boot-mark-scripts | 13 | 4882 | 1deeb371c5afc2ead5278737556216c697523f8e34a929c82ce2713bbe3dc89b |
| boot-mark, boot-mark-words | 27 + 39 | 1547 | da1b976ae139d9f86215035273e84b0ff05b7c525c342e8fa3f1c1c49144eb4e |
| turn-11169, first-fit-11227 | 3 + 6 | 21985 | 38467f5784f45b64ea9cf0e5c15fb5b8d28943a2526584936e9f815c0c172a76 |

The 1,000,000-byte per-script and early closure checks ran inside the native boot test. This is not a browser, GPU, hardware timing, typecheck or full-suite result. No separate build, infrastructure changes, commit, publication or transfer.

## Retained materials

The original Y11227 test and native red evidence are preserved in baseline alongside the unmodified game.ts. The local branch agent/first-fit-11227 has one modified tracked source and one new untracked test, no staged changes. The two patches passed reverse applicability checks. Index, pinned dependencies, runtime, locks and all other selected Git files stayed unchanged.

- src/app/game.ts: 275643 bytes, SHA256 0dcd7e5f51ae60b0e09d85d32d6415250622f29311bd682f7c7f5ec0aa33c01e
- tests/app/viewport/first-fit-11227.test.ts: 10948 bytes, SHA256 31f15e424830f7afc12c153a1b3a5fe0717f9c40ea4b613257a389b1747d4625
- Original red native JSON: c71959af664524e38cb21aee7ac80a9debe3850b05b0f621ba071dba7f11b6d8
