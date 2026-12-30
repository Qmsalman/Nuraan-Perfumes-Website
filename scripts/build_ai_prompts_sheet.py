import csv
import io
import urllib.request
import subprocess
import os

url = 'https://docs.google.com/spreadsheets/d/1tYv3NN8dPWUWO0zTDuxyvogjDai9C2kVcr_44MfHssY/gviz/tq?tqx=out:csv&gid=356671977'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    reader = csv.reader(io.StringIO(resp.read().decode('utf-8')))
    rows = list(reader)

items = []
for r in rows[1:]:
    if len(r) > 1 and r[1].strip() and not r[1].startswith('ghp_'):
        items.append({
            'name': r[1].strip(),
            'inspiration': r[0].strip(),
            'category': r[2].strip() if len(r) > 2 else '',
            'top': r[3].strip() if len(r) > 3 else '',
            'heart': r[4].strip() if len(r) > 4 else '',
            'base': r[5].strip() if len(r) > 5 else '',
            'accords': r[6].strip() if len(r) > 6 else '',
            'dna': r[8].strip() if len(r) > 8 else ''
        })

archetype_mapping = {
    'Garnet 540': {
        'func': '/sillagesmoke',
        'elements': 'crimson and amber resin smoke trails, glowing burnt sugar crystals, and delicate saffron strands',
        'surface': 'dark reflective obsidian slate',
        'lighting': 'dramatic ruby-amber backlighting with soft gold rim reflections',
        'hook': 'Why spend ₹25,000 for Baccarat Rouge when you can get 24-hour pure oil for ₹699?'
    },
    'Black Night': {
        'func': '/macroflow',
        'elements': 'molten dark espresso ribbons, rich bourbon vanilla cream swirls, and roasted coffee beans',
        'surface': 'matte black textured stone',
        'lighting': 'moody dark-velvet luxury studio lighting with amber highlights',
        'hook': 'The ultimate night-out perfume oil. Warm vanilla, roasted coffee & pure magnetism.'
    },
    'Regent': {
        'func': '/splashfreeze',
        'elements': 'high-speed frozen splashes of Italian neroli citrus oil, floating bergamot slices, and airborne cardamom pods',
        'surface': 'wet dark Italian slate',
        'lighting': 'crisp Mediterranean morning sunlight with high-speed water refractions',
        'hook': 'Smell like royal British elegance. Crisp neroli, fresh citrus, and dark vetiver.'
    },
    'Monarch': {
        'func': '/splashfreeze',
        'elements': 'violent high-speed frozen splashes of juicy golden pineapple slices, dark smoky birch wood chips, and crisp apple wedges',
        'surface': 'rough black basalt stone',
        'lighting': 'heroic golden hour rim lighting, crystal-clear liquid refractions',
        'hook': 'The king of compliments. Pure pineapple & smoky birch that projects all day.'
    },
    'Victor': {
        'func': '/splashfreeze',
        'elements': 'frozen shattering slices of crisp green apple, suspended whole cinnamon bark quills, and wild lavender sprigs',
        'surface': 'wet dark granite rock',
        'lighting': 'vibrant cool evening rim light, glistening water droplets frozen mid-air',
        'hook': 'Lasts 12+ hours in Delhi/Mumbai heat. Sweet spiced apple & beast-mode lavender.'
    },
    'Bayan': {
        'func': '/macroflow',
        'elements': 'cascading thick golden honey ribbons, floating ripe bilberries, and warm glowing amber crystals',
        'surface': 'polished dark walnut wood',
        'lighting': 'warm honeyed golden glow with rich amber depth',
        'hook': 'Sweet, rich & regal. Real honey and amber oil that lingers for 2 days.'
    },
    'Camel Oud': {
        'func': '/macroflow',
        'elements': 'thick spiced caramel ribbons, dark aged Cambodian oud shavings, and velvety crimson rose petals',
        'surface': 'chiseled desert sandstone',
        'lighting': 'warm sunset desert glow with deep golden reflections',
        'hook': 'Pure royal Cambodian oud & warm caramel. Zero alcohol, 100% pure concentrate.'
    },
    'Garden Bloom': {
        'func': '/levitate',
        'elements': 'weightless floating white gardenia blossoms, ripe red berries, and glistening brown sugar crystals',
        'surface': 'white Carrara marble with soft morning shadows',
        'lighting': 'soft diffused morning sunlight, airy ethereal pastel tones',
        'hook': 'Like walking through a fresh royal garden. Floral, sweet, and incredibly gentle on skin.'
    },
    'Shaan': {
        'func': '/levitate',
        'elements': 'weightless floating centifolia rose petals, French lavender sprigs, and smooth aromatic sandalwood shavings',
        'surface': 'brushed titanium slate',
        'lighting': 'clean high-end platinum studio lighting, pristine reflections',
        'hook': 'The cleanest crisp-shirt fragrance oil. Fresh lavender, rose and rich sandalwood.'
    },
    'Wazir': {
        'func': '/splashfreeze',
        'elements': 'high-speed frozen turquoise ocean water splash, bursting juicy watermelon spheres, and suspended white lotus petals',
        'surface': 'wet ocean sea rock with seafoam mist',
        'lighting': 'sunlit azure blue sea mist, sparkling water droplets caught at 1000fps',
        'hook': 'Ice-cold ocean fresh. Projects massive freshness even in 45°C summer heat.'
    },
    'Malik': {
        'func': '/sillagesmoke',
        'elements': 'dramatic curls of frankincense and rich leather smoke, floating Kashmiri saffron threads, and damask rose petals',
        'surface': 'dark aged vintage saddle leather',
        'lighting': 'moody candlelit amber aura with volumetric smoke beams',
        'hook': 'Unapologetic power and luxury. Spiced honey, saffron, and aged royal oud.'
    },
    'Raqeeq': {
        'func': '/levitate',
        'elements': 'weightless floating pink fresh cut rose petals, juicy sliced peach wedges, and a veil of pure white musk vapor',
        'surface': 'smooth blush pink travertine stone',
        'lighting': 'soft romantic golden hour glow, dreamy pastel diffusion',
        'hook': 'Soft, sensual, and unforgettable. Fresh dewy roses and velvety sweet peach.'
    },
    'Amir Majlis': {
        'func': '/sillagesmoke',
        'elements': 'heavy opulent Arabian bakhoor smoke billowing in slow motion, glowing red embers, and floating raw saffron strands',
        'surface': 'ornate black and gold Arabian mosaic tile',
        'lighting': 'regal palace illumination, volumetric golden light shafts through smoke',
        'hook': 'Authentic Arabian royalty in a bottle. Pure Bakhoor, aged oud, and royal saffron.'
    },
    'Surkh Oud': {
        'func': '/sillagesmoke',
        'elements': 'glowing crimson embers, dense pipe tobacco smoke swirls, whole cinnamon quills, and dark agarwood chips',
        'surface': 'charred dark oak barrel top',
        'lighting': 'dark smoldering fire glow, deep red and amber contrasts',
        'hook': 'Warm, intoxicating & dangerous. Red tobacco and smoky oud that lasts through laundry.'
    },
    'Golden Musk': {
        'func': '/prismflare',
        'elements': 'radiant anamorphic golden light sweep, floating sun-drenched Amalfi lemon slices, and glowing gold micro-shimmer dust',
        'surface': 'gleaming gold mirror pedestal',
        'lighting': 'brilliant luxury starburst glints, caustic refractions across crystal glass',
        'hook': 'Pure Liquid Gold. Bright Amalfi lemon, Tahara musk, and compliments everywhere you go.'
    },
    'Safwan Oud': {
        'func': '/macroflow',
        'elements': 'thick salted caramel ribbons, dark roasted coffee beans, and dried aromatic tobacco leaves suspended in amber light',
        'surface': 'dark weathered slate rock',
        'lighting': 'warm coffee-house golden amber lighting, deep rich contrast',
        'hook': 'Smoked coffee, sweet caramel, and Arabian tobacco. An addictive masculine profile.'
    },
    'Cedar': {
        'func': '/levitate',
        'elements': 'zero-gravity floating rustic cedarwood bark chips, emerald cypress needles, and aromatic sandalwood curls',
        'surface': 'damp mossy forest stone',
        'lighting': 'morning woodland sunlight filtering through pine branches, cool atmospheric mist',
        'hook': 'Calm, grounding, and sophisticated. Real mountain cedar and creamy sandalwood.'
    },
    'Nishan': {
        'func': '/macroflow',
        'elements': 'swirling ribbons of molten hazelnut praline, floating whole green cardamom pods, and Ceylon cinnamon quills',
        'surface': 'rich dark mahogany wood',
        'lighting': 'warm dessert amber glow, velvety shadows and liquid gloss',
        'hook': 'Delicious winter gourmand. Warm cinnamon, bourbon vanilla, and decadent praline.'
    },
    'Rumo': {
        'func': '/macroflow',
        'elements': 'decadent golden salted caramel ribbons spiraling in slow motion, cracked roasted pistachios, and rich vanilla orchids',
        'surface': 'warm dark slate stone',
        'lighting': 'velvety warm dessert softbox lighting, glossy caramel reflections',
        'hook': 'The viral Brazilian dessert scent. Warm pistachio, salted caramel, and pure joy.'
    },
    'Island Kiss': {
        'func': '/splashfreeze',
        'elements': 'vibrant high-speed tropical splash of ripe mango nectar, floating passionfruit seeds, and pink raspberry droplets',
        'surface': 'sunlit tropical wet teak wood',
        'lighting': 'radiant golden tropical beach sunlight, vibrant saturated colors',
        'hook': 'Tropical vacation in a bottle. Ripe mango, passionfruit, and sweet coconut water.'
    },
    'Musk Safa': {
        'func': '/levitate',
        'elements': 'pristine morning dew drops suspended in mid-air, weightless white lotus petals, and a soft ethereal white musk mist',
        'surface': 'pure white wet marble slab',
        'lighting': 'pure ethereal high-key daylight, crystal-clear white reflections',
        'hook': 'Pure, clean, spiritual peace. Pure white Tahara musk and morning dew.'
    },
    'Velvet Oud': {
        'func': '/sillagesmoke',
        'elements': 'volumetric violet-tinged cedarwood smoke curling smoothly around the bottle, glowing saffron threads, and velvet damask rose petals',
        'surface': 'deep purple velvet draped over dark stone',
        'lighting': 'dramatic dual purple and gold rim lighting, moody high-fashion contrast',
        'hook': 'Dark floral royalty. Persian saffron, smoky cedar, and damask rose.'
    }
}

