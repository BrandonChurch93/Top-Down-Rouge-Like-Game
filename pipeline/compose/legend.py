"""legend.py: the key legend of the Pause under a prompt that stands over it.

The keeper's row O3076 (floor reader 8's finding; the lead's word fr8r209 of Dec 11, 2026, 1:12 PM MT: "CANCEL ...
under leave_prompt, end_run_confirm and restart_confirm the legend reads Esc CANCEL, and no pair names a control that
does nothing").

THE FAULT, a layout's: a prompt's file holds the Pause whole under its dim layer, as the planning's module of the
Pause lays it for a page with no prompt over it: its key legend pairs the cap of Escape with RESUME. Under the prompt
RESUME takes no press, and the key cancels the prompt back to the Pause (src/app/inputs/intents.ts, `back`: "cancel
from its prompts"). So the file says one thing and the key does another.

THE PLAN: game-plan/GAME-PLAN-settings.md l.289, the row "Pause and Leave/Restart confirm", its keyboard cell:
"`Esc`/`P` resumes or cancels confirm (LR59)"; l.316 (the destructive prompts open with the focus on Cancel);
game-plan/LEAD-RULINGS.md LR242 (5): "On the computer the key legend names the key with the word".

WHAT IS HELD HERE, by the files' own names and nothing typed of a screen but the two words' keys:
  told(S, lay)       the laid file of a prompt, the word of the Pause's legend that stands beside the key that resumes
                     changed for the word of the prompts' own Cancel, IN THE BOX the Pause's word has: the row is the
                     Pause's own, laid by its own module, so the legend is as high and every cap and every other word
                     stands where the Pause alone holds it, and nothing of the Pause hops when a prompt opens or
                     shuts (the row O2659's rule of the prompts). A word of Cancel wider than that box stops the run.
  windows(mod)       the moments the game carries of a prompt's module, the shapes and the Text sizes where the
                     file the module lays changes with the legend so told: found by laying each, never listed.
  moments(mod, why)  the build's moments for those windows, one shape and one Text size each, carried IN PLACE of
                     the planning's file for that window alone (src/ui/layouts/CARRY.json `inPlace`).
A screen's moments/<screen>.py lays every moment of its own through told(): the twins of the room under a banner and
the prompts laid lower read the same word.
"""
import copy, json, math

RESUME = 'run.pause.resume'                    # the word the Pause's own legend pairs with the key that resumes
CANCEL = 'run.pause.leave_cancel'              # the word of the three prompts' own Cancel (their modules' `cancel=`)
MARK = '_legend_cancel_not_approved'
HAIR = 1e-6


def _legends(node):
    """Every element of the laid file that holds a key cap among its children: a key legend's row."""
    if isinstance(node, list):
        for kid in node: yield from _legends(kid)
    elif isinstance(node, dict):
        kids = node.get('children') or []
        if any(str(k.get('part', '')).startswith('key.') for k in kids if isinstance(k, dict)): yield node
        for v in node.values():
            if isinstance(v, (list, dict)): yield from _legends(v)


def told(S, lay):
    """The laid file with the Pause's legend naming the prompts' Cancel where it names RESUME (see the head of the
    file). The file handed in is left as it is; where no legend holds the word, the same file comes back."""
    from dk.el import K, LayoutError, width_of, words
    said = words(K(CANCEL))
    out = copy.deepcopy(lay); n = 0
    for row in _legends(out):
        for kid in row['children']:
            if kid.get('text_key') != RESUME or 'part' in kid: continue        # the word of a pair, never a button
            # The library's own measure of a legend's word (dk.widgets.legend): its width on one line, up, and its two points.
            need = math.ceil(width_of(S, said, 'fine')) + 2
            if need > kid['box'][2] + HAIR:
                raise LayoutError(f'the word of Cancel in the legend under a prompt is wider ({need:g}) than the box of the Pause\'s own word ({kid["box"][2]:g}): report it to the lead')
            kid['text_key'] = CANCEL; kid['name'] = f'legend {said.text}'; n += 1
    return out if n else lay


def windows(mod):
    """[(the planning's moment, the shape's name, the Text size)] of the moments the game carries of this screen
    (src/ui/layouts/CARRY.json `screens`), where the file the module lays changes with the legend told."""
    from dk import shapes
    import banner_room
    carried = json.load(open(banner_room.CARRY, encoding='utf-8'))['screens'][mod.__name__.rsplit('.', 1)[-1]]
    flat = lambda lay: json.dumps(lay, sort_keys=True, ensure_ascii=False)
    out = []
    for m in mod.moments():
        if m['id'] not in carried: continue
        for sc in shapes.TEXT_SCALES:
            if 'text_scale' in m and m['text_scale'] != sc: continue
            for sn in shapes.NAMES:
                if sn not in m.get('shapes', shapes.NAMES): continue
                S = shapes.get(sn, sc)
                plain = mod.build(S, m)
                if flat(plain) != flat(told(S, plain)): out.append((m, sn, sc))
    return out


def moments(mod, why, mark=MARK, taken=()):
    """The build's moments: each window of windows() as a moment of its own, `<id><mark>`, for its one shape and its
    one Text size. mark: the name the carry knows the screen's in-place moment by (left out: this file's).
    taken: the windows (the planning's id, the shape, the Text size) another cure lays under that name already."""
    out = []
    for m, sn, sc in windows(mod):
        if (m['id'], sn, sc) in taken: continue
        out.append(dict(m, id=m['id'] + mark, of=m['id'], shapes=[sn], text_scale=sc,
                        note=f'NOT APPROVED. The planning\'s moment `{m["id"]}` on {sn} at Text size {sc:g}, the key legend of the Pause under the prompt '
                             f'naming the prompt\'s own Cancel beside the key that cancels it (row O3076): {why} Carried in place of the planning\'s file '
                             f'for this window alone.'))
    return out
