# Tablet Reroll: reading the lesson between submissions

On b6e5adfdf600f977aff3145f5ef6b668ae2e20e9 the first-card lesson moved after a short cancellation only in the sampled run. The same gesture without the extra reads kept its lane. The fix keeps the cancellation evidence through a successful layout lookup. It does not suppress the lookup.

## Reproduction

Each case opens a new in-memory save and uses the app loop, Settings → Display → 150% → Back → Ride. The window is 1024 × 768, scale 1, coarse touch only. The test supplies the DOM, stage boundary, synthetic events and animation callbacks, not a hand or game state. It runs 16.667 ms callbacks to G620, then scales the interval by [0.9, 1, 1.1] indexed by picture number modulo three. Picture numbers align consecutive submissions to the original observation, not wall time.

The first eligible rest is p739/G642. The comparison is to p740/G644, not a prescribed side of the title. The three offers are Knight Lance, Blight Curse and Troll’s Heart, with three New labels and a fourth in the open right pane. Primary touch 9 goes down at the live Reroll centre (386, 695.25), then p741/G644 and p742/G645 are submitted. Pointer cancellation, lost capture and touch cancellation follow at p742 without an up or click. Event stamps are 40532.2 and 41138.2 ms; they do not advance the game. The next 40 submissions span p743/G647 to p782/G686. World time stays at T621.

The control observes submitted content and core records without the extra lookup sequence. The second case calls game.state(), core.ui(), game.screen(), game.laid(), game.layout(), core.store.textSizePct(), game.shownTexts(), game.capsShown(), in order after each submission from p690 through p782 and once more immediately after cancellation at p742 before advancing. That last sample adds no submission. The older 12446 short-press case starts at G674 and lacks these reads. The pair tests the whole sequence, not each getter independently.

| Run | Held frames in a different lane | After cancellation in a different lane |
| --- | ---: | ---: |
| Base, control | 0/2 | 0/40 |
| Base, sampled | 0/2 | 40/40 |
| Candidate, control | 0/2 | 0/40 |
| Candidate, sampled | 0/2 | 0/40 |

The first base divergence at p743 changed only indices 127–130 in the item comparison (kind, rectangle and text or part): plate, two studs and lesson text. The plate went from (690, 117.25, 286, 108) beside the title to (306.5, 209, 411, 48) below it. Both candidate runs retained the original lane throughout. This is a lane and readability assertion, not pixel equality. The pane, offers, badges, 12 slots, gear, awards, recorded picks and rerolls, charges and lesson credit stayed as armed. No long-press help or charges lesson appeared.

## Why this works

In game.ts, capsShown refreshes composition. A plan can run without presentation, including on a cache hit. Previously hand-bay-route.ts consumed cancelled on plan entry. A lookup could install a return that was not yet displayed, leaving the paint lookup without the cancellation or a displayed return. Now decline clears it instead. Presentation, leaving and a fresh down still clear it. Only an accepted quiet return renews the evidence. Its exact live frame and page, display, visit, visibility and pointer checks remain in force, as do the pre-render and post-render checks. A lookup grants neither a pick nor credit.

## Checks and limits

The saved base run failed one of two assertions at the case level. The same test file (SHA-256 f5273d1dab597029d9b66a9a56085cf5ba2890c35bd0ebcd2b98417e1b0d4a79) ran unchanged on the candidate. Plan-values check and TypeScript 7.0.2 no-emit single-threaded check passed. One stock Vitest group passed 14/14: tablet-early-cancel-12530 (2), tablet-reroll-tip-12446 (3), tablet-reroll-rest-12446 (1), tablet-slide-ink-12470 (8). No marked, skipped or todo cases.

The two new cases stop before a fresh tap. Separate existing tests cover a 150% first pick and deferred charges teaching, and a 125% paid route with one reroll at G710, one position-zero pick at G732 and rank-one Iron Bulwark on the G733/T622 HUD. These are not a paid follow-up on the exact early-cancel route. No browser, device, full-suite, old-save migration or historical ride replay was run here. The production change touches only the tablet route; no data, save format, ride rules, timing, economy or lesson-credit code changed.
