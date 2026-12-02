"""Post-revive safety window (Screen 23 of SCREENS-run.md, moment 2): Rise again was pressed, the panel is gone,
the fight runs again. The knight stands at 50% health (75 / 150, RULINGS-6 R35) inside a gold safety aura for
2.0 s (revive_safety_s). No panel, no dim, no vignette, no added HUD part: the screen is the run itself.
Run:  bash ../dk_decisions/round7/lead/g2/slot.sh python3 make.py post_revive --text-scale all
"""
from dk import chrome, hud
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import ellipse, group, rect, ring, LayoutError
from screens import victory as V

ID = 'UI65'
TITLE = 'Post-revive safety window'
SHEETS = ['UI65', 'UI30']          # Round 6 UI65-1 to -4 moment 2; Round 5 UI30 moment 2

AURA_L = 1.5                       # PROPOSAL: the ring's half width on the ground, in L (the mount is 1.7 L long)
SLANT = 0.6                        # the ground seen from above at a slant, as the HUD's stand-in boss ring is drawn
INK = {'line': 'rgba(255,214,102,.95)',           # STAND-IN (K): the ring's bright line, the button gold
       'line_soft': 'rgba(255,190,60,.45)',       # STAND-IN (K): its soft outer line
       'glow': 'rgba(255,196,64,.42)',            # STAND-IN (K): the ground glow inside the ring, at its rim
       'rise': 'rgba(255,214,110,.46)'}           # STAND-IN (K): the light rising from the ring


def moments():
    # R35: Health rank 5 and Revive owned: 75 / 150 on the rise. Clock, level, gold and kills are a dash.
    # The foes' shots and danger marks are gone and no hit lands in the window, so no damage number stands.
    hud_state = {'fixture': 'dash', 'hp': 75, 'max_hp': 150, 'damage_numbers': 'off'}
    return [{'id': 'post_revive_safety', 'entry': 'Rise again pressed; any waiting card or chest resolved',
             'state': {'hud': hud_state},
             'note': 'the run again, no panel: the knight in a gold safety aura for 2.0 s, HUD 75 / 150, the other '
                     'HUD values a dash (R35)',
             'ref': '/tmp/ref/pr_up.webp'}]


def aura(S, rider):
    """STAND-IN (K): the safety aura, drawn by code until an effect is painted: a gold ring on the ground round the
    mount, a glow inside its rim and an arch of light rising from it; both leave the rider clear. It wraps the mount only; it is drawn, not a HUD part, and covers no mark outside
    the ring (Screen 23, `What it must never cover`)."""
    l = V.named(S, 'knight_l'); rx = r05(AURA_L * l); ry = r05(rx * SLANT)
    cx, cy = rider.cx, rider.y1 - rider.h * 0.25               # the ground pivot: under the mount's hooves
    b = Box(r05(cx - rx), r05(cy - ry), 2 * rx, 2 * ry)
    lw = max(2, round(l * 0.07))
    up = Box(b.x, r05(cy - 2.2 * l), b.w, r05(2.2 * l))         # the rising light: from the ring's middle line upward
    kids = [
        ellipse(b, f'radial-gradient(closest-side, rgba(255,196,64,0) 45%, {INK["glow"]} 96%, rgba(255,196,64,0) 100%)',
                name='safety aura ground glow', bleed=True),
        # an arch of light over the rider: clear in its middle, so the knight keeps his own colours (seen on the sheet)
        rect(up, f'radial-gradient(ellipse farthest-side at 50% 100%, rgba(255,214,110,0) 58%, {INK["rise"]} 88%, '
                 f'rgba(255,214,110,0) 100%)',
             name='safety aura rising light', bleed=True),
        ring(b.outset(lw), INK['line_soft'], lw * 2, name='safety aura ring, soft line', bleed=True),
        ring(b, INK['line'], lw, name='safety aura ring', bleed=True),
    ]
    return group(Box.ltrb(b.x - 2 * lw, up.y, b.x1 + 2 * lw, b.y1 + 2 * lw), kids, 'gold safety aura, 2.0 s (STAND-IN: by code; Art owed, no kit piece)', bleed=True)


def build(S, m):
    st = m['state']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    run = list(chrome.hud(S, st['hud']))
    under = [e for e in run if str(e.get('name', '')).startswith('the field')]
    if not under: raise LayoutError('dk/hud.py gave no element named "the field ..."; ask the HUD writer')
    rider = hud.rooms(S, st['hud'])['rider']
    # The aura stands on the field, round the rider, under every HUD part: it is laid inside the field's own group,
    # so it is ground with the field and keeps its place on the rider in any window (P2C-161 (b): the field and
    # what stands on it; P2C-170 (b) (2): a small piece of the field takes the ground's transform). It takes no pin.
    scr.add(V.on_field(under, aura(S, rider)))
    scr.add([e for e in run if e not in under])          # the HUD's pieces come with the HUD writer's pins (P2C-151 (c))

    scr.propose('The safety aura is drawn by code: a gold ring on the ground 1.5 L to each side of the mount, a glow '
                'inside its rim and an arch of light rising 2.2 L from it, clear in the middle so the knight keeps his colours. Why: the plan asks for a clear golden ring or aura '
                'that wraps the mount; a ground ring reads at a glance and covers no danger mark outside it. A '
                'painted effect replaces it when one is ordered.')
    scr.propose('The stand-in field keeps its foes where the HUD lays them. Why: no art shows them pushed back; the '
                'push-back (BALANCE-feel.md) is motion, checked in the build, not in a still picture.')
    lay = scr.layout()
    lay['over_field'] = True                                 # the run itself, over the live field (P2C-141 (e), P2C-151 (c))
    return lay
