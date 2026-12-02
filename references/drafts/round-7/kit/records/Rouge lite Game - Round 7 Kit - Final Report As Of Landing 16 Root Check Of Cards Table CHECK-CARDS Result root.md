# CHECK-CARDS: root's own check of painter_cd's cards table (PCD-REDRAW-38), from which the report's column "cards read blind (pass 15)" is made by code

Run by root at 7:38:47 PM MT, Tue Dec 1 2026 (clock read before the runs) with r6/kit/out/root_r17/check_cards.py (second writing) and cards_cell.py. The self-tests ran first. Table: r6/kit/out/pcd38/PCD38-CARDS-BY-ENTRY.tsv, 48047 B, sha256 c01f1c4e00d92dd851618be37df26ad07ddd96406ea20bfd0ce7879c3a11cffe. Report data: r6/kit/out/pab53/FINAL-KIT-REPORT-DRAFT21.tsv, 193044 B, sha256 54e2fa5f068a781cbeb49d19bb2781a9b0d4e99823b38c225b993b08b26466fd.

## Self-test of cards_cell.py (python3 -B cards_cell.py)

self-test: 2 cells as expected; 5 of 5 made-up faults caught (CRLF, a card twice, an empty card, a wrong header, a short line)

## Self-test of check_cards.py (python3 -B check_cards.py --selftest <table>)

  a clear card turned to shows (JR10-001)                        CAUGHT (1 new): JR10-001: JR10-RESULT-states.tsv gives clear, the table says shows
  a shows card turned to clear (JR14-002)                        CAUGHT (1 new): JR14-002: JR14-RESULT-states.tsv gives shows, the table says clear
  a card under another piece (JR10-002)                          CAUGHT (1 new): JR10-002: piece plate.row.normal in the export, plate.row.selected in the table
  a size changed (JR19-016 1809 to 1890)                         CAUGHT (1 new): JR19-016: size 1809 x 159 px (art on the card) in the export, 1890 x 159 px (art on the card) in the table
  a card left out (JR17-014)                                     CAUGHT (1 new): JR17-014: scored in JR17-RESULT-states.tsv, not in the table
  a strict result dropped (JR19-016)                             CAUGHT (1 new): JR19-016: JR19-RESULT-states-strict.tsv gives strict not judged, the table says clear
  a strict result invented where no strict export is (JR10-001)  CAUGHT (1 new): JR10-001: round JR10 has no strict export and the table gives a strict result (not judged) that is not the bin
  a card filed under another entry (JR14-002 to 2.9)             CAUGHT (1 new): JR14-002: the ledger has no take row R2.8c_t6 under entry 2.9
  a take changed (JR13-016 t2 to t1)                             CAUGHT (1 new): JR13-016: take RT5a_t2 in the export, RT5a_t1 in the table
  a variant lay emptied (JR14-002)                               CAUGHT (1 new): JR14-002: the export names a variant (R2.8c_t6 way 3) and the lay cell of the table is empty
  a Q1 result changed (JR10-002)                                 CAUGHT (1 new): JR10-002: Q1 'shows' in the export, 'does not show' in the table
  a bought card filed under another entry (JR1b-003 A1.4 to A1.3) CAUGHT (1 new): JR1b-003: take bought scaled Pick 182 is no take of the ledger, and entry A1.3 is card.frame.cosmetic.3 in the
  a JR17 card moved to another piece (JR17-025)                  CAUGHT (1 new): JR17-025: JR17-RESULT-states.tsv has icon.achievement.slayer_of_hosts / RI.26c take 1, the table icon.achievem
self-test: 13 of 13 made-up faults caught

## The check (python3 -B check_cards.py <table> <report data>)

cards 340; rounds 20; entries 72; binding {'clear': 237, 'shows': 102, 'not judged': 1}; strict differs on 10; export cards 322; cards scored in a states file 340; part B codes with a card 72 of 136
FINDINGS 0
