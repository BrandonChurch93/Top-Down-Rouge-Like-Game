# Q4 frame strips, scored (painter_ab, 2:36 AM MT, 30 Nov 2026)

> "Its limit is written beside it: frame strips test whether the cue is there and has one meaning, not whether it reads at speed. Brandon's look and the first build remain the judges of that." (game/research/round7/lead/RULINGS-4.md, line 42)

Sheet: r6/outbox/blind/Q4-frame-strips.tar. Key, by code: r6/state/keys/Q4_frame_strips_key.md (it uses damage_live and the card's full cone or lane). Replies: r6/inbox/q4_strips/.
The rule is the same for all four clips: set r6, attack alone, loop 1, every 6th frame from the first tell frame to the last recovery frame, numbered only.
Clip letters: W = AT1-3, X = AT1-4, Y = AT1-1, Z = AT1-2.

## Readers and what they knew (STATED by each)
- horse_builder_b knew nothing of these cards' times. It knows some Round 6 entry times from its assigned work, but not which cards these are. It has not read frames.csv or a key and did not build the clips. Counted.
- look_developer_a recalled no tell, strike or recovery figures for these cards. It saw other AT times on the Build 14 sheets, for example AT126 "Opening 1.00 s" and AT154 0.45/0.53 s. It has not read frames.csv or a key and did not build the clips. Counted.
- look_developer_b knew nothing of these cards' times. It has not read frames.csv or a key and did not build the clips. Counted.
No reader stepped out.

## Hit frame (key: damage_live 1 on the strip)
| Clip | Key hit numbers | horse_builder_b | look_developer_a | look_developer_b |
|---|---|---|---|---|
| W (AT1-3) | 8 | 8 right | 8 right | 8 right |
| X (AT1-4) | 14, 15, 16 (first 14) | 13 wrong (13 is the last tell frame on the strip) | 14 right, first | 15 right, not first |
| Y (AT1-1) | 8 | 8 right | 8 right | 8 right |
| Z (AT1-2) | 14 to 23 (first 14) | 14 right, first | 14 right, first | 14 right, first |

## Safe place (key: right only if no named cell touches the full mark)
| Clip | Mark cells | horse_builder_b | look_developer_a | look_developer_b |
|---|---|---|---|---|
| W | H4, I4, I5 | K4, K5 right | J3, J4, K3, K4, I2, J2, G3 right (see the rider note) | K3, K4, J2, K2, G4 right |
| X | E3 to K5 | J2, J6, L4 right | wrong: K3, K4 and K5 touch the lane end | I2, J2, K2, I6, J6, K6, L4 right |
| Y | H4, I4, I5 | K4, K5 right | same as W, right | same as W, right |
| Z | D3 to P5 | I2, J2, I6, J6 right | I2, J2, I6, J6, C5, C6 right | I2, J2, K2, I6, J6, K6 right |
X lane end (MEASURED from the engine geometry): the lane ends at screen x 610.8, and column K starts at 600, so the lane covers 10.8 px of K's 60. look_developer_a read the end as the J/K line. That is a near miss at the edge, but it is still wrong under the rule.

## Totals
- Hit (right of 4): horse_builder_b 3, look_developer_a 4, look_developer_b 4. Naming the first live frame: 3, 4 and 3.
- Safe (right of 4): horse_builder_b 4, look_developer_a 3, look_developer_b 4.

## What the strips show against the limit (one meaning)
- W and Y (Hook cone): all three readers agree on the hit, 8. The cue is there and has one meaning for the hit.
- Z (Breaker Charge lane): all three name 14 first. Two say the rider flashes only at 19, when the body reaches it, so contact is read at 18 to 19 rather than when the lane goes live.
- X (Gate Thrust lane): the readers split 13, 14 and 15. No one sees a flash on the rider in 14 to 16. The live start does not have one meaning on the strip. This is the one disagreement.
- The attacker's white flash (W and Y frame 10, Z frame 25) was named by all three as looking like the rider's hit flash. The same white is used for both.
- Rider note (MEASURED geometry; for root and Planner): in AT1-1 and AT1-3 the rider's anchor is 1.2 L from the attacker, outside the 0.75 L cone, yet the rider flashes at the hit because its sprite overlaps the cone tip. Two readers raised this. Cells J3 and J4, where the rider stands, count as safe under the key, against what the flash shows.
- These results say nothing about reading at speed. Brandon's look and the first build remain the judges of that, as the limit says.
