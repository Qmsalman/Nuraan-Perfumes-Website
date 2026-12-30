import csv
import io
import os
import subprocess

constraint_text = 'Do not change the size, style, name, logo of the bottle and the boxes, use them exactly as it is.'

with open('ai_video_prompts.csv', 'r', encoding='utf-8') as f:
    rows = list(csv.reader(f))

header = rows[0]
new_col_name = 'Static Sensory Guide Image Prompt (PDP Slide 2)'

# Insert before 'Ad Hook & Strategy'
new_header = header[:-1] + [new_col_name, header[-1]]

updated_rows = [new_header]

for r in rows[1:]:
    name = r[0]
    dna = r[1]
    category = r[2]
    visual_func = r[3]
    notes = r[4]
    prompt_916 = r[5]
    prompt_11 = r[6]
    prompt_169 = r[7]
    neg_constraints = r[8]
    hook = r[9]
    
    # Generate Sensory Guide prompt
    sensory_prompt = (
        f"High-end luxury editorial sensory guide still-life photography in 4:5 vertical portrait aspect ratio (ideal for Shopify product carousel slide 2 and Instagram). "
        f"In the center foreground, the authentic attar bottle labeled '{name}' with its black fluted dome cap and its matching branded luxury packaging box rest on a premium textured surface. "
        f"Surrounding the bottle is an artistic, deconstructed olfactory arrangement of real, hyper-tactile raw fragrance ingredients corresponding to its scent pyramid ({notes}). "
        f"Ingredients are staged with museum-grade precision: top note elements placed lightly at the top, heart floral/spice elements nestled in the mid-ground, and deep base woods/resins grounding the bottom corners. "
        f"Clean, elegant composition with balanced negative space reserved for graphic text overlays (Top/Heart/Base notes, Longevity: 24h, Sillage: Strong). "
        f"Soft editorial diffusion softbox lighting, crisp micro-shadows, hyper-realistic 8K commercial product photography. "
        f"STRICT REQUIREMENT: {constraint_text} Keep the bottle and box geometry, label typography, and Arabic branding 100% sharp, authentic, and unaltered."
    )
    
    new_row = r[:-1] + [sensory_prompt, hook]
    updated_rows.append(new_row)

with open('ai_video_prompts.csv', 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
    writer.writerows(updated_rows)

print(f"Successfully updated CSV with {len(updated_rows)} rows and new column '{new_col_name}'.")
