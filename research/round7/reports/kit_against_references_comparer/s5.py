from common import *
go('badges', [whole('UI58-3_m1', (110.8,290.9,173.5,307.9), P_('badge.iron'), 'Card tag "Weapon"', face=(0.3,0.75,0.7,0.85), pad=3),
              whole('UI58-3_m1', (181.7,290.9,259.2,307.9), P_('badge.gold'), 'Card tag "Mutation" (kit: badge.gold)', face=(0.3,0.75,0.7,0.85), pad=3),
              whole('UI58-3_m1', (144.1,331.8,197.1,345.4), P_('badge.iron'), 'Material pill "Steel" (kit: badge.iron)', face=(0.1,0.3,0.2,0.7), pad=3),
              whole('UI59-3_m4', (150,360,246,380), P_('badge.gold'), 'x', pad=3) if False else
              whole('UI84-3_m2', (148,199,228,219), P_('badge.gold'), 'Card tag "Evolution" (gold)', face=(0.06,0.3,0.1,0.7), pad=3, win=6)], zmax=8)
go('well_art', [whole('UI58-3_m1', (49.4,308.5,112,375), X_('well.art', fit='hw'), 'Greatsword picture tile', face=(0.1,0.2,0.3,0.45), pad=3),
                whole('UI58-3_m1', (49.4,545,112,612), X_('well.art', fit='hw'), 'Whetstone picture tile', face=(0.1,0.2,0.3,0.45), pad=3, win=8)], zmax=6)
go('pips', [whole('UI58-3_m1', (127.5,362,140.8,375.6), X_('pips.diamond.filled'), 'Rank pip, filled', measure=False, pad=2, snap=False),
            whole('UI58-3_m1', (184.7,362,198.6,375.6), X_('pips.diamond.empty'), 'Rank pip, empty', measure=False, pad=2, snap=False),
            whole('UI58-3_m1', (75,215.5,84,224.5), X_('pips.diamond.filled'), 'Build strip pip (slot)', measure=False, pad=2, snap=False)], zmax=8)
go('plate_stat', [whole('UI62-1', (36.4,172,140.7,220.5), P_('plate.stat'), 'Victory TIME plate', face=(0.55,0.75,0.8,0.88)),
                  whole('UI62-1', (146.8,172,250.7,220.5), P_('plate.stat'), 'Victory KILLS plate', face=(0.55,0.75,0.8,0.88))], zmax=6)
go('section_strip', [end('UI62-1', (52,229.3,340.7,265), P_('section.strip.gold'), 'Victory GOLD strip', end=90, face=(0.14,0.3,0.2,0.7)),
                     end('UI62-1', (52,229.3,340.7,265), P_('button.small.gold'), 'the same strip against button.small.gold', end=90, face=(0.14,0.3,0.2,0.7), whole=False)], zmax=6)
go('divider', [whole('UI58-3_m1', (94.5,172.6,297.3,182.9), X_('divider', fit='w'), 'Divider under LEVEL UP', measure=False, snap=False, pad=4),
               whole('UI69-3_m2', (62,304,331,327), X_('divider', fit='w'), 'Divider under IMPORT SAVE', measure=False, snap=False, pad=4)], zmax=6)
