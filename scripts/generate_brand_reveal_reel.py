import os
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import imageio.v2 as imageio

W, H = 1080, 1920
FPS = 30

# Fonts (Windows Georgia + Segoe UI)
FONT_SERIF_BOLD = r"C:\Windows\Fonts\georgiab.ttf"
FONT_SERIF_ITALIC = r"C:\Windows\Fonts\georgiai.ttf"
FONT_SERIF = r"C:\Windows\Fonts\georgia.ttf"
FONT_SANS_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_SANS = r"C:\Windows\Fonts\segoeui.ttf"

# Brand Palette
IVORY = (250, 246, 238)
BRASS = (212, 175, 106)
DARK_SCRIM = (16, 14, 12)

def load_font(path, size):
    return ImageFont.truetype(path, size)

f_kicker = load_font(FONT_SANS_BOLD, 30)
f_headline = load_font(FONT_SERIF_BOLD, 70)
f_sub = load_font(FONT_SERIF_ITALIC, 44)
f_bottle_name = load_font(FONT_SERIF_BOLD, 64)
f_bottle_notes = load_font(FONT_SERIF_ITALIC, 38)
f_cta_title = load_font(FONT_SERIF_BOLD, 58)
f_cta_sub = load_font(FONT_SANS_BOLD, 32)
f_cta_btn = load_font(FONT_SANS_BOLD, 30)

def ease_out_cubic(t):
    return 1 - pow(1 - t, 3)

def ease_in_out(t):
    return t * t * (3 - 2 * t)

def make_gradient_scrim(height, top_alpha=210, bottom_alpha=0):
    arr = np.zeros((height, W, 4), dtype=np.uint8)
    arr[:, :, 0] = DARK_SCRIM[0]
    arr[:, :, 1] = DARK_SCRIM[1]
    arr[:, :, 2] = DARK_SCRIM[2]
    alphas = np.linspace(top_alpha, bottom_alpha, height).astype(np.uint8)
    arr[:, :, 3] = alphas[:, None]
    return Image.fromarray(arr, mode="RGBA")

TOP_SCRIM = make_gradient_scrim(640, top_alpha=215, bottom_alpha=0)
BOTTOM_SCRIM = make_gradient_scrim(720, top_alpha=0, bottom_alpha=230)

def crop_ken_burns(img, t, zoom_start=1.0, zoom_end=1.08, pan_x_start=0.5, pan_x_end=0.5, pan_y_start=0.5, pan_y_end=0.5):
    """Crop & resize high-res image smoothly to 1080x1920."""
    iw, ih = img.size
    target_ratio = W / H

    # Base crop box fitting 9:16 inside source image
    if (iw / ih) > target_ratio:
        # Source is wider than 9:16 (e.g., 3:4 or 3:2)
        base_h = ih
        base_w = int(ih * target_ratio)
    else:
        base_w = iw
        base_h = int(iw / target_ratio)

    z = zoom_start + (zoom_end - zoom_start) * t
    cw = int(base_w / z)
    ch = int(base_h / z)

    px = pan_x_start + (pan_x_end - pan_x_start) * t
    py = pan_y_start + (pan_y_end - pan_y_start) * t

    max_x = max(0, iw - cw)
    max_y = max(0, ih - ch)

    left = int(max_x * px)
    top = int(max_y * py)

    cropped = img.crop((left, top, left + cw, top + ch))
    return cropped.resize((W, H), Image.Resampling.LANCZOS)

def draw_centered_text(draw, text, y, font, fill, shadow=True, tracking=0):
    if tracking > 0:
        # Spaced tracking rendering
        chars = list(text)
        widths = [draw.textbbox((0, 0), c, font=font)[2] for c in chars]
        total_w = sum(widths) + tracking * (len(chars) - 1)
        x = (W - total_w) // 2
        for c, cw in zip(chars, widths):
            if shadow:
                draw.text((x + 2, y + 3), c, font=font, fill=(0, 0, 0, 180))
            draw.text((x, y), c, font=font, fill=fill)
            x += cw + tracking
    else:
        bbox = draw.textbbox((0, 0), text, font=font)
        tw = bbox[2] - bbox[0]
        x = (W - tw) // 2
        if shadow:
            draw.text((x + 2, y + 3), text, font=font, fill=(0, 0, 0, 180))
        draw.text((x, y), text, font=font, fill=fill)

