#!/usr/bin/env python3
# Prints, for the lands named, each roster entry with keyword flags only (no plan prose).
import json,re,sys
MAT='iron steel plate mail armour armor helm chain brass bronze gold golden copper leather hide fur pelt hair wool bone bones skull skeleton skeletal antler horn horns tusk tusks tusked wood wooden bark root roots vine vines thorn thorns briar moss fungus fungal mushroom spore spores stone rock boulder sandstone marble sand dust ice icy frost frozen snow ash ashen ember embers cinder fire flame lava magma obsidian glass crystal wing wings winged feather feathers feathered beak talon talons crow raven owl bat vulture hawk moth wasp insect beetle chitin shell carapace spider web slime mud bog mire swamp water wet toad frog scale scales scaled serpent snake lizard cloth robe robes rag rags hood hooded cloak cape linen silk spirit ghost wisp wraith shade spectral light halo dawn rune runes drum pipe pipes bell chime banner keg barrel sack troll ogre goblin orc boar wolf hound dog rat bear stag elk goat ram hog pig fae fairy sprite witch hag imp golem draugr husk knight soldier acolyte cultist priest monk tree treant shrub bush egg larva worm maggot leech eel fish crab'.split()
ATK='cleaver axe sword blade dagger knife spear lance javelin pike halberd club mace hammer maul flail whip staff scythe sickle hook claw claws bite jaw jaws fang fangs tusk gore horn headbutt shoulder fist kick stomp slam shove shield buckler crossbow bow arrow bolt sling stone rock throw thrown hurl spit glob acid venom bile breath fire flame ember ice shard keg bomb fuse blast explode burst pop spore gas cloud charge ram rush leap pounce dive swoop talon peck beak sting burrow erupt tunnel dig raise summon call ritual chant horn drum pipe trill bell chime banner rally howl roar screech hiss caw croak snarl growl bark grunt shriek wail whistle rattle snap crack split shell'.split()
r=json.load(open('roster.json'))
def hits(txt,words):
    t=re.findall(r"[a-z]+",txt.lower()); s=set(t)
    return [w for w in words if w in s]
for x in r:
    if x['land'] not in sys.argv[1:]: continue
    f=x['fields']
    atk=f.get('Attack on this body') or f.get('Attacks') or ''
    look=f['Look'].split(':',1)[1]
    print(f"{x['n']:>2} {x['land']} {x['section'][:3]} {x['key']:<7} {x['name'][:34]:<34} | {x['f_behaviour']} | {x['f_size']} | {x['f_stats'][:40]} | L{x['f_first met'][-1]}")
    print('    mat:',' '.join(hits(look,MAT))[:150])
    print('    atk:',' '.join(hits(atk,ATK))[:150])
