# Store Dyes | Y2912 diagnostic on trial/phase2-2889

The stock row and the preview name agree with the choice. Neither well gets a qualifying picture instruction; one right turn supplies a generic turned placeholder, not a second view of that dye. This is a red diagnostic, not a release gate, an art approval or a pixel survey.

## Trial and reproduction

The lead reports empty wells on the built sideways phone at Text size 150%, before and under the other-tab takeover banner. I did not run a site or inspect captures. The native result below is consistent with those observations. It distinguishes missing images from the still-visible names, controls and decoration. Steel and the turn are native controls/extensions, not claims about the lead's captures.

Base 3397e224360298177e785dc3714dd9da75d4db80, tree e96648af9add6f0c81dfc95b65183f0031d4a2ba; local agent/store-dyes-2912, no upstream. Board2889.md 49810 bytes SHA256 1ccd6074c617241ca9039ce516d13d4066d52c4ee1101df35d9a5f10866fe2a9. O1569.rules projection only: 16394 of 87133 paths, all 4419 existing test files. Data set 0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a, 75 manifest entries verified.

Inputs under src/ui/layouts/store/ (bytes and SHA256):

| File | Bytes | SHA256 |
|---|---:|---|
| dyes_item_owned_not_approved_sideways_phone_t150.json | 38814 | a1ab100f6e40e21240978c705e92f7b3bd0498cd5d58dd307dbae3ecc4762474 |
| dyes_item_short_gold_not_approved_sideways_phone_t150.json | 39786 | 45ecc3fa1f0abd41c58fbd8dc2a40b0fc62d9a0644fd54c11b6fd858da928ff9 |
| preview_turned_sideways_phone_t150.json | 34050 | 6a48193972e34de821337333ea326149bc61c086d7d18694bf2cb274d5dbf7af |

New tests/ui/store-dyes-2912.test.ts: 7203 bytes SHA256 35fecefa4a65c35f8c35702e22cb3e9dee07d0d76a1a85c34a7e2d8a24e0fcbc, blob 0a34121918cf0123e33afda5296fe1c0bb287042. Reconstructed in-memory new-file diff, not staged Git evidence: 7591 bytes SHA256 0c32e73724f6d5ce7be0cc5151b21b9bbf665cec6496f3f97b66937a0245f908.

One stock Vitest run, unchanged runtime. Command shape (absolute report and reporter paths abbreviated):

    timeout -k 5 380 nice -n 10 /usr/local/bin/node node_modules/.bin/vitest run tests/ui/store-dyes-2912.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json=<private>/native.json --reporter=<repo>/tools/lib/as-marked-reporter.mjs

Fresh in-memory account, menu.store.tab_dyes, first choice or explicit Steel press. Like tests/ui/binders/column-banner.test.ts:116–130,297–337, use real carried siblings, roomUnderBanner, bind, compose for reach, compose at that scroll. Reference window 2556 × 1179. The two banner conditions are separately constructed, not live cross-tab events.

| Banner | Pick | Row/name/input | Turn | Tile child | Front | Different turned view |
|---|---|---|---|---|---|---|
| none | dye_default / Original Colours | pass | pass | fail | fail | fail |
| none | dye_steel / Steel dye | pass | pass | fail | fail | fail |
| other_tab | dye_default / Original Colours | pass | pass | fail | fail | fail |
| other_tab | dye_steel / Steel dye | pass | pass | fail | fail | fail |

Exit 1. One file, five failed suite nodes including root; 20 tests, 8 passed, 12 failed, none pending, todo, marked or snapshotted. All failures are length assertions against empty candidate arrays (lines 116,119,123). No unrelated failure. The controls check ordered IDs, unique selected row, name_id and visible text in both regions, child containment, scroll reach, row hit height and press, live arrows/tab, and takeover control/banner only under trouble. Right from 0 gives 45, requests the actual turned sibling and keeps selection; left returns the view to 0. No assertion of a repainted return frame.

