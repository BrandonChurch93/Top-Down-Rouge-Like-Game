# READING: what store_plan_writer read, could not write, and found (Dec 1, 2026, Mountain Time)

Files beside this one: `STORES.md` (the new plan file), `edits.json` (24 edits, ST-001 to ST-024, check exit 0), `claims_used.tsv` (423 lines, one for every claim in `STORES.md` by section). `work/` holds the source with its claim marks, my own page reads (`mine.py`) and the build script; it is not a deliverable.

How claims are marked in `STORES.md`: "STATED, read by me" means I opened the page on Dec 1, 2026. "STATED" alone means the claim, its link and the page's own words come from a research file's `claims.tsv` of the same day and I did not open the page again; `claims_used.tsv` names the researcher and the row.

## After the lead's mail of 11:58 AM MT (P2C-142, "Corrections 1")

`STORES.md` and `edits.json` were written again by its nine points:

- (a) Section 1 says the two lines (`PLAN.md` line 101 at the top of the repo, `game-plan/README.md` line 130) left the store release open and that his words settle it. ST-001, ST-003 and ST-004 already edit them that way.
- (b) Section 4 has the paragraph on why a seam is not a hidden or dormant feature, and the one sentence for the notes for review of 1.0. I read [Apple, App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) again for this: the guideline with the words "hidden, dormant, or undocumented features" is numbered 2.5.19 on the page, as the ruling says. Nothing to correct. The read came back from the tool's cache of today's page, dated October 16, 2026.
- (c) Section 8 gives the ground for the Mac in Apple's own words.
- (d) Section 7 gives the three state dates, Apple's and Google's words, and sets the lawyer question before version 1.0 is sent. Section 15 words the question to Brandon so.
- (e) Section 11 labels "Survivor.io shows both": HIS (message 52), STATED by players only, MEASURED by nobody.
- (f) No time of the pack proposal is given in `STORES.md` beyond "Dec 1, 2026", so nothing changed.
- (g) Section 13 has the list "For the pack brainstorm". ST-023 and ST-024 now say only that `BUY` and Refund speak of gold.
- (h) Section 9: store pictures at 1290 by 2796 px, real runs on a 430 by 932 pt window; 1179 by 2556 px stays the layout's size. Section 6 already had D-U-N-S at 30 business days with Apple's 5 beside it, and Idaho as read.
- (i) Sections 4, 5, 12 and 16 point to the window rule as P2C-141, row LR515, not yet ruled when written. No number of mine rests on it except the 430 by 932 pt window, which is the lead's.

Points 1 to 4 of (c) below were mailed early and are now taken by P2C-142 (h); they stay here as the record.

## (a) What I could not write, and why

