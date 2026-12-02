from common import *
go('button_danger', [end('UI80-3_m1', (46,547,347,606), P_('button.iron', tint='#CC2C16'), 'Abandon run CONFIRM (kit: button.danger = button.iron tinted #CC2C16)', win=5),
                     end('UI80-3_m1', (50,478,343,531), P_('button.iron'), 'Abandon run CANCEL (kit: button.iron)', win=5)], zmax=6)
go('button_small', [whole('UI69-3_m1', (29,153,103,188), P_('button.small.iron'), 'Settings BACK', face=(0.25,0.72,0.75,0.85), win=4),
                    end('UI69-3_m1', (29,494,191,571), P_('button.iron'), 'Settings "Export save code" (two lines; kit: button.iron)', end=95, win=5),
                    whole('UI71-3_m1', (19,53,112,90), P_('button.small.iron'), 'Land view BACK (kit: button.small.iron)', face=(0.25,0.72,0.75,0.85), win=4),
                    whole('UI74-3_m1', (237,661.5,378,712), P_('button.small.gold'), 'Outfitter EQUIP (kit: button.small.gold)', face=(0.04,0.3,0.1,0.7), win=5),
                    whole('R6UI85-3_m1', (19.3,696.3,104.4,738), P_('button.small.gold'), 'Level up Reroll (kit: button.small.gold)', face=(0.75,0.72,0.9,0.86), win=4),
                    whole('R6UI85-3_m1', (289.7,696.3,375.8,738), P_('button.small.iron'), 'Level up Skip (kit: button.small.iron)', face=(0.75,0.72,0.9,0.86), win=4),], zmax=6)
go('plate_row', [end('UI79-3_m1', (3,179,387,243), F_('plate.row'), 'Codex achievement row', end=120, face=(0.2,0.45,0.28,0.6), win=4),
                 end('UI79-3_m1', (3,105,387,174), F_('plate.row'), 'Codex achievement row, selected (gold)', end=120, face=(0.2,0.45,0.28,0.6), win=4),
                 end('UI69-3_m1', (27,394,365,457), F_('plate.row'), 'Settings "Save status" row', end=120, face=(0.1,0.45,0.2,0.6), win=5)], zmax=5)
