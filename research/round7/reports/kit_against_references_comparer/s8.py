from common import *
N = dict(measure=False, snap=False)
go('scroll', [whole('UI71-3_m1', (355,434,369,766), P_('scroll.track'), 'Land view scroll track, top 60 pt, with its thumb (kit: scroll.track alone)', pad=4, clip=(0,0,14,60), whole=False, **N),
              whole('UI71-3_m1', (356,439,368,466), P_('scroll.thumb'), 'Land view scroll thumb', pad=4, **N)], zmax=8)
go('ribbon', [whole('R5UI22-3_m5', (58.5,316,178.5,340), F_('ribbon.caption'), 'Chest card name ribbon "Knight\'s Lance" (kit: ribbon.caption)', face=(0.1,0.3,0.16,0.7), win=4),
              whole('UI62-1', (80,113,310,170), P_('ribbon.red'), 'Red banner under VICTORY (kit: ribbon.red)', pad=4, **N),
              whole('R5UI53-3_m3', (182,72,390,116), P_('banner.danger'), 'Boss name banner "GIANT BOAR RAIDER" (kit: banner.danger)', face=(0.05,0.3,0.1,0.7), win=5),
              whole('R6UI64-1_m3', (165,84,384,131), P_('banner.danger'), 'Boss banner "CASTELLAN VANE APPROACHES" (kit: banner.danger)', face=(0.05,0.3,0.1,0.7), win=5)], zmax=4)
go('tooltip', [whole('R6UI86-3_m3', (18.5,116,375,192), F_('tooltip'), 'Hint box "Ride around the sand ridge" (kit: tooltip)', face=(0.03,0.2,0.1,0.8), win=5),
               whole('R5UI53-3_m3', (65,750,368,797), F_('ribbon.caption'), 'Caption "A boss is coming" (kit: ribbon.caption)', face=(0.03,0.2,0.07,0.8), win=5),
               whole('UI64-1_m2', (41,119,392,157), F_('ribbon.caption'), 'Hint "A weapon can be found" (kit: ribbon.caption)', face=(0.12,0.2,0.16,0.8), win=5)], zmax=3)
go('bars', [end('UI56-1', (5,4,385,18.5), P_('bar.xp.track'), 'HUD experience bar (kit: bar.xp.track, no fill)', end=60, win=3, **N),
            whole('UI56-1', (80,30,171,48), P_('bar.health.track'), 'HUD health bar (kit: bar.health.track, no fill)', win=3, **N),
            end('UI56-1', (159,97.5,385,116), P_('bar.boss.track'), 'HUD boss bar (kit: bar.boss.track, no fill)', end=80, win=3, **N),
            end('UI79-3_m1', (75,146,220,156), P_('bar.groove.track'), 'Codex progress bar (kit: bar.groove.track)', end=50, win=3, **N)], zmax=7)
go('hud', [whole('UI56-1', (256,26,324,48), P_('pill.dark'), 'HUD gold counter (kit: pill.dark)', pad=3, **N),
           whole('UI56-1', (334,21,390,77), X_('button.iconbox'), 'HUD pause box (kit: button.iconbox)', pad=3, **N),
           whole('UI56-1', (208,77,329,98.5), P_('plate.pointed'), 'HUD boss name plate (kit: plate.pointed)', pad=3, **N),
           whole('UI56-1', (302,119,385,140.5), P_('plate.pointed'), 'HUD "Phase 1 of 3" plate (kit: plate.pointed)', pad=3, **N),
           whole('R6UI86-3_m3', (8,62,58,112), X_('slot'), 'HUD build slots, 2 x 2 of them (kit: one slot at 24.5 pt)', pad=3, kit_box=(24.5,24.5), **N),
           whole('R6UI64-1_m3', (177.5,21.5,248,50), P_('pill.dark'), 'HUD timer plate (kit: pill.dark)', pad=3, **N)], zmax=6)
go('plaque', [whole('UI81-3_m2', (95,48,240,70), P_('plaque.land'), 'World map land plaque "BORDERLAND KEEP" (kit: plaque.land)', pad=3, face=(0.04,0.3,0.08,0.7), win=4),
              whole('UI81-3_m2', (139,68,196,85), P_('pill.dark'), 'World map counter "10/10" (kit: pill.dark)', pad=3, **N),
              end('UI81-3_m2', (69,6,384,36), P_('header.plate'), 'World map title plate (kit: header.plate)', end=70, win=4, **N)], zmax=6)
go('button_warn', [whole('UI69-3_m5', (191,531,361,579), P_('button.iron', tint='#5D2B28'), 'Delete save for good: DELETE SAVE (kit: button.warn = button.iron tinted #5D2B28)', face=(0.1,0.3,0.14,0.7), win=5),
                   whole('UI69-3_m4', (203,510,357,554), P_('button.iron'), 'Delete local save: CONTINUE (kit: button.iron)', face=(0.03,0.3,0.08,0.7), win=5),
                   whole('UI69-3_m3', (203,542,360,588), P_('button.iron'), 'Import save: IMPORT, disabled (kit: button.iron; the kit has no disabled piece)', face=(0.03,0.3,0.08,0.7), win=5)], zmax=5)
