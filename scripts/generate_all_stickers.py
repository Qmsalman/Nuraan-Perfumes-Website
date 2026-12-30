import os
import math
from PIL import Image, ImageDraw, ImageFont
import numpy as np

# Ensure target directories exist
ASSETS_DIR = r"c:\Users\itsup\Downloads\Nuraan Perfumes\assets\stickers"
PNG_DIR = os.path.join(ASSETS_DIR, "png")
SVG_DIR = os.path.join(ASSETS_DIR, "svg")
os.makedirs(PNG_DIR, exist_ok=True)
os.makedirs(SVG_DIR, exist_ok=True)

# Master list of all 23 stickers
STICKERS = [
    {"id": "00-nuraan-perfumes", "name": "NURAAN PERFUMES", "display": "Nuraan Perfumes (Brand Label)"},
    {"id": "01-garnet-540", "name": "GARNET 540", "display": "Garnet 540"},
    {"id": "02-regent", "name": "REGENT", "display": "Regent"},
    {"id": "03-monarch", "name": "MONARCH", "display": "Monarch"},
    {"id": "04-cedar", "name": "CEDAR", "display": "Cedar"},
    {"id": "05-victor", "name": "VICTOR", "display": "Victor"},
    {"id": "06-rumo", "name": "RUMO", "display": "Rumo"},
    {"id": "07-musk-safa", "name": "MUSK SAFA", "display": "Musk Safa"},
    {"id": "08-shaan", "name": "SHAAN", "display": "Shaan"},
    {"id": "09-wazir", "name": "WAZIR", "display": "Wazir"},
    {"id": "10-nishan", "name": "NISHAN", "display": "Nishan"},
    {"id": "11-malik", "name": "MALIK", "display": "Malik"},
    {"id": "12-raqeeq", "name": "RAQEEQ", "display": "Raqeeq"},
    {"id": "13-velvet-oud", "name": "VELVET OUD", "display": "Velvet Oud"},
    {"id": "14-garden-bloom", "name": "GARDEN BLOOM", "display": "Garden Bloom"},
    {"id": "15-black-night", "name": "BLACK NIGHT", "display": "Black Night"},
    {"id": "16-golden-musk", "name": "GOLDEN MUSK", "display": "Golden Musk"},
    {"id": "17-island-kiss", "name": "ISLAND KISS", "display": "Island Kiss"},
    {"id": "18-bayan", "name": "BAYAN", "display": "Bayan"},
    {"id": "19-camel-oud", "name": "CAMEL OUD", "display": "Camel Oud"},
    {"id": "20-amir-majlis", "name": "AMIR MAJLIS", "display": "Amir Majlis"},
    {"id": "21-safwan-oud", "name": "SAFWAN OUD", "display": "Safwan Oud"},
    {"id": "22-surkh-oud", "name": "SURKH OUD", "display": "Surkh Oud"},
]

# Standard 12ml tall flacon label dimensions
W = 800
H = 2640
OUTER_RADIUS = 65
BORDER_INSET = 45
BORDER_WIDTH = 14
BORDER_RADIUS = 48

# Geometric Kufic Logo Rectangles (Base 157 x 200)
KUFIC_RECTS = [
    (1, 31, 15, 23),      # dot top col 1
    (1, 62, 15, 138),     # stem col 1
    (16, 187, 8, 13),     # col 1-2 bottom connector
    (24, 31, 15, 169),    # stem col 2
    (48, 0, 15, 140),     # tall stem col 3
    (48, 151, 15, 21),    # dot bottom col 3
    (71, 31, 15, 169),    # stem col 4
    (94, 32, 15, 108),    # stem col 5
    (94, 151, 15, 21),    # dot bottom col 5
    (109, 32, 9, 15),     # col 5-6 top connector
    (109, 125, 9, 15),    # col 5-6 bottom connector
    (118, 32, 15, 168),   # stem col 6
    (133, 125, 8, 15),    # col 6-7 connector
    (141, 31, 15, 23),    # dot top col 7
    (141, 62, 15, 78),    # stem col 7
    (141, 151, 15, 21),   # dot bottom col 7
]

def generate_kufic_emblem_image(target_w=450):
    base_w = 157
    base_h = 200
    scale = target_w / base_w
    target_h = int(base_h * scale)
    
    mask = Image.new('L', (target_w, target_h), 0)
    mdraw = ImageDraw.Draw(mask)
    for (x, y, w, h) in KUFIC_RECTS:
        mdraw.rectangle([x * scale, y * scale, (x + w) * scale, (y + h) * scale], fill=255)
    
    # Gold foil metallic gradient texture
    gold = Image.new('RGBA', (target_w, target_h), (0, 0, 0, 0))
    for y in range(target_h):
        factor = y / target_h
        r = int(216 * (1 - factor) + 172 * factor)
        g = int(172 * (1 - factor) + 128 * factor)
        b = int(72 * (1 - factor) + 38 * factor)
        for x in range(target_w):
            gold.putpixel((x, y), (r, g, b, 255))
            
    gold.putalpha(mask)
    return gold

