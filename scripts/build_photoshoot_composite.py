import os
import math
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops
import numpy as np

# 1. Paths
STAGE_PATH = r"C:\Users\itsup\.gemini\antigravity\brain\17e00f61-319e-4357-a641-7c7181205c68\garden_bloom_studio_stage_png_1794923141012.jpg"
BOTTLE_RAW = r"scratch\bottle_tight.png"
BOX_RAW = r"scratch\box_tight.png"
OPEN_BOX_RAW = r"scratch\open_box_tight.png"
STICKER_PATH = r"assets\stickers\png\14-garden-bloom.png"
OUTPUT_DIR = r"assets\photoshoots"
os.makedirs(OUTPUT_DIR, exist_ok=True)

# 2. Geometric Kufic Emblem Generator
import sys
sys.path.insert(0, os.path.dirname(__file__))
sys.path.insert(0, os.path.abspath("."))
try:
    from generate_all_stickers import generate_kufic_emblem_image
except ImportError:
    from scripts.generate_all_stickers import generate_kufic_emblem_image

def create_branded_closed_box():
    box = Image.open(BOX_RAW).convert('RGBA')
    # Cartouche center on box_tight: (318, 360)
    # Generate gold Kufic logo
    logo = generate_kufic_emblem_image(target_w=125)
    
    # Add subtle drop shadow to emblem for embossed foil realism
    s_alpha = logo.split()[3].filter(ImageFilter.GaussianBlur(2))
    s_img = Image.new('RGBA', logo.size, (50, 40, 20, 140))
    s_img.putalpha(s_alpha)
    
    lx = 318 - logo.width // 2
    ly = 358 - logo.height // 2
    
    # Paste shadow and logo
    box.alpha_composite(s_img, (lx + 2, ly + 3))
    box.alpha_composite(logo, (lx, ly))
    return box

def create_stickered_filled_bottle():
    bottle = Image.open(BOTTLE_RAW).convert('RGBA')
    bw, bh = bottle.size
    
    # Fill glass body with warm golden amber attar oil
    # Glass body spans y from ~255 to 490
    oil_layer = Image.new('RGBA', bottle.size, (0, 0, 0, 0))
    oil_draw = ImageDraw.Draw(oil_layer)
    
    # Warm amber attar color gradient
    for y in range(255, 490):
        # gradient from top amber (218, 160, 45) to deeper bottom amber (195, 130, 25)
        f = (y - 255) / (490 - 255)
        r = int(220 * (1 - f) + 190 * f)
        g = int(165 * (1 - f) + 125 * f)
        b = int(50 * (1 - f) + 20 * f)
        # horizontal span of glass
        oil_draw.line([(20, y), (bw - 20, y)], fill=(r, g, b, 175))
    
    # Mask oil layer to non-black glass pixels of original bottle
    b_arr = np.array(bottle)
    oil_arr = np.array(oil_layer)
    # Glass areas are those with alpha > 150, y between 255 and 490, and not the black borders/caps
    is_glass = (b_arr[:, :, 3] > 150) & (b_arr[:, :, 0] > 60) & (b_arr[:, :, 1] > 60)
    for c in range(3):
        # Blend oil tint onto glass pixels
        b_arr[:, :, c] = np.where(is_glass, np.clip(b_arr[:, :, c] * 0.45 + oil_arr[:, :, c] * 0.65, 0, 255).astype(np.uint8), b_arr[:, :, c])
    
    bottle_filled = Image.fromarray(b_arr, mode='RGBA')
    
    # Apply pristine master sticker on front facet
    sticker = Image.open(STICKER_PATH).convert('RGBA')
    # Sticker facet width: 68 px, height: 220 px
    sw, sh = 68, 222
    sticker_resized = sticker.resize((sw, sh), Image.Resampling.LANCZOS)
    
    # Add subtle white paper sheen / edge bevel
    sticker_arr = np.array(sticker_resized)
    # center is at x=100 on bottle
    sx = 100 - sw // 2
    sy = 265
    
    bottle_filled.alpha_composite(sticker_resized, (sx, sy))
    return bottle_filled

