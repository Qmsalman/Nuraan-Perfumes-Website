import os
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 1500
PHOTO_H = 930
PANEL_H = H - PHOTO_H  # 570

# Brand Palette (Quiet Luxury Ivory, Brass & Deep Obsidian/Emerald)
IVORY = (250, 246, 238)
CREAM_CARD = (255, 253, 248)
BRASS = (197, 160, 89)
BRASS_DARK = (152, 117, 50)
OBSIDIAN = (24, 21, 18)
EMERALD = (22, 48, 40)
MUTED = (107, 98, 87)

# Fonts
F_SERIF_BOLD = r"C:\Windows\Fonts\georgiab.ttf"
F_SERIF_ITALIC = r"C:\Windows\Fonts\georgiai.ttf"
F_SERIF = r"C:\Windows\Fonts\georgia.ttf"
F_SANS_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
F_SANS = r"C:\Windows\Fonts\segoeui.ttf"

def font(path, size):
    return ImageFont.truetype(path, size)

f_kicker = font(F_SANS_BOLD, 20)
f_title = font(F_SERIF_BOLD, 56)
f_dna = font(F_SERIF_ITALIC, 24)
f_tier_label = font(F_SANS_BOLD, 17)
f_tier_val = font(F_SERIF, 24)
f_pill = font(F_SANS_BOLD, 18)
f_metric_lbl = font(F_SANS_BOLD, 17)
f_metric_val = font(F_SANS, 20)

def draw_tracked_text(draw, x, y, text, fnt, fill, tracking=3):
    cx = x
    for ch in text:
        draw.text((cx, y), ch, font=fnt, fill=fill)
        bw = draw.textbbox((0, 0), ch, font=fnt)[2]
        cx += bw + tracking

def draw_pill(draw, x, y, text, fnt, bg, fg, border=None, pad_x=16, pad_y=7):
    bbox = draw.textbbox((0, 0), text, font=fnt)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    pw = tw + pad_x * 2
    ph = th + pad_y * 2 + 4
    draw.rounded_rectangle([x, y, x + pw, y + ph], radius=999, fill=bg, outline=border, width=1 if border else 0)
    draw.text((x + pad_x, y + pad_y - 1), text, font=fnt, fill=fg)
    return pw

