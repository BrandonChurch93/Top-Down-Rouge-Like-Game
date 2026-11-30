# Rouge lite Game: K30B take 2

MEASURED: This is a generator-alpha diagnostic, not an ordered keyed cut. The raw image has no uniform magenta key. The frozen generator-alpha path failed background and found 77 connected components above the cutter's minimum-area threshold, not the six ordered pieces. Counting every island yields 1,559 components at alpha greater than 0, 64 at greater than 1, eight at greater than 10, and six bodies at alpha at least 128. The seven exact-magenta pixels with positive alpha all have alpha 1, so they are not a usable key or painted body colour.

MEASURED: The six dominant connected pieces are isolated and exceed the 180 px short-side floor. Their strong-alpha short sides are 231/231/232/236/228/229 px in painted guide order. Their centres are all opaque at alpha 253: the empty-state diamond, star and dot retain dark faces rather than having alpha holes. Five OCR reads returned zero; the painted dot-empty read returned one compact J suspect. Its 4× contextual crop is included. Exact guide grey in the raw: zero.

The guide JSON and overlay show both raw and normalized boxes. The delivered six-pip subset keeps each chosen original connected island's alpha and visible RGB exactly and does not hide the all-component count or the rest of the frozen diagnostic measurements. There is no r5 replay without a measured key. No part is marked approved.
