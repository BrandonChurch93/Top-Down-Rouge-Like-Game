"""Stage only the five authorized tougher body t2s with unchanged entry inputs."""
import json

from hb_tougher_jobs import R,W

DIRECT={
    'EN131-2':'VALUE CORRECTION: all large torso, head/beak, breast carapace, digging-tool claws and shielding-root planes should read as coherent chalk ivory (#E5DECB) at tiny size. The broad base clumps stay soot black. Make the one added row of very tall pale bone spikes a clear continuous dorsal silhouette. Black shadow can appear only in the interlocking narrow seams, never as broad grey bark on the pale root torso. Retain the exact eruptions and dirt shape.',
    'EN135-3':'VALUE CORRECTION: paint stark chalk on all broad plate faces (upper scales as well as belly plates), with nearly pure ivory shell scutes and true pitch-black broad flanks and foreclaws. No grey or teal scale field; widen black bands across the middle flank and wide pale plates elsewhere. Twin tall black-iron horns on the single new above-jaw brow crest. Keep forelegged drake-serpent eruption silhouette, jaw direction and sand base locked.',
    'EN136-2':'Only correction: preserve image 1 and brighten and broaden its EXISTING bone-white wolf-fur trim in the front outline, throat mantle, cuffs and the main downward hanging trim pieces, making broad near-ivory top lit fur with distinct charcoal cloth interior still dominant in the coat. Restore the image-2 reserved danger hue ONLY on the raised spearhead; it is the entire intact crystalline cap with clear margin from the top edge and from the hand, compact and bright crimson without reflected reds. All pole, gloves, visor and body stay neutral or cool; no pink reflections. Same exact dark charcoal coat bones and pose.',
    'EN138-2':'VALUE CORRECTION: broad pale pumice-ivory surfaces on both shoulders, all outer face plates, entire back and flank, upper front legs and hips; light value dominates the whole animal, not individual small patches. Show narrow deep soot separations around the chalk plates. One spiked black iron siege collar and one clear row of stark white dorsal spines. Preserve the exact low sprint and jaw direction and all ground-contact knees/paws; no danger warm pink or red hue.',
    'EN138-4':'VALUE CORRECTION: broad ash-ivory outer robe from neck and shoulder down to the boot tops, with broad pale illuminated folds and thin soot hems only; blackened iron at mask and cowl. No red, pink or magenta on finger, sleeve, staff, cowl, grate or armour. ONLY the single hovering orb 20–35 pixels above the left hand carries #CD2449, with a clear transparent gap to the bare fingers, and no red bounce light or sparks outside its own visibly bounded shape. All other glows muted old gold or absent. Keep exact ring staff, raised left-palm pose, and tall spiked iron-and-bone shoulder cowl arch.',
}

for sheet in ('EN131','EN135','EN136','EN138'):
    jobs=[]
    for j in json.loads((R/f'jobs/hb_{sheet}_t1.json').read_text()):
        pic=j['pic']
        if pic not in DIRECT: continue
        p=(W/j['prompt_file']).read_text()
        new=dict(j,take=2,prompt_file=f'r6/prompts/{pic}_t2.txt',filename=f'r6/gen/{pic}_t2')
        if not (W/(new['filename']+'.png')).is_file():
            (W/new['prompt_file']).write_text(p.rstrip()+'\n'+DIRECT[pic]+'\n')
        jobs.append(new)
    (R/f'jobs/hb_{sheet}_t2.json').write_text(json.dumps(jobs,indent=2)+'\n')