The detector requires a positive-area contained rect with positive alpha, art address, darken below 1, wholly inside any item clip; it excludes assets/pictures/knight.webp. The turned address must not occur in the front set. A plate, text, rim or path in a layout is not an image. This does not test decoding, z-order, visible pixels, partial clips, vector drawings, reused textures with distinct materials, or the identity of an arbitrary qualifying image. Different addresses alone would not prove a correct turn. No inference to every screen or shape.

## Where the picture is lost

Raw Store scope: 362 layouts (90 computer, 90 iPad, 90 sideways phone, 92 upright phone). The 48 Dyes forms carry 24 rows each: 1152 tile pictures, 1104 explicit dye paths and 48 knight aliases for Original Colours. Top-level previews: 36 dye_azure_and_gold, 11 dye_galaxy, one absent. The achievement-locked sideways phone t150 file explicitly gives up the figure below 48 pt (CURE, line 6); keep the name, reason and stock picture there. This is not the tested owned/short-gold failure.

- src/ui/binders/store.ts:332–368 dresses tiles and updates the selected name and preview. The two front files start with Azure and Gold. At bind the default tile still says art/cache/knight.webp but the preview says art/cache/dye_default.webp; Steel gets art/cache/dye_steel.webp in both. The stable identity is the row ID, not a filename or translated label.
- First missing front seam: src/ui/item-art.ts:22,111–117 has no dye item or mutation route; src/ui/menu-pictures.ts:108–111,150–158 does not admit these Store places. Even the knight alias is not a Loadout placement. src/ui/compose.ts:1748–1766 therefore has no laid art: a nested child gets a dark plate; the top-level picture gets no image. src/ui/paint.ts:2148,2193 cannot request a texture via this path without an art instruction. This is upstream of loading.
- Turn seam: src/ui/binders/g2/turn.ts:44–63 swaps any nonzero front with the sibling's stand when available. All 12 preview_turned layouts select armour_tourney_champion, with PLACEHOLDER TURNED, not eight painted directions. At sideways t150 it is a translucent purple box with TURNED text at [172.5,140,122.5,74] on a 349-wide card. The two dye cards are 293 wide; owned and short-gold front boxes are [141.5,140,127.5,87.5] and [160.5,140,90.5,62]. Do not transplant the armour geometry as the dye's pose.
- public/assets/pictures/ holds pack.json, knight.webp and land1.webp (picture.knight and picture.LA1), no dye series. assets-src/pictures/recipe.json and assets-src/rider/plinth/plinth.json describe knight-plinth.png, 710 × 501, halt-1, right-facing, cape hanging, one ellipse, SHA256 b9c9bcc033380b8408b31a43585ca8b0a06eda01370ed18bff39f0984066fbe0. The hoof-shade variant, separate left side and remaining stops are not that pack. assets-src/rider/plinth/owed.json documents those debts and why mirroring swaps the lance hand. Planning references are not packed layers. Preserve tests/ui/menu-pictures.test.ts:211 and the narrow placement policy.

## Proposed Phase 2 stand-in, not implemented

Keep this local to Store Dyes. Minimal production proposal: src/ui/binders/store.ts and one new src/ui/binders/g2/store-dye-stand.ts; separate new binder tests owned by QA. Use the existing child walk (src/ui/compose.ts:1960–1961), not a fabricated Art address or global registry change.

