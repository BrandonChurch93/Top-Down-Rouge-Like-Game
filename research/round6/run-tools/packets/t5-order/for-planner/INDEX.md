# Blind packets for Planner

| Packet | Readers | Where the forms go |
|---|---|---|
| Blind Order Packet P5 | 2 | painter_ab |
| Blind Order Packet P6 | 3 | painter_ab |
| Blind Order Packet P7 | 3 | painter_ab |
| Blind Order Packet P10 | 2 | painter_ab |
| Blind Order Packet P11 | 3 | painter_ab |
| Blind Look Packet L1 | 1 | painter_ab |
| Blind Look Packet L2 | 1 | painter_ab |
| Blind Look Packet L5 | 2 | painter_ab |
| Blind Look Packet L6 | 2 | painter_ab |
| Blind Look Packet L7 | 2 | painter_ab |
| Blind Look Packet L8 | 1 | painter_ab |
| Blind Look Packet L9 | 1 | painter_ab |
| Blind Line Packet CC | 3 | painter_ab |
| Blind Line Packet DZ | 3 | painter_ab |
| Blind Line Packet GC | 3 | painter_ab |
| Blind Line Packet MY | 3 | painter_ab |
| Blind Line Packet QF | 3 | Project Planner |

Each reader gets the packet's reader/ folder, fills in ANSWER-FORM.txt, and sends the filled form to painter_ab.

The four Blind Line Packets (added with landing 22, Nov 30, 2026) are the T5c packets of RULINGS-7 Part B: Project Planner seats their readers. Their reader files carry the packet name in front of QUESTION and ANSWER-FORM so that no two files in the repo share a name; the bytes are the helper's.

Blind Line Packet QF (added Dec 1, 2026) is the one line read again under T5c by Project Planner's ruling A1 of 11:57 PM MT, Nov 30: three fresh readers, seated and scored by Project Planner; the filled forms go to Project Planner, not to painter_ab. Its strip is cut with the same masks as Blind Line Packet CC; only the order of the places differs. Its reader files carry the packet name in the same way.