def generate_contact_shadow(cutout, floor_y, scale_y=0.18, blur_radius=8, opacity=0.65):
    cw, ch = cutout.size
    alpha = cutout.split()[3]
    
    # Create shadow mask
    sh_w = cw
    sh_h = int(ch * scale_y)
    sh_mask = alpha.resize((sh_w, sh_h), Image.Resampling.BILINEAR)
    sh_mask = sh_mask.filter(ImageFilter.GaussianBlur(blur_radius))
    
    shadow_img = Image.new('RGBA', (sh_w, sh_h), (12, 10, 8, int(255 * opacity)))
    shadow_img.putalpha(sh_mask)
    return shadow_img

def generate_surface_reflection(cutout, blur_radius=4, max_opacity=0.35):
    cw, ch = cutout.size
    flipped = cutout.transpose(Image.FLIP_TOP_BOTTOM)
    # Apply vertical opacity fade
    f_arr = np.array(flipped)
    fade = np.linspace(max_opacity, 0.0, ch)[:, None]
    f_arr[:, :, 3] = (f_arr[:, :, 3].astype(float) * fade).astype(np.uint8)
    
    refl = Image.fromarray(f_arr, mode='RGBA')
    refl = refl.filter(ImageFilter.GaussianBlur(blur_radius))
    return refl

