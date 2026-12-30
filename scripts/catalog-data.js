/**
 * ==============================================================================
 * NURAAN PERFUMES — FRAGRANCE CATALOG DATABASE
 * Clean Latin Luxury • Living Botanical Components • Discovery Boxes
 * ==============================================================================
 * HEY VIBE CODER! 👋
 * To edit any perfume name, price, description, notes, or photo:
 * 1. Find the perfume in the list below.
 * 2. Change the text or numbers between quotes.
 * 3. Save the file and refresh your browser. That's it!
 * ==============================================================================
 */

const NURAAN_CATALOG = [
  // ==========================================
  // FRENCH COLLECTION (from Nuraan's Pick)
  // ==========================================
  {
    id: "garnet-540",
    sku: "NP-FR-G540-12ML",
    name: "Garnet 540",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "French",
    category: "French",
    badge: "Bestseller",
    tagline: "Luminous amber crystals, sweet saffron & cedar warmth",
    description: "A warm, sweet, and glowing fragrance that turns heads wherever you go. Smells like spun sugar, warm amber crystals, and fresh cedarwood. Perfect for dates, parties, and evenings out.",
    accords: ["Saffron", "Warm Ambergris", "Cedar", "Sweet Spices"],
    botanicals: [
      {
        type: "saffron",
        name: "Kashmiri Saffron",
        role: "Opening Spice • Top",
        desc: "Hand-harvested red Mongra stigmata threads providing a radiant warm spicy halo."
      },
      {
        type: "amber",
        name: "Solar Ambergris",
        role: "Heart Radiance",
        desc: "Sweet, crystalline mineral ambergris offering an unforgettable projection."
      },
      {
        type: "sandal",
        name: "Himalayan Cedar",
        role: "Woody Anchor • Base",
        desc: "Crushed mountain cedarwood anchoring the sweet accords for up to 16+ hours*."
      }
    ],
    notes: {
      top: ["Bitter Almond","Saffron Threads","Jasmine Grandiflorum"],
      heart: ["Amberwood","Warm Ambergris","Egyptian Jasmine","Hedione"],
      base: ["Fir Resin","Himalayan Cedar","Warm Amber","Velvet Musk"]
    },
    longevity: "Up to 16+ Hours on Skin • 48 Hours on Clothes",
    longevityTier: "allday",
    longevityLabel: "✦ 12–16h All-Day",
    sweatResilience: "medium",
    bestSkinTypes: ["balanced","dry","oily"],
    sillage: "Radiant & Unforgettable",
    season: "All Season • Signature Evening",
    bottleColor: "#A63D40",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["party","casual"],
    seasons: ["winter","rainy","all-season"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1BKUDVS--ztGtcUxquXg8RoJfXDJNQz1t=w600-h600-c-rw"
  },
  {
    id: "regent",
    sku: "NP-FR-REG-12ML",
    name: "Regent",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "French",
    category: "French",
    badge: "Aristocratic Poise",
    tagline: "Mysore sandalwood, golden amber & dried spices",
    description: "A fresh, classy, and gentlemanly scent. Bright Italian orange blossom and black pepper blend smoothly with creamy Mysore sandalwood. Ideal for the office, meetings, and daily wear.",
    accords: ["Mysore Sandal", "Golden Amber", "Tonka", "Warm Cashmere"],
    botanicals: [
      {
        type: "citrus",
        name: "Neroli & Bergamot",
        role: "Italian Citrus • Top",
        desc: "Sun-drenched Calabrian bergamot and bitter orange blossom petigrain."
      },
      {
        type: "spice",
        name: "Cardamom & Pepper",
        role: "Noble Spices • Heart",
        desc: "Crushed green cardamom and black pepper providing an aristocratic edge."
      },
      {
        type: "sandal",
        name: "Mysore Sandalwood",
        role: "Aged Woods • Base",
        desc: "Creamy vintage Indian sandalwood paired with dark smoked leather."
      }
    ],
    notes: {
      top: ["Neroli Petals","Italian Bergamot","Black Pepper","Petitgrain"],
      heart: ["Black Cardamom","Provence Lavender","Juniper Berries","Silver Sage"],
      base: ["Haitian Vetiver","Agarwood (Oud)","Smoked Leather","Oakmoss","Florentine Iris"]
    },
    longevity: "Up to 14+ Hours on Skin",
    longevityTier: "fresh",
    longevityLabel: "🌿 8–12h Fresh",
    sweatResilience: "light",
    bestSkinTypes: ["balanced","oily"],
    sillage: "Refined & Sophisticated",
    season: "All Year Round • Everyday Luxury",
    bottleColor: "#C59B27",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["office","casual"],
    seasons: ["all-season","summer","rainy"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1ggylPmzq_py5DoG5pApu-SmVdPXye2mv=w600-h600-c-rw"
  },
  {
    id: "monarch",
    sku: "NP-FR-MON-12ML",
    name: "Monarch",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "French",
    category: "French",
    badge: "Royal Collection",
    tagline: "Crowned spices, royal Assam agarwood & sovereign musk",
    description: "A confident, fresh, and smoky scent that commands respect. Crisp pineapple and blackcurrant open into rich birch wood and smooth amber. Best for leadership, weddings, and special events.",
    accords: ["Assam Oud", "Spicy Nutmeg", "Patchouli", "Imperial Musk"],
    botanicals: [
      {
        type: "fruit",
        name: "Sunlit Pineapple",
        role: "Crisp Opening • Top",
        desc: "Juicy sun-drenched pineapple and crisp French apple for a bold opening."
      },
      {
        type: "oud",
        name: "Smoked Birch Wood",
        role: "Smoky Leather • Heart",
        desc: "Smoked silver birch wood and dark Indonesian patchouli."
      },
      {
        type: "amber",
        name: "Imperial Ambergris",
        role: "Regal Anchor • Base",
        desc: "Precious mineral ambergris offering up to 16+ hours* of projection."
      }
    ],
    notes: {
      top: ["Sun-ripened Pineapple","Italian Bergamot","Blackcurrant","French Apple"],
      heart: ["Smoked Birch","Dark Patchouli","Moroccan Jasmine","Pink Rose"],
      base: ["Oakmoss","Precious Ambergris","Clean Musk","Madagascar Vanilla"]
    },
    longevity: "Up to 16+ Hours on Skin",
    longevityTier: "allday",
    longevityLabel: "✦ 12–16h All-Day",
    sweatResilience: "medium",
    bestSkinTypes: ["balanced","dry","oily"],
    sillage: "Grand & Majestic",
    season: "Autumn / Winter • Formal Banquets",
    bottleColor: "#581845",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["office","party","travelling"],
    seasons: ["all-season","summer","rainy"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1QJ0AXuvr5XSvDwg-C9Rx35GaA1cBdDxx=w600-h600-c-rw"
  },
  {
    id: "cedar",
    sku: "NP-FR-CED-12ML",
    name: "Cedar",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "French",
    category: "French",
    badge: "Woodland Pure",
    tagline: "Dry Atlas cedarwood, crushed pine needles & smoky vetiver roots",
    description: "A calming, clean walk through a pine and cedar forest. Pure woody freshness with a hint of warm spices that stays close and comforting on your skin all day. Great for work and relaxation.",
    accords: ["Atlas Cedarwood", "Pine Needles", "Haitian Vetiver", "Juniper Berry"],
    botanicals: [
      {
        type: "sandal",
        name: "Atlas Cedar",
        role: "Sacred Wood • Heart",
        desc: "Aromatic Atlas mountain cedarwood and Goa sandalwood."
      },
      {
        type: "spice",
        name: "Italian Cypress",
        role: "Cool Breeze • Top",
        desc: "Slender Italian cypress and aromatic myrtle leaves."
      },
      {
        type: "sandal",
        name: "Goa Sandalwood",
        role: "Creamy Core • Base",
        desc: "Smooth Brazilian rosewood and warm golden amber."
      }
    ],
    notes: {
      top: ["Italian Cypress","Myrtle Leaves","Soft Rose Water"],
      heart: ["Goa Sandalwood","Atlas Cedarwood"],
      base: ["Brazilian Rosewood","White Musk","Warm Spices","Golden Amber"]
    },
    longevity: "Up to 13+ Hours on Skin",
    longevityTier: "fresh",
    longevityLabel: "🌿 8–12h Fresh",
    sweatResilience: "light",
    bestSkinTypes: ["balanced","oily"],
    sillage: "Crisp, Grounding & Woodsy",
    season: "Spring / Autumn • Daily Grounding",
    bottleColor: "#1E8449",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["office","casual","travelling"],
    seasons: ["summer","rainy","all-season"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1P6vAaRh4O7P_xG_NecAeVgCkWskt3I9A=w600-h600-c-rw"
  },
  {
    id: "victor",
    sku: "NP-FR-VIC-12ML",
    name: "Victor",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "French",
    category: "French",
    badge: "Crowd Favorite",
    tagline: "Crisp marine breeze, lavender fields & sun-drenched woods",
    description: "A sweet, fruity, and energetic party scent. Juicy crisp apple and warm cinnamon blend with rich vanilla and tonka bean. An absolute magnet for night outs and weekend celebrations.",
    accords: ["Fresh Citrus", "Marine Breeze", "Lavender", "Clean Woods"],
    botanicals: [
      {
        type: "fruit",
        name: "Crisp Green Apple",
        role: "Fresh Orchard • Top",
        desc: "Tart green apple and wild bergamot giving a vibrant sparkling opening."
      },
      {
        type: "cinnamon",
        name: "Ceylon Cinnamon",
        role: "Spiced Warmth • Heart",
        desc: "Sweet whole cinnamon quills and French lavender."
      },
      {
        type: "vanilla",
        name: "Bourbon Vanilla",
        role: "Sweet Tonka • Base",
        desc: "Creamy Madagascar vanilla and roasted tonka bean."
      }
    ],
    notes: {
      top: ["Crisp Green Apple","Spiced Cinnamon","Wild Lavender","Bergamot Zest"],
      heart: ["Orange Blossom","Lily of the Valley"],
      base: ["Madagascar Vanilla","Tonka Bean","Golden Amber","Patchouli"]
    },
    longevity: "Up to 12+ Hours on Skin",
    longevityTier: "fresh",
    longevityLabel: "🌿 8–12h Fresh",
    sweatResilience: "light",
    bestSkinTypes: ["balanced","oily"],
    sillage: "Crisp, Dynamic & Clean",
    season: "Spring / Summer • Daytime Dynamic",
    bottleColor: "#1A5276",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["casual","party","office"],
    seasons: ["summer","all-season","rainy"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1zzqhGZ0vAg2VsDNu2U5Rr1UkztIKZSRi=w600-h600-c-rw"
  },
  {
    id: "rumo",
    sku: "NP-FR-RUM-12ML",
    name: "Rumo",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "French",
    category: "French",
    badge: "Exotic Silk",
    tagline: "Caramelized Medjool dates, exotic bazaar spices & sweet amber",
    description: "A delicious, sun-soaked gourmand fragrance. Salted caramel, warm pistachio, and sweet vanilla give you an irresistible holiday vibe. Loved for casual outings, brunches, and cozy days.",
    accords: ["Medjool Dates", "Bazaar Spices", "Sweet Amber", "Benzoin Tears"],
    botanicals: [
      {
        type: "fruit",
        name: "Toasted Pistachio",
        role: "Nutty Glow • Top",
        desc: "Roasted pistachio nuts, almonds, and sea salted caramel."
      },
      {
        type: "caramel",
        name: "Salted Caramel",
        role: "Molten Ribbon • Heart",
        desc: "Sweet salted caramel drizzle and heliotrope petals."
      },
      {
        type: "vanilla",
        name: "Vanilla Bean",
        role: "Golden Beach • Base",
        desc: "Warm vanilla bean extract and creamy sandalwood."
      }
    ],
    notes: {
      top: ["Toasted Pistachio","Roasted Almond","Sea Salted Caramel"],
      heart: ["Heliotrope","Jasmine Petals"],
      base: ["Warm Vanilla Bean","Salted Caramel Drizzle","Creamy Sandalwood"]
    },
    longevity: "Up to 15+ Hours on Skin",
    longevityTier: "fresh",
    longevityLabel: "🌿 8–12h Fresh",
    sweatResilience: "light",
    bestSkinTypes: ["balanced","oily"],
    sillage: "Heady, Sweet & Mystical",
    season: "Autumn / Winter • Festive Evenings",
    bottleColor: "#7D6608",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["party","casual","travelling"],
    seasons: ["winter","rainy"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1MLYfIj1qbItAp-yaWKpOoOO0r6jJ2rar=w600-h600-c-rw"
  },

  // ==========================================
  // ARABIC COLLECTION (from Nuraan's Pick)
  // ==========================================
  {
    id: "musk-safa",
    sku: "NP-AR-SAFA-12ML",
    name: "Musk Safa",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Arabic",
    category: "Arabic",
    badge: "Pure Tahara",
    tagline: "Pristine white Tahara musk, clean cotton blossoms & soft rose water",
    description: "The ultimate clean, fresh-out-of-the-shower fragrance. Soft white musk and gentle white florals that smell pure, innocent, and velvety on skin. Perfect for daily wear, prayer, and gifting.",
    accords: ["White Tahara Musk", "Cotton Blossom", "Rose Water", "Clean Powder"],
    botanicals: [
      {
        type: "musk",
        name: "Tahara White Musk",
        role: "Pure Purity • Heart",
        desc: "Authentic Tahara white musk offering velvet powdery cleanliness."
      },
      {
        type: "flower",
        name: "White Lotus & Iris",
        role: "Dewy Petals • Top",
        desc: "White lotus blossoms and powdery Florentine iris."
      },
      {
        type: "sandal",
        name: "Soft Sandalwood",
        role: "Gentle Anchor • Base",
        desc: "Smooth sandalwood and vanilla orchid."
      }
    ],
    notes: {
      top: ["White Lotus","Lily of the Valley","Morning Dew Drops"],
      heart: ["Royal Tahara White Musk","Powdery Violet","Florentine Iris"],
      base: ["Crystalline Amber","Soft Sandalwood","Vanilla Orchid"]
    },
    longevity: "Up to 14+ Hours on Skin • Intimate Radiance",
    longevityTier: "allday",
    longevityLabel: "✦ 12–16h All-Day",
    sweatResilience: "medium",
    bestSkinTypes: ["balanced","dry","oily"],
    sillage: "Pristine, Pure & Heavenly",
    season: "All Year Round • Daily Purity & Meditation",
    bottleColor: "#D5D8DC",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["casual","office","travelling"],
    seasons: ["summer","all-season","rainy"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1regQ8SdUGCe1N9WQnpZ3_A4c_v2LuDdW=w600-h600-c-rw"
  },
  {
    id: "shaan",
    sku: "NP-AR-SHA-12ML",
    name: "Shaan",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Arabic",
    category: "Arabic",
    badge: "Heritage Treasure",
    tagline: "Kashmiri saffron threads, Damascena rose & aged sandalwood",
    description: "A refreshing, metallic-crisp rose and citrus attar. Sparkling bergamot and fresh lavender blend into delicate Damask rose and sandalwood. Outstanding for hot weather and mornings.",
    accords: ["Kashmiri Saffron", "Damask Rose", "Mysore Sandal", "Sweet Amber"],
    botanicals: [
      {
        type: "citrus",
        name: "Italian Bergamot",
        role: "Alpine Spark • Top",
        desc: "Crisp mountain citrus and refreshing French lavender."
      },
      {
        type: "rose",
        name: "Centifolia Rose",
        role: "Regal Floral • Heart",
        desc: "Centifolia rose petals balanced with clary sage and cedar."
      },
      {
        type: "musk",
        name: "White Tahara Musk",
        role: "Clean Velvet • Base",
        desc: "Pristine white musk and golden amber offering fresh daylong projection."
      }
    ],
    notes: {
      top: ["Crisp Bergamot","French Lavender","Wild Geranium"],
      heart: ["Centifolia Rose","Clary Sage","Sandalwood","Atlas Cedar"],
      base: ["Golden Amber","White Tahara Musk","Oakmoss","Whisper of Oud"]
    },
    longevity: "Up to 15+ Hours on Skin",
    longevityTier: "allday",
    longevityLabel: "✦ 12–16h All-Day",
    sweatResilience: "medium",
    bestSkinTypes: ["balanced","dry","oily"],
    sillage: "Stately, Rich & Beloved",
    season: "All Season • Festive & Weddings",
    bottleColor: "#D35400",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["office","casual","party"],
    seasons: ["summer","rainy","all-season"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1tpfhc9XnPD1DWiuVpmA1sKKG_SmF1g8_=w600-h600-c-rw"
  },
  {
    id: "wazir",
    sku: "NP-AR-WAZ-12ML",
    name: "Wazir",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Arabic",
    category: "Arabic",
    badge: "Master Counselor",
    tagline: "Spiced cardamom pod, dark Indonesian patchouli & smoky woods",
    description: "A refreshing splash of chilled watermelon, sea breeze, and juicy red berries over clean white musk. Cool, modern, and ultra-uplifting for daily wear and warm afternoons.",
    accords: ["Green Cardamom", "Dark Patchouli", "Nutmeg", "Vetiver Root"],
    botanicals: [
      {
        type: "fruit",
        name: "Chilled Watermelon",
        role: "Crisp Marine • Top",
        desc: "Chilled juicy watermelon slices and Sicilian red fruits."
      },
      {
        type: "flower",
        name: "Blue Lotus",
        role: "Aquatic Floral • Heart",
        desc: "Dewy water lotus and night-blooming white jasmine."
      },
      {
        type: "musk",
        name: "Clean Ambroxan",
        role: "Oceanic Musk • Base",
        desc: "Velvety white musk and clean ambroxan for breezy longevity."
      }
    ],
    notes: {
      top: ["Juicy Red Fruits","Chilled Watermelon","Sicilian Orange","Lavender"],
      heart: ["Mineral Sea Spray","Blue Lotus","Night Jasmine","Lily of the Valley"],
      base: ["White Musk","Clean Ambroxan","Creamy Sandalwood"]
    },
    longevity: "Up to 14+ Hours on Skin",
    longevityTier: "allday",
    longevityLabel: "✦ 12–16h All-Day",
    sweatResilience: "medium",
    bestSkinTypes: ["balanced","dry","oily"],
    sillage: "Sharp, Authoritative & Intriguing",
    season: "Autumn / Winter / Rainy • Daily Power",
    bottleColor: "#4A235A",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["office","travelling","casual"],
    seasons: ["summer","rainy","all-season"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1_8FEqnzMiXOOV4ISnw116KlqOmm6mj-L=w600-h600-c-rw"
  },
  {
    id: "nishan",
    sku: "NP-AR-NIS-12ML",
    name: "Nishan",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Arabic",
    category: "Arabic",
    badge: "Unique Signature",
    tagline: "Bright Calabrian bergamot, Florentine iris & smoky vetiver",
    description: "A warm, decadent blend of bourbon vanilla, roasted cinnamon, and smooth woody notes. Rich, sweet, and comforting like a luxury dessert. Perfect for winter nights and celebrations.",
    accords: ["Calabrian Bergamot", "Florentine Iris", "Smoky Vetiver", "Ambergris"],
    botanicals: [
      {
        type: "cinnamon",
        name: "Ceylon Cinnamon",
        role: "Warm Spice • Top",
        desc: "Crushed Ceylon cinnamon bark, cardamom, and orange blossom."
      },
      {
        type: "vanilla",
        name: "Bourbon Vanilla",
        role: "Rich Pods • Heart",
        desc: "Bourbon vanilla pods and fragrant elemi resin."
      },
      {
        type: "spice",
        name: "Roasted Praline",
        role: "Nutty Warmth • Base",
        desc: "Roasted hazelnut praline, ambroxan, and guaiacwood."
      }
    ],
    notes: {
      top: ["Ceylon Cinnamon","Crushed Green Cardamom","Orange Blossom","Bergamot"],
      heart: ["Bourbon Vanilla Pods","Elemi Gum Resin"],
      base: ["Roasted Hazelnut Praline","Ambroxan","Guaiacwood","Sensual Musk"]
    },
    longevity: "Up to 14+ Hours on Skin",
    longevityTier: "allday",
    longevityLabel: "✦ 12–16h All-Day",
    sweatResilience: "medium",
    bestSkinTypes: ["balanced","dry","oily"],
    sillage: "Chic, Modern & Aristocratic",
    season: "All Season • Boardroom to Banquet",
    bottleColor: "#2874A6",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["party","casual"],
    seasons: ["winter","rainy"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1Ygijxf_Oc1DSNaYWy_giJSB0D1zk9ywq=w600-h600-c-rw"
  },
  {
    id: "malik",
    sku: "NP-AR-MAL-12ML",
    name: "Malik",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Arabic",
    category: "Arabic",
    badge: "Sovereign Crown",
    tagline: "Imperial aged Hindi oud, mineral ambergris & royal bridle leather",
    description: "A bold, royal blend of spicy pink pepper, honeyed amber, and smooth Arabian oud. Rich and regal with deep staying power. Designed for festive gatherings and grand occasions.",
    accords: ["Vintage Hindi Oud", "Natural Ambergris", "Fine Leather", "Smoky Oak"],
    botanicals: [
      {
        type: "caramel",
        name: "Spiced Honey",
        role: "Opulent Nectar • Top",
        desc: "Wild honey, nutmeg, and pink pepper creating an imperial opening."
      },
      {
        type: "saffron",
        name: "Kashmiri Saffron",
        role: "Royal Spice • Heart",
        desc: "Crimson saffron threads and Ceylon cinnamon bark."
      },
      {
        type: "oud",
        name: "Aged Assam Oud",
        role: "Sovereign Wood • Base",
        desc: "Dark agarwood and saddlery leather giving commanding presence."
      }
    ],
    notes: {
      top: ["Spiced Honey","Nutmeg","Bergamot","Pink Pepper","Elemi Resin"],
      heart: ["Kashmiri Saffron","Damask Rose","Cashmere Wood","Ceylon Cinnamon"],
      base: ["Sovereign Leather","Golden Amber","Ripe Raspberry","Assam Agarwood"]
    },
    longevity: "Up to 24+ Hours on Skin • Indelible",
    longevityTier: "beast",
    longevityLabel: "🔥 18–24h+ Beast",
    sweatResilience: "high",
    bestSkinTypes: ["oily","balanced","dry"],
    sillage: "Imperial, Room-Filling & Rare",
    season: "Winter • Sovereign Milestones",
    bottleColor: "#2C1B0B",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["party","office"],
    seasons: ["winter","rainy"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1Qrc_Gb10pOkaJwbv6CM_jQuLLhF0D_ci=w600-h600-c-rw"
  },
  {
    id: "raqeeq",
    sku: "NP-AR-RAQ-12ML",
    name: "Raqeeq",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Arabic",
    category: "Arabic",
    badge: "Delicate Sublime",
    tagline: "Featherweight powdery floral musk, white lotus & vanilla silk",
    description: "A delicate, soft floral and powdery musk that feels like a gentle whisper on the skin. Notes of white lotus, creamy vanilla, and clean musk create a peaceful, soothing trail.'s skin.",
    accords: ["White Lotus", "Iris Powder", "Vanilla Silk", "Clean Musks"],
    botanicals: [
      {
        type: "rose",
        name: "Taif Rose Petals",
        role: "Dewy Romantic • Top",
        desc: "Fresh cut Taif rose petals distilled with sweet morning dew."
      },
      {
        type: "fruit",
        name: "White Peach Nectar",
        role: "Velvet Fruit • Top",
        desc: "Juicy white peach and ylang-ylang florals."
      },
      {
        type: "musk",
        name: "Tahara White Musk",
        role: "Powdery Silk • Base",
        desc: "Silken white musk and Virginian cedarwood."
      }
    ],
    notes: {
      top: ["Fresh Cut Rose","Sweet White Peach","Bergamot Breeze"],
      heart: ["Ylang-Ylang","Lily of the Valley","Soft Spicy Florals"],
      base: ["Powdery White Musk","Virginian Cedar","Smooth Sandalwood","Soft Amber"]
    },
    longevity: "Up to 12+ Hours on Skin",
    longevityTier: "allday",
    longevityLabel: "✦ 12–16h All-Day",
    sweatResilience: "medium",
    bestSkinTypes: ["balanced","dry","oily"],
    sillage: "Intimate, Caressing & Gentle",
    season: "All Year Round • Bedtime & Meditative",
    bottleColor: "#E8DAEF",
    price12ml: 699,
    originalMrp: 1199,
    occasions: ["casual","office","travelling"],
    seasons: ["summer","all-season"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1Ny875qio5amqfyUhQ9lznH1aGcR3tVBz=w600-h600-c-rw"
  },

  // ==========================================
  // WOMEN'S COLLECTION (from Nuraan's Pick)
  // ==========================================
  {
    id: "velvet-oud",
    sku: "NP-OD-VO-12ML",
    name: "Velvet Oud",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Women",
    category: "Women",
    badge: "Bestseller",
    tagline: "Plush velvet suede, cinnamon bark & sweet golden agarwood",
    description: "A smooth, contemporary oud wrapped in soft suede and warm cinnamon. Unlike heavy traditional ouds, this is velvety, easy to wear, and delightfully warm. Perfect for cozy evenings.",
    accords: ["Velvet Suede", "Warm Cinnamon", "Golden Oud", "Cashmere Amber"],
    botanicals: [
      {
        type: "citrus",
        name: "Bitter Orange",
        role: "Citrus Spark • Top",
        desc: "Bitter orange zest and fiery pink peppercorn."
      },
      {
        type: "rose",
        name: "Damask Rose",
        role: "Velvet Bloom • Heart",
        desc: "Damask rose petals and Persian saffron threads."
      },
      {
        type: "oud",
        name: "Violet Agarwood",
        role: "Modern Oud • Base",
        desc: "Smooth approachably soft agarwood and smoky cedarwood."
      }
    ],
    notes: {
      top: ["Bitter Orange Zest","Pink Peppercorn"],
      heart: ["Persian Saffron Threads","Damask Rose"],
      base: ["Smooth Agarwood (Oud)","Smoky Cedarwood","Warm Spices"]
    },
    longevity: "Up to 16+ Hours on Skin",
    longevityTier: "beast",
    longevityLabel: "🔥 18–24h+ Beast",
    sweatResilience: "high",
    bestSkinTypes: ["oily","balanced","dry"],
    sillage: "Smooth, Luxuriously Cozy & Magnetic",
    season: "Autumn / Winter / Air-Conditioned Evenings",
    bottleColor: "#4A0E17",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["party","casual"],
    seasons: ["winter","rainy","all-season"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1UrYww2nBT8KIK10ERMTJbWkWcZkxqrOo=w600-h600-c-rw"
  },
  {
    id: "garden-bloom",
    sku: "NP-WM-GB-12ML",
    name: "Garden Bloom",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Women",
    category: "Women",
    badge: "Natural Floral",
    tagline: "Lush white florals, night-blooming jasmine & dew-kissed tuberose",
    description: "A lush, fresh bouquet of white gardenia, jasmine, and pear blossom. Bright, romantic, and feminine without being overpowering. Perfect for sunny days, weddings, and brunches.",
    accords: ["Jasmine Sambac", "Tuberose", "White Lily", "Dewy Greens"],
    botanicals: [
      {
        type: "flower",
        name: "White Gardenia",
        role: "Dewy Blossom • Heart",
        desc: "Opulent white gardenia petals and frangipani blossoms in full bloom."
      },
      {
        type: "fruit",
        name: "Sunlit Berries",
        role: "Sparkling Fruity • Top",
        desc: "Italian mandarin and wild red berries sparkling in morning dew."
      },
      {
        type: "caramel",
        name: "Caramelized Sugar",
        role: "Warm Sweetness • Base",
        desc: "Golden brown sugar crystals and Indonesian patchouli."
      }
    ],
    notes: {
      top: ["Pear Blossom","Red Wild Berries","Italian Mandarin"],
      heart: ["Velvet White Gardenia","Solar Jasmine","Frangipani Blossom"],
      base: ["Caramelized Brown Sugar","Indonesian Patchouli"]
    },
    longevity: "Up to 12+ Hours on Skin",
    longevityTier: "fresh",
    longevityLabel: "🌿 8–12h Fresh",
    sweatResilience: "light",
    bestSkinTypes: ["balanced","oily"],
    sillage: "Euphoric & Floral Aura",
    season: "Spring / Summer • Celebrations",
    bottleColor: "#229954",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["casual","party","office"],
    seasons: ["summer","rainy","all-season"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1dA9RTua-TXOY-6S5meq8nG-VhyPYR1QX=w600-h600-c-rw"
  },
  {
    id: "black-night",
    sku: "NP-WM-BN-12ML",
    name: "Black Night",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Women",
    category: "Women",
    badge: "Dark Elegance",
    tagline: "Nocturnal leather, smoky birch tar & brooding incense",
    description: "A bold, seductive mix of rich dark coffee, sweet vanilla, and warm white flowers. Deep, mysterious, and unforgettable for nighttime wear and dinner dates.",
    accords: ["Black Leather", "Smoky Birch", "Incense", "Dark Woods"],
    botanicals: [
      {
        type: "coffee",
        name: "Roasted Espresso",
        role: "Dark Opening • Top",
        desc: "Dark roasted espresso beans delivering an energizing, addictive aroma."
      },
      {
        type: "vanilla",
        name: "Bourbon Vanilla",
        role: "Sweet Velvet • Base",
        desc: "Madagascar bourbon vanilla beans providing sweet, seductive warmth."
      },
      {
        type: "flower",
        name: "Orange Blossom",
        role: "Luminous Heart",
        desc: "Delicate white orange blossoms creating a soft radiant floral contrast."
      }
    ],
    notes: {
      top: ["Ripe Pear","Pink Pepper","Orange Blossom"],
      heart: ["Black Coffee","Jasmine Sambac","Bitter Almond","Licorice"],
      base: ["Bourbon Vanilla","Patchouli","Cashmere Wood","Cedar"]
    },
    longevity: "Up to 18+ Hours on Skin • 3+ Days on Fabrics",
    longevityTier: "allday",
    longevityLabel: "✦ 12–16h All-Day",
    sweatResilience: "medium",
    bestSkinTypes: ["balanced","dry","oily"],
    sillage: "Powerful & Magnetic",
    season: "Autumn / Winter • Formal Evening",
    bottleColor: "#1B1B1E",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["party"],
    seasons: ["winter","rainy"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1m2Mq1FicZzQjMuqIt36crS8g9nHXwiEH=w600-h600-c-rw"
  },
  {
    id: "golden-musk",
    sku: "NP-WM-GM-12ML",
    name: "Golden Musk",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Women",
    category: "Women",
    badge: "Warm Solar",
    tagline: "Honeyed musk crystals, warm solar amber & caramelized sugar",
    description: "A glowing, sun-warmed blend of honeyed citrus, golden amber, and soft musk. Comforting, sweet, and radiant on your skin throughout the day.",
    accords: ["Honeyed Musk", "Solar Amber", "Sweet Honeycomb", "Benzoin"],
    botanicals: [
      {
        type: "citrus",
        name: "Amalfi Lemon",
        role: "Golden Citrus • Top",
        desc: "Sunlit Amalfi lemon zest and ripe summer raspberries."
      },
      {
        type: "flower",
        name: "White Gardenia",
        role: "Luminous Heart",
        desc: "Blooming white gardenia and orange blossom petals."
      },
      {
        type: "amber",
        name: "Golden Amber",
        role: "Liquid Glow • Base",
        desc: "Rich amber resin, royal musk, and bourbon vanilla."
      }
    ],
    notes: {
      top: ["Amalfi Lemon Zest","Ripe Summer Raspberry"],
      heart: ["White Gardenia","Orange Blossom","Jasmine Sambac","Spicy Accords"],
      base: ["Golden Amber","Royal Tahara Musk","Bourbon Vanilla","Light Woods"]
    },
    longevity: "Up to 14+ Hours on Skin",
    longevityTier: "allday",
    longevityLabel: "✦ 12–16h All-Day",
    sweatResilience: "medium",
    bestSkinTypes: ["balanced","dry","oily"],
    sillage: "Warm, Cozy & Addictive",
    season: "All Season • Daytime & Evening Glow",
    bottleColor: "#F39C12",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["casual","party","travelling"],
    seasons: ["all-season","summer","rainy"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1QIkYwm4opsyzxF-_DZ9pfkk9SdVM21Uw=w600-h600-c-rw"
  },
  {
    id: "island-kiss",
    sku: "NP-WM-IK-12ML",
    name: "Island Kiss",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Women",
    category: "Women",
    badge: "Tropical Fresh",
    tagline: "Exotic passion fruit nectar, coconut water & sun-kissed frangipani",
    description: "A cheerful splash of tropical mango, passion fruit, and coconut breeze. Fruity, uplifting, and fun, like an exotic beach vacation in a bottle.",
    accords: ["Passion Fruit", "Coconut Water", "Frangipani Blossom", "Solar Musk"],
    botanicals: [
      {
        type: "fruit",
        name: "Alphonso Mango",
        role: "Tropical Nectar • Top",
        desc: "Juicy Alphonso mango, passionfruit, and sweet orange."
      },
      {
        type: "flower",
        name: "Pink Hibiscus",
        role: "Island Bloom • Heart",
        desc: "White peach and blooming tropical hibiscus flowers."
      },
      {
        type: "musk",
        name: "Coconut Cream",
        role: "Velvet Breeze • Base",
        desc: "Creamy coconut milk and crystalline white musk."
      }
    ],
    notes: {
      top: ["Juicy Alphonso Mango","Passionfruit Nectar","Raspberry","Sweet Orange"],
      heart: ["White Peach","Magnolia Petals","Hibiscus Flower"],
      base: ["Creamy Coconut Milk","Light Tropical Woods","Clean White Musk"]
    },
    longevity: "Up to 11+ Hours on Skin",
    longevityTier: "fresh",
    longevityLabel: "🌿 8–12h Fresh",
    sweatResilience: "light",
    bestSkinTypes: ["balanced","oily"],
    sillage: "Vibrant, Uplifting & Seductive",
    season: "Summer / Vacation • Sunny Days",
    bottleColor: "#E67E22",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["casual","travelling"],
    seasons: ["summer"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1uPUn7RztgIYcaUq1GtbznB2HRCXW2usj=w600-h600-c-rw"
  },

  // ==========================================
  // OUD COLLECTION (from Nuraan's Pick)
  // ==========================================
  {
    id: "bayan",
    sku: "NP-OD-BAY-12ML",
    name: "Bayan",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Oud",
    category: "Oud",
    badge: "Gourmand Wood",
    tagline: "Warm aromatic spiced tobacco, bourbon vanilla & honeyed tonka",
    description: "A rich, sweet scent of warm honey, spiced tobacco leaf, and Madagascar vanilla. Cozy, warm, and sophisticated for evening gatherings and chilly evenings.",
    accords: ["Sweet Tobacco", "Vanilla Cream", "Cinnamon", "Roasted Tonka"],
    botanicals: [
      {
        type: "caramel",
        name: "Wild Forest Honey",
        role: "Golden Nectar • Base",
        desc: "Raw mountain honey providing rich, viscous, sweet balsamic warmth."
      },
      {
        type: "fruit",
        name: "Wild Bilberry",
        role: "Sweet Berries • Top",
        desc: "Sun-ripened bilberries and sweet star anise."
      },
      {
        type: "amber",
        name: "Cashmere Amber",
        role: "Velvet Resins • Heart",
        desc: "Warm fossilized tree resin and precious Tahara musk."
      }
    ],
    notes: {
      top: ["Wild Bilberry","Sweet Star Anise"],
      heart: ["Rosemary Sprig","Cashmere Wood","Exotic Floral Accords"],
      base: ["Wild Forest Honey","Warm Golden Amber","Precious Musk"]
    },
    longevity: "Up to 16+ Hours on Skin",
    longevityTier: "beast",
    longevityLabel: "🔥 18–24h+ Beast",
    sweatResilience: "high",
    bestSkinTypes: ["oily","balanced","dry"],
    sillage: "Intimate, Sweet & Hypnotic",
    season: "Autumn / Winter • Evening Intimacy",
    bottleColor: "#784212",
    price12ml: 699,
    originalMrp: 1199,
    occasions: ["party","casual"],
    seasons: ["winter","rainy"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1g_NM3DffPV9TGDvugPlV1WixzUEPGkZK=w600-h600-c-rw"
  },
  {
    id: "camel-oud",
    sku: "NP-OD-CO-12ML",
    name: "Camel Oud",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Oud",
    category: "Oud",
    badge: "Desert Heritage",
    tagline: "Caravan spices, warm desert sand & smoky agarwood resin",
    description: "A golden, warm desert scent with frankincense, smoky cedar, and rich amber resin. Grounding, earthy, and long-lasting for anyone who loves traditional woody scents.' al Khali desert. Sun-warmed desert minerals blend with wild Frankincense, scorched agarwood chips, and dry amber resin.",
    accords: ["Desert Minerals", "Wild Frankincense", "Aged Oud", "Dry Amber"],
    botanicals: [
      {
        type: "caramel",
        name: "Salted Caramel",
        role: "Gourmand Drip • Top",
        desc: "Rich molten salted caramel dripped over warm golden honey."
      },
      {
        type: "oud",
        name: "Cambodian Oud",
        role: "Smoldering Heart",
        desc: "Authentic wild Cambodian agarwood with rich balsam depth."
      },
      {
        type: "rose",
        name: "Damask Rose",
        role: "Velvet Petals • Heart",
        desc: "Centifolia rose petals softening the smoldering dark oud."
      }
    ],
    notes: {
      top: ["Gooey Salted Caramel","Spiced Honey","Citrus Bergamot"],
      heart: ["Cambodian Oud","Amber Resins","Damask Rose Petals","Kashmiri Saffron"],
      base: ["Aged Agarwood","Mysore Sandalwood","Animalic Tahara Musk","Bourbon Vanilla"]
    },
    longevity: "Up to 18+ Hours on Skin",
    longevityTier: "beast",
    longevityLabel: "🔥 18–24h+ Beast",
    sweatResilience: "high",
    bestSkinTypes: ["oily","balanced","dry"],
    sillage: "Evocative, Smoky & Deep",
    season: "Cool Weather • Contemplative",
    bottleColor: "#B7950B",
    price12ml: 699,
    originalMrp: 1199,
    occasions: ["travelling","party"],
    seasons: ["winter","all-season"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1uSYYq0OD64LLhGr4QL545Xbwh-ZOfpg3=w600-h600-c-rw"
  },
  {
    id: "amir-majlis",
    sku: "NP-OD-AM-12ML",
    name: "Amir Majlis",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Oud",
    category: "Oud",
    badge: "Gathering Special",
    tagline: "Bakhoor embers, Arabic spiced coffee, cardamom & frankincense",
    description: "The welcoming aroma of traditional Arab hospitality. Warm bakhoor incense, fresh cardamom, and sweet amber creating a cozy, generous atmosphere.",
    accords: ["Bakhoor Smoke", "Arabic Qahwa", "Frankincense", "Cardamom"],
    botanicals: [
      {
        type: "oud",
        name: "Bakhoor Smoke",
        role: "Sacred Embers • Heart",
        desc: "Glowing agarwood chips slow-burned with frankincense."
      },
      {
        type: "saffron",
        name: "Royal Saffron",
        role: "Opening Spice • Top",
        desc: "French lavender and royal Kashmiri saffron."
      },
      {
        type: "oud",
        name: "Dark Assam Oud",
        role: "Resinous Depth • Base",
        desc: "15-year aged Indian agarwood oil anchoring royal hospitality."
      }
    ],
    notes: {
      top: ["French Lavender","Royal Saffron","Taif Rose","Citrus Zest"],
      heart: ["Incense Bakhoor Smoke","Night Jasmine","Royal Orchid","Caramelized Sugar"],
      base: ["Aged Assam Agarwood","Patchouli","Ambroxan","Precious Amber Resins"]
    },
    longevity: "Up to 16+ Hours on Skin",
    longevityTier: "beast",
    longevityLabel: "🔥 18–24h+ Beast",
    sweatResilience: "high",
    bestSkinTypes: ["oily","balanced","dry"],
    sillage: "Warm, Inviting & Euphoric",
    season: "Autumn / Winter / Jummah Gatherings",
    bottleColor: "#6E2C00",
    price12ml: 699,
    originalMrp: 1199,
    occasions: ["party","casual"],
    seasons: ["winter","rainy"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1HRLg0DE5NbSMMarF7LpM5sNu63NYo50v=w600-h600-c-rw"
  },
  {
    id: "safwan-oud",
    sku: "NP-OD-SO-12ML",
    name: "Safwan Oud",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Oud",
    category: "Oud",
    badge: "Smooth Artisanal",
    tagline: "Smooth Cambodian agarwood, wild dried berries & sweet woods",
    description: "A sweet, smooth Cambodian oud with notes of dried fruit and warm balsamic woods. Gentle, refined, and completely free of harsh medicinal notes.",
    accords: ["Cambodian Oud", "Dried Wild Berries", "Balsamic Wood", "Warm Resins"],
    botanicals: [
      {
        type: "tobacco",
        name: "Arabian Tobacco",
        role: "Cured Leaf • Top",
        desc: "Aromatic cured tobacco leaf, saffron, and Tuscan iris."
      },
      {
        type: "caramel",
        name: "Salted Caramel",
        role: "Sweet Core • Heart",
        desc: "Rich salted caramel nectar and Turkish rose."
      },
      {
        type: "coffee",
        name: "Arabic Qahwa",
        role: "Smoked Beans • Base",
        desc: "Dark roasted cardamom coffee and aged cedarwood."
      }
    ],
    notes: {
      top: ["Arabian Cured Tobacco Leaf","Saffron","Tuscan Iris"],
      heart: ["Salted Caramel Nectar","Damask Rose","Tonka Bean"],
      base: ["Smoked Arabic Coffee","Dark Amber","Patchouli","Aged Cedar"]
    },
    longevity: "Up to 16+ Hours on Skin",
    longevityTier: "beast",
    longevityLabel: "🔥 18–24h+ Beast",
    sweatResilience: "high",
    bestSkinTypes: ["oily","balanced","dry"],
    sillage: "Smooth, Elegant & Approachable",
    season: "All Seasons • Oud Lovers & Connoisseurs",
    bottleColor: "#512E5F",
    price12ml: 699,
    originalMrp: 1199,
    occasions: ["party","office"],
    seasons: ["winter","rainy"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1igsNytsMxlxj1htYv_3ghwxaCKYVyNBW=w600-h600-c-rw"
  },
  {
    id: "surkh-oud",
    sku: "NP-OD-SUR-12ML",
    name: "Surkh Oud",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Oud",
    category: "Oud",
    badge: "Signature Classic",
    tagline: "Crimson Taif rose married with deep Assam agarwood oil",
    description: "An intense, powerful blend of dark tobacco, spicy cinnamon, and smoky oud. Incredibly long-lasting with a warm, commanding trail. Made for cold nights and statements.",
    accords: ["Crimson Taif Rose", "Assam Agarwood", "Geranium", "Warm Amber"],
    botanicals: [
      {
        type: "cinnamon",
        name: "Ceylon Cinnamon",
        role: "Fiery Spices • Top",
        desc: "Warm Ceylon cinnamon bark, green apple, and white pear."
      },
      {
        type: "tobacco",
        name: "Cuban Tobacco",
        role: "Rich Leaf • Base",
        desc: "Cured Cuban tobacco leaves steeped in bourbon vanilla."
      },
      {
        type: "oud",
        name: "Dark Agarwood",
        role: "Resinous Smoke • Base",
        desc: "Smoky agarwood heartwood and golden amber."
      }
    ],
    notes: {
      top: ["Ceylon Cinnamon","Dark Agarwood (Oud)","Incense Embers","Saffron","Green Apple","White Pear"],
      heart: ["Indonesian Patchouli","Delicate Jasmine"],
      base: ["Cuban Tobacco Leaf","Madagascar Vanilla","Golden Amber","Guaiacwood","Haitian Vetiver"]
    },
    longevity: "Up to 18+ Hours on Skin",
    longevityTier: "beast",
    longevityLabel: "🔥 18–24h+ Beast",
    sweatResilience: "high",
    bestSkinTypes: ["oily","balanced","dry"],
    sillage: "Romantic, Heavy & Regal",
    season: "All Season • Romantic Evenings & Weddings",
    bottleColor: "#922B21",
    price12ml: 699,
    originalMrp: 1199,
    occasions: ["party","travelling"],
    seasons: ["winter","rainy","all-season"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1tpfhc9XnPD1DWiuVpmA1sKKG_SmF1g8_=w600-h600-c-rw"
  },
  {
    id: "wood-glare",
    sku: "NP-OD-WG-12ML",
    name: "Wood Glare",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Oud",
    category: "Oud",
    badge: "Reserve Citrus Oud",
    tagline: "Wild Assamese Hatkora citrus & smoky aged agarwood",
    description: "A luminous, commanding blend of sun-ripened Assamese Hatkora wild citrus, spiced ginger, and deep resinous agarwood. Bright, zesty, and deeply woody with an unforgettable trail.",
    accords: ["Hatkora Citrus", "Aged Agarwood", "Warm Amber", "Spiced Cedar"],
    botanicals: [
      {
        type: "citrus",
        name: "Assamese Hatkora",
        role: "Wild Citrus • Top",
        desc: "Rare aromatic wild citrus rind from Assam lending a bright, resinous zest."
      },
      {
        type: "spice",
        name: "Saffron & Ginger",
        role: "Radiant Heat • Heart",
        desc: "Warm crushed ginger and Kashmiri saffron bridging fresh citrus and deep wood."
      },
      {
        type: "oud",
        name: "Smoky Agarwood",
        role: "Resinous Anchor • Base",
        desc: "Aged Assam agarwood and dry ambergris anchoring the scent for 18+ hours*."
      }
    ],
    notes: {
      top: ["Assamese Hatkora Citrus","Wild Lemon Zest","Peach Blossom"],
      heart: ["Crushed Ginger","Kashmiri Saffron","Rosewood","Lavender"],
      base: ["Aged Agarwood (Oud)","Sandalwood","Ambergris","White Musk"]
    },
    longevity: "Up to 18+ Hours on Skin",
    longevityTier: "beast",
    longevityLabel: "🔥 18–24h+ Beast",
    sweatResilience: "high",
    bestSkinTypes: ["oily","balanced","dry"],
    sillage: "Radiant, Crisp & Commanding",
    season: "All Season • Day to Evening",
    bottleColor: "#4A3520",
    price12ml: 699,
    originalMrp: 1199,
    occasions: ["office","party","casual"],
    seasons: ["summer","all-season"],
    price3mlOption: 399,
    image: "https://lh3.googleusercontent.com/d/11YWuRqTkqDGu9lG-9PyHoA-uOnVE7bcK=w600-h600-c-rw",
    images: [
      "https://lh3.googleusercontent.com/d/11YWuRqTkqDGu9lG-9PyHoA-uOnVE7bcK=w1000-h1000-rw",
      "https://lh3.googleusercontent.com/d/12hNlCer4dLcRue1uit_EWjbqq9A4Ha65=w1000-h1250-rw"
    ]
  },
  {
    id: "pink-pepper",
    sku: "NP-WM-PP-12ML",
    name: "Pink Pepper",
    inspiration: "",
    fragranticaDna: "Artisanal Extrait Profile",
    collection: "Women",
    category: "Women",
    badge: "Vibrant Floral Spice",
    tagline: "Sparkling pink peppercorn, dewy rose & velvety musk",
    description: "A chic, effervescent blend of crushed rosy pink peppercorns, fresh peony petals, and warm creamy musk. Effortlessly magnetic for workdays, brunches, and evening dinners.",
    accords: ["Pink Pepper", "Dewy Rose", "Creamy Musk", "Warm Amber"],
    botanicals: [
      {
        type: "spice",
        name: "Pink Peppercorn",
        role: "Sparkling Spice • Top",
        desc: "Bright, rosy, slightly sweet pink peppercorns that lift the opening with modern poise."
      },
      {
        type: "rose",
        name: "Damask Rose & Peony",
        role: "Floral Heart",
        desc: "Soft dewy rose and lush pink peony petals wrapped in airy warmth."
      },
      {
        type: "musk",
        name: "Velvet White Musk",
        role: "Silken Base",
        desc: "Clean skin-hugging white musk and sandalwood lasting 16+ hours*."
      }
    ],
    notes: {
      top: ["Crushed Pink Pepper","Bergamot","Mandarin Zest"],
      heart: ["Damask Rose","Pink Peony","Jasmine Petals"],
      base: ["Velvet White Musk","Sandalwood","Warm Amber","Patchouli"]
    },
    longevity: "Up to 16+ Hours on Skin",
    longevityTier: "fresh",
    longevityLabel: "🌿 8–12h Fresh",
    sweatResilience: "light",
    bestSkinTypes: ["balanced","oily"],
    sillage: "Chic, Sparkling & Magnetic",
    season: "All Season • Day & Evening",
    bottleColor: "#B84A62",
    price12ml: 499,
    originalMrp: 899,
    occasions: ["office","party","casual"],
    seasons: ["all-season","summer","winter"],
    price3mlOption: 299,
    image: "https://lh3.googleusercontent.com/d/1ICr0tki89k3tkF7D1r7XDirFidyZRAEl=w600-h600-c-rw",
    images: [
      "https://lh3.googleusercontent.com/d/1ICr0tki89k3tkF7D1r7XDirFidyZRAEl=w1000-h1000-rw",
      "https://lh3.googleusercontent.com/d/1zAziyJDt4t-AD-pO5onOsINGjOnbbkpH=w1000-h1250-rw"
    ]
  }
];

// ==========================================
// PRE-CURATED GIFT SETS (from Nuraan's Pick)
// 6 × 3ml Precision Roll-Ons • Signature Gift Coffret Box
// ==========================================
const NURAAN_COMBOS = [
  {
    id: "combo-french",
    sku: "NP-SET-FR-6X3",
    name: "French Gift Set",
    collection: "French",
    badge: "Nuraan's French Pick",
    tagline: "Garnet 540 • Regent • Monarch • Cedar • Victor • Rumo",
    description: "Experience our six acclaimed French-style compositions. Handcrafted 3ml precision roll-ons housed in our signature luxury gift coffret.",
    itemsIncluded: ["Garnet 540", "Regent", "Monarch", "Cedar", "Victor", "Rumo"],
    price: 999,
    regularPrice: 999,
    mrp: 2499,
    price3ml: 999,
    mrp3ml: 2499,
    image: "assets/images/combo-french.jpg",
    images: [
      "Pics/Gift sets/French Gift set.png",
      "Pics/Gift sets/French Gift Set Open.png",
      "Pics/Gift sets/French open Splashing.gif"
    ],
    bottleColor: "#A63D40"
  },
  {
    id: "combo-arabic",
    sku: "NP-SET-AR-6X3",
    name: "Arabic Gift Set",
    collection: "Arabic",
    badge: "Nuraan's Arabic Pick",
    tagline: "Musk Safa • Shaan • Wazir • Nishan • Malik • Raqeeq",
    description: "The soul of traditional Arabian perfumery. Six regal 3ml roll-ons featuring authentic Tahara musk, saffron, and imperial aged Hindi oud.",
    itemsIncluded: ["Musk Safa", "Shaan", "Wazir", "Nishan", "Malik", "Raqeeq"],
    price: 999,
    regularPrice: 999,
    mrp: 2499,
    price3ml: 999,
    mrp3ml: 2499,
    image: "assets/images/combo-arabic.jpg",
    images: [
      "Pics/Gift sets/Arabic Discovery Box.png",
      "Pics/Gift sets/Arabic Gift Set Open.png",
      "Pics/Gift sets/Arabic open Splashing.gif"
    ],
    bottleColor: "#C59B27"
  },
  {
    id: "combo-women",
    sku: "NP-SET-WM-6X3",
    name: "Women's Gift Set",
    collection: "Women",
    badge: "Nuraan's Women's Pick",
    tagline: "Velvet Oud • Garden Bloom • Black Night • Golden Musk • Island Kiss • Pink Pepper",
    description: "A versatile feminine luxury wardrobe ranging from dewy night-blooming tuberose and sparkling pink peppercorn to velvety suede and dark amber.",
    itemsIncluded: ["Velvet Oud", "Garden Bloom", "Black Night", "Golden Musk", "Island Kiss", "Pink Pepper"],
    price: 999,
    regularPrice: 999,
    mrp: 2499,
    price3ml: 999,
    mrp3ml: 2499,
    image: "assets/images/combo-women.jpg",
    images: [
      "Pics/Gift sets/Women's Discovery Box (2).png",
      "Pics/Gift sets/Women Gift Set Open.png",
      "Pics/Gift sets/Women open splashing.gif"
    ],
    bottleColor: "#581845"
  },
  {
    id: "combo-oud",
    sku: "NP-SET-OD-6X3",
    name: "Oud Gift Set",
    collection: "Oud",
    badge: "Nuraan's Oud Pick",
    tagline: "Bayan • Camel Oud • Amir Majlis • Safwan Oud • Surkh Oud • Wood Glare",
    description: "For the true connoisseur of agarwood. Six master 3ml distillations exploring wild Assamese Hatkora citrus oud, Cambodian, Assam Hindi, and bakhoor amber formulations.",
    itemsIncluded: ["Bayan", "Camel Oud", "Amir Majlis", "Safwan Oud", "Surkh Oud", "Wood Glare"],
    price: 999,
    regularPrice: 999,
    mrp: 2499,
    price3ml: 999,
    mrp3ml: 2499,
    image: "assets/images/combo-oud.jpg",
    images: [
      "Pics/Gift sets/Oud Discovery pack.png",
      "Pics/Gift sets/Oud Gift Set Open.png",
      "Pics/Gift sets/Oud Open Splashing.gif"
    ],
    bottleColor: "#3E2723"
  }
];

window.NURAAN_CATALOG = NURAAN_CATALOG;
window.NURAAN_COMBOS = NURAAN_COMBOS;

// ==========================================
// 1ML DISCOVERY PACKS (6 x 1ml Clip-Cap Vials @ ₹299 | Buy 3 Get 1 Free @ ₹897)
// ==========================================
const NURAAN_1ML_PACKS = [
  {
    id: "combo-1ml-french",
    sku: "NP-1ML-FR-6X1",
    name: "French 1ml Discovery Pack",
    collection: "French",
    badge: "6 × 1ml Clip-Cap Vials",
    tagline: "Garnet 540 • Regent • Monarch • Cedar • Victor • Rumo",
    description: "Try all six French-inspired compositions in pocket-sized 1ml glass vials before committing to a full 12ml flacon.",
    itemsIncluded: ["Garnet 540", "Regent", "Monarch", "Cedar", "Victor", "Rumo"],
    price: 299,
    mrp: 699,
    size: "6x1ml Discovery Pack",
    is1mlPack: true,
    image: "assets/images/discovery-1ml-french.jpg",
    bottleColor: "#A63D40"
  },
  {
    id: "combo-1ml-arabic",
    sku: "NP-1ML-AR-6X1",
    name: "Arabic 1ml Discovery Pack",
    collection: "Arabic",
    badge: "6 × 1ml Clip-Cap Vials",
    tagline: "Musk Safa • Shaan • Wazir • Nishan • Malik • Raqeeq",
    description: "Six traditional Arabian attars — from clean Tahara musk to royal saffron and aged woody blends — in 1ml trial vials.",
    itemsIncluded: ["Musk Safa", "Shaan", "Wazir", "Nishan", "Malik", "Raqeeq"],
    price: 299,
    mrp: 699,
    size: "6x1ml Discovery Pack",
    is1mlPack: true,
    image: "assets/images/discovery-1ml-arabic.jpg",
    bottleColor: "#C59B27"
  },
  {
    id: "combo-1ml-women",
    sku: "NP-1ML-WM-6X1",
    name: "Women's 1ml Discovery Pack",
    collection: "Women",
    badge: "6 × 1ml Clip-Cap Vials",
    tagline: "Velvet Oud • Garden Bloom • Black Night • Golden Musk • Island Kiss • Pink Pepper",
    description: "Explore six feminine signatures from dewy tuberose and sparkling pink pepper to warm velvety amber in 1ml vials.",
    itemsIncluded: ["Velvet Oud", "Garden Bloom", "Black Night", "Golden Musk", "Island Kiss", "Pink Pepper"],
    price: 299,
    mrp: 699,
    size: "6x1ml Discovery Pack",
    is1mlPack: true,
    image: "assets/images/discovery-1ml-women.jpg",
    bottleColor: "#581845"
  },
  {
    id: "combo-1ml-oud",
    sku: "NP-1ML-OD-6X1",
    name: "Oud 1ml Discovery Pack",
    collection: "Oud",
    badge: "6 × 1ml Clip-Cap Vials",
    tagline: "Bayan • Camel Oud • Amir Majlis • Safwan Oud • Surkh Oud • Wood Glare",
    description: "Test six rich agarwood blends on your own skin chemistry — from Assamese Hatkora citrus oud to deep smoky bakhoor.",
    itemsIncluded: ["Bayan", "Camel Oud", "Amir Majlis", "Safwan Oud", "Surkh Oud", "Wood Glare"],
    price: 299,
    mrp: 699,
    size: "6x1ml Discovery Pack",
    is1mlPack: true,
    image: "assets/images/discovery-1ml-oud.jpg",
    bottleColor: "#3E2723"
  }
];

window.NURAAN_1ML_PACKS = NURAAN_1ML_PACKS;

// ==============================================================================
// BASELINE ORDER & SHIPMENT TRACKING DATA (Synced live from Google Sheet)
// Master Sheet Tab: 'Orders & Sales Tracker' (GID: 1607572912)
// ==============================================================================
const NURAAN_SAMPLE_ORDERS = [
  {
    orderId: "NP-1001",
    customerName: "Zeeshan Khan",
    maskedName: "Zeeshan K.",
    date: "2026-11-01",
    city: "Mumbai",
    items: "Discovery 6-Pack (3ml Precision Roll-on Box)",
    paymentStatus: "Paid",
    status: "Delivered",
    courier: "Blue Dart",
    awb: "BLD82910392",
    trackingUrl: "https://www.bluedart.com",
    eta: "Delivered on Nov 4"
  },
  {
    orderId: "NP-1002",
    customerName: "Farhan Ahmed",
    maskedName: "Farhan A.",
    date: "2026-11-02",
    city: "Delhi",
    items: "Aventus Creed (Single 12ml Luxury Flacon)",
    paymentStatus: "Paid",
    status: "Delivered",
    courier: "Delhivery",
    awb: "128391823901",
    trackingUrl: "https://www.delhivery.com",
    eta: "Delivered on Nov 5"
  },
  {
    orderId: "NP-1003",
    customerName: "Ayesha Siddiqui",
    maskedName: "Ayesha S.",
    date: "2026-11-03",
    city: "Hyderabad",
    items: "BR 450 (Single 12ml Luxury Flacon)",
    paymentStatus: "Paid",
    status: "In Transit",
    courier: "Delhivery",
    awb: "128391823902",
    trackingUrl: "https://www.delhivery.com",
    eta: "Expected in 1-2 Days"
  },
  {
    orderId: "NP-1004",
    customerName: "Imran Hashmi",
    maskedName: "Imran H.",
    date: "2026-11-04",
    city: "Bangalore",
    items: "Discovery 6-Pack (3ml Precision Roll-on Box)",
    paymentStatus: "COD",
    status: "In Transit",
    courier: "Shiprocket",
    awb: "SR98210392",
    trackingUrl: "https://shiprocket.co",
    eta: "Expected in 2-3 Days"
  },
  {
    orderId: "NP-1005",
    customerName: "Tariq Mansoor",
    maskedName: "Tariq M.",
    date: "2026-11-05",
    city: "Lucknow",
    items: "Brazil (Single 12ml Luxury Flacon)",
    paymentStatus: "Paid",
    status: "Processing",
    courier: "Preparing Dispatch",
    awb: "Pending AWB",
    trackingUrl: "",
    eta: "Typically ships within 24–48 Business Hours"
  },
  {
    orderId: "NP-1006",
    customerName: "Sameer Malik",
    maskedName: "Sameer M.",
    date: "2026-11-06",
    city: "Pune",
    items: "Discovery 6-Pack (3ml Precision Roll-on Box)",
    paymentStatus: "Pending",
    status: "Processing",
    courier: "Preparing Dispatch",
    awb: "Pending AWB",
    trackingUrl: "",
    eta: "Typically ships within 24–48 Business Hours"
  }
];

window.NURAAN_SAMPLE_ORDERS = NURAAN_SAMPLE_ORDERS;
