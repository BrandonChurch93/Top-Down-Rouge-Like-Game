# Store focus walks: test-only candidate Y12590

On the isolated iPad controller diagnostic, the native helper’s Store clause took 60,575.998 ms before and 13,846.905 ms after (4.37×, 77.14% less elapsed time). This is one paired comparison, not a game, device, quarter-suite or release performance claim.

## Scope and identity

Base `b6e5adfdf600f977aff3145f5ef6b668ae2e20e9`, tree `2d02dcdda3a40d158bb64191b71e26d6218ebebe`. Only `tests/app/forge-page.ts` changes in the candidate (+16/−3). The private measurement code is not part of the proposed change.

| Helper | Bytes | SHA-256 | Git blob |
| --- | ---: | --- | --- |
| Original | 14174 | `abc04f2087a84242e91e8a7c375fad21f16c4f0466acc40552a016cddbe08a26` | `ae46be737c23932590bdcbd79b024ba7dd1b9b91` |
| Candidate | 14838 | `332b45c01ae85253c2dee47dbc10ff0f500e094fd5e110cfd8df3997e0d33854` | `d30b7c4e3aaf245c412f251085c56e21f11d2347` |

The original walk now runs as `seek`. Only a synchronous Store `to(id)` shares the current composed controls. Each non-null intent takes the current controls, clears the saved reference **before** dispatch, then calls the real `takeIntent`, even for a no-op or another intent from one button. The next read composes anew. A `finally` drops the walk on return or throw. Every reader, focus call, loop bound, assertion, input and timeout remains in place. Upgrades, Outfitter and other screens take the uncached path.

A focus move can select a different tile without changing screens. Screen identity alone is unsafe. Never cache focus results: `Focus.on` updates its own history. Outside the walk, callers can directly change the exposed core, including the original test’s `p.core.act(thing)`; public reads there always compose afresh. Revisit this scope if a reader mutates core or controls, another writer enters the walk, or it becomes asynchronous or reentrant.

## Comparison and waste

Each side ran the native helper first, then an independently observed copy with the same instrumentation on both sides. The private route retained the original Store clause and assertions, then added bounded Up and Down circuits, Back to Main and re-entry. It used real controller readers and core, not forced state or a runtime patch. Each side passed 2/2. The public snapshots are additional read-only diagnostic work, not shipped snapshots.

The route discovered each tab, tested successive tile candidates on fresh pages and used the first purchasable one. In order, the suffixes of `menu.store.tab_` and `menu.store.item.` were:

| Tab | Item |
| --- | --- |
| weapons | knight_lance |
| armour | armour_tourney_champion |
| dyes | dye_steel |
| banners | banner_charging_boar |
| card_frames | card_frame_riveted_iron |
| horse_cloth | horse_cloth_midnight_chevrons |

For each tab and each close path (Back, CANCEL), Confirm on the tile opened the prompt and closing returned focus to the tile. After returning to the rail, selecting the same item directly and stepping up to BUY, Confirm and close returned focus to BUY with that item selected. Each route recorded screen, moment, selection, gold, status, enabled controls and full composed output signatures, including placements. These are composed data, not rendered pixels.

The original passed behavior checks but wasted work: 82 Store walks made 9,348 control reads across 1,350 intents. The initial read of each walk and first read after each intent required 1,432 compositions. All 7,916 other reads in those intervals matched the current composition and controls. The longest walk, to `armour_tourney_champion`, used 155 intents and 1,110 reads, requiring 156 fresh compositions. The candidate’s measured fresh-read positions exactly matched the independently derived positions, including all 1,658 reads outside Store walks.

| Measurement | Original | Candidate |
| --- | ---: | ---: |
| Native Store clause, ms | 60575.998 | 13846.905 |
| Public snapshot checks included above, ms | 1243.166 | 1247.547 |
| Observed Store clause, ms | 70798.184 | 15585.962 |
| Entire native case, ms | 60780.573 | 14050.620 |
| Entire observed case, ms | 71093.329 | 15869.363 |
| Helper compositions, observed route | 11006 | 3090 |
| Time inside those compositions, ms | 58899.500 | 11704.852 |
| Items composed | 4248038 | 856398 |
| Controls composed | 251547 | 56277 |