def build_garnet_preview():
    src = Image.open("Pics/Singles/Gaqrnet 540.png").convert("RGB")
    sw, sh = src.size  # 1792 x 2400

    # Crop the lush center-composition (removes top blank wall and bottom-right AI sparkle)
    # Target aspect ratio = W / PHOTO_H = 1200 / 850 = 1.4117
    crop_w = sw
    crop_h = int(sw / (W / PHOTO_H))  # ~1388
    crop_top = 495  # Captures full white Nuraan box top AND full bottle crystal base + saffron + almonds
    cropped = src.crop((0, crop_top, crop_w, crop_top + crop_h)).resize((W, PHOTO_H), Image.Resampling.LANCZOS)

    canvas = Image.new("RGB", (W, H), IVORY)
    canvas.paste(cropped, (0, 0))

    draw = ImageDraw.Draw(canvas)

    # Soft gold divider bar between photo & sensory panel
    draw.rectangle([0, PHOTO_H - 4, W, PHOTO_H + 2], fill=BRASS)

    # Outer double-hairline brass border inside the sensory panel
    m = 20
    draw.rectangle([m, PHOTO_H + m, W - m, H - m], outline=BRASS, width=2)
    draw.rectangle([m + 7, PHOTO_H + m + 7, W - m - 7, H - m - 7], outline=(224, 203, 162), width=1)

    # Header Section (Left: Kicker, Title, DNA | Right: Badge)
    left_x = 58
    top_y = PHOTO_H + 40
    draw_tracked_text(draw, left_x, top_y, "NURAAN PERFUMES  •  FRENCH COLLECTION", f_kicker, BRASS_DARK, tracking=3)
    draw.text((left_x, top_y + 28), "Garnet 540", font=f_title, fill=EMERALD)
    draw.text((left_x, top_y + 92), "Inspired by MFK Baccarat Rouge 540  •  12ml Pure Attar Oil", font=f_dna, fill=MUTED)

    # Right-aligned "0% Alcohol" Seal
    badge_x = W - 270
    badge_y = top_y + 8
    draw.rounded_rectangle([badge_x, badge_y, W - 58, badge_y + 66], radius=6, fill=EMERALD)
    draw_tracked_text(draw, badge_x + 22, badge_y + 12, "100% PURE OIL", font(F_SANS_BOLD, 16), BRASS, tracking=2)
    draw.text((badge_x + 22, badge_y + 35), "0% Alcohol • Roll-On", font=font(F_SANS, 16), fill=IVORY)

    # Horizontal hairline divider
    div_y = top_y + 132
    draw.line([(left_x, div_y), (W - 58, div_y)], fill=(224, 203, 162), width=1)

    # 3-Column Olfactory Pyramid Cards
    col_y = div_y + 18
    col_gap = 18
    total_inner_w = (W - 58) - left_x
    col_w = (total_inner_w - col_gap * 2) // 3
    col_h = 178

    tiers = [
        ("TOP NOTES", "Opening Impression", ["Bitter Almond", "Royal Saffron", "Jasmine Grandiflorum"]),
        ("HEART NOTES", "Core Signature", ["Amberwood", "Ambergris", "Egyptian Jasmine"]),
        ("BASE NOTES", "24h Dry-Down", ["Fir Resin", "Cedarwood", "Warm Amber & Musk"]),
    ]

    for idx, (t_head, t_sub, t_items) in enumerate(tiers):
        cx = left_x + idx * (col_w + col_gap)
        draw.rounded_rectangle([cx, col_y, cx + col_w, col_y + col_h], radius=8, fill=CREAM_CARD, outline=(218, 194, 146), width=1)
        draw.rectangle([cx + 20, col_y, cx + 80, col_y + 3], fill=BRASS)
        draw_tracked_text(draw, cx + 20, col_y + 16, t_head, f_tier_label, BRASS_DARK, tracking=2)
        draw.text((cx + 20, col_y + 39), t_sub, font=font(F_SERIF_ITALIC, 18), fill=MUTED)
        draw.line([(cx + 20, col_y + 66), (cx + col_w - 20, col_y + 66)], fill=(235, 224, 202), width=1)
        iy = col_y + 78
        for note in t_items:
            draw.ellipse([cx + 20, iy + 9, cx + 27, iy + 16], fill=BRASS)
            draw.text((cx + 37, iy), note, font=font(F_SERIF, 21), fill=OBSIDIAN)
            iy += 30

    # Main Accords Row
    acc_y = col_y + col_h + 18
    draw_tracked_text(draw, left_x, acc_y + 9, "MAIN ACCORDS:", font(F_SANS_BOLD, 16), MUTED, tracking=2)
    px = left_x + 178
    for acc in ["Amber", "Woody", "Warm Spicy", "Metallic", "Aromatic"]:
        pw = draw_pill(draw, px, acc_y, acc, f_pill, bg=(241, 232, 214), fg=EMERALD, border=(197, 160, 89))
        px += pw + 10

    # Performance Metrics Footer Bar
    foot_y = acc_y + 54
    draw.line([(left_x, foot_y), (W - 58, foot_y)], fill=(224, 203, 162), width=1)
    my = foot_y + 16

    metrics = [
        ("LONGEVITY", "14–24 Hours", 5),
        ("PROJECTION (SILLAGE)", "Strong Aura", 4),
        ("IDEAL OCCASION", "Evening • Festive • Date Night", 0),
    ]

    mx = left_x
    widths = [320, 340, 400]
    for (m_lbl, m_val, dots), mw in zip(metrics, widths):
        draw_tracked_text(draw, mx, my, m_lbl, f_metric_lbl, BRASS_DARK, tracking=2)
        draw.text((mx, my + 26), m_val, font=font(F_SERIF_BOLD, 25), fill=EMERALD)
        if dots > 0:
            dy = my + 62
            for d in range(5):
                col = EMERALD if d < dots else (220, 209, 188)
                draw.rounded_rectangle([mx + d * 34, dy, mx + d * 34 + 26, dy + 7], radius=3, fill=col)
        else:
            draw.text((mx, my + 58), "All-Season Unisex Luxury", font=font(F_SANS, 18), fill=MUTED)
        mx += mw

    os.makedirs("sensory_guides", exist_ok=True)
    out_path = os.path.abspath("sensory_guides/garnet-540-sensory-guide.png")
    canvas.save(out_path, quality=95)
    print("Saved preview:", out_path)

if __name__ == "__main__":
    build_garnet_preview()
