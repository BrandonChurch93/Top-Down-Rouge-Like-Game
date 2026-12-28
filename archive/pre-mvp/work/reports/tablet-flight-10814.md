# A clear path from the paid hand to the weapon slot

On trial a9c5a74b the rightmost icon cut across the upper lesson on both a fresh pick and a pick after inspecting the middle card. The left and middle flights were already clear. The change bends only the rise of an obstructed paid flight. It does not move or hide either lesson.

## Evidence

Stock touch listeners, showcase seed 20261202, 1024 by 768 at unit scale, Text 125%, full motion, flashing on. A real earned hand, Reroll down at gate 649 and up at 650, one charge spent. Rest at 672. Three direct picks down at 684 and up at 685 on separate rides. On the fourth, Longbow detail at 708, lift at 709, restored hand at 710, then Spiked Flail up at 711. No early pick or rank, no second spend.

All 24 choice frames keep tick 621 and the release gate. Steps 8 through 23 take the icon from the submitted card picture to the actual next weapon picture at (62,108), 36 by 36 inside slot two. The following HUD at tick 622 awards that weapon once at rank one and credits the lessons. The check follows both lesson plates and lines, all visible text boxes, pills and badges, plus ranks, movement, size and endpoints. It does not infer covered glyph pixels from a rectangle.

The upper plate spans (339,209) to (685,251). Before the change both right flights failed on steps 15, 16 and 17: signed plate gaps -11.568, -35.432 and -6.456. The text box also failed on 15 and 16. Afterward the same steps clear the plate by 56.221, 33.611 and 5.804. The two right paths match. Both other paths match their original samples exactly.

| Pick | Smallest plate gap | Text gap | Badge gap | Largest centre step |
| --- | ---: | ---: | ---: | ---: |
| Iron Bulwark | 184 | 6 | 21 | 26.261 |
| Longbow | 4.480 | 2.650 | 2.650 | 41.794 |
| Spiked Flail, either route | 5.804 | 6 | 14 | 72.925 |

## Pick and limits

Keep horizontal travel and size on the existing smoothstep. Compare the fraction of travel needed to clear the plate on its left with the fraction of rise available below it, allowing the existing two points on each edge. If the former is greater, raise the eased fraction to the power that makes those two fractions coincide at the padded corner. Before then the top stays below the plate; afterward the right edge is left of it. The power is greater than one, so the path remains monotone with zero endpoint speed. Undo the rise adjustment to restore the diagonal.

The fit uses no item, seed or slot coordinates. No changes to calm presentation, inputs, timing, data or stored rides. No reduced-motion ride, build, compiler, raster or device check in this pass. The earlier paid choice check covered only Iron Bulwark. This test does not certify other deals.

## Stock checks

Single worker, no file parallelism or module cache. Red: two geometry failures, two passes. Same test green: four passes. Paid choice and lines: 2 + 1. Earned tools, opening choice, entry, locked entry and reroll: 27 + 3 + 2 + 1 + 2. No skips, todo, timeouts or marks. Mark report SHA256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1 in every run.

Exit and wall time, then byte counts and SHA256. Assertion counts and digests use compact JSON triples of test basename, full name and status in native report order.

```
red 1 23757473361 ns
stdout 14032 7fd0c3dca3bcded8174bf7d0c8bafa231552e6a2a506a330153d26b7689ab6de
stderr 1447 f49a330c0745b3c12844121acb1db2803c04270ebf6cb621a29701fc73c2e649
exit 17 41c8549e987c4a3663ebb0dbd4df3a0522bcc1bc542b068690b8167938dd12e8
result.json 2671 82fc800818907997388b83efd0c167522fc5ff6391c467cccdabbb18d81b9cae
assertions 4 4d9a943daa148be0426736dc0bae4dba7b883800e928d6f9bd9c94208fe93b53
green 0 24101331381 ns
stdout 13573 201b94fe4a11c6cd69ea4f25209f39fb62016edda9fbabd4fafe2158f049369b
stderr 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
exit 17 56a0a7dd42d6c8532dad4924d27e6a41e3258ca71fe341626a210ac666110d75
result.json 1910 adc750535cec5c3dbdcb9af2b3ff35622fe5802fa5b4c6416436c85a226e22ca
assertions 4 7de3eb630a4f60f3bf3a5cbcfacccd279ff85d194390090fe3aeec3460f6f3aa
pair 0 21968525658 ns
stdout 209830 f1bdb03c7c3272248579c81807027dd6e984975dab25a1f54fa78072a1afdb91
stderr 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
exit 17 9da10033d1b2953ceb76cd6239fa977112e10ae02857f84b8ab01584d799d74a
result.json 1830 47df63ac613652ed98c324d820e6a4de0c93b95c69ed97d237ca5535dcc87085
assertions 3 7a1096a2e4347b94022cfe997caa010ee83026113d4c8efc66d812d507b2189d
controls 0 81948111225 ns
stdout 297012 287b73bb4eb10f0284617693ccf3823da85692623a47d0e9d7a66476eb5dc2ee
stderr 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
exit 17 881e74481acd12c14b9cee708067714bf9772c49c4eb9fb6101a12fefd7365ba
result.json 12464 21a16d97c5c9e342b55fb99f49188cca5598c5ad3d38df5a4ac228468309ff21
assertions 35 891e6216ba364b9b92030f0614ad512280c50d8b2ca2220594d1d466080a11d1
```
