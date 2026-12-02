from common import *
go('tabs', [whole('UI75-3_m1', (13,103,132.5,151), P_('tab.selected'), 'Store tab WEAPONS (selected)', face=(0.1,0.3,0.16,0.7)),
            whole('UI75-3_m1', (138.6,103,255.7,151), P_('tab.unselected'), 'Store tab ARMOUR (unselected)', face=(0.1,0.3,0.16,0.7)),
            whole('UI77-1_m1', (131.8,31,215,63.6), P_('tab.selected'), 'Codex tab ARMOURY (selected)', face=(0.1,0.3,0.14,0.7)),
            whole('UI77-1_m1', (217,31,290.7,63.6), P_('tab.unselected'), 'Codex tab BESTIARY (unselected)', face=(0.04,0.3,0.08,0.7))], zmax=5)
go('chips', [whole('UI77-1_m1', (16.4,90,105,124.3), P_('chip.selected'), 'Codex chip Weapons (selected)', face=(0.14,0.3,0.2,0.7)),
             whole('UI77-1_m1', (107,90,212,124.3), P_('chip.unselected'), 'Codex chip Evolved Forms (unselected)', face=(0.09,0.3,0.12,0.7)),
             whole('UI77-1_m1', (215.7,90,291.4,124.3), P_('chip.unselected'), 'Codex chip Relics (unselected)', face=(0.12,0.3,0.18,0.7))], zmax=5)
go('slot', [whole('UI58-3_m1', (149.5,186.4,191,229.8), X_('slot'), 'Level up build strip, empty slot', face=(0.3,0.3,0.7,0.7), pad=3),
            whole('UI58-3_m1', (57.5,186.4,103.4,229.8), X_('slot'), 'Level up build strip, slot holding Greatsword', face=(0.6,0.15,0.8,0.3), pad=3),
            whole('UI77-1_m1', (92.9,136.4,157.9,209.6), X_('slot', fit='w'), 'Codex Armoury tile (unselected)', face=(0.6,0.7,0.8,0.85), pad=3),
            whole('UI77-1_m1', (20.7,136.4,88.2,209.6), X_('frame.ready', fit='w'), 'Codex Armoury tile (selected, gold)', face=(0.6,0.15,0.8,0.3), pad=3)], zmax=6)
go('pill', [whole('UI58-3_m1', (248.2,144.7,316.5,168.8), P_('pill.dark'), 'Level up counter 1 of 3', face=(0.16,0.3,0.2,0.7)),
            whole('UI75-3_m1', (270,40.4,371,74.3), P_('pill.dark'), 'Store coin pill 4,825', face=(0.5,0.75,0.7,0.85)),
            whole('UI62-1', (14,14,16,16), None, 'x', measure=False, snap=False) if False else
            whole('UI75-3_m1', (19.3,29,75.4,84.3), X_('button.iconbox'), 'Store back box', face=(0.6,0.25,0.8,0.4)),
            whole('UI77-1_m1', (12.9,26.4,67.9,71.4), X_('button.iconbox'), 'Codex back box', face=(0.6,0.25,0.8,0.4))], zmax=6)
