from common import *
N = dict(measure=False, snap=False)
go('parchment_frame', [corner('UI58-3_m1', (42,287.5,354,402), F_('panel.parchment.frame'), 'Greatsword card, top left (kit: panel.parchment.frame)', c=62, fp=(8,8,60,12), whole=True),
                       corner('R6UI85-3_m1', (4,300,389,470), F_('card.frame.default'), 'Level up (Round 6 UI85) Longbow card, top left (kit: card.frame.default)', c=62, fp=(20,70,40,90), whole=True, win=8),
                       corner('R5UI22-3_m5', (56,208,182,352), F_('card.frame.dark'), 'Chest reward card, Greatsword (kit: card.frame.dark)', c=50, fp=(20,20,40,40), whole=True, win=6)], zmax=5)
go('medallion', [whole('UI75-3_m1', (124,217,271,342), X_('ring.medallion'), 'Store preview ring (kit: ring.medallion)', pad=3, **N)], zmax=5)
go('icons', [whole('UI56-1', (261,29,281,46), X_('icon.coin'), 'HUD coin stack (kit: icon.coin, a placeholder)', pad=2, **N),
             whole('UI56-1', (349,33,375,62), X_('icon.pause'), 'HUD pause bars (kit: icon.pause, a placeholder)', pad=2, **N),
             whole('UI83-1_m2', (337,60,355,76), X_('icon.boss_skull'), 'HUD kills skull (kit: icon.boss_skull, a placeholder)', pad=2, **N),
             whole('UI83-1_m2', (10,78.5,29,86.5), X_('pips.star.filled'), 'HUD slot rank stars, 4 of them (kit: one pips.star.filled)', pad=2, kit_box=(4,4), **N),
             whole('UI83-1_m2', (33,56,58,88), X_('frame.ready'), 'HUD ready slot with its tag (kit: frame.ready)', pad=3, kit_box=(24.5,24.5), **N),
             whole('UI71-3_m1', (90,330,170,372), X_('path.dash.travelled', fit='w'), 'Land view path between levels 1 and 2 (kit: one path.dash.travelled)', pad=2, kit_box=(12,5.6), **N)], zmax=8)
