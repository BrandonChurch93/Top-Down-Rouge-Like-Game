"""The build's own moments of the lessons, laid over the planning's module (screens/teach_captions.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2 for O83 of the owed list (the third
screens agent's finding: "A keyboard on an iPad or a touch on the computer has no composed plate").

Hold to ride shows the icon of the device last used (the module's own words, R8: "Hold to ride with the icon of
the device last used"), and the module's list lays each icon on the shapes it is most used with: `teach_ride`
gives the three touch shapes the ring and knob and the computer the W A S D caps; `teach_ride_controller` lays
the left stick on the sideways phone and the computer. What is last used is not the device's shape (a keyboard
or a controller attached to a touch device, a touch screen on a computer), so the other pairs of an icon and a
shape have no file. more() asks the module for each pair its own list leaves out, in the module's own state of
the first ride with the device named (its build reads `state.device`); build() is the module's, unchanged. The
mouse's two lessons are the computer's alone and stay as the list has them.

NOT LAID: the touch's ring and knob on the computer. The library refuses it (dk/shapes.py, using(): "the computer
has no touch (LR-K4 (1))"), and nothing here goes round a ruling of the planning: more() asks the touch's icon of
the touch shapes alone, which the list lays already. The computer keeps the keys' caps until it is ruled.
"""
END = '_not_approved'
RIDE = 'teach_ride'
PAD = 'teach_ride_controller'
SAID = {'touch': 'the touch screen', 'keys': 'a keyboard', 'pad': 'a controller'}
ICON = {'touch': 'the ring and knob', 'keys': 'the W A S D caps', 'pad': 'the left stick'}
NAME = {'touch': 'touch', 'keys': 'keys', 'pad': 'controller'}


def more(mod):
    from dk import shapes
    listed = {m['id']: m for m in mod.moments()}
    ride = listed[RIDE]
    # the shapes the module's own list lays each device's icon on: `teach_ride` by the shape's own device, the
    # controller's by its moment's shapes
    laid = {'touch': [], 'keys': [], 'pad': list(listed[PAD].get('shapes', shapes.NAMES))}
    for sn in shapes.NAMES: laid[shapes.get(sn, 1.0).device].append(sn)
    out = []
    for device in ('keys', 'touch', 'pad'):
        left = [sn for sn in shapes.NAMES if sn not in laid[device] and (device != 'touch' or shapes.get(sn, 1.0).is_touch)]
        if not left: continue
        out.append({
            'id': f'{RIDE}_{NAME[device]}{END}', 'entry': f'Run start, first ride, {SAID[device]} was used last',
            'state': dict(ride['state'], device=device), 'shapes': left,
            'note': f'NOT APPROVED. PROPOSAL moment (not in the list): Hold to ride with {ICON[device]} on '
                    f'{", ".join(left)}, the shapes the list does not lay that icon on (R8: the icon of the device '
                    'last used, not of the shape). The module\'s own build of the lesson, its place and its words.',
            'ref': ride.get('ref')})
    return out
