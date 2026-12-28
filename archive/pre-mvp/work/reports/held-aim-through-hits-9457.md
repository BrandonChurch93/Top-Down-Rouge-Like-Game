# Held movement through repeated hits

MEASURED on trial `8ff78d305b96ba532ea268493df795c307bf8e33`: on open ground, a rider sent right once and aimed left once kept every step of the unhurt rider's motion. Three nonlethal hits took health at T6, T36 and T66. The check covered every tick from T6 through T97, including the first unprotected step after the third hit and the step after that.

## What the test holds

STATED: `game-plan/GAME-PLAN-exact-rules.md` G1 and `game-plan/BALANCE-feel.md` lines 249–252 keep steering through a hit. Addendum 065 separates pointer aim from movement. A visual flinch is not a shove.

Pick: run two copies of `testSim` with the real rider and the other modules stubbed. Send no further input after the opening steer and bearing: repeating either could repair a dropped command. After acceleration, put one live Graze circle on just one route. It has no slow effect, obstacle or body and uses the game's damage calculation. Its edge is at the third scheduled impact, so the rider leaves it without changing direction. Safety and stride come from the rules, not the measured tick numbers above.

The test checks the events and health drops on the expected steps only, each new safety deadline, both world clocks, the held steer and bearing, the picture's facing side in state, and the previous and current centers and velocity against the clear twin. It also requires a full stride every step, so equal stalls or later catch-up cannot pass.

## Verification and limits

MEASURED: Node 20.20.2, npm 10.8.2, locked install with scripts off. Vitest 5.1.2 gave its Node engine warning at install. The first start stopped before tests because the sparse checkout lacked the 17 judged JSON files named by 37 view entries. With only those fixtures added to the checkout, this unchanged command passed 39 tests in four files, none skipped, in 1.98 seconds:

```sh
node node_modules/vitest/vitest.mjs run --no-cache --maxWorkers=1 --no-file-parallelism \
  tests/sim/loop/held-aim-through-hits.test.ts tests/sim/rider/grace.test.ts \
  tests/sim/rider/hurt.test.ts tests/sim/loop/face-dir.test.ts
```

Only a test and this report are added. No game code, settings, data set or stored ride changed. No stored ride was replayed and no approved picture was checked here.

UNKNOWN: actual key delivery, visible motion, frame pacing and pause causes in a browser. This is a simulation check, not a rendering measurement, a play review or a test of riding into obstacles.
