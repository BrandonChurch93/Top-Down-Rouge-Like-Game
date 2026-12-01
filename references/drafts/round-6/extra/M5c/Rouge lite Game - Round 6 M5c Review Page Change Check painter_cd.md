# Independent review-page proposal check

MEASURED 2026-11-30 15:58:48 MST. HEAD 0edb751fa077cf75cf45d4004d671b4319a4fb0c. Read only; did not copy assets or apply the proposal.

Path checks use page-relative assets, independent git hash-object, and HEAD's path/blob inventory. Missing planned destinations are not judged until copied. The TSV lists the exact paths, blob IDs and tile references.

## Input

- page data: passed. MEASURED baseline 9386742 B 1dc0de0ea4771e3b1055137602ff28e1c2e0474d918162f694517fcf05165ce6; proposal 9394924 B dbe1da34a3b3b68e18efdbc8af4624eac4a42744fbdea0835cd55ea07c13dbee. No duplicate keys.

## Data scope

- scope: passed. MEASURED 536 ordinary and 3 tell tile IDs in identical order. Changed: FX11-1, FX11-2, FX11-3, FX11-4, FX11-5, FX12-1, FX12-2, FX12-3, FX12-5, FX12-6, AT183-1, AT184-1. Non-tile data unchanged: True.
- FX11-1: passed. MEASURED captionExtra, faceLines; exactly one appended faceLines rendering of the caption/mark subject.
- FX11-2: passed. MEASURED captionExtra, faceLines; exactly one appended faceLines rendering of the caption/mark subject.
- FX11-3: passed. MEASURED captionExtra, faceLines; exactly one appended faceLines rendering of the caption/mark subject.
- FX11-4: passed. MEASURED captionExtra, faceLines; exactly one appended faceLines rendering of the caption/mark subject.
- FX11-5: passed. MEASURED captionExtra, faceLines; exactly one appended faceLines rendering of the caption/mark subject.
- FX12-1: passed. MEASURED captionExtra, faceLines; exactly one appended faceLines rendering of the caption/mark subject.
- FX12-2: passed. MEASURED captionExtra, faceLines; exactly one appended faceLines rendering of the caption/mark subject.
- FX12-3: passed. MEASURED captionExtra, faceLines; exactly one appended faceLines rendering of the caption/mark subject.
- FX12-5: passed. MEASURED captionExtra, faceLines; exactly one appended faceLines rendering of the caption/mark subject.
- FX12-6: passed. MEASURED captionExtra, faceLines; exactly one appended faceLines rendering of the caption/mark subject.
- AT183-1: passed. MEASURED before, captionExtra, extra, faceLines; exactly one appended faceLines rendering of the caption/mark subject. before.pick.label added (round, code, image unchanged); extra[0, 1, 2] code, image, name replaced, captionExtra added; comparisonOnly unchanged.
- AT184-1: passed. MEASURED before, captionExtra, extra, faceLines; exactly one appended faceLines rendering of the caption/mark subject. before.pick.label added (round, code, image unchanged); extra[2] code, image, name replaced, captionExtra added; comparisonOnly unchanged.

## Pictures and Git blobs