constraint_text = 'Do not change the size, style, name, logo of the bottle and the boxes, use them exactly as it is.'

output_rows = []
header = [
    'Fragrance Name',
    'Inspiration / DNA',
    'Category',
    'Visual Function',
    'Olfactory Notes Summary',
    '9:16 Vertical Video Prompt (Reels / Meta Ads)',
    '1:1 Square Video / GIF Prompt (Shopify PDP & Feed)',
    '16:9 Landscape Video Prompt (Hero Banner)',
    'Negative Constraints & Strict Instructions',
    'Ad Hook & Strategy'
]
output_rows.append(header)

for item in items:
    name = item['name']
    arch = archetype_mapping.get(name, {
        'func': '/splashfreeze',
        'elements': 'sparkling water droplets and natural botanical ingredients',
        'surface': 'dark slate stone',
        'lighting': 'luxury studio lighting',
        'hook': '100% pure concentrated perfume oil with 24-hour beast-mode longevity.'
    })
    
    func = arch['func']
    elements = arch['elements']
    surface = arch['surface']
    lighting = arch['lighting']
    hook = arch['hook']
    notes_summary = f"Top: {item['top']} | Heart: {item['heart']} | Base: {item['base']}"
    
    # 9:16 Vertical
    prompt_916 = (
        f"{func} Commercial product shot in 9:16 vertical aspect ratio. The luxury attar bottle labeled '{name}' with its black ribbed dome cap and branded box stands centered on {surface}. "
        f"In slow motion, {elements} dynamically swirl and float around the bottle. {lighting}. "
        f"STRICT REQUIREMENT: {constraint_text} Keep the bottle and box geometry, label typography, and Arabic branding 100% sharp and unaltered. Cinematic 4K, 60fps."
    )
    
    # 1:1 Square
    prompt_11 = (
        f"{func} Seamless looping product GIF in 1:1 square format. The authentic attar bottle labeled '{name}' with its branded packaging stands firmly anchored in the center on {surface}. "
        f"Graceful 240fps slow-motion motion of {elements} orbiting around the bottle without touching or obstructing the front label. {lighting}. "
        f"STRICT REQUIREMENT: {constraint_text} Perfectly steady camera, zero wobble, pristine glass and label clarity. Seamless infinite loop."
    )
    
    # 16:9 Landscape
    prompt_169 = (
        f"{func} Cinematic wide-screen website hero banner in 16:9 horizontal format. The luxury perfume oil bottle '{name}' alongside its premium box is positioned in the center-right on a wide {surface}. "
        f"Volumetric slow-motion atmosphere featuring {elements} expanding across the panoramic frame. {lighting}. "
        f"STRICT REQUIREMENT: {constraint_text} Clean open negative space on the left for website copy, ultra-sharp 8K resolution, zero visual distortion."
    )
    
    negative_constraints = (
        f"{constraint_text} No label warping, no text alteration, no misspelled names, no morphing glass, no cap changing color, no floating artifacts obscuring label, no camera shake, no low resolution."
    )
    
    output_rows.append([
        name,
        item['dna'] or item['inspiration'],
        item['category'],
        func,
        notes_summary,
        prompt_916,
        prompt_11,
        prompt_169,
        negative_constraints,
        hook
    ])

csv_file_path = os.path.abspath('ai_video_prompts.csv')
with open(csv_file_path, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
    writer.writerows(output_rows)

print(f'Successfully wrote {len(output_rows)} rows to {csv_file_path}')