def build_shot1_hero():
    print("Building Shot 1: Hero Listing Shot (1:1 Square)...")
    stage = Image.open(STAGE_PATH).convert('RGBA')
    stage_w, stage_h = stage.size
    
    # 1. Prepare Box
    branded_box = create_branded_closed_box()
    # Scale box: box is in background behind bottle
    box_w = 340
    box_h = int(branded_box.height * (box_w / branded_box.width))
    box_scaled = branded_box.resize((box_w, box_h), Image.Resampling.LANCZOS)
    
    # 2. Prepare Bottle
    stickered_bottle = create_stickered_filled_bottle()
    # Scale bottle: hero in foreground
    bot_w = 230
    bot_h = int(stickered_bottle.height * (bot_w / stickered_bottle.width))
    bot_scaled = stickered_bottle.resize((bot_w, bot_h), Image.Resampling.LANCZOS)
    
    # Floor level on podium slab is around y = 820
    floor_y = 820
    
    # Placement coordinates:
    # Box sits slightly behind and to the left/right of the bottle
    # Box position: center x around 410, base resting at y = 740
    box_x = 220
    box_y = floor_y - box_h - 40
    
    # Bottle position: centered at x = 540, base resting at y = floor_y
    bot_x = 540 - bot_w // 2
    bot_y = floor_y - bot_h
    
    # 3. Create Shadows
    # Box Shadow
    box_shadow = generate_contact_shadow(box_scaled, floor_y=box_y + box_h, scale_y=0.15, blur_radius=12, opacity=0.55)
    # Bottle Shadow (two layers: sharp tight contact + softer spread)
    bot_contact = generate_contact_shadow(bot_scaled, floor_y=bot_y + bot_h, scale_y=0.10, blur_radius=4, opacity=0.85)
    bot_spread = generate_contact_shadow(bot_scaled, floor_y=bot_y + bot_h, scale_y=0.22, blur_radius=16, opacity=0.45)
    
    # 4. Surface Reflection on wet basalt slate
    bot_refl = generate_surface_reflection(bot_scaled, blur_radius=5, max_opacity=0.30)
    box_refl = generate_surface_reflection(box_scaled, blur_radius=8, max_opacity=0.20)
    
    # Composite layers onto stage in depth order:
    # A. Box Reflection
    stage.alpha_composite(box_refl, (box_x, box_y + box_h - 5))
    # B. Box Shadow
    stage.alpha_composite(box_shadow, (box_x, box_y + box_h - box_shadow.height // 2))
    # C. Box
    stage.alpha_composite(box_scaled, (box_x, box_y))
    
    # D. Bottle Reflection
    stage.alpha_composite(bot_refl, (bot_x, bot_y + bot_h - 5))
    # E. Bottle Shadows
    stage.alpha_composite(bot_spread, (bot_x, bot_y + bot_h - bot_spread.height // 2 + 5))
    stage.alpha_composite(bot_contact, (bot_x, bot_y + bot_h - bot_contact.height // 2))
    # F. Bottle
    stage.alpha_composite(bot_scaled, (bot_x, bot_y))
    
    # 5. Studio Lighting Wrap & Amber Rim Light Accent
    # Add soft warm directional rim highlight along the right facets of the bottle
    rim_layer = Image.new('RGBA', stage.size, (0, 0, 0, 0))
    rim_draw = ImageDraw.Draw(rim_layer)
    # Warm amber glow around bottle edges
    rim_draw.ellipse([bot_x - 10, bot_y - 10, bot_x + bot_w + 10, bot_y + bot_h + 10], outline=(255, 190, 80, 45), width=3)
    rim_layer = rim_layer.filter(ImageFilter.GaussianBlur(6))
    stage.alpha_composite(rim_layer)
    
    # 6. Final Polish & Save
    final_img = stage.convert('RGB')
    out_path = os.path.join(OUTPUT_DIR, "garden-bloom-hero-shot1.jpg")
    final_img.save(out_path, quality=98)
    print(f"Shot 1 saved successfully: {out_path}")
    return out_path

def build_shot2_unboxing():
    print("Building Shot 2: Unboxing Detail Shot (1:1 Square)...")
    stage = Image.open(STAGE_PATH).convert('RGBA')
    
    # Prepare open box
    open_box = Image.open(OPEN_BOX_RAW).convert('RGBA')
    # Scale open box
    obox_w = 420
    obox_h = int(open_box.height * (obox_w / open_box.width))
    obox_scaled = open_box.resize((obox_w, obox_h), Image.Resampling.LANCZOS)
    
    # Prepare bottle
    stickered_bottle = create_stickered_filled_bottle()
    bot_w = 200
    bot_h = int(stickered_bottle.height * (bot_w / stickered_bottle.width))
    bot_scaled = stickered_bottle.resize((bot_w, bot_h), Image.Resampling.LANCZOS)
    
    floor_y = 830
    
    # Open box positioned at center-left
    obox_x = 180
    obox_y = floor_y - obox_h + 10
    
    # Bottle standing proudly in foreground to the right, showing front label clearly
    bot_x = 640 - bot_w // 2
    bot_y = floor_y - bot_h
    
    # Shadows
    obox_shadow = generate_contact_shadow(obox_scaled, floor_y=obox_y + obox_h, scale_y=0.16, blur_radius=14, opacity=0.60)
    bot_contact = generate_contact_shadow(bot_scaled, floor_y=bot_y + bot_h, scale_y=0.10, blur_radius=4, opacity=0.85)
    bot_spread = generate_contact_shadow(bot_scaled, floor_y=bot_y + bot_h, scale_y=0.22, blur_radius=16, opacity=0.45)
    
    # Reflections
    obox_refl = generate_surface_reflection(obox_scaled, blur_radius=8, max_opacity=0.20)
    bot_refl = generate_surface_reflection(bot_scaled, blur_radius=5, max_opacity=0.30)
    
    # Composite:
    # A. Open Box Reflection & Shadow
    stage.alpha_composite(obox_refl, (obox_x, obox_y + obox_h - 5))
    stage.alpha_composite(obox_shadow, (obox_x, obox_y + obox_h - obox_shadow.height // 2))
    # B. Open Box
    stage.alpha_composite(obox_scaled, (obox_x, obox_y))
    
    # C. Bottle Reflection & Shadow
    stage.alpha_composite(bot_refl, (bot_x, bot_y + bot_h - 5))
    stage.alpha_composite(bot_spread, (bot_x, bot_y + bot_h - bot_spread.height // 2 + 5))
    stage.alpha_composite(bot_contact, (bot_x, bot_y + bot_h - bot_contact.height // 2))
    # D. Bottle
    stage.alpha_composite(bot_scaled, (bot_x, bot_y))
    
    # Polish & Save
    final_img = stage.convert('RGB')
    out_path = os.path.join(OUTPUT_DIR, "garden-bloom-unboxing-shot2.jpg")
    final_img.save(out_path, quality=98)
    print(f"Shot 2 saved successfully: {out_path}")
    return out_path

if __name__ == "__main__":
    p1 = build_shot1_hero()
    p2 = build_shot2_unboxing()
    print("ALL BENCHMARK PHOTOSHOOT IMAGES CREATED SUCCESSFULLY!")
