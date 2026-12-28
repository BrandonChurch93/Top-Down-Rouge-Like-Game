# PC100: exact bounds for the first deal

Base 2b39f16f5b47331ab54cb09f539e795a1fb0607c. At 992 by 558 the limiting width came back as 992.0000000000001. Subtracting it from the window rejected even an exact fit. The same happened with one extra pixel of height.

Only roundingGutter changes in production. For a zero-inset DPR1 computer let E be safe width times reference height minus safe height times reference width. A positive E divided by reference height is unused width; a negative E negated and divided by reference width is unused height. Compare before division, without rounding or slack. The scale limits, ordinary opening conditions, gear clearance, rim checks and input targets stay as before.

## Earned cases

Added cases first to pc-first-fit-11571, keeping every prior assertion. On seed 20261215 at eligible rest G825/T804, 992x558, 992x559, 1000x563 and 1291x726 alone failed: six New labels, no gear slots, no starter or pip. The same test bytes after the change gave three labels, twelve pinned slots, Greatsword and one filled pip, with both lessons and unchanged targets. The added exclusions 992x560, 999x563 and 986x554 matched stock on both runs.

Independent arithmetic over integer widths 1 to 3840 and heights 1 to 2160 used min(9W,16H) as the scaled span in common units. Of 8,294,400 pairs, 1,560 qualify at half scale to below one with at most one unused pixel. The old predicate missed 26 including 962x542; the new missed none. Neither admitted an outside pair. This checks geometry, not earned hands at every size.

## Private checks

Node 20.20.2, locked install, serial stock Vitest, no marked, skipped, todo or timed-out cases. Native result JSON SHA256:

- RED 18 passed, 4 failed: 78224909e16b2c97c9591845d71299084d641804572c5ae0535b4ee3fdc6e697
- GREEN 22 passed: 8c60dcddbc01ff671b48b2ba8c503cc68c46c51958fcbbd7dd01bab680235f48
- pc-first-gear-9680 and pc-live-new-9681, 4 and 5 passed: 607962264637770f17ebed05983e9b439f9a3ed8132a6f48da5a2b971748774c
- hand-wide-earned-detail, 83 passed: bce0ea7b8f8a9be88d3b4867ed2e11778bc7d85311c4feee29707c52bb32f83c

Plan-values check and TypeScript noEmit singleThreaded passed. No full suite, browser or production build. Presentation only: an existing ride meeting the same conditions can show the corrected deal. No save, replay or simulation format change or migration. No separate save or replay round trip at the added sizes.
