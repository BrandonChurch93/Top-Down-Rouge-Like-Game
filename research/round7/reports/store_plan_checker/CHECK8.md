# CHECK8: the pack pages (`PACKS.md` new, `STORES.md` reopened)

By store_plan_checker for Project Planner. Written Dec 1, 2026, 5:37 PM MT (clock read). Asked by the lead's mail of 5:01 PM MT.

## The copies checked

| File | md5 | Lines |
|---|---|---|
| `STORES.md` | `e624700aefa24e57d060e7ae8066b501` | 946 |
| `PACKS.md` | `a60039b1c2594666fc80d888216d7832` | 441 |
| `edits.json` | `9248fe0e99374089935228f1fce86ea6` | 27 edits |

MEASURED by me (md5sum and wc on the writer's files at 5:37 PM MT; my copy is `snap12/`). The writer changed the files twice while I read (5:32 and 5:35 PM MT). I read the first copy whole, then each change by diff.

## Ugly parts first

1. An UNKNOWN is flattened. `STORES.md` line 157 says of the Xcode proof `It needs no account`. The page quoted says only that App Store Connect need not be set up. The researcher's row B5-07 is UNKNOWN: what account Xcode itself needs to put a build on a phone. `STORES.md` line 402 itself says an Apple Account without paying. `PACKS.md` line 82 says `No store account on Apple's side`, which reads the same way. B5-07 is the only one of the researcher's 15 UNKNOWN rows that is not kept (MEASURED by me, by script over `claims_used.tsv` and by reading). Mend: no paid account and nothing in App Store Connect; what Xcode asks to put a build on his phone is in section 8.
2. A second UNKNOWN is leaned on. `PACKS.md` line 109 says a tap on a row in Vampire Survivors `goes straight to the phone store's sheet` (STATED, Prima Games). The page says only that on entering the DLC Store `you will be met with your Store dialogue`. The reader's row V3.3 is UNKNOWN: any confirm step of the game's own. The reader's V3.2 has one capture with no panel between. The same line says a player took `a pack` by an accidental tap; the reader says a free pack.
3. Pages I could not open, two tries each or more:
   - California's AB 2426 (403 direct; the fetch tool refused; a second official address refused too). The four quoted passages of `PACKS.md` line 386 are not checked by me. The writer labels them read by him.
   - TouchArcade (503). Its claim, the restart after a purchase, also stands on Prima Games, which I opened and which says it.
   - GameLootDB (500), on Dead Cells' restore.
   - All 15 Reddit pages. The files label these as the reader's words or captures.

## Small

4. `PACKS.md` section 11 table, column `cordova-plugin-purchase`: its two UNKNOWN cells (pending and Ask to Buy; privacy forms) link the Capgo README, not cordova's.
5. `PACKS.md` line 166 names only Google as open for state 10. The iPhone point (Apple's list drops a refund, the Capgo README asks for a server check) stands only in sections 11 and 15, though section 15 points to section 6. To the writer's question: no, not plainly enough in section 6.
6. `PACKS.md` line 188: the sentence is on Apple's page. FOUND by me: `Your app must also include a restore mechanism for any restorable Apple In‑App Purchases, per App Review Guideline 3.1.1`. The page writes In‑App with a non-breaking hyphen. `STORES.md` line 762 says `restore button`; the page says mechanism.
7. `STORES.md` line 372 names `CAPBridgeViewController.swift` as a second proof that `hide` hides the home indicator. That file holds no such line. The line is an extension inside `SystemBars.swift`, the first file named. The claim stands.
8. `PACKS.md` line 171, `the game does the stricter of the two on both phones`, is the writer's own rule. It is in no ruling and is not marked as his.
9. `PACKS.md` line 90 writes `DLC STORE`; the wiki writes DLC Store.

## What holds

- Rulings. `PACKS.md` follows P2C-184 (a) to (o), P2C-185, P2C-187 and P2C-189 (a) to (g). The twelve states match (f). The seventeen keys match (l) word for word but `menu.settings.restore`, which is in capitals by P2C-187 (a) (MEASURED by script). The plugin order of (k) stands with both sets of reasons and its three UNKNOWNs. The four differences from Vampire Survivors are said as such. `STORES.md` section 15 holds the four points of (n).
- Pages. 93 quoted passages of three words or more: 82 found on the page I fetched today (75 as written, 7 after spacing or code marks were evened, read by eye), 7 are the game's own strings, 4 are AB 2426. Facts read by me on the pages: Apple's product fields (id, name 2 to 30, description 45, reference name 64, notes 4000, up to 10,000 products); Google's (id, title 55, description 200, icon 512 by 512, 1,000 products, licence tester); Family Sharing; the three npm counts; Capacitor 9.0.0 on Nov 30, 2026; Capgo's iOS 16; billing library 9.1.0; 24 hours for Ask to Buy.
- The screen's edges (`STORES.md` section 8). Every quoted passage is on its page. iOS 11.0, the 200 dp limit on Android's View page and the three source files hold what is said (but point 7). I did not see the lead's mail of 5:12 PM MT that the block names.
- His words. 13 quoted strings in each file; all are his (MEASURED by script against the two files of his words). Message 54 stands whole at `STORES.md` lines 29 and 744 and `PACKS.md` line 18. No limit of time, money or count is laid on him.
- Form. No em dash, no forbidden word, no machine path in either file or in an edit's new words. The one exclamation mark is inside his quoted words. `check_edits.py`: 27 edits over 11 files, exit 0.

## Not checked

- The layouts, the rows and the other writers' files.
- The `STORES.md` section 11 rows `PRIVACY CHOICES` and `REPORT AN AD` rest on the lead's mail of 5:33 PM MT, which I did not see. They are marked as the file's proposal.
- Nothing was tried on a phone or in a build.