All four public logs were byte-identical: 420 records, 257 presentation checks, 297448 bytes. The two observer traces were byte-identical: 21692 events, 3701678 bytes, 40 pages, 135 walks and 135 arrivals, 11006 control reads, 7114 pictures, 1631 button events and 1631 intents. All 71 distinct serialized pages matched. Internal counts come from the observer, not instrumentation of the native helper.

| Evidence | SHA-256 |
| --- | --- |
| Public ordered JSON lines | `9073cbbe0ba095f9ed99ecb9d1b89cc97dd1b4445d46e77df8200042627ba382` |
| Observer ordered JSON lines | `9994e69599b6000bab69364df2b4ff2882246cb219258bc4d2ca17b9dc6ce361` |
| JSON array of ordered control events | `d304799d3a00874cd9ff25e30e05acd3944004435ab84addb14616532dad2dbd` |
| JSON array of required fresh event indices | `58f7655c609534b74f940a233cec4bd0c5acbc2b183282ea43046e418a3bae84` |

## Gates and limitations

Order: original pair, candidate pair, plan-values check, full TypeScript check, original stock file on the candidate. The original helper had no separate TYPE or stock run in Y12590. No baseline stock comparison is inferred. The candidate passed `tools/plan-values.mjs --check` and `tsc --noEmit --singleThreaded`. The unmodified `tests/app/buy-prompt-returns-focus.test.ts` (SHA-256 `a734d0b2e2adf88dc0e1c1061d77a849ff4e094da91ce6d48571962a92710e04`) passed all 42 ordinary cases, with no failed, skipped, todo or expected failures. The ordered full-name JSON array matched the 42 predicted names, SHA-256 `3feef9c5ae93313430b30b8fee1368de01e29ff307007766657100b6c8bf99fe`.

Stock Store durations in ms, nearest integer: keyboard wide 12899, iPad 12228, upright phone 12111, sideways phone 11949; controller iPad 12270, upright phone 12391, sideways phone 11879. The remaining 35 cases cover Upgrades. No Outfitter stock case was run.

Linux x64, Node 20.20.2, npm 10.8.2, Vitest 5.1.2, nice 10, one worker, no file parallelism or filesystem module cache. The pinned install warned that Vitest declares a newer Node engine. Actual test limits stayed 240000 ms; outer limits were 440 s per private pair, 180 s for plan, 440 s for types and 2400 s for stock. All five commands exited 0 without retries. The command times include startup and reporting.

An earlier diagnostic (Y12558) was invalid: the runner replaced a mode variable and the observer ran without saving its trace. Its timing was discarded. Here two explicit ordered cases checked helper identity, observation activity, persisted data and byte equality. No Y12590 assertion failed; the original deficiency was redundant computation. The earlier reported timeout on a different run was not reproduced or diagnosed here. Higher CPU pressure can affect elapsed time; this isolated run cannot establish its cause or predict concurrent performance.

## Command seals

Lengths in bytes, hashes SHA-256. All five stderr streams and the type-check stdout were empty: `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`. Each Vitest as-marked report was 21 bytes with an empty list: `318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1`.

| Command | Elapsed ms | Stdout bytes / SHA-256 | Result JSON bytes / SHA-256 |
| --- | ---: | --- | --- |
| Original pair | 138270 | 1773 / `647a2b73fcf13d2d1d51566c194a14731028fe89fa060136e028f6f94449c094` | 1050 / `08f2978fcff3fb13b9360a1e38125750ce8570013ca1d7b24deca9aee934ba68` |
| Candidate pair | 36090 | 1773 / `5fac414fffbea65ca0691eb3664884db9779d782b1d17c09672f96a59edae76b` | 1044 / `6d64521e404f06428597d7aff076a1df0031b66cf13f6bb74d69469593016ee5` |
| Plan | 62 | 336 / `450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725` | None |
| Types | 33161 | 0 / empty | None |
| Stock | 96447 | 2010 / `c5783a046f7b95b3a7a94f3cffee0c54dd3ab3a892cb50e972c1a5cf8eee11af` | 27344 / `c587ec30ac70d0ceaca9751f6c9a09ec4a24fd750c47ac109979a0bff64d6e8a` |