def render_tracked_text(txt, font, tracking_px=10):
    dummy = Image.new('RGBA', (1, 1))
    d = ImageDraw.Draw(dummy)
    char_widths = []
    for c in txt:
        bbox = d.textbbox((0, 0), c, font=font)
        char_widths.append(bbox[2] - bbox[0])
    
    total_w = sum(char_widths) + tracking_px * (len(txt) - 1)
    bbox_full = d.textbbox((0, 0), txt, font=font)
    text_h = bbox_full[3] - bbox_full[1] + 50
    
    txt_img = Image.new('RGBA', (total_w + 50, text_h), (255, 255, 255, 0))
    td = ImageDraw.Draw(txt_img)
    cur_x = 25
    for c in txt:
        td.text((cur_x, 15), c, fill=(0, 0, 0, 255), font=font)
        c_w = td.textbbox((0, 0), c, font=font)
        cur_x += (c_w[2] - c_w[0]) + tracking_px
    return txt_img

def calculate_typography_params(text_len):
    # Dynamically scale font size and tracking for balanced visual weight
    if text_len <= 5: # e.g. CEDAR, RUMO
        return 185, 20
    elif text_len <= 8: # e.g. MONARCH, REGENT, VICTOR, MALIK, WAZIR, NISHAN
        return 185, 14
    elif text_len <= 11: # e.g. MUSK SAFA, VELVET OUD, BLACK NIGHT, ISLAND KISS
        return 180, 10
    elif text_len <= 13: # e.g. GARDEN BLOOM
        return 180, 8
    else: # e.g. NURAAN PERFUMES (15 chars)
        return 155, 7

def generate_png_sticker(item, emblem_img):
    sticker = Image.new('RGBA', (W, H), (255, 255, 255, 0))
    draw = ImageDraw.Draw(sticker)
    
    # Outer white label with rounded corners
    draw.rounded_rectangle([0, 0, W, H], radius=OUTER_RADIUS, fill=(255, 255, 255, 255))
    
    # Inset black border
    draw.rounded_rectangle(
        [BORDER_INSET, BORDER_INSET, W - BORDER_INSET, H - BORDER_INSET],
        radius=BORDER_RADIUS,
        outline=(0, 0, 0, 255),
        width=BORDER_WIDTH
    )
    
    # Paste Gold Kufic Emblem
    emblem_x = (W - emblem_img.width) // 2
    emblem_y = BORDER_INSET + 80
    sticker.paste(emblem_img, (emblem_x, emblem_y), emblem_img)
    
    # Render Vertical Text
    text = item["name"]
    font_size, tracking = calculate_typography_params(len(text))
    font = ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf', font_size)
    
    txt_img = render_tracked_text(text, font, tracking_px=tracking)
    txt_rot = txt_img.rotate(90, expand=True) # Rotated 270 deg (reads upward towards logo)
    
    text_area_top = emblem_y + emblem_img.height + 70
    text_area_bottom = H - BORDER_INSET - 60
    available_h = text_area_bottom - text_area_top
    
    text_x = (W - txt_rot.width) // 2
    text_y = text_area_top + (available_h - txt_rot.height) // 2
    sticker.paste(txt_rot, (text_x, text_y), txt_rot)
    
    png_path = os.path.join(PNG_DIR, f"{item['id']}.png")
    sticker.save(png_path)
    return sticker

