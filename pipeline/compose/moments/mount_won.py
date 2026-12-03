"""The build's own moments of Mount won, laid over the planning's module (screens/mount_won.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2. The planning's module lays any of
the eight mounts a lord gives (MOUNTS, LAND_OF: the land's painting behind the mount's own picture, both stand-ins
until the reveal paintings land), and its list composes four: the Giant Boar, the Gryphon, the White Hart and the
longest name, the Wingless Drake. The other four have no file, so the game has nothing to show the mount in when
their lords first fall. more() below asks the module for those four, each by its own id in the module's own state;
build() is the module's, unchanged.
"""
SUFFIX = '_not_approved'


def more(mod):
    laid = {m['state']['mount'] for m in mod.moments()}
    out = []
    for mount in mod.MOUNTS:
        if mount in laid: continue
        out.append({
            'id': mount[len('mount_'):] + SUFFIX,
            'entry': f'Victory over the lord of {mod.LAND_OF[mount]}, Next',
            'state': {'mount': mount},
            'note': 'NOT APPROVED. PROPOSAL moment (not in the list): layout fixture, values not modelled (rule FX). The reveal as the '
                    f'module lays it for any mount, with `{mount}` and the painting of its land {mod.LAND_OF[mount]}: MOUNT WON, the '
                    'name, CONTINUE; no wallet, no arrow (WL, M74). Both pictures are the module\'s stand-ins: the reveal painting is owed.'})
    return out
