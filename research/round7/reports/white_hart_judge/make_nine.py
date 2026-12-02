import json, sys
src = json.load(open('/home/user/workspace/tdr_r6/research/round6/tools/six_windows.json'))
def blk(name, span, leg, upper, neutral, w, kit=None):
    kinds = dict(fire_hind='body', fire_fore='body', fire_ground='air', storm_ridge='coat', storm_ridge_croup='coat', storm_tail='body',
                 steel_breast='coat', steel_rump='coat', blight_flank='coat', frost_muzzle='coat', frost_brow_air='air',
                 frost_brow_air_above_lance='air', frost_breath='air', holy_root='coat', holy_air='air', holy_air_above_lance='air')
    b = dict(name=name, span=span, rider=leg, rider_upper=upper, neutral=neutral, windows={k: [kinds[k], w[k]] for k in kinds})
    if kit: b['kit_boxes'] = kit
    return b
new = {}
new['MO7-1'] = blk('Giant Boar', [29, 105], [47, 36, 58, 64], [44, 0, 70, 46], False, dict(
    fire_hind=[8, 62, 32, 86], fire_fore=[80, 68, 100, 91], fire_ground=[-34, 74, 10, 88],
    storm_ridge=[68, 28, 94, 44], storm_ridge_croup=[20, 40, 48, 60], storm_tail=[4, 42, 28, 60],
    steel_breast=[60, 56, 84, 76], steel_rump=[20, 42, 48, 72], blight_flank=[24, 56, 84, 76],
    frost_muzzle=[84, 40, 107, 64], frost_brow_air=[80, 25, 117, 42], frost_brow_air_above_lance=[70, 0, 117, 21], frost_breath=[103, 46, 142, 68],
    holy_root=[62, 38, 90, 64], holy_air=[64, 24, 96, 40], holy_air_above_lance=[70, 0, 100, 21]))
new['MO2-2'] = blk('Aurochs', [20, 108], [50, 36, 61, 62], [46, 0, 72, 44], False, dict(
    fire_hind=[0, 60, 30, 86], fire_fore=[86, 70, 108, 91], fire_ground=[-34, 74, 2, 88],
    storm_ridge=[68, 28, 92, 48], storm_ridge_croup=[18, 40, 36, 56], storm_tail=[0, 38, 20, 56],
    steel_breast=[68, 46, 88, 74], steel_rump=[18, 42, 36, 66], blight_flank=[24, 56, 88, 74],
    frost_muzzle=[88, 40, 110, 62], frost_brow_air=[84, 25, 120, 40], frost_brow_air_above_lance=[72, 0, 120, 21], frost_breath=[106, 44, 144, 66],
    holy_root=[64, 40, 90, 64], holy_air=[66, 24, 98, 38], holy_air_above_lance=[72, 0, 104, 21]))
new['MO9-3'] = blk('Sabre Cat', [22, 94], [47, 36, 58, 60], [44, 0, 68, 44], False, dict(
    fire_hind=[2, 62, 28, 90], fire_fore=[66, 60, 90, 84], fire_ground=[-34, 76, 3, 90],
    storm_ridge=[62, 30, 84, 46], storm_ridge_croup=[20, 40, 36, 54], storm_tail=[4, 38, 22, 60],
    steel_breast=[64, 40, 88, 66], steel_rump=[20, 42, 36, 64], blight_flank=[22, 54, 78, 72],
    frost_muzzle=[76, 36, 96, 58], frost_brow_air=[72, 28, 112, 44], frost_brow_air_above_lance=[64, 0, 112, 24], frost_breath=[92, 40, 130, 60],
    holy_root=[58, 38, 80, 60], holy_air=[60, 27, 90, 42], holy_air_above_lance=[64, 0, 96, 24]))
new['MO5-3'] = blk('Ivory War Bear', [12, 105], [42, 36, 53, 63], [40, 0, 61, 38], False, dict(
    fire_hind=[10, 70, 36, 91], fire_fore=[70, 70, 92, 90], fire_ground=[-34, 78, 14, 91],
    storm_ridge=[58, 34, 90, 50], storm_ridge_croup=[12, 42, 30, 56], storm_tail=[8, 42, 18, 54],
    steel_breast=[58, 40, 84, 70], steel_rump=[10, 44, 28, 66], blight_flank=[20, 54, 74, 74],
    frost_muzzle=[84, 40, 106, 60], frost_brow_air=[78, 27, 106, 44], frost_brow_air_above_lance=[62, 0, 106, 23], frost_breath=[103, 44, 140, 64],
    holy_root=[56, 38, 82, 62], holy_air=[58, 26, 90, 42], holy_air_above_lance=[60, 0, 100, 23]))
new['MO14-2'] = blk('Ember Wingless Drake', [26, 119], [61, 33, 72, 58], [58, 0, 80, 36], False, dict(
    fire_hind=[8, 64, 36, 86], fire_fore=[86, 60, 104, 91], fire_ground=[-34, 76, 10, 91],
    storm_ridge=[78, 26, 102, 42], storm_ridge_croup=[8, 38, 44, 48], storm_tail=[0, 40, 26, 60],
    steel_breast=[76, 40, 100, 66], steel_rump=[24, 44, 52, 64], blight_flank=[30, 46, 84, 68],
    frost_muzzle=[98, 38, 120, 56], frost_brow_air=[96, 24, 126, 42], frost_brow_air_above_lance=[80, 0, 126, 19], frost_breath=[116, 40, 155, 60],
    holy_root=[74, 38, 96, 60], holy_air=[76, 22, 108, 40], holy_air_above_lance=[80, 0, 112, 19]),
    kit=[[51, 38, 77, 58], [58, 0, 80, 40], [14, 10, 62, 37], [78, 17, 126, 27]])
new['MO12-3'] = blk('Pale Grey Gryphon', [17, 103], [49, 35, 62, 62], [48, 0, 70, 36], False, dict(
    fire_hind=[8, 60, 30, 86], fire_fore=[80, 66, 116, 91], fire_ground=[-34, 76, 10, 91],
    storm_ridge=[68, 26, 96, 44], storm_ridge_croup=[16, 36, 50, 54], storm_tail=[0, 44, 20, 70],
    steel_breast=[70, 38, 94, 64], steel_rump=[14, 46, 40, 72], blight_flank=[20, 48, 80, 72],
    frost_muzzle=[86, 34, 106, 50], frost_brow_air=[84, 25, 116, 46], frost_brow_air_above_lance=[70, 0, 116, 21], frost_breath=[101, 36, 140, 56],
    holy_root=[66, 34, 92, 60], holy_air=[64, 24, 96, 40], holy_air_above_lance=[68, 0, 104, 21]),
    kit=[[58, 38, 78, 60], [48, 0, 70, 36], [0, 8, 50, 37], [66, 19, 116, 27]])
if len(sys.argv) > 1: new.update(json.load(open(sys.argv[1])))
src['_note_kit_boxes'] = "PROPOSAL, read only by six_place_kitbox.py: kit_boxes lists hand-drawn boxes of red and gold kit (cloth, cape, rider, lance). When present, kit is those boxes and the colour test is switched off, so an animal whose own body is red or gold (drake, gryphon beak and talons) can be measured."
src.update(new)
json.dump(src, open('six_windows_ten.json', 'w'), indent=1)
