# LA1 regular picture 2 · working trial Y16888

Source pin `13513fdc25a7f0e90aa4230b3492842f4693aac2` on `37a1e829a30921dc32e29d8b8cb338063781eb3e`. The four roles already had baked LA1 source parts for regular picture 2. Their registry rows had no second picture. The plan names regular tiers from level 6 (game-plan/ENEMIES-rosters.md, DR-4 and the four Borderland Keep cards; kit/02-SUBJECT.md, regular enemies).

## Painter check

Each row below is the stock bodyLines move draw with both source frame sets available, before and after registration. Part names are relative to `body-la1-`. The byte column sums every referenced frame file in the second part, not pack transfer cost.

| Role | Before | After | Frames | PNG bytes |
|---|---|---|---:|---:|
| Telegraphed Charger | battering-rammer | battering-rammer-tougher | 27 | 6,421,786 |
| Plunderer | camp-looter | camp-looter-tougher | 23 | 3,857,055 |
| Heavy Shieldbearer | ogre-knight | ogre-knight-tougher | 27 | 8,957,036 |
| Flier | rookery-gargoyle | rookery-gargoyle-tougher | 23 | 4,273,071 |

The new test fixes the role list independently of both registry and pack. It checks LA1.6 demand, supplies manifest frame names with unit geometry and records what the actual painter lays. All four cases failed at the loaded regular picture 2 assertion before the change, then passed. The plain picture, absent-second fallback, event and helper forms still use the base part. Ogre elite still uses its elite part.

Registration adds 302 bytes to src/world/bodies/index.ts (19,971 → 20,273). The test adds 2,284 bytes. The source pin changes no pack bytes: public/assets/la1 tree `0385de8e0fe54d1b3f6835273fafd96e8cb5b87c`, 42,253,593 file bytes. All 100 frame files (23,508,948 bytes) already existed. Joint pack deltas belong to Y16890, not a sum of source images.

## Checks and limits

On the source pin, `node node_modules/.bin/tsc --noEmit --pretty false` passed. From the project root in Bash:

```sh
node node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --fsModuleCache=false tests/world/bodies/{la1-tougher-bindings.test.ts,forms.test.ts,big/rammer-tougher.test.ts,tougher-painted/}
```

All 97 passed. Separate diagnostic: the five existing tougher, tougher-level, tougher-clear, tougher-states and tougher-more suites passed on the original tree. On the source pin the old pack and sheet failed two checks; older real-level proof records failed 19 more (5 level, 4 clear, 6 states, 4 more). No assertion, replay, or historical record was relaxed to accommodate them. Painter evidence does not verify ordinary play.

The source pin retains all four pipeline/art/held.json rows. Rammer was held for O3069; the other three for the look sample. The Looter death-3 eye remains open. The Gargoyle still has the alternate move-4, larger windup-3 and repeated arrival-2/3. This work neither repairs nor approves those keys. No simulation, game data, art originals, PARTS or approval edits.