- assets6/before/FX6-1.jpg: fault. MEASURED target exists; blob 8073890728d87f3113b457fdd304fa84be820655; no byte-identical tracked blob anywhere in HEAD; refs FX11-1:before.image.
- assets6/before/FX6-2.jpg: fault. MEASURED target exists; blob 524cd8d757159c0d9c53c0d6718b9a21a63b2ecc; no byte-identical tracked blob anywhere in HEAD; refs FX11-2:before.image.
- assets6/before/FX6-3.jpg: fault. MEASURED target exists; blob a9c3fe77c08f2993e4ee6f12a0703dd4bb142646; no byte-identical tracked blob anywhere in HEAD; refs FX11-3:before.image.
- assets6/before/FX6-4.jpg: fault. MEASURED target exists; blob 1f0e2fefd6003db1bd6c301baf512e740ce470a6; no byte-identical tracked blob anywhere in HEAD; refs FX11-4:before.image.
- assets6/before/FX6-5.jpg: fault. MEASURED target exists; blob 2d271f268c57bdce333b18c07ce7506901f178f7; no byte-identical tracked blob anywhere in HEAD; refs FX11-5:before.image.
- assets6/before/FX8-1.jpg: fault. MEASURED target exists; blob e2b3f6d5e2606c1111ed3caf701a64eda0b95ebf; no byte-identical tracked blob anywhere in HEAD; refs FX12-1:before.image.
- assets6/before/FX8-2.jpg: fault. MEASURED target exists; blob fea24e4d0e0013a55de832205a9c94b47fe36675; no byte-identical tracked blob anywhere in HEAD; refs FX12-2:before.image.
- assets6/before/FX8-3.jpg: fault. MEASURED target exists; blob 33d590172d9376c69903cf065a34c7df33ca8ee9; no byte-identical tracked blob anywhere in HEAD; refs FX12-3:before.image.
- assets6/before/FX8-5.jpg: fault. MEASURED target exists; blob 0146b69445d8f5490432b48eef21d3f0fdf8879c; no byte-identical tracked blob anywhere in HEAD; refs FX12-5:before.image.
- assets6/before/FX8-6.jpg: fault. MEASURED target exists; blob 87b8d9b654442fee6ecfc987cfa3020094672646; no byte-identical tracked blob anywhere in HEAD; refs FX12-6:before.image.
- assets6/shown/FX11-1_c_t1.jpg: fault. MEASURED target exists; blob a8d6cbc869c9b2f077441117b1732c6f37b09fe7; no byte-identical tracked blob anywhere in HEAD; refs FX11-1:moments[0].image.
- assets6/shown/FX11-2_c_t1.jpg: fault. MEASURED target exists; blob c1dfef0b19c8dbf7d66a7264f00459ae97163045; no byte-identical tracked blob anywhere in HEAD; refs FX11-2:moments[0].image.
- assets6/shown/FX11-3_c_t1.jpg: fault. MEASURED target exists; blob 639ae7d03b3e2a9ed6e70a9c181cbbd820dec4d2; no byte-identical tracked blob anywhere in HEAD; refs FX11-3:moments[0].image.
- assets6/shown/FX11-4_c_t1.jpg: fault. MEASURED target exists; blob 2651754c1747b78a2243763c653f4208aab854be; no byte-identical tracked blob anywhere in HEAD; refs FX11-4:moments[0].image.
- assets6/shown/FX11-5_c_t1.jpg: fault. MEASURED target exists; blob d4fb4c4b664ff47fa1c3075bde82001441ad114e; no byte-identical tracked blob anywhere in HEAD; refs FX11-5:moments[0].image.
- assets6/shown/FX12-1_m1_c_t1.jpg: fault. MEASURED target exists; blob e4e19e479e10ec084caa8f95fa94a87b5574c216; no byte-identical tracked blob anywhere in HEAD; refs FX12-1:moments[0].image.
- assets6/shown/FX12-1_m2_c_t1.jpg: fault. MEASURED target exists; blob 021b4955db643863069aac7ad2f2278ee5bcb60b; no byte-identical tracked blob anywhere in HEAD; refs FX12-1:moments[1].image.
- assets6/shown/FX12-1_m3_c_t1.jpg: fault. MEASURED target exists; blob bab0055b1d2b72ba4f43348e2197d4b750b6f4d3; no byte-identical tracked blob anywhere in HEAD; refs FX12-1:moments[2].image.
- assets6/shown/FX12-2_m1_c_t1.jpg: fault. MEASURED target exists; blob 213001fdc0f11e43c225a9228aacbd6b9d78d5ba; no byte-identical tracked blob anywhere in HEAD; refs FX12-2:moments[0].image.
- assets6/shown/FX12-2_m2_c_t1.jpg: fault. MEASURED target exists; blob f4a9ddda1ada9d3e79650867b6cf309fa7b04925; no byte-identical tracked blob anywhere in HEAD; refs FX12-2:moments[1].image.
- assets6/shown/FX12-2_m3_c_t1.jpg: fault. MEASURED target exists; blob d80c56a2b48815d8d6946ee9b1ec2de531ca2c14; no byte-identical tracked blob anywhere in HEAD; refs FX12-2:moments[2].image.
- assets6/shown/FX12-3_m1_c_t1.jpg: fault. MEASURED target exists; blob c5fdd5ed5a7072078afe6f37b6bb09f1d3244e00; no byte-identical tracked blob anywhere in HEAD; refs FX12-3:moments[0].image.
- assets6/shown/FX12-3_m2_c_t1.jpg: fault. MEASURED target exists; blob 2eb465d499ea5f3e6f83af274595563f04055e47; no byte-identical tracked blob anywhere in HEAD; refs FX12-3:moments[1].image.
- assets6/shown/FX12-3_m3_c_t1.jpg: fault. MEASURED target exists; blob 150f497ee4c0c1f980ce60ddaf3952f73548dce4; no byte-identical tracked blob anywhere in HEAD; refs FX12-3:moments[2].image.
- assets6/shown/FX12-5_m1_c_t1.jpg: fault. MEASURED target exists; blob 343dbe56f61ea7b34c77c1c6f3ccd3f5efcdbecd; no byte-identical tracked blob anywhere in HEAD; refs FX12-5:moments[0].image.
- assets6/shown/FX12-5_m2_c_t1.jpg: fault. MEASURED target exists; blob c3b0a9d3cb720f3fef5b81e73cd2f6a74d588ced; no byte-identical tracked blob anywhere in HEAD; refs FX12-5:moments[1].image.
- assets6/shown/FX12-5_m3_c_t1.jpg: fault. MEASURED target exists; blob 8b3ad75aa9ed4ee9d8ef8ec03a3fafd8d612baf1; no byte-identical tracked blob anywhere in HEAD; refs FX12-5:moments[2].image.
- assets6/shown/FX12-6_m1_c_t1.jpg: fault. MEASURED target exists; blob 0b7041ceac718797b5edaaf243016b7fbb4caa02; no byte-identical tracked blob anywhere in HEAD; refs FX12-6:moments[0].image.
- assets6/shown/FX12-6_m2_c_t1.jpg: fault. MEASURED target exists; blob 1f8414e7ea3a0e2c50c718f7c19ad06e4cbcbd86; no byte-identical tracked blob anywhere in HEAD; refs FX12-6:moments[1].image.
- assets6/shown/FX12-6_m3_c_t1.jpg: fault. MEASURED target exists; blob f2243a0e3f23f427d16e9f225d2e12fa94b2232d; no byte-identical tracked blob anywhere in HEAD; refs FX12-6:moments[2].image.
- assets6/tell/kept/AT1-3_m1.webp: passed. MEASURED target exists; blob 64f2455463d23fc0951f107d6492a094a2077d18; exact HEAD blobs: references/drafts/round-5/clean/Rouge lite Game - Round 5 AT1-3_m1 - Clean - 1672x941.webp; refs AT183-1:before.image, AT183-1:moments[3].image.
- assets6/tell/kept/AT1-3_m2.webp: passed. MEASURED target exists; blob 73b670bc704d0c0ad30936f63c46eb60f7807ef0; exact HEAD blobs: references/drafts/round-5/clean/Rouge lite Game - Round 5 AT1-3_m2 - Clean - 1672x941.webp; refs AT183-1:moments[6].image.
- assets6/tell/kept/AT1-3_m3.webp: passed. MEASURED target exists; blob 3d5ca27f7a85a751c0ee059e9d0a2c33c4b97c7f; exact HEAD blobs: references/drafts/round-5/clean/Rouge lite Game - Round 5 AT1-3_m3 - Clean - 1671x941.webp; refs AT183-1:moments[7].image.
- assets6/tell/kept/AT1-3_m4.webp: passed. MEASURED target exists; blob b3758ba22410ff2acf7a044ee93d639503e5e296; exact HEAD blobs: references/drafts/round-5/clean/Rouge lite Game - Round 5 AT1-3_m4 - Clean - 1672x941.webp; refs AT183-1:moments[8].image.
- assets6/tell/kept/AT114-3_m3.webp: passed. MEASURED target exists; blob bcbd71aa2ac674af6d8c50705b15e973aaeb6a10; exact HEAD blobs: references/drafts/round-6/clean/Rouge lite Game - Round 6 AT114-3_m3 - Clean - 1670x941.webp; refs AT184-1:extra[0].image.
- assets6/tell/kept/AT22-5_m1.webp: passed. MEASURED target exists; blob 3e3b8f8521762e65982ba9498311aa08e86b367f; exact HEAD blobs: references/drafts/round-5/clean/Rouge lite Game - Round 5 AT22-5_m1 - Clean - 1672x941.webp; refs AT184-1:before.image, AT184-1:moments[2].image.
- assets6/tell/kept/AT22-5_m2.webp: passed. MEASURED target exists; blob 1ec1258903dcc8493bcde48d64c4466eb4fc83ed; exact HEAD blobs: references/drafts/round-5/clean/Rouge lite Game - Round 5 AT22-5_m2 - Clean - 1671x941.webp; refs AT184-1:moments[4].image.
- assets6/tell/m5c/AT183-1_W2_c_reviewed_M0.webp: not judged. MEASURED target absent; copy game/references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT183-1_W2_c_reviewed M5c no ground mark - By Code - 1671x941.webp to rr6-deploy/assets6/tell/m5c/AT183-1_W2_c_reviewed_M0.webp; source blob 23674490fc6c4bced88a6fb94247c1adecb95c5a matches HEAD: True. refs AT183-1:extra[0].image.
- assets6/tell/m5c/AT183-1_W3_c_reviewed_M0.webp: not judged. MEASURED target absent; copy game/references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT183-1_W3_c_reviewed M5c no ground mark - By Code - 1671x941.webp to rr6-deploy/assets6/tell/m5c/AT183-1_W3_c_reviewed_M0.webp; source blob c9267a7cb2afbc6cae8641cc778ec90f1bd56417 matches HEAD: True. refs AT183-1:extra[1].image.
- assets6/tell/m5c/AT183-1_W3_hold_c_reviewed_M0.webp: not judged. MEASURED target absent; copy game/references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT183-1_W3_hold_c_reviewed M5c no ground mark - By Code - 1671x941.webp to rr6-deploy/assets6/tell/m5c/AT183-1_W3_hold_c_reviewed_M0.webp; source blob c9267a7cb2afbc6cae8641cc778ec90f1bd56417 matches HEAD: True. refs AT183-1:extra[2].image.
- assets6/tell/m5c/AT184-1_W1_c_reviewed_M0.webp: not judged. MEASURED target absent; copy game/references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT184-1_W1_c_reviewed M5c no ground mark - By Code - 1670x941.webp to rr6-deploy/assets6/tell/m5c/AT184-1_W1_c_reviewed_M0.webp; source blob eec6f8650b876ce76ce9ff3ff1fa863fbca1043c matches HEAD: True. refs AT184-1:extra[2].image.
- assets6/tell/pending/AT183-1_S2.png: passed. MEASURED target exists; blob e12f617d60940b2812538252f9aba139f5d10248; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT183-1_S2 take 1 - Raw - 1672x941.png; refs AT183-1:moments[4].image, AT183-1:reviewedKeys[3].takes[0].image.
- assets6/tell/pending/AT183-1_S3.png: passed. MEASURED target exists; blob 52a03b7a26515e3c8cbe38be51255b8619913299; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT183-1_S3 take 1 - Raw - 1672x941.png; refs AT183-1:moments[5].image, AT183-1:reviewedKeys[4].takes[0].image.
- assets6/tell/pending/AT183-1_W1.png: passed. MEASURED target exists; blob 48ab10e55b07ac1bfb97bc908cdf66aa94954b81; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT183-1_W1 take 1 - Raw - 1671x941.png; refs AT183-1:moments[0].image, AT183-1:reviewedKeys[0].takes[0].image.
- assets6/tell/pending/AT183-1_W2.png: passed. MEASURED target exists; blob 642f55aec54831b027c2aaeb489eff46ee9725a4; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT183-1_W2 take 1 - Raw - 1671x941.png; refs AT183-1:reviewedKeys[1].takes[0].image.
- assets6/tell/pending/AT183-1_W3.png: passed. MEASURED target exists; blob e6f18478656d4c9d3670a703f86a0a7616d27e24; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT183-1_W3 take 1 - Raw - 1672x941.png; refs AT183-1:reviewedKeys[2].takes[0].image.
- assets6/tell/pending/AT184-1_R1.png: passed. MEASURED target exists; blob 387ae3845badd3d26bdc9fce4cce0883f912ef18; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_R1 take 1 - Raw - 1670x942.png; refs AT184-1:moments[6].image, AT184-1:reviewedKeys[4].takes[0].image.
- assets6/tell/pending/AT184-1_R2.png: passed. MEASURED target exists; blob eab4b8c749dfcba273bb2f8457bf2995d133ccf9; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_R2 take 1 - Raw - 1670x942.png; refs AT184-1:moments[7].image, AT184-1:reviewedKeys[5].takes[0].image.
- assets6/tell/pending/AT184-1_R3.png: passed. MEASURED target exists; blob e613d15c837559d5afd17f06419d8fa106abb4bc; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_R3 take 1 - Raw - 1670x942.png; refs AT184-1:reviewedKeys[6].takes[0].image.
- assets6/tell/pending/AT184-1_S1.png: passed. MEASURED target exists; blob 2716eb8c1bfdac64447da69dd2644f46c0a2e701; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_S1 take 1 - Raw - 1670x941.png; refs AT184-1:moments[3].image, AT184-1:reviewedKeys[2].takes[0].image.
- assets6/tell/pending/AT184-1_S3.png: passed. MEASURED target exists; blob 1b0fefce7fce9bb32e5448fefa1a02d2427344c9; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_S3 take 1 - Raw - 1670x941.png; refs AT184-1:moments[5].image, AT184-1:reviewedKeys[3].takes[0].image.
- assets6/tell/pending/AT184-1_W1.png: passed. MEASURED target exists; blob 5b9af9bfe78068cc99ffdd9934786bfb222bfb48; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_W1 take 1 - Raw - 1671x941.png; refs AT184-1:reviewedKeys[0].takes[0].image.
- assets6/tell/pending/AT184-1_W2.png: passed. MEASURED target exists; blob 392f0bb699bfe430340b267ce66f81ed7c74168e; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_W2 take 1 - Raw - 1671x941.png; refs AT184-1:moments[1].image, AT184-1:reviewedKeys[1].takes[0].image.
- assets6/tell/relays/AT184-1_R3_c.png: passed. MEASURED target exists; blob 126286474e53d611ee24385a6511798049ba6c69; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/relays/Rouge lite Game - Round 6 AT184-1_R3_c take 2 - By Code - 1670x941.png; refs AT184-1:extra[1].image.
- assets6/tell/retake/AT183-1_W2_t2.png: passed. MEASURED target exists; blob b2a2c5ac9f2c5299128b7da60eba959cceb6c7db; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT183-1_W2 take 2 - Raw - 1671x941.png; refs AT183-1:moments[1].image, AT183-1:reviewedKeys[1].takes[1].image.
- assets6/tell/retake/AT183-1_W3_t2.png: passed. MEASURED target exists; blob 4b7f47ccf5f755f2866ee5dbacdd7ba65a25bcec; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT183-1_W3 take 2 - Raw - 1671x941.png; refs AT183-1:moments[2].image, AT183-1:reviewedKeys[2].takes[1].image.
- assets6/tell/retake/AT184-1_R3_t2.png: passed. MEASURED target exists; blob c98a0b38b701e100198ac760271f15b81f1641dd; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_R3 take 2 - Raw - 1670x942.png; refs AT184-1:moments[8].image, AT184-1:reviewedKeys[6].takes[1].image.
- assets6/tell/retake/AT184-1_W1_t2.png: passed. MEASURED target exists; blob d130c3760934c782f5d1d0511594af261026d07b; exact HEAD blobs: references/drafts/round-6/extra/tell-keys/raw/Rouge lite Game - Round 6 AT184-1_W1 take 2 - Raw - 1671x941.png; refs AT184-1:moments[0].image, AT184-1:reviewedKeys[0].takes[1].image.

