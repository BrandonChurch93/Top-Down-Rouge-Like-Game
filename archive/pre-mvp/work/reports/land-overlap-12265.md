# R119: one retry for an overlapping landing

At cd6e0444, RIDE, Escape, then RIDE again before the first land list answered joined the load but not its retry. A single 503 produced three list requests instead of two. Even two successful replies could refuse the second ride when the older one came first. After refusal, a late failure could evict a fresh landing through either TRY AGAIN or BACK then RIDE.

WorldBoot now shares the retry decision by the exact entry promise, following it through the retry. An obsolete answer cannot drop a newer entry or report success after a switch. Each press keeps its own wait for layouts and pictures and its own hold against end. No page, renderer, data or replay change.

The same nine Node cases went from five passes and four assertion failures to nine passes. Plan and type checks passed. Five serial stock groups passed 9 + 34 + 62 + 9 + 43 = 157 cases in 17 files, none marked or skipped. The regression uses the real core and pack loader with controlled HTTP and decoder replies, not a browser. To undo the fix, restore src/app/world.ts from cd6e0444.