1. Carry the worn armour ID through Store viewOf from account.look via kindOf, as in src/ui/binders/outfitter.ts:318–320. StoreView currently omits it. Refresh from account, not the last browsed armour. Check the shared Kept type and callers with the account owner if narrowing prevents this. Do not write saves or equip on preview. Bind each dressed stock picture by idOn at a consistent reference angle, and the selected figure by pickedOf plus turnOf. Keep the front's room-adjusted box before showTurn; on the Dyes branch only, use that local footprint for the turned content, removing the purple fill, stroke and words. Preserve sibling lookup, restore-on-zero, no-slot behaviour and other tabs.
2. Generate bounded, noninteractive local shape children: stable silhouette, plume, pose, light, horse and cloth; separate plate, edge and patterned material regions. Use the equipped armour's own base and trim for Original Colours; Steel changes plate and edging to silver. Map every ID in src/data/tables.json store/Dyes (2092–2115) to explicit treatments checked against Look and Picture, not a tint over the whole sprite. No invented fallback for unknown armour. kit/04-LOOK.md:73–75,113 and game-plan/GAME-PLAN-catalogue.md:58–85 distinguish references from items. Three prize pairs each need a crimson-default and matching-cloak comparison, not duplicate stock; comparison placement/approval belongs with UI/art. A single base silhouette is only a partial prototype until the armour variants are covered.
3. game-plan/SCREENS-menus.md:565 and GAME-PLAN-settings.md:105,249,295 require comparable materials and both stepped and smooth turns. Use existing g2/turn.ts and src/app/inputs/plinth-turn.ts angles, not a boolean. Proposed positive order from owed.json: right profile, front-right, head-on, front-left, left profile, rear-left, back, rear-right; confirm arrow convention with G2. Project local parts with continuous yaw and depth ordering between stops, maintaining handedness. Retain 45-degree steps, directional snaps from fractional angles, 90 degrees/s holds, reduced motion, wrap and retained turn through picks/tabs. No new input loop.
4. QA separately checks actual composed material regions and occlusion, all 24 IDs, worn armour changes, locked/owned/short/buy, eight stops both ways, fractional motion, wrap, banner clips and the deliberate omission. Check rendered samples with the lead. Keep the picture diagnostic red and separate for a procedural stand-in; do not waive it or count shapes as final images. Final art requires rider/material owner assets, sheets/pack and kit owner rows, then scoped placement/loading and QA by their owners. No new art, schema, input, pack or production edit in this investigation.

## Evidence and guard record

Native outputs, bytes and SHA256:

| Record | Bytes | SHA256 |
|---|---:|---|
| native.json | 19190 | 26a76d136a2d8f3e335190a120715897491baf6f12e996b1f444bbe15f078938 |
| native.json.as-marked.json | 21 | 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1 |
| verbatim JSON string pair | 19959 | 0a5616dc1a1ba0a6512fb36d9dbfd9b43876a122868641f18351348a1e8c7c1a |
| Y2912-pair.gz | 1346 | e7453017e93c1b483d7a9cabf98ebb654a2c173da8e233d9f47dc8e2fb38cca1 |
| stdout | 2970 | 5b52425c495611d00e353ec4d27656efaad2b20f52eb1980190659bcb36ee3ba |
| stderr | 4442 | b64b49b32f1009438ff42a6e82a4f3246d80a710d9dfed881b16b461a7f27e57 |

Private 077 umask, isolated paths. Node 20.20.2, npm 10.8.2, stock ci ignoring scripts; Vitest 5.1.2 engine warning retained, not a supported-engine claim. 98 lock packages, 54 installed archives verified against SRI, 5480 files / 209057216 bytes plus hidden lock and seven bin links. Git index, projection, tracked bytes and identities, dependencies and cache checked at boundaries. The test alone was untracked at run time. No build, browser, live save, runtime hook, staging or waiver.

Through the native stage: 119 direct zero exits, sole expected direct 1 from the test command, 167 adopted zero. Session/PID birth tracking, subreaper observation before reap through ECHILD, quiet checks and final sample. Maximum observed gap below 0.269 s; minima above 16862/3978/5879 MiB disk/shm/effective RAM, PID spare 27948. Native stage 16.012 s, charge 1511641088 bytes including reserve, no distress or unresolved children. Isolated Vitest results cache and tag, empty temporary cache directory; secret token metadata only, no content inspection. Post-run inspection and this report did not repeat the suite.
