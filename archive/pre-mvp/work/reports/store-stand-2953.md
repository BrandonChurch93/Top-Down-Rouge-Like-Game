# Store dye stand | Y2953

Base: trial/phase2-2889 at 3397e224360298177e785dc3714dd9da75d4db80.
Y2928 reported 2/8 then 8/8 on its focused cases. Its mounted stock and
turnable preview are shape and colour stand-ins, not final art. We kept
that report and checked the adjacent suites separately.

## Regression and fix

Y2934: 72/73 passed, exit 1. tests/ui/binders/column-banner.test.ts:282
expected an empty faults list. The comparison permits the picture well
to shrink, not its children to change. Storage produced 96 changes:
24 dyes in each sideways_phone file at 100% text for tab_dyes and
dyes_item_{achievement_locked,owned,short_gold}_not_approved.

The 221-high list gives 84 to the storage banner and 8 to its gap.
Packing cannot recover the missing 20. The 149-high row fits at 129;
the picture drops from 71 to 51 and its drawing scale from .71 to .51.
Y2953 reads columnForm before fitting and subtracts row height minus
picture height from that shared room. Both states now paint to 51 at
the same horizontal centre. Tags still exclude space. Only stock on
this shape and scale is capped. Full preview, controls, layouts, saves,
data and replays are unchanged.

## Verification and limits

One Y2953 extension: 82/82 passed, 18 suites, exit 0, no skips, todos,
marked tests or snapshots. Node 20.20.2, Vitest 5.1.2, one worker.
First five paths unchanged from red; last adds the Y2928 eight and a
new earned Galaxy check of equal local children and composed containment
in both wells while the storage banner actually shortens the tile.

- tests/ui/binders/store.test.ts 17
- tests/ui/binders/g2-turn.test.ts 9
- tests/ui/binders/column-banner.test.ts 11
- tests/ui/store-turn-caps.test.ts 5
- tests/app/plinth-turn.test.ts 31
- tests/ui/store-stand-2928.test.ts 9

Stopped on red. A separate verifier also stopped on nonempty stderr.
Offline recovery checked identity, timestamps and digest of the 11362
bytes without repeating red. Both stops and the original cache record
were retained. Only the authorized extension ran after the fix. No
comparison was relaxed. tests/ui/menu-pictures.test.ts still needs the
real site. No full suite, typecheck, build, browser, pixel evidence,
visual judgment, performance claim or final-picture approval here.

## Evidence (bytes and SHA256)

Native outcome and empty as-marked sidecar are paired as two verbatim
strings in compact JSON, then gzip level 9.

    red native 40271 7e9eeab34fb3a979ba78f6daface367c3f8607310ad3e94be5fbd467b8280255
    red pair 42542 b9a09d1f576586d738653823f93cfb0f6087164f1cd2e47a6a1cd67d525eea51
    red gzip 4912 94960b3b5fbe644269ccda32dd18f8910e624a89eade18e288db83a896aa5bff
    green native 42240 d6a1e33c413909b896f9a1fb12e06242d634a8971db5cfa44dd3627bcfc49da9
    green pair 44733 15b4778c7243386c087892cf74a6446e8d6d50431d53fc70c67f493b815a7d18
    green gzip 5184 a28070a07738ce807120556e94c23222b06708680f2c593253b6654f1f10bb3d
    each sidecar 21 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1

Changed from Y2928 (bytes, SHA256, Git blob):

    src/ui/binders/store.ts 33983 066a52991d9808e5cc922fc7a81dc31e11376d7f2cc52ee7fcf00cea7cf9ddac c122f56e6ae906297eb0262396eda0ede4677f1f
    src/ui/binders/g2/store-dye-stand.ts 15258 1e310c233c9f45a31092ee0ff6cd09a97fcf6143e6dc971d73b81a00523818a9 a8c88788b9ae3dc3fc2c431f40db7981f836f8bb
    tests/ui/store-stand-2928.test.ts 10985 58cfa18c1f3a46f1006878c1345ddcdd5a9177fad1e537ed5b8c366bac0687ab bca3caca4e417e2cddf55547255bb67bc12d5de5
