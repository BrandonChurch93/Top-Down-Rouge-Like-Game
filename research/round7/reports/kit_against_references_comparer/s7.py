from common import *
go('header_bar', [end('UI75-3_m1', (9,22,384,95), P_('header.bar'), 'Store header bar', end=110, face=(0.25,0.75,0.4,0.9), win=5),
                  end('UI71-3_m1', (9,40,387,102), P_('header.bar'), 'Land view header bar', end=110, face=(0.3,0.78,0.45,0.9), win=5),
                  end('UI79-3_m1', (3,4,387,66), P_('header.bar'), 'Codex header bar', end=110, face=(0.25,0.78,0.4,0.9), win=5)], zmax=5)
go('button_warn', [whole('UI69-3_m5', (191,531,361,579), P_('button.iron', tint='#5D2B28'), 'Delete save for good: DELETE SAVE (kit: button.warn = button.iron tinted #5D2B28)', face=(0.03,0.3,0.08,0.7), win=5),
                   whole('UI69-3_m4', (203,529,360,575), P_('button.iron'), 'Delete local save: CONTINUE (kit: button.iron)', face=(0.03,0.3,0.08,0.7), win=5),
                   whole('UI69-3_m3', (203,563,360,611), P_('button.iron'), 'Import save: IMPORT, disabled (kit: button.iron, no disabled piece)', face=(0.03,0.3,0.08,0.7), win=5)], zmax=5)
go('field_text', [whole('UI69-3_m3', (34,426,360,475), F_('field.text'), 'Import save code field', face=(0.03,0.3,0.08,0.7), win=5),
                  whole('UI69-3_m2', (36,372,358,405), F_('plate.row'), 'Import save summary row (kit: plate.row)', face=(0.55,0.3,0.6,0.7), win=4)], zmax=4.5)
go('scroll', [whole('UI71-3_m1', (355,434,369,766), P_('scroll.track'), 'Land view scroll track with its thumb (kit: scroll.track)', measure=False, snap=False, pad=4, clip=(0,0,14,60)),
              whole('UI71-3_m1', (356,439,368,466), P_('scroll.thumb'), 'Land view scroll thumb', measure=False, snap=False, pad=4)], zmax=8)
