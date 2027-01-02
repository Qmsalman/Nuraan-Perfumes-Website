/**
 * ==============================================================================
 * NURAAN PERFUMES — BRAND CONFIGURATION
 * ==============================================================================
 * HEY VIBE CODER! 👋
 * This is the easiest place to change your global brand settings.
 * Just change the values inside the quotes below and save this file.
 * The entire website will update automatically!
 * ==============================================================================
 */

const NURAAN_CONFIG = {
  // Brand Details (Clean Latin Luxury - Zero Arabic Calligraphy)
  brandName: "Nuraan Perfumes",
  tagline: "Artisanal Concentrated Perfume Oils",
  subTagline: "100% Pure Alcohol-Free Attars • Handcrafted with Rare Woods, Resins & Florals",

  // Contact & Social Media
  whatsappNumber: "918591059608",
  whatsappDisplayNumber: "+91 85910 59608",
  instagramHandle: "nuraan_perfumes",
  instagramUrl: "https://www.instagram.com/nuraan_perfumes/",
  googleMapsUrl: "https://www.google.com/maps/place/Nuraan+Perfumes/data=!4m2!3m1!1s0x3be7c39092405663:0xb15275cbcba777f4",

  // Hero Section Custom Banner Image (Leave empty to use built-in luxury artwork, or paste Google Drive / CDN link)
  heroBannerUrl: "assets/images/hero-desktop.jpg",
  
  // Currency & Region
  currencySymbol: "₹",
  currencyCode: "INR",
  country: "India",
  shippingNotice: "Free Discreet Shipping Across India on All Orders",

  // Default Promotional Announcement Bar
  announcement: "✦ NEW: 6 × 1ml Discovery Packs @ ₹299 • Buy 3, Get 1 Free (All 24 Scents @ ₹897) ✦",

  // Introductory Launch Offer Configuration (/founder-cfo & /founder-offer)
  // Master offer switch is synced directly from Website Control Panel row 49 (offer_zone_enabled)
  introductoryOfferEnabled: false,
  introductoryBadgeText: "Inaugural Launch Offer",
  regularPrice12mlClassic: 499,
  offerPrice12mlClassic: 449,
  regularPrice12mlReserve: 699,
  offerPrice12mlReserve: 649,
  regularPriceCombos: 999,
  offerPriceCombos: 899,
  regularCustomBox3mlPrice: 999,
  offerPriceCustomBox: 899,

  // Promotional Banner Controller (Controlled via Google Sheet Website Control Panel)
  offerBannerEnabled: false,
  offerBannerImage: "",
  offerBannerLink: "#catalog",
  offerBannerHeadline: "Special Inaugural Launch Privilege",

  // Default Pricing for Curated 6-Piece Gift Sets (6 × 3ml Precision Roll-Ons)
  defaultCuratedBoxPrice: 999,
  defaultCuratedBoxMRP: 2499,
  
  // Custom "Build Your Own" 6-Piece Gift Set Price:
  customBox3mlPrice: 999,   // Standard Price for Custom 6-Piece Box (Switches to offerPriceCustomBox when offer_zone_enabled is TRUE)
  customBoxMRP: 2499,

  // First-Time Visitor Welcome Offer (Controlled via Google Sheet Website Control Panel)
  welcome100Enabled: true,
  welcome100Code: "WELCOME100",
  welcome100Discount: 100,
  welcome100MinOrder: 799,

  // Direct UPI Payment Configuration (Overridable via Google Sheet Control Panel)
  upiId: "7710030099-4@ibl",
  upiPayeeName: "IRFAN BADAL SHAIKH",
  upiFallbackQrImage: "assets/images/upi-qr-fallback.jpg",

  // Razorpay + Cloudflare Worker GST Tax Invoice Integration
  // Set enabled: true and paste your deployed Cloudflare Worker URL once ready
  razorpay: {
    enabled: true,
    apiBaseUrl: "https://nuraan-checkout-api.nuraanperfumes.workers.dev"
  },

  // Google Sheets Live Sync (Pricing & Olfactory Notes)
  googleSheet: {
    enabled: true,
    sheetId: "1tYv3NN8dPWUWO0zTDuxyvogjDai9C2kVcr_44MfHssY",
    controlPanelGid: "1666220133",
    notesGid: "356671977",
    pricingGid: "1429582422",
    gid: "1429582422", // Default to Pricing Structure
    syncOnLoad: true,
    orderWebhookUrl: "https://script.google.com/macros/s/AKfycbwJj8Zfrgxiuh5TllJIERQX8pGYEUFeEzHUIXORDh1JAxEc7BYKZ4t36tdmjkku4T_Jbg/exec"
  },

  // Visitor Tracking & Analytics (Google Tag Manager / GA4)
  googleAnalytics: {
    enabled: true,
    measurementId: "GTM-PWWT7P7W"
  },

  // Meta Pixel (Facebook / Instagram Ads Conversion Tracking)
  metaPixel: {
    enabled: false,
    pixelId: "" // Paste your 15-16 digit Meta Pixel ID from Meta Events Manager
  },

  // Microsoft Clarity (Free Heatmaps & Session Recordings) & Microsoft UET (Bing Ads Pixel)
  microsoftTracking: {
    clarityEnabled: false,
    clarityProjectId: "", // Paste your Project ID from clarity.microsoft.com
    uetEnabled: false,
    uetTagId: "" // Paste your Microsoft Advertising UET Tag ID (if running Bing/Microsoft Ads)
  },

  // Business Hours / Response Time
  responseTime: "Replies typically within 15–30 minutes on WhatsApp"
};

// Make accessible to all scripts
window.NURAAN_CONFIG = NURAAN_CONFIG;