- The listing's own texts (subtitle, short description, full description, keywords). Section 9 gives each field with its limit, not the words. Words for a store page are his to see first, and no ruling point gives them.
- Idaho: the fee and due date of the yearly report, the price of the faster service, and whether a registered agent's street address is shown in the state's public search. None is on the two state pages I opened ([Idaho Secretary of State, Business Forms](https://sos.idaho.gov/business-forms/), [Idaho Secretary of State, Frequently Asked Questions For Business](https://sos.idaho.gov/business-resources/business-faq/)). A search excerpt of a filed 2024 form on the state's SOSBiz site read "Annual Report: No filing fee if received by the due date."; I did not open that form, so it is not in `STORES.md`.
- The price of the faster D-U-N-S service: [Dun & Bradstreet, Get a D-U-N-S Number](https://www.dnb.com/en-us/smb/duns/get-a-duns.html) says only "a small fee".
- What a company means for his taxes. Not a store question, and one for a tax professional.
- Google Play's list of categories, its exact rating questions, and its name for a product bought once. Not in the research files and not on the pages I opened.
- A crash line for the App Store. Google publishes one; I found none of Apple's. The App Store line in section 10 is a PROPOSAL, marked so.
- Apple's rule that an app may no longer refuse a resize. I did not open Apple's technical note; the claim is the researcher's (`apple_store_researcher` P01, P02). Apple's April 2027 page, which I did open, states only the tools and the lowest iOS.
- The store pictures of S23. They are named as steps; making them is not this task.
- His words of Nov 27, 2026 on reference photos are quoted from `RULING-STORES.md` S23. They are not in `BRANDON-STORES-WORDS.md`, so I could not check them against that file.
- No page was blocked. Apple's screenshot page first came back from a cache without the iPhone Duo lines; a fresh read showed them.

## (b) Where two research files disagree, and which page I opened

| Disagreement | Page opened | Settled as |
|---|---|---|
| D-U-N-S wait: `apple_store_researcher` J08 (up to 5 business days, then 2) against `google_play_researcher` A06 (up to 30 days) | [Dun & Bradstreet, Get a D-U-N-S Number](https://www.dnb.com/en-us/smb/duns/get-a-duns.html) and [Apple, D-U-N-S Number](https://developer.apple.com/support/D-U-N-S/) | Both are true to their pages. D&B issues the number and says "up to 30 business days". The plan counts on 30 business days |
| iPhone screenshot size: `apple_store_researcher` S02 ("Our upright phone layout matches 1179 x 2556") against the same page's table | [Apple, Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications) | 1179 by 2556 is accepted, not required. Required is the 6.9 inch set or the 6.5 inch set. See (c) 1 |
| Google phone screenshots: `google_play_researcher` L04 (2 to 8) against L06's page ("the standard 1 phone screenshot") | [Google, Add preview assets](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en) and [Android Developers, large screens and foldables for games](https://developer.android.com/blog/posts/elevating-game-quality-foldables-large-screens-google-play) | The two Google pages disagree with each other. The help page is the form's own rule: 2 to 8, and three of real play for a game |
| Folding iPhone deadline: `apple_store_researcher` D02 against D03 | [Apple, Prepare and submit your apps for iPhone Duo](https://developer.apple.com/news/?id=kkphp5qo) and the screenshot page | The news page says every submission from April 2027; the screenshot page says apps using the iOS 27.1 tools. The plan takes the wider one |
| Google bundle size: `google_play_researcher` B02 (500 MB base) against B03 (200 MB) | not opened | The plan's own line of 200 MB is under both |
| Google Play Games on PC by default: `google_play_researcher` L09 against L10 | not opened | The plan removes the form factor in the Console and checks on the day |
| ElevenLabs free plan and commercial use: `rights_and_name_researcher` EL20 (two ElevenLabs pages disagree) | not opened | The plan takes the stricter page: paid plan only |
| The order of the FALLEN prompt: `ads_and_purchases_researcher` (one button at a time) against S10 and S11 | none needed | The ruling governs: both ways shown together |

## (c) Every point of the ruling that a page contradicts

1. S21 names iPhone captures at 1179 by 2556 px. Apple's page: that is the 6.3 inch size, "scaled screenshots for 6.5\" displays are used" when it is absent, and the 6.5 inch set is "Required if app runs on iPhone and screenshots for 6.9\" display aren't provided". So 1179 by 2556 alone does not fill the required slot. `STORES.md` section 9 proposes 1290 by 2796 px. The page was not bent; the ruling's size is kept beside it.
2. S18 says Android from August 2027 no longer lets a game refuse a resize. Google's post, read by me: a game must "cleanly letterbox or pillarbox in-engine when rotated to an unsupported orientation, and preserve state and touch alignment across folding, unfolding, rotation, and multi-window resizing". So a game may still decline a direction; what it may not do is lose the run. Section 12 says it that way.
3. S18 says Apple from April 2027. Apple's April 2027 page states only the iOS 27 tools and iOS 15. The resize rule is tied to the iOS 27 tools in a technical note I did not open (researcher P01). The date follows from the tools, not from a sentence about resizing.
4. S14 says a company "costs a registration and some days". D&B's page: the D-U-N-S number alone can take "up to 30 business days", about six weeks, and Apple's time to verify a company is UNKNOWN. Section 6 says weeks.
5. S14 says a game that earns from ads "makes him a trader". Google's page words it by purpose ("acting for purposes relating to their trade, business, craft or profession"), and the research line says ads count towards it. Section 6 keeps the softer words and sends the question to a lawyer.
6. S5 says a port to a game engine "is what both baselines did". The research states it for Vampire Survivors only; Survivor.io's engine is UNKNOWN (`store_route_researcher` SR36). Section 5 says so.
7. S6 names `menu.settings.save_browser` as a string. In v0 it is not a row of `GAME-PLAN-text.md`; it is named only in `GAME-PLAN-settings.md` line 65. This is the plan against the ruling, not a page.

## (d) The S23 lines and what I did with each

| v0 line | What I did | Id |
|---|---|---|
| `PLAN.md` 90 to 101 | Edit: line 92 (stage 2, his words, the new file), line 97 (the three answers to a fail, the seams), line 101 (no longer open) | ST-001, ST-002, ST-003 |
| `README.md` 130 | Edit: the store release leaves the open list | ST-004 |
| `README.md` 67 (not on the list) | Edit: `STORES.md` added to the table of files | ST-005 |
| `README.md` 42 | Pointer | ST-006 |
| `SPINE.md` 44 | Pointer | ST-007 |
| `GAME-PLAN-systems.md` 17, 57 | Pointer | ST-008, ST-009 |
| `GAME-PLAN-systems.md` 72 | Nothing: true of the showcase; the seam is said once at 115 | |
| `GAME-PLAN-systems.md` 112 to 115 | Edit after 115: one rise routine, `extra_try_used`, pointer | ST-010 |
| `GAME-PLAN-systems.md` 561 | Nothing: the showcase's screen list does not change | |
| `GAME-PLAN-systems.md` 599 (not on the list) | Pointer: where the app's save lives | ST-012 |
| `GAME-PLAN-systems.md` 749 (D41) | Note | ST-011 |
| `SCREENS-menus.md` 485 | Nothing: the Store screen sells for gold only; no pack is designed | |
| `GAME-PLAN-exact-rules.md` 93 (G1) | Nothing: true of the showcase | |
| `GAME-PLAN-exact-rules.md` 95 (G2) | Edit: one routine that takes its source | ST-013 |
| `GAME-PLAN-exact-rules.md` 119 (H1, not on the list) | Edit: `extra_try_used` in the run save; the save doorway | ST-014, ST-015 |
| `GAME-PLAN-exact-rules.md` 121, 125 | Nothing: checkpoints and resume already cover the prompt; the field rides in the run save | |
| `GAME-PLAN-exact-rules.md` 149 | Pointer: Android's Back on Title in the store build | ST-016 |
| `GAME-PLAN-exact-rules.md` 168 | Nothing: Back does nothing on the prompt in both builds (S10) | |
| `GAME-PLAN-exact-rules.md` 193 (I6, not on the list) | Edit: the lost graphics context | ST-017 |
| `SCREENS-run.md` 1077 to 1105 | Pointer after 1105 only. Lines 1077, 1090 and 1103 are held by another writer: see (e) | ST-018 |
| `SCREENS-run.md` 1226 | Nothing: the showcase's picture list does not change; the store pictures are steps in `STORES.md` | |
| `GAME-PLAN-text.md` 250 | Nothing: `Revives left` counts bought charges only, as S13 wants | |
| `GAME-PLAN-text.md` 264 to 267 | Nothing: the showcase's words do not change; 265 to 267 are held by another writer: see (e) | |
| `GAME-PLAN-text.md` 269 | Pointer in the note column | ST-019 |
| `GAME-PLAN-text.md` 371 | Nothing by me: held by another writer: see (e) | |
| `GAME-PLAN-settings.md` 61 to 71 | Pointer under the heading at 61 | ST-020 |
| `GAME-PLAN-settings.md` 287 | Nothing by me: held by another writer: see (e) | |
| `GAME-PLAN-catalogue.md` 168 | Edit: a rise by an ad counts as a use | ST-021 |
| `BALANCE.md` 117 | Edit: the extra try is left out of every number | ST-022 |
| `BALANCE.md` 299 to 301 (crowd caps) | Nothing: not mine; waits for the window rule | |
| `LEAD-RULINGS.md` LR5, LR61 | Notes that say only that nothing in 1.0 and 1.1 takes real money (P2C-142 g) | ST-023, ST-024 |

## (e) Overlaps with the other writers' edits

Checked by script against the twenty files `dk_decisions/round7/*/close/edits.json`: each of my `old` spans against every other `old` span in the same v0 file, same line included, and each of my `old` strings against every other `new`. Result for my 24 edits: no overlap, and no shared line.

Lines of the S23 list that another writer already edits. I wrote no edit over them. Words I propose if the lead wants the store pointer merged into their line:

| v0 line | Held by | Proposed merged words |
|---|---|---|
| `SCREENS-run.md` 1077 to 1078, Screen 23 heading | results_layout_writer LR499-03 | None needed: my pointer stands at the end of the section (ST-018) |
| `SCREENS-run.md` 1090, the buttons | results_layout_writer LR499-10 (`RISE AGAIN`, `FALL` in capitals) | Their line, then: "Store build from version 1.1: a third button for the ad way may stand between them (`STORES.md` section 11)." |
| `SCREENS-run.md` 1103, iPad | results_layout_writer LR499-11 | None needed |
| `GAME-PLAN-text.md` 265 to 267, `run.revive.*` | text_tools_builder TX-039, TX-040, TX-041 | None needed: the new keys of the ad way live in `STORES.md` section 11, which already uses their capitals |
| `GAME-PLAN-text.md` 371, `menu.save.other_tab` | text_tools_builder TX-049 | Their row, with this added to its note: "Showcase wording; not shown in the store build (`STORES.md` section 16)." |
| `GAME-PLAN-settings.md` 287, Revive prompt controls | text_tools_builder TX-097 | None needed |

## (f) Every UNKNOWN left in `STORES.md`

- Whether the game holds 60 pictures a second on a phone. Nothing of it has run on one (sections 2 and 5).
- His employer's rule on side projects made with company tools (sections 2 and 7).
- Whose ElevenLabs account made the sounds, and on which plan (sections 2 and 7).
- Which ElevenLabs services are in beta today (section 7).
- Whether the showcase film may carry ElevenLabs music: the Music Terms do not define "film" (section 7).
- Whether an ElevenLabs plan for individual use fits a company that publishes (section 7).
- Which phones he owns; whether he has a Mac that runs macOS Tahoe 26.6; which Slack channel approves the film (sections 5, 8, 15).
- How long Apple takes to verify a company (sections 2 and 6).
- How long TestFlight's first review takes (sections 8 and 10).
- Whether a company account on Google Play is free of the 12 tester rule (section 6).
- The price of the faster D-U-N-S service (section 6).
- The price of Idaho's faster service; the fee and due date of Idaho's yearly report; whether Idaho shows a registered agent's street address in public; the price of a hired agent (section 6).
- The price of a lawyer and of a Mac: not looked for (section 2).
- How long the employer's answer and the film's approval take (section 3).
- Whether the name is free on the App Store before the app record exists; the EU trademark register (section 7).
- What the state age laws of Texas, Utah and Louisiana ask of a free game for 13 and up, with or without one chosen ad (section 7).
- What Refund does once packs exist, and whether `BUY` stays the Store's word: unruled on purpose, on the list for the pack brainstorm (section 13).
- What tablets and folding phones do when turned or resized: row LR515, not ruled when this was written (section 12).
- Where Apple wants open-source notices shown (section 7).
- A way to build and sign for iPhone with no Mac (sections 2 and 8).
- How long a Google Play test build lasts (section 8).
- Google Play's category list and its exact rating questions (section 9).
- A published crash line on the App Store (section 10).
- Whether the ad network's review can finish before any ad code is in the published app (section 10).
- Whether Apple's reviewer tests with the network off (section 10).
- Whether ads serve when Apple's tracking prompt is never shown (section 11).
- By how much income per ad is lower without personal ads (section 11).
- Which US states the restricted ad setting covers (section 11).
- Google's name for a product bought once and kept (section 13).
- Whether income from an ad network needs any Apple agreement (section 13).
- Whether the phones' backups carry the save in practice: STATED by the pages, not yet MEASURED (section 12).
