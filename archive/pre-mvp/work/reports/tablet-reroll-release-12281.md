# First-hand tablet Reroll release · 12281

Candidate on trial/phase2-12220 at cd6e04440bc58d2491eb27f455e8f776d8c7b3a1. Only src/app/hand-marginalia.ts changes production code, in openingInk. The frozen 12257 regression is unchanged (SHA256 a0d8217e81def66b0b11c39d51b0377daa6f755f462fec38a1cb276a23028d36). The original witness reported two failures in four: six New labels on the due lift for one submission and on a miss for 15. Advancing lift and cancel were controls. This run did not repeat that baseline.

## Pick and scope

Keep the original first hand's rim labels across a released Reroll, not a predicted replacement. On the mixed 1024×768 touch tablet at 125%, a due picture need not advance the rules. The old contact test requires a held pointer, but release has already cleared it. With op 1 at rest, no previous cards, a quiet touch, the captured Reroll tap and rest, unchanged controls and current offer, that same gate can still draw the old copy. At a later gate with that same offer, retain its owner and drop the unsuccessful departure. A paid swap still needs the existing op 2, outgoing identities, spend and timing proof.

This branch cannot pick a card, spend a charge or grant a lesson. Card departures still require their own row and choice checks. No second-hand, shared layout, hit area, input, simulation, replay or save changes.

## Witness and negatives

Stock 12257 on the candidate passed all four. At gate 655 the due lift submitted rest with no action; the next picture was gate 656, swap step 1. The +0.25 ms lift submitted step 0 at 656. Each recorded exactly one reroll at 655, no pick. Cancel and a miss lifted over a card without an intervening move both stayed at rest, retained their charge and made no pick or reroll. All routes held three visible rim labels, none inside faces, the same card boxes, slots and heading, and unchanged build and lesson credit. The outgoing swap suppressed the first caption. This is submitted composition evidence, not a browser or visual review.

## Verification

PLAN and single-threaded TYPE passed. Serial stock groups: frozen 4, C13 11+3+4, C11 3+5, C12 6+3, N1 3+3. All 45 in 10 files passed normally; zero skipped, todo, marked or failed. The pick controls include independent retaps, guard retries, real first awards and paid replacements. Byte-sorted relative path, space, native fullName, LF: 4386 bytes, SHA256 f0c94a9d869e6c231224651471712c2c15c07cdacc1c8851c31e9daa2920bf64.

## Undo

To withdraw this candidate, reverse just the two openingInk hunks (remove liftedReroll and its gate branch, restore the direct openingContact rest check) and omit the new test and this note. Original source blob 59e5693fc64649ccfcd682bab60c94615bd810bf; candidate c6234a979c4b3818d544ffb9e321c25b40342043. No data migration or other rollback.