## Old mark control

- AT183-1_W2_c_reviewed: passed. MEASURED native old footprint envelope (695, 401, 1304, 710), half-open (superset of footprint): old relay 29516 edge px, proposed asset 0. Old relay exact HEAD blob 0c3d55e1ea2be24c04aa825f084c4fe600992860.
- AT183-1_W3_c_reviewed: passed. MEASURED native old footprint envelope (695, 401, 1304, 710), half-open (superset of footprint): old relay 31268 edge px, proposed asset 0. Old relay exact HEAD blob ca650126b027e0fd9919120c6d65478660e5cf8d.
- AT183-1_W3_hold_c_reviewed: passed. MEASURED native old footprint envelope (695, 401, 1304, 710), half-open (superset of footprint): old relay 31164 edge px, proposed asset 0. Old relay exact HEAD blob f2af97311eebe4ccf8405c6a490b7ee68a3ad9b4.
- AT184-1_W1_c_reviewed: passed. MEASURED native old footprint envelope (398, 422, 1238, 461), half-open (superset of footprint): old relay 20062 edge px, proposed asset 0. Old relay exact HEAD blob 11453d3babc05a5385cc3178ad7d1b2be788bcfb.

## Landed record

- LANDED.json: passed. MEASURED only added key m5c; deleting it and serializing yields original bytes: True; historical manifest blob 39d244878cae3cbb1e5e3621781b33081cdf4336.
- AT183-1_S2_c: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT183-1_S2_c M5c no ground mark - By Code - 1672x941.webp; blob aa50b929bcea18e5741e4c7863f4cf1f006c9097; manifest SHA-256 60034fe48f9389fe0fef281fbf8a606cce48e5dbbe22d314ef4322e4e97434ab.
- AT183-1_S3_c: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT183-1_S3_c M5c no ground mark - By Code - 1672x941.webp; blob cdd48036601edbb4192e3f9a5c3c67c49f2e7598; manifest SHA-256 47ba73bf4ba60c573ca5f579e6abb9313324a296638813fae39bba22460fa019.
- AT183-1_W1_c: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT183-1_W1_c M5c no ground mark - By Code - 1671x941.webp; blob 21e7e4ccc3705e589be678bd55b79e0c941b53ec; manifest SHA-256 35c889cafef0af164b73c21c070893700d00590c1af673836a9540f8092b11c9.
- AT183-1_W2_c: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT183-1_W2_c M5c no ground mark - By Code - 1671x941.webp; blob afff691821d992117655da95507493f1fbc12a5d; manifest SHA-256 0e00fb065028e77b6746780635044f087c5e72d63fe0828791432fd8aa670cce.
- AT183-1_W2_c_reviewed: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT183-1_W2_c_reviewed M5c no ground mark - By Code - 1671x941.webp; blob 23674490fc6c4bced88a6fb94247c1adecb95c5a; manifest SHA-256 65a381623ddfebc9776247ae054b30abbfdeecb41c94149b4c702781d4cb5b40.
- AT183-1_W3_c: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT183-1_W3_c M5c no ground mark - By Code - 1672x941.webp; blob 15d8dc6fe4d68dbdeed773f0236d7c23c773433c; manifest SHA-256 114d8059257ae9360c9015cc2d7dce301c59f2e63d77c793c655019177fd32a0.
- AT183-1_W3_c_reviewed: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT183-1_W3_c_reviewed M5c no ground mark - By Code - 1671x941.webp; blob c9267a7cb2afbc6cae8641cc778ec90f1bd56417; manifest SHA-256 b167e865c0114b00bd24fbd5c9a73e056596acf193a553d581ad935167317599.
- AT183-1_W3_hold_c: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT183-1_W3_hold_c M5c no ground mark - By Code - 1672x941.webp; blob 15d8dc6fe4d68dbdeed773f0236d7c23c773433c; manifest SHA-256 114d8059257ae9360c9015cc2d7dce301c59f2e63d77c793c655019177fd32a0.
- AT183-1_W3_hold_c_reviewed: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT183-1_W3_hold_c_reviewed M5c no ground mark - By Code - 1671x941.webp; blob c9267a7cb2afbc6cae8641cc778ec90f1bd56417; manifest SHA-256 b167e865c0114b00bd24fbd5c9a73e056596acf193a553d581ad935167317599.
- AT184-1_W1_c: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT184-1_W1_c M5c no ground mark - By Code - 1670x941.webp; blob eec6f8650b876ce76ce9ff3ff1fa863fbca1043c; manifest SHA-256 85f7dd297c4392eb96e944e61463c657026b31428b1d311c005bcb4ba331e919.
- AT184-1_W1_c_reviewed: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT184-1_W1_c_reviewed M5c no ground mark - By Code - 1670x941.webp; blob eec6f8650b876ce76ce9ff3ff1fa863fbca1043c; manifest SHA-256 85f7dd297c4392eb96e944e61463c657026b31428b1d311c005bcb4ba331e919.
- AT184-1_W2_c: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT184-1_W2_c M5c no ground mark - By Code - 1670x941.webp; blob 9f19e55880c3b4700a8909add8003d5536d50e0e; manifest SHA-256 5d7f8fffa0f34bf555028b1fecbd966eccf874427fbca9c35b4d393f68908a06.
- AT184-1_W3_c: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT184-1_W3_c M5c no ground mark - By Code - 1670x941.webp; blob 5fd4722d917b6a168cc02e2a1ab33ba631c189ec; manifest SHA-256 400d8e7ac4128e4d9e09277793524c6d25ce4a7db5c5346e4ff45af02d03264a.
- AT184-1_W3_hold_c: passed. MEASURED references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT184-1_W3_hold_c M5c no ground mark - By Code - 1670x941.webp; blob 5fd4722d917b6a168cc02e2a1ab33ba631c189ec; manifest SHA-256 400d8e7ac4128e4d9e09277793524c6d25ce4a7db5c5346e4ff45af02d03264a.

## Caption wording

- new text: passed. MEASURED new captions, appended face lines, Round 5 before labels and relay names: no Brandon/approval attribution. The named RULING-MARKS-WHO is cited but not attributed to Brandon.
- existing labels: not judged. MEASURED pre-existing approval labels remain on FX11-1, FX11-2, FX11-3, FX11-4, FX11-5, FX12-1, FX12-2, FX12-3, FX12-5, FX12-6. They describe the previous nine recommendations, not this proposal; they are not added captions. UNKNOWN whether the instruction intends stripping those old labels too.