def generate_svg_sticker(item):
    text = item["name"]
    font_size, tracking = calculate_typography_params(len(text))
    
    base_w = 157
    base_h = 200
    target_w = 450
    scale = target_w / base_w
    target_h = int(base_h * scale)
    
    emblem_x = (W - target_w) / 2
    emblem_y = BORDER_INSET + 80
    
    kufic_svg_parts = []
    for (x, y, w, h) in KUFIC_RECTS:
        rx = emblem_x + x * scale
        ry = emblem_y + y * scale
        rw = w * scale
        rh = h * scale
        kufic_svg_parts.append(f'<rect x="{rx:.1f}" y="{ry:.1f}" width="{rw:.1f}" height="{rh:.1f}" fill="url(#goldGradient)" />')
        
    text_center_x = W / 2
    text_center_y = emblem_y + target_h + 70 + (H - BORDER_INSET - 60 - (emblem_y + target_h + 70)) / 2
    
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
  <defs>
    <linearGradient id="goldGradient" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#D8AC48" />
      <stop offset="50%" stop-color="#C59B27" />
      <stop offset="100%" stop-color="#A27718" />
    </linearGradient>
  </defs>
  
  <!-- Outer Rounded Label -->
  <rect x="0" y="0" width="{W}" height="{H}" rx="{OUTER_RADIUS}" ry="{OUTER_RADIUS}" fill="#FFFFFF" />
  
  <!-- Inset Black Frame -->
  <rect x="{BORDER_INSET}" y="{BORDER_INSET}" width="{W - 2*BORDER_INSET}" height="{H - 2*BORDER_INSET}" rx="{BORDER_RADIUS}" ry="{BORDER_RADIUS}" fill="none" stroke="#000000" stroke-width="{BORDER_WIDTH}" />
  
  <!-- Kufic Emblem in Gold -->
  <g id="kufic-emblem">
    {''.join(kufic_svg_parts)}
  </g>
  
  <!-- Vertical Text (Reading upwards towards logo) -->
  <text x="{text_center_x:.1f}" y="{text_center_y:.1f}" 
        font-family="Georgia, serif" font-weight="bold" font-size="{font_size}" letter-spacing="{tracking/10:.1f}px" 
        fill="#000000" text-anchor="middle" dominant-baseline="central" 
        transform="rotate(-90 {text_center_x:.1f} {text_center_y:.1f})">{text}</text>
</svg>'''

    svg_path = os.path.join(SVG_DIR, f"{item['id']}.svg")
    with open(svg_path, 'w', encoding='utf-8') as f:
        f.write(svg)

def build_contact_sheet(stickers_map):
    COLS = 6
    ROWS = 4
    CELL_W = 420
    CELL_H = 1450
    SHEET_W = COLS * CELL_W + 160
    SHEET_H = ROWS * CELL_H + 340
    
    sheet = Image.new('RGB', (SHEET_W, SHEET_H), (245, 243, 238))
    sdraw = ImageDraw.Draw(sheet)
    
    title_font = ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf', 72)
    sub_font = ImageFont.truetype('C:/Windows/Fonts/georgia.ttf', 36)
    label_font = ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf', 30)
    
    # Header
    sdraw.text((80, 60), "NURAAN PERFUMES — COMPLETE 23 BOTTLE STICKER COLLECTION", fill=(40, 20, 20), font=title_font)
    sdraw.text((80, 150), "Production Master Stickers for 12ml Luxury Octagonal Attar Flacons • 1x Brand + 22 Fragrances", fill=(120, 100, 90), font=sub_font)
    sdraw.line([(80, 210), (SHEET_W - 80, 210)], fill=(200, 185, 170), width=3)
    
    for idx, item in enumerate(STICKERS):
        r = idx // COLS
        c = idx % COLS
        
        cx = 80 + c * CELL_W
        cy = 250 + r * CELL_H
        
        stk = stickers_map[item['id']]
        stk_thumb = stk.resize((CELL_W - 80, CELL_H - 150), Image.Resampling.LANCZOS)
        
        # Draw soft shadow under sticker
        shadow_box = [cx + 38, cy + 8, cx + 38 + stk_thumb.width + 4, cy + 8 + stk_thumb.height + 4]
        sdraw.rounded_rectangle(shadow_box, radius=20, fill=(215, 210, 200))
        
        sheet.paste(stk_thumb, (cx + 40, cy), stk_thumb)
        
        lbl = f"#{idx+1:02d} {item['display']}"
        bbox = sdraw.textbbox((0, 0), lbl, font=label_font)
        lbl_x = cx + 40 + (stk_thumb.width - (bbox[2] - bbox[0])) // 2
        sdraw.text((lbl_x, cy + stk_thumb.height + 25), lbl, fill=(20, 20, 20), font=label_font)
        
    sheet_path = os.path.join(ASSETS_DIR, "stickers_contact_sheet.png")
    sheet.save(sheet_path)
    print(f"Contact sheet saved: {sheet_path}")

if __name__ == "__main__":
    print("Generating all 23 stickers...")
    emblem_img = generate_kufic_emblem_image(target_w=450)
    stickers_map = {}

    for idx, item in enumerate(STICKERS):
        stk = generate_png_sticker(item, emblem_img)
        generate_svg_sticker(item)
        stickers_map[item['id']] = stk
        print(f"[{idx+1}/23] Done: {item['name']}")

    build_contact_sheet(stickers_map)
    print("ALL 23 STICKERS GENERATED SUCCESSFULLY IN PNG AND SVG!")
