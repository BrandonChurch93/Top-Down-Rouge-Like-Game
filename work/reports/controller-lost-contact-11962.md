# Controller Lost: mouse travel and contact

A mouse can aim in Face mode even when the primary pointer is coarse. On the first reading after a mouse click dismissed Controller Lost, the coarse-primary case lost a free move that the fine-primary case accepted. The click itself must remain spent.

## Change

Relative to pc-opening-lessons-11943 (d24d70e2241311b57c5b97c81491ddff596bfaf5), the only application change removes ` && !core.window().touch` at src/app/game.ts:3552. The matched mouse pointerup still requires a finite point, no turn, no stale page, no buttons left down, Face mode and a live field to establish the silent origin. It gives no bearing or steering credit. The handler does not infer contact type from window class. Addendum 065 rules 3–4 still silence aim on a touch landing or controller use.

Deleting the seven PC insertions at 119 and 1832–1837 from the joined game.ts reproduced the independent 11962 file exactly. The three new tests are byte-identical to the ones used in that check.

## Observations

On the earlier 11916 code, the coarse-primary 11946 test passed only its no-loss case. All four dismissals returned no first bearing, including two before a fresh key was pressed. The fine-primary 11952 test passed all five. On this join both pass all five.

At 1280×720, a left click on bare ground (960,360) or the submitted Resume center was followed by travel to (320,360) before the first reading. The center was approximately (1028.51,552.17) on coarse and (1025.33,478.33) on fine. The recorded bearing matched the pre-step projection (side −1, x −996, y −90).

- No key until neutral: gate 34 recorded Face alone. Fresh D steered at 35 and release reset at 36.
- D held through loss: gate 35 reset steering then recorded Face. The held key gave no steer at 36. Release cleared the wait, 37 was neutral, and new D steered at 38, resetting at 39.
- No loss: D steered at 34, Face registered at 35 while riding right and steering reset at 36.

In 11962 the coarse-primary window had Face enabled. Mouse ID 1 dismissed on bare ground. A separate touch or pen ID 2 tapped (640,360) before the mouse moved left in the same reading. Neither contact was converted into a mouse event. At 34→35 and 35→36 the wait was false, steering zero, Face null and replay delta empty. Only fresh rightward travel at 36 recorded Face (1,996,−90).

## Verification and limits

Node 20.20.2, plan-values check and full single-threaded TypeScript no-emit passed. Eleven serial Vitest groups ran once each, without skips, todo or marked exceptions:

- 11946 (5), 11952 (5), 11901 + 11916 (11), 11812 + 11843 (8), 11720 (6), pagehide alone and pair plus free mouse (39), pointer voice, upright and held key/thumb/click (52), contact (2).
- PC opening badges 11862 (12), first lesson 11846 (1) and lesson bays 11858 (7), each separately.

The first 128 cases in 14 files matched the prior ledger. All 148 were distinct across 17 files. SHA256 of byte-sorted relative path, space, fullName, LF: 67057dfc965c9023455d157b7b2810d7306a038f1659080ba126fd61f716a258 for the 128 and 2bc0fd385c13b4fc763c284c84dca0ee546fe7b161e599f19e3fe99a26ea4a31 for the 148.

These are targeted input, replay and composition checks. The clock harness dispatches simulated events and substitutes display boundaries. It does not establish physical-device behavior, browser rendering, touch dismissal itself, or timing of a committed weapon cut. The adjacent-size label follow-up from 11943 is not part of this change.
