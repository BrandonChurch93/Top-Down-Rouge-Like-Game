from common import *
N = dict(measure=False, snap=False)
go('toggle_slider_stepper', [
   whole('UI69-4_m6', (633,224,724,263), X_('toggle.track.on', fit='h'), 'Settings toggle, On, lying phone picture (kit: toggle.track.on, its knob not laid on)', pad=3, **N),
   whole('UI69-4_m6', (647,225,684,262), X_('knob.round'), 'Toggle knob (kit: knob.round)', pad=3, **N),
   whole('UI69-4_m6', (560,165,755,208), P_('stepper.plate'), 'Settings stepper "Big hits" (kit: stepper.plate, arrows not laid on)', pad=3, face=(0.3,0.25,0.36,0.75), win=4),
   whole('UI69-2_m6', (340,139,446,171), P_('bar.groove.track'), 'Settings slider, tablet picture, sizes not true pt (kit: bar.groove.track at the track height + nothing else)', pad=3, kit_box=(84,8), **N),
   whole('UI69-2_m6', (420,139,446,171), X_('knob.round'), 'Slider knob (kit: knob.round)', pad=3, **N),
   whole('UI69-2_m6', (384,201,463,239), X_('toggle.track.on', fit='h'), 'Settings toggle, tablet picture (kit: toggle.track.on)', pad=3, **N)], zmax=5)