def render_scene_1(img, frame_idx, total_frames):
    t = frame_idx / max(1, total_frames - 1)
    frame = crop_ken_burns(img, ease_in_out(t), zoom_start=1.0, zoom_end=1.08, pan_y_start=0.55, pan_y_end=0.45).convert("RGBA")
    frame.alpha_composite(TOP_SCRIM, (0, 0))
    frame.alpha_composite(BOTTOM_SCRIM, (0, H - 720))

    draw = ImageDraw.Draw(frame)
    alpha = int(255 * min(1.0, frame_idx / 12.0))
    kicker_col = (*BRASS, alpha)
    head_col = (*IVORY, alpha)

    draw_centered_text(draw, "NURAAN PERFUMES", 270, f_kicker, kicker_col, tracking=6)
    draw.line([(W//2 - 60, 325), (W//2 + 60, 325)], fill=(*BRASS, alpha), width=2)
    draw_centered_text(draw, "Still spraying alcohol", 355, f_headline, head_col)
    draw_centered_text(draw, "that fades in 2 hours?", 440, f_headline, head_col)
    return frame.convert("RGB")

def render_scene_2(img, frame_idx, total_frames):
    t = frame_idx / max(1, total_frames - 1)
    # Pan left-to-right across the open 6-bottle gift set
    frame = crop_ken_burns(img, ease_in_out(t), zoom_start=1.06, zoom_end=1.06, pan_x_start=0.18, pan_x_end=0.82, pan_y_start=0.5, pan_y_end=0.5).convert("RGBA")
    frame.alpha_composite(TOP_SCRIM, (0, 0))
    frame.alpha_composite(BOTTOM_SCRIM, (0, H - 720))

    draw = ImageDraw.Draw(frame)
    alpha = int(255 * min(1.0, frame_idx / 10.0))
    draw_centered_text(draw, "100% PURE CONCENTRATED OILS", 270, f_kicker, (*BRASS, alpha), tracking=5)
    draw.line([(W//2 - 60, 325), (W//2 + 60, 325)], fill=(*BRASS, alpha), width=2)
    draw_centered_text(draw, "Meet Nuraan.", 355, f_headline, (*IVORY, alpha))
    draw_centered_text(draw, "Zero Alcohol. All-Day Sillage.", 450, f_sub, (*BRASS, alpha))
    return frame.convert("RGB")

def render_bottle_beat(img, title, subtitle, frame_idx, total_frames):
    t = frame_idx / max(1, total_frames - 1)
    frame = crop_ken_burns(img, ease_out_cubic(t), zoom_start=1.02, zoom_end=1.10, pan_y_start=0.5, pan_y_end=0.46).convert("RGBA")
    frame.alpha_composite(TOP_SCRIM, (0, 0))
    frame.alpha_composite(BOTTOM_SCRIM, (0, H - 720))

    draw = ImageDraw.Draw(frame)
    # Top subtle badge
    draw_centered_text(draw, "12ML PRECISION ROLL-ON", 250, f_kicker, (*BRASS, 240), tracking=5)

    # Bottom safe-zone luxury card (y = 1340..1530)
    box_x1, box_y1, box_x2, box_y2 = 140, 1340, W - 140, 1525
    draw.rectangle([box_x1, box_y1, box_x2, box_y2], fill=(20, 18, 16, 195), outline=(*BRASS, 220), width=2)
    draw_centered_text(draw, title, 1368, f_bottle_name, (*IVORY, 255), tracking=3)
    draw_centered_text(draw, subtitle, 1455, f_bottle_notes, (*BRASS, 255))
    return frame.convert("RGB")

def render_scene_4(img, frame_idx, total_frames):
    t = frame_idx / max(1, total_frames - 1)
    frame = crop_ken_burns(img, ease_out_cubic(t), zoom_start=1.08, zoom_end=1.00, pan_y_start=0.48, pan_y_end=0.52).convert("RGBA")
    # Rich dark overlay for crisp CTA readability
    dark_layer = Image.new("RGBA", (W, H), (16, 14, 12, 135))
    frame.alpha_composite(dark_layer)

    draw = ImageDraw.Draw(frame)
    alpha = int(255 * min(1.0, frame_idx / 12.0))

    # Centered luxury frame
    cx1, cy1, cx2, cy2 = 95, 580, W - 95, 1340
    draw.rectangle([cx1, cy1, cx2, cy2], fill=(22, 20, 18, 220), outline=(*BRASS, alpha), width=3)
    draw.rectangle([cx1 + 14, cy1 + 14, cx2 - 14, cy2 - 14], outline=(*BRASS, int(alpha * 0.5)), width=1)

    draw_centered_text(draw, "NURAAN PERFUMES", 645, f_kicker, (*BRASS, alpha), tracking=6)
    draw.line([(W//2 - 70, 705), (W//2 + 70, 705)], fill=(*BRASS, alpha), width=2)

    draw_centered_text(draw, "22 Artisanal Scents", 755, f_cta_title, (*IVORY, alpha))
    draw_centered_text(draw, "Curate Your 12ml Wardrobe", 845, f_sub, (*BRASS, alpha))

    draw.line([(W//2 - 180, 935), (W//2 + 180, 935)], fill=(*BRASS, int(alpha * 0.4)), width=1)
    draw_centered_text(draw, "UP TO 30% OFF ON 12ML BUNDLES", 975, f_cta_sub, (*IVORY, alpha), tracking=2)
    draw_centered_text(draw, "100% Pure Alcohol-Free Oils", 1035, f_bottle_notes, (*BRASS, alpha))

    # CTA Pill
    bx1, by1, bx2, by2 = 250, 1135, W - 250, 1235
    draw.rectangle([bx1, by1, bx2, by2], fill=(*BRASS, alpha))
    draw_centered_text(draw, "EXPLORE LINK IN BIO →", 1166, f_cta_btn, (22, 20, 18, alpha), shadow=False, tracking=2)

    return frame.convert("RGB")

def blend_frames(f1, f2, alpha):
    return Image.blend(f1, f2, alpha)

def main():
    print("Loading high-res assets...")
    img_s1 = Image.open("Pics/Gift sets/French Discovery 6-Pack.png").convert("RGB")
    img_s2 = Image.open("Pics/Gift sets/French Gift Set Open.png").convert("RGB")
    img_b1 = Image.open("Pics/Singles/Gaqrnet 540.png").convert("RGB")
    img_b2 = Image.open("Pics/Singles/Victor.png").convert("RGB")
    img_b3 = Image.open("Pics/Singles/Monarch.png").convert("RGB")
    img_b4 = Image.open("Pics/Singles/Rumo.png").convert("RGB")
    img_b5 = Image.open("Pics/Singles/Cedar.png").convert("RGB")
    img_s4 = Image.open("Pics/Gift sets/Oud Discovery pack.png").convert("RGB")

    frames = []
    print("Rendering Scene 1 (0-3s)...")
    s1_frames = [render_scene_1(img_s1, i, 90) for i in range(90)]
    frames.extend(s1_frames)

    print("Rendering Scene 2 (3-6s)...")
    s2_frames = [render_scene_2(img_s2, i, 90) for i in range(90)]
    # 8-frame crossfade from Scene 1 -> Scene 2
    for k in range(8):
        frames[-8 + k] = blend_frames(frames[-8 + k], s2_frames[k], (k + 1) / 9.0)
    frames.extend(s2_frames[8:])

    beats = [
        (img_b1, "GARNET 540", "Saffron & Glowing Amber"),
        (img_b2, "VICTOR", "Crisp Apple & Wild Lavender"),
        (img_b3, "MONARCH", "Juicy Pineapple & Smoky Birch"),
        (img_b4, "RUMO", "Roasted Pistachio & Salted Caramel"),
        (img_b5, "CEDAR", "Mountain Cedar & Sandalwood"),
    ]
    print("Rendering Scene 3 (6-11s, 5 single-bottle beats)...")
    for idx, (b_img, b_name, b_sub) in enumerate(beats):
        b_frames = [render_bottle_beat(b_img, b_name, b_sub, i, 30) for i in range(30)]
        # 5-frame crossfade
        for k in range(5):
            frames[-5 + k] = blend_frames(frames[-5 + k], b_frames[k], (k + 1) / 6.0)
        frames.extend(b_frames[5:])

    print("Rendering Scene 4 (11-14s CTA)...")
    s4_frames = [render_scene_4(img_s4, i, 90) for i in range(90)]
    for k in range(8):
        frames[-8 + k] = blend_frames(frames[-8 + k], s4_frames[k], (k + 1) / 9.0)
    frames.extend(s4_frames[8:])

    out_path = os.path.abspath("nuraan_brand_reveal_reel.mp4")
    print(f"Encoding {len(frames)} frames ({len(frames)/FPS:.1f}s) to {out_path}...")
    writer = imageio.get_writer(
        out_path,
        fps=FPS,
        codec="libx264",
        pixelformat="yuv420p",
        output_params=["-crf", "18", "-preset", "medium"]
    )
    for f in frames:
        writer.append_data(np.array(f))
    writer.close()
    print(f"DONE! Size: {os.path.getsize(out_path) / (1024*1024):.2f} MB")

if __name__ == "__main__":
    main()
