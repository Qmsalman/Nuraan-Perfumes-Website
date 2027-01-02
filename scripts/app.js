/**
 * ==============================================================================
 * NURAAN PERFUMES — MAIN APPLICATION LOGIC
 * Clean Latin Luxury • Living Botanical Animations • Custom & Curated Discovery Boxes
 * ==============================================================================
 */

function initTrackingPixels() {
  try {
    const cfg = window.NURAAN_CONFIG || {};
    const mp = cfg.metaPixel;
    if (mp && mp.enabled && mp.pixelId && !window.fbq) {
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
      document,'script','https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', String(mp.pixelId).trim());
      window.fbq('track', 'PageView');
    }

    const ms = cfg.microsoftTracking;
    if (ms && ms.clarityEnabled && ms.clarityProjectId && !window.clarity) {
      (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", String(ms.clarityProjectId).trim());
    }

    if (ms && ms.uetEnabled && ms.uetTagId && !window.uetq) {
      (function(w,d,t,r,u){var f,n,i;w[u]=w[u]||[],f=function(){var o={ti:String(ms.uetTagId).trim(),enableAutoSpaTracking:true};o.q=w[u],w[u]=new UET(o),w[u].push("pageLoad")},n=d.createElement(t),n.src=r,n.async=1,n.onload=n.onreadystatechange=function(){var s=this.readyState;s&&s!=="loaded"&&s!=="complete"||(f(),n.onload=n.onreadystatechange=null)},i=d.getElementsByTagName(t)[0],i.parentNode.insertBefore(n,i)})(window,document,"script","https://bat.bing.com/bat.js","uetq");
    }
  } catch (err) {
    // Pixels should never break UI
  }
}

/**
 * Track user interactions with Google Analytics 4, Meta Pixel & Microsoft UET
 */
function trackEvent(eventName, params = {}) {
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
      console.log(`[Nuraan Analytics] GA4 event: ${eventName}`, params);
    }

    if (typeof window.fbq === 'function') {
      const val = Number(params.value || params.price || 0) || undefined;
      const metaMap = {
        view_item: 'ViewContent',
        add_to_cart: 'AddToCart',
        begin_checkout: 'InitiateCheckout',
        purchase: 'Purchase',
        generate_lead: 'Lead',
        quiz_whatsapp_lead: 'Lead'
      };
      const stdEvent = metaMap[eventName];
      if (stdEvent) {
        const fbParams = { currency: 'INR' };
        if (val) fbParams.value = val;
        if (params.item_name || params.name) fbParams.content_name = params.item_name || params.name;
        if (params.num_items) fbParams.num_items = params.num_items;
        window.fbq('track', stdEvent, fbParams);
      } else {
        window.fbq('trackCustom', eventName, params);
      }
    }

    if (Array.isArray(window.uetq) || (window.uetq && typeof window.uetq.push === 'function')) {
      window.uetq.push('event', eventName, {
        revenue_value: Number(params.value || params.price || 0) || undefined,
        currency: 'INR'
      });
    }
  } catch (err) {
    // Analytics should never break UI
  }
}
window.trackEvent = trackEvent;

function buildGa4Items(items = []) {
  return (items || []).map(item => ({
    item_id: item.id || item.sku || item.name,
    item_name: item.name,
    item_category: item.collection || item.category || 'Attar',
    item_variant: item.size || '12ml',
    price: Number(item.price || 0),
    quantity: Number(item.qty || 1)
  }));
}

document.addEventListener("DOMContentLoaded", () => {
  initTrackingPixels();
  initApp();
});

function initApp() {
  renderBrandHeader();
  initHeroBanner();
    initOfferBanner();
  applyFilters();
  renderCombos(window.NURAAN_COMBOS || []);
  render1mlDiscoveryPacks(window.NURAAN_1ML_PACKS || []);
  if (typeof initComboAutoSliders === 'function') initComboAutoSliders();
  if (typeof initProductCardAutoSliders === 'function') initProductCardAutoSliders();
  initCustomBoxBuilder();
  initCustom1mlBuilder();
  initReviewsCarousel();
  initPromoHeroCarousel();
  initBottleShelf();
  setupFilterTabs();
  setupCompassFilters();
  setupSearch();
  setupModalEvents();
  setupStickyMobileBar();
  updateSelectionUI();
  setupSectionTracking();
  handleDeepLink();
  setupWardrobePopupAutoTrigger();
  window.addEventListener('hashchange', handleDeepLink);
}

/**
 * Update Hero Banner (Custom Image Slideshow, Video, or Built-in Luxury Artwork)
 */
window.updateHeroBanner = function(urlInput) {
  const visualBox = document.getElementById("hero-visual-box");
  const defaultArt = document.getElementById("hero-art-default");
  if (!visualBox) return;

  if (window._heroSliderInterval) {
    clearInterval(window._heroSliderInterval);
    window._heroSliderInterval = null;
  }

  let urls = [];
  if (Array.isArray(urlInput)) {
    urls = urlInput.filter(Boolean);
  } else if (typeof urlInput === 'string' && urlInput.trim()) {
    if (window.NuraanSheetsSync && window.NuraanSheetsSync.parseMultiMediaUrls) {
      urls = window.NuraanSheetsSync.parseMultiMediaUrls(urlInput, '=w1400-h1400-rw');
    } else {
      urls = [urlInput.trim()];
    }
  }

  if (urls.length === 0) {
    const existingSlider = document.getElementById("hero-slider-container");
    if (existingSlider) existingSlider.remove();
    const singleImg = document.getElementById("hero-banner-img");
    if (singleImg) singleImg.style.display = "none";
    const videoEl = document.getElementById("hero-banner-video");
    if (videoEl) videoEl.style.display = "none";
    if (defaultArt) defaultArt.style.display = "flex";
    return;
  }

  if (defaultArt) defaultArt.style.display = "none";

  const isVideoUrl = (u) => /\.(mp4|webm|mov)(\?|$)/i.test(u);

  // Single media item
  if (urls.length === 1) {
    const singleUrl = urls[0];
    const existingSlider = document.getElementById("hero-slider-container");
    if (existingSlider) existingSlider.remove();

    if (isVideoUrl(singleUrl)) {
      let videoEl = document.getElementById("hero-banner-video");
      if (!videoEl) {
        videoEl = document.createElement("video");
        videoEl.id = "hero-banner-video";
        videoEl.className = "hero-custom-banner hero-media-element";
        videoEl.autoplay = true;
        videoEl.loop = true;
        videoEl.muted = true;
        videoEl.playsInline = true;
        visualBox.appendChild(videoEl);
      }
      videoEl.src = singleUrl;
      videoEl.style.display = "block";
      const singleImg = document.getElementById("hero-banner-img");
      if (singleImg) singleImg.style.display = "none";
    } else {
      let videoEl = document.getElementById("hero-banner-video");
      if (videoEl) videoEl.style.display = "none";
      const singleImg = document.getElementById("hero-banner-img");
      if (singleImg) {
        singleImg.src = singleUrl;
        singleImg.style.display = "block";
        singleImg.style.cursor = "zoom-in";
        singleImg.title = "Click to view full image";
        singleImg.onclick = () => window.openLightbox(singleUrl, "Nuraan Perfumes Luxury Collection");
      }
    }
    return;
  }

  // Multiple media items (Slideshow)
  const singleImg = document.getElementById("hero-banner-img");
  if (singleImg) singleImg.style.display = "none";
  let videoEl = document.getElementById("hero-banner-video");
  if (videoEl) videoEl.style.display = "none";

  let sliderContainer = document.getElementById("hero-slider-container");
  if (!sliderContainer) {
    sliderContainer = document.createElement("div");
    sliderContainer.id = "hero-slider-container";
    sliderContainer.className = "hero-slider-container";
    visualBox.appendChild(sliderContainer);
  }

  sliderContainer.innerHTML = `
    <div class="hero-slides-wrapper">
      ${urls.map((u, i) => {
        if (isVideoUrl(u)) {
          return `
            <div class="hero-slide ${i === 0 ? 'active' : ''}" data-index="${i}">
              <video class="hero-media-element" autoplay loop muted playsinline src="${u}"></video>
            </div>
          `;
        }
        return `
          <div class="hero-slide ${i === 0 ? 'active' : ''}" data-index="${i}" onclick="window.openLightbox('${u}', 'Nuraan Perfumes Luxury Showcase (${i + 1}/${urls.length})')" style="cursor: zoom-in;" title="Click to view full image">
            <img class="hero-media-element" src="${u}" alt="Nuraan Perfumes Slide ${i + 1}" loading="${i === 0 ? 'eager' : 'lazy'}" />
          </div>
        `;
      }).join('')}
    </div>
    <div class="hero-slider-nav">
      ${urls.map((_, i) => `
        <button type="button" class="hero-dot ${i === 0 ? 'active' : ''}" data-index="${i}" onclick="window.goToHeroSlide(${i})" aria-label="Go to slide ${i + 1}"></button>
      `).join('')}
    </div>
    <button type="button" class="hero-arrow hero-arrow-prev" onclick="window.prevHeroSlide()" aria-label="Previous slide">‹</button>
    <button type="button" class="hero-arrow hero-arrow-next" onclick="window.nextHeroSlide()" aria-label="Next slide">›</button>
  `;

  let currentIndex = 0;
  window.goToHeroSlide = function(idx) {
    const slides = sliderContainer.querySelectorAll(".hero-slide");
    const dots = sliderContainer.querySelectorAll(".hero-dot");
    if (!slides.length) return;
    currentIndex = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => {
      s.classList.toggle("active", i === currentIndex);
    });
    dots.forEach((d, i) => {
      d.classList.toggle("active", i === currentIndex);
    });
  };

  window.nextHeroSlide = function() {
    window.goToHeroSlide(currentIndex + 1);
  };
  window.prevHeroSlide = function() {
    window.goToHeroSlide(currentIndex - 1);
  };

  let pauseUntil = 0;
  sliderContainer.onmouseenter = () => { pauseUntil = Date.now() + 1500; };
  sliderContainer.ontouchstart = () => { pauseUntil = Date.now() + 1500; };

  window._heroSliderInterval = setInterval(() => {
    if (Date.now() > pauseUntil && document.visibilityState !== 'hidden') {
      window.nextHeroSlide();
    }
  }, 2100);
};

function initHeroBanner() {
  const config = window.NURAAN_CONFIG || {};
  const bannerUrls = config.heroBannerUrls || config.heroBannerUrl || config.heroImageOverride;
  if (bannerUrls) {
    window.updateHeroBanner(bannerUrls);
  }
}

/**
 * Trigger Instagram DM with auto-copied inquiry or cart summary
 */
window.triggerFloatingInstagramDM = function(event) {
  if (event) {
    try { event.preventDefault(); } catch(e) {}
  }
  const config = window.NURAAN_CONFIG || {};
  const handle = config.instagramHandle || 'nuraan_perfumes';
  
  if (window.selectionList && window.selectionList.length > 0) {
    if (window.SocialCheckout && window.SocialCheckout.inquireSelectionListOnInstagram) {
      window.triggerSelectionInstagram();
      return;
    }
  }

  const defaultMsg = "Hello Nuraan Perfumes, I would like to inquire about your pure attars and artisanal perfume oils.";
  if (window.SocialCheckout && window.SocialCheckout.openInstagramDM) {
    window.SocialCheckout.openInstagramDM(handle, defaultMsg, `✓ Copied inquiry to clipboard! Opening Instagram DM with @${handle}... (Paste into chat)`);
  } else {
    window.open(`https://ig.me/m/${handle}`, '_blank');
  }
};

/**
 * Open official Instagram profile with automatic native app deep linking on mobile
 */
window.openInstagramProfile = function(event) {
  if (event) {
    try { event.preventDefault(); } catch(e) {}
  }
  const config = window.NURAAN_CONFIG || {};
  const handle = config.instagramHandle || 'nuraan_perfumes';
  let webUrl = (config.instagramUrl && config.instagramUrl.includes('instagram.com/'))
    ? config.instagramUrl
    : `https://www.instagram.com/${handle}/`;
  const cleanWebUrl = webUrl.split('?')[0].replace(/\/+$/, '') + '/';

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  if (isMobile) {
    // Attempt deep link to Instagram native app first
    window.location.href = `instagram://user?username=${handle}`;
    // Fallback timer if app isn't installed or fails to open
    setTimeout(() => {
      window.location.href = cleanWebUrl;
    }, 600);
  } else {
    window.open(cleanWebUrl, '_blank', 'noopener,noreferrer');
  }
};

/**
 * Update dynamic brand text from config
 */
function renderBrandHeader() {
  const config = window.NURAAN_CONFIG || {};
  
  const annEl = document.getElementById("announcement-text");
  if (annEl && config.announcement) {
    annEl.textContent = config.announcement;
  }

  const headerWa = document.getElementById("header-wa-btn");
  if (headerWa && config.whatsappNumber) {
    headerWa.href = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent("Hello Nuraan Perfumes, I would like to inquire about your pure attars.")}`;
  }

  const rawIgUrl = config.instagramUrl || (config.instagramHandle ? `https://www.instagram.com/${config.instagramHandle}/` : "https://www.instagram.com/nuraan_perfumes/");
  const igUrl = rawIgUrl.split('?')[0].replace(/\/+$/, '') + '/';

  const headerIg = document.getElementById("header-ig-btn");
  if (headerIg) {
    headerIg.href = igUrl;
    headerIg.onclick = function(e) { window.openInstagramProfile(e); return false; };
  }

  const footerWaNumber = document.getElementById("footer-wa-number");
  if (footerWaNumber) {
    if (config.whatsappDisplayNumber) footerWaNumber.textContent = config.whatsappDisplayNumber;
    if (config.whatsappNumber) footerWaNumber.href = `https://wa.me/${config.whatsappNumber}`;
  }

  const footerIgHandle = document.getElementById("footer-ig-handle");
  if (footerIgHandle) {
    footerIgHandle.href = igUrl;
    footerIgHandle.textContent = `@${config.instagramHandle || 'nuraan_perfumes'}`;
    footerIgHandle.onclick = function(e) { window.openInstagramProfile(e); return false; };
  }

  // Floating Social Dock & Mobile Sticky Dock
  const dockWa = document.getElementById("floating-dock-wa");
  if (dockWa && config.whatsappNumber) {
    dockWa.href = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent("Hello Nuraan Perfumes, I would like to inquire about your pure attars.")}`;
  }

  const dockIg = document.getElementById("floating-dock-ig");
  if (dockIg) {
    dockIg.href = `https://ig.me/m/${config.instagramHandle || 'nuraan_perfumes'}`;
    dockIg.onclick = function(e) { window.triggerFloatingInstagramDM(e); return false; };
  }

  const floatingBtnIg = document.getElementById("floating-btn-ig");
  if (floatingBtnIg) {
    floatingBtnIg.href = `https://ig.me/m/${config.instagramHandle || 'nuraan_perfumes'}`;
    floatingBtnIg.onclick = function(e) { window.triggerFloatingInstagramDM(e); return false; };
  }

  const mobileIg = document.getElementById("mobile-sticky-ig");
  if (mobileIg) {
    mobileIg.href = `https://ig.me/m/${config.instagramHandle || 'nuraan_perfumes'}`;
    mobileIg.onclick = function(e) { window.triggerFloatingInstagramDM(e); return false; };
  }
}

/**
 * State tracking for each product's active selected size ('12ml' or '3ml')
 */
const productSelectedSizes = {};

/**
 * Indian Consumer Occasion & Season Helpers (Option 2: Royal Apothecary Diptyque Etchings)
 */
const DIPTYQUE_ICONS = {
  office: `<svg class="diptyque-micro-icon" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
  casual: `<svg class="diptyque-micro-icon" viewBox="0 0 24 24"><path d="M20.38 3.46L16 2 12 5.5 8 2l-4.38 1.46a2 2 0 0 0-1.34 1.63L1 10.5 4 12l1-4.5V20a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7.5l1 4.5 3-1.5-1.28-5.41a2 2 0 0 0-1.34-1.63z"/></svg>`,
  party: `<svg class="diptyque-micro-icon" viewBox="0 0 24 24"><path d="M8 22h8M12 11v11M5 3h14l-2 8H7L5 3z"/></svg>`,
  travelling: `<svg class="diptyque-micro-icon" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
  summer: `<svg class="diptyque-micro-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`,
  winter: `<svg class="diptyque-micro-icon" viewBox="0 0 24 24"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  rainy: `<svg class="diptyque-micro-icon" viewBox="0 0 24 24"><path d="M16 13v8M8 13v8M12 15v8M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/></svg>`,
  'all-season': `<svg class="diptyque-micro-icon" viewBox="0 0 24 24"><path d="M9 3h6M10 3v3l-4 8a3 3 0 0 0 3 4h6a3 3 0 0 0 3-4l-4-8V3"/></svg>`
};

function formatOccasion(occ, plainText = false) {
  const key = (occ || '').toLowerCase().trim();
  let label = 'Special Occasion';
  if (key === 'office') label = 'Office Wear';
  else if (key === 'casual') label = 'Casual Wear';
  else if (key === 'party') label = 'Evening & Party';
  else if (key === 'travelling') label = 'Travel';
  else if (occ) label = occ.charAt(0).toUpperCase() + occ.slice(1);

  if (plainText) return label;
  const icon = DIPTYQUE_ICONS[key] || '';
  return `${icon}<span>${label}</span>`;
}

function formatSeason(sea, plainText = false) {
  const key = (sea || '').toLowerCase().trim();
  let label = 'All Season';
  if (key === 'summer') label = 'Summer';
  else if (key === 'winter') label = 'Winter';
  else if (key === 'rainy') label = 'Monsoon';
  else if (key === 'all-season') label = 'All Season';
  else if (sea) label = sea.charAt(0).toUpperCase() + sea.slice(1);

  if (plainText) return label;
  const icon = DIPTYQUE_ICONS[key] || '';
  return `${icon}<span>${label}</span>`;
}

/**
 * Clean Consumer Inspiration Helper
 * Formats "Inspired by {Scent}" without corporate brand parent names (Strict Trademark Safety)
 */
function getInspirationInfo(product) {
  return { scent: '', brand: '', badgeText: '', modalLead: '', modalTitleSubtitle: '' };
}
window.getInspirationInfo = getInspirationInfo;

/**
 * Render Fragrance Catalog
 */
function renderCatalog(products) {
  const grid = document.getElementById("fragrance-grid");
  if (!grid) return;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
        <h3 style="font-size: 1.5rem; margin-bottom: 8px;">No fragrances found matching your search</h3>
        <p style="color: var(--color-text-muted); margin-bottom: 20px;">Try searching for ingredients like "Oud", "Saffron", "Rose", or "Amber".</p>
        <button class="btn-primary-brass" onclick="resetFilters()">Reset All Filters</button>
      </div>
    `;
    return;
  }

  const currency = (window.NURAAN_CONFIG && window.NURAAN_CONFIG.currencySymbol) || "₹";

  grid.innerHTML = products.map((product) => {
    if (!productSelectedSizes[product.id]) {
      productSelectedSizes[product.id] = '12ml';
    }
    const currentSize = productSelectedSizes[product.id];
    const is12ml = currentSize === '12ml';
    let activePrice = is12ml ? product.price12ml : product.price3mlOption;
    let regularPrice = activePrice;
    let isOfferActive = false;
    if (window.NURAAN_CONFIG && window.NURAAN_CONFIG.introductoryOfferEnabled && is12ml) {
      if (product.category === 'Oud' || (product.collection && product.collection.toLowerCase().includes('oud')) || product.price12ml >= 699) {
        activePrice = window.NURAAN_CONFIG.offerPrice12mlReserve || 599;
        regularPrice = product.price12ml || 699;
        isOfferActive = true;
      } else {
        activePrice = window.NURAAN_CONFIG.offerPrice12mlClassic || 399;
        regularPrice = product.price12ml || 499;
        isOfferActive = true;
      }
    }

    const accordsHtml = (product.accords || [])
      .map(accord => `<span class="accord-pill">${accord}</span>`)
      .join("");

    const botanicalsHtml = (product.botanicals || []).map((bot, bIdx) => {
      const posClass = `pos-${bIdx + 1}`;
      return `
        <div class="natural-botanical-node ${posClass}">
          <div class="natural-botanical-pill" onclick="event.stopPropagation(); openNotesModal('${product.id}')" title="Inspect ${bot.name} in Olfactory Notes">
            <div class="natural-botanical-svg-wrap">
              ${renderBotanicalSVG(bot.type)}
            </div>
            <div class="natural-botanical-text">
              <div class="botanical-title">${bot.name}</div>
              <div class="botanical-role">${bot.role}</div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    const signatureNotes = (product.accords && product.accords.length > 0)
      ? product.accords.slice(0, 3).join(" • ")
      : ([product.notes && product.notes.top && product.notes.top[0],
          product.notes && product.notes.heart && product.notes.heart[0],
          product.notes && product.notes.base && product.notes.base[0]].filter(Boolean).join(" • ") || product.tagline || "");

    const inspInfo = getInspirationInfo(product);
    const hasSavings = product.originalMrp && product.originalMrp > activePrice;
    const savingsPct = hasSavings ? Math.round(((product.originalMrp - activePrice) / product.originalMrp) * 100) : 0;
    const cartItem = (window.selectionList || []).find(item => item.id === product.id && item.size === '12ml');
    const itemQty = cartItem ? (Number(cartItem.qty) || 1) : 0;
    const isSelected = itemQty > 0;
    const upsellInfo = getUpsellGiftSetInfo(product);

    return `
      <article class="perfume-card" id="card-${product.id}" data-category="${product.category}" onclick="openNotesModal('${product.id}')" role="button" tabindex="0" aria-label="Inspect ${product.name} details">
        <div class="card-visual-wrapper continuous-sheen">
          
          <div class="card-badges">
            <span class="badge badge-collection">${product.collection.toUpperCase()}</span>
            <span class="badge badge-subtle">100% PURE OIL</span>
          </div>

          <!-- Living Botanical Components -->
          ${botanicalsHtml}

          <!-- Bottle Illustration / Photo -->
          <div class="bottle-visual-container">
            ${renderProceduralBottle(product)}
          </div>

          <!-- Fragrance Notes Modal Inspection Trigger -->
          <button 
            type="button" 
            class="nudge-banner-btn" 
            id="nudge-${product.id}"
            onclick="event.stopPropagation(); openNotesModal('${product.id}')"
            aria-label="View ${product.name} Notes & Scent Pyramid"
          >
            <span>✦</span>
            <span class="nudge-label">View Fragrance Notes & Pyramid</span>
            <span>▸</span>
          </button>
        </div>

        <!-- Description Below the Image -->
        <div class="card-content">
          <!-- Compact Mobile & Desktop Header -->
          <div class="card-compact-header">
            <div class="card-meta">
              <span class="card-category">${product.category} COLLECTION</span>
              <div class="card-format-col">
                <span class="card-format-tag">PRECISION ROLL-ON</span>
                <span class="card-format-size">12ml</span>
              </div>
            </div>

            <h3 class="card-title">
              <span class="card-title-main">${product.name}</span>
            </h3>

            <span class="longevity-badge longevity-badge--${product.longevityTier || 'allday'}">${product.longevityLabel || '✦ 12–16h All-Day'}</span>

            <p class="card-signature-notes" title="${signatureNotes}">
              ${signatureNotes}
            </p>
          </div>

          <!-- Compact Price & Action Bar (Layer 1) -->
          <div class="card-compact-price-row" onclick="event.stopPropagation()">
            <div class="compact-price-wrap">
              <div class="compact-price-line">
                <span class="compact-price" id="compact-price-val-${product.id}">${currency}${activePrice.toLocaleString('en-IN')}</span>
                ${isOfferActive ? `<span class="compact-regular-price">${currency}${regularPrice}</span>` : ''}
                ${hasSavings ? `<span class="compact-original-mrp">${currency}${product.originalMrp.toLocaleString('en-IN')}</span>` : ''}
              </div>
              <div class="compact-size-line">
                <span class="compact-size-label">12ml Roll-on • Free Dispatch</span>
                ${isOfferActive ? `<span class="compact-offer-badge">Inaugural Offer</span>` : (hasSavings ? `<span class="compact-savings-badge">Save ${savingsPct}%</span>` : '')}
              </div>
            </div>
            
            <div class="card-compact-action-row">
              <button 
                type="button" 
                class="btn-add-selection compact-add-btn ${isSelected ? 'added' : ''}" 
                id="btn-sel-compact-${product.id}"
                onclick="event.stopPropagation(); toggleSelection('${product.id}')"
                aria-label="Add ${product.name} to Cart"
                style="display: ${isSelected ? 'none' : 'inline-flex'};"
              >
                <span class="selection-icon">+</span>
                <span class="selection-label">Add to Cart</span>
              </button>
              <div class="qty-stepper-control compact-qty-stepper" id="compact-qty-wrap-${product.id}" style="display: ${isSelected ? 'inline-flex' : 'none'};" onclick="event.stopPropagation()">
                <button type="button" class="qty-step-btn" onclick="window.updateItemQuantity('${product.id}', '12ml', -1)" aria-label="Decrease quantity">−</button>
                <span class="qty-step-val" id="compact-qty-val-${product.id}">${itemQty || 1}</span>
                <button type="button" class="qty-step-btn" onclick="window.updateItemQuantity('${product.id}', '12ml', 1)" aria-label="Increase quantity">+</button>
              </div>
            </div>
          </div>

          <!-- Layer 2: Collapsible Scent Notes & Details Accordion -->
          <details class="card-details-accordion" onclick="event.stopPropagation()">
            <summary class="card-details-summary">▸ View scent notes &amp; details</summary>
            <div class="card-extended-details" style="display: block; padding-top: 10px;">
              <p class="card-tagline">"${product.tagline}"</p>
              <div class="card-lifestyle-tags">
                ${(product.occasions || []).map(o => `<span class="lifestyle-tag occ-tag">${formatOccasion(o)}</span>`).join('')}
                ${(product.seasons || []).map(s => `<span class="lifestyle-tag sea-tag">${formatSeason(s)}</span>`).join('')}
              </div>
              <p class="card-story">${product.description}</p>
              <div class="card-notes-pyramid" aria-label="Olfactory notes for ${product.name}">
                <div class="card-note-tier">
                  <span class="note-tier-label">TOP:</span>
                  <div class="note-tier-pills">
                    ${(product.notes.top || []).map(n => `<span class="card-note-pill note-top">${n}</span>`).join("")}
                  </div>
                </div>
                <div class="card-note-tier">
                  <span class="note-tier-label">HEART:</span>
                  <div class="note-tier-pills">
                    ${(product.notes.heart || []).map(n => `<span class="card-note-pill note-heart">${n}</span>`).join("")}
                  </div>
                </div>
                <div class="card-note-tier">
                  <span class="note-tier-label">BASE:</span>
                  <div class="note-tier-pills">
                    ${(product.notes.base || []).map(n => `<span class="card-note-pill note-base">${n}</span>`).join("")}
                  </div>
                </div>
              </div>
              <div class="card-upsell-3ml-strip" style="margin-top: 10px;">
                <span class="upsell-3ml-text">Also in 3ml gift set</span>
                <button type="button" class="upsell-3ml-cta-btn" onclick="window.jumpToUpsellGiftSet('${upsellInfo.targetId}', '${product.name.replace(/'/g, "\\'")}')">
                  <span>${upsellInfo.ctaLabel}</span>
                  <span>➔</span>
                </button>
              </div>
            </div>
          </details>
      </div>
    </article>
    `;
  }).join("");

  // Re-attach 3D tilt engine to all newly rendered flacons
  if (window.Nuraan3D && window.Nuraan3D.SingleBottle3D) {
    window.Nuraan3D.SingleBottle3D.attachAll();
  }
  if (typeof window.initProductCardAutoSliders === 'function') {
    window.initProductCardAutoSliders();
  }
}
window.renderCatalog = renderCatalog;

/**
 * Toggle Living Botanicals on Mobile / Tap
 */
window.toggleCardBotanicals = function(productId) {
  const card = document.getElementById(`card-${productId}`);
  if (!card) return;
  card.classList.toggle("ingredients-active");
  const nudgeBtn = document.getElementById(`nudge-${productId}`);
  if (nudgeBtn) {
    const label = nudgeBtn.querySelector(".nudge-label");
    if (label) {
      if (card.classList.contains("ingredients-active")) {
        label.textContent = "Tap ingredient to inspect • Close ✕";
      } else {
        label.textContent = "Click here to see the ingredients";
      }
    }
  }
};

/**
 * Render Authentic Botanical Component Illustrations in their Original Form
 * (Free-floating natural organic shapes - zero circular badge clipping)
 */
function renderBotanicalSVG(type) {
  const normType = (type || '').toLowerCase();

  // 1. TAIF / CENTIFOLIA ROSE (Layered blooming petals in velvet crimson & soft pink)
  if (normType === 'rose') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-rose-breathe" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Natural Calyx Leaf -->
        <path d="M12 28 Q18 34 26 31 Q20 26 12 28 Z" fill="#2E7D32" opacity="0.85" />
        <path d="M22 28 Q28 35 34 30 Q28 25 22 28 Z" fill="#388E3C" opacity="0.85" />
        <!-- Outer Velvet Petals -->
        <path d="M20 32 C10 32 6 23 8 16 C9 10 16 8 20 8 C24 8 31 10 32 16 C34 23 30 32 20 32 Z" fill="#880E4F" opacity="0.95" />
        <path d="M11 20 C9 13 15 9 20 10 C25 9 31 13 29 20 C27 26 13 26 11 20 Z" fill="#C2185B" />
        <!-- Middle Rose Petals -->
        <path d="M13 18 C14 12 18 11 22 12 C26 13 27 18 25 22 C23 25 15 24 13 18 Z" fill="#E91E63" />
        <path d="M16 15 C17 12 21 12 23 14 C25 16 24 20 21 21 C18 21 15 18 16 15 Z" fill="#F06292" />
        <!-- Inner Petal Core -->
        <path d="M18 16 C19 14 21 14 22 16 C22 18 20 19 19 18 Z" fill="#FFD54F" />
      </svg>
    `;
  }

  // 2. KASHMIRI SAFFRON (Slender natural stigmata threads swaying gracefully)
  if (normType === 'saffron') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-saffron-sway" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Three natural Mogra saffron threads -->
        <!-- Thread 1 (Left curved thread) -->
        <path d="M20 36 C18 28 12 21 11 12 C10 8 13 6 15 8 C16 10 14 16 18 26 C19 30 20 34 20 36 Z" fill="#D32F2F" />
        <ellipse cx="14" cy="7.5" rx="2" ry="2.5" fill="#FFC107" />
        <!-- Thread 2 (Center tall thread) -->
        <path d="M20 36 C20 26 19 16 20 8 C20.5 5 23 5 23.5 8 C23 16 22 26 21 36 Z" fill="#B71C1C" />
        <ellipse cx="22" cy="6" rx="2" ry="2.8" fill="#FFD54F" />
        <!-- Thread 3 (Right curved thread) -->
        <path d="M21 36 C23 28 28 20 30 13 C31 9 28 7 26 9 C25 11 26 17 23 26 C22 30 21 34 21 36 Z" fill="#E64A19" />
        <ellipse cx="28" cy="8.5" rx="2" ry="2.5" fill="#FFC107" />
      </svg>
    `;
  }

  // 3. AGED AGARWOOD / OUD (Natural dark heartwood bark with curling incense smoke trails)
  if (normType === 'oud') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-oud-smoke" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Natural Agarwood Chunk -->
        <path d="M10 22 L20 18 L31 21 L33 34 L21 36 L9 32 Z" fill="#2E1C14" />
        <path d="M12 24 L20 20 L29 23 L28 32 L20 34 L11 30 Z" fill="#4E342E" />
        <path d="M15 25 L21 22 L26 24 L25 30 L20 32 L14 29 Z" fill="#6D4C41" />
        <!-- Golden Amber Resin Vein -->
        <path d="M17 24 C19 23 22 24 23 26 C24 28 22 30 20 31 C18 31 16 28 17 24 Z" fill="#C59B27" />
        <!-- Curling Translucent Incense Smoke Trails -->
        <path d="M18 19 C16 15 22 13 20 9 C18 6 22 4 20 2" stroke="#E6D3B3" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.85" class="anim-smoke-trail-1" />
        <path d="M23 18 C25 14 20 11 23 7 C25 4 21 2 24 1" stroke="#F4EDE2" stroke-width="1.4" stroke-linecap="round" fill="none" opacity="0.7" class="anim-smoke-trail-2" />
      </svg>
    `;
  }

  // 4. MYSORE SANDALWOOD / CEDAR (Carved natural heartwood cross-section with organic grain rings)
  if (normType === 'sandal') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-sandal-warmth" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Natural Bark Contour -->
        <path d="M20 4 C30 3 37 11 37 20 C37 29 29 37 19 37 C10 36 3 29 3 19 C4 10 11 4 20 4 Z" fill="#4E342E" />
        <!-- Outer Sapwood -->
        <path d="M20 7 C28 6 34 12 34 20 C33 27 27 34 19 34 C12 33 6 27 6 19 C7 11 13 7 20 7 Z" fill="#BCAAA4" />
        <!-- Golden Heartwood -->
        <path d="M20 10 C26 9 31 14 30 20 C30 26 25 31 19 31 C13 30 9 25 9 19 C10 13 14 10 20 10 Z" fill="#C5A059" />
        <!-- Concentric Growth Rings -->
        <ellipse cx="19.5" cy="19.5" rx="8" ry="7.5" fill="none" stroke="#8D6E63" stroke-width="1" opacity="0.6" />
        <ellipse cx="19.5" cy="19.5" rx="5" ry="4.5" fill="none" stroke="#6D4C41" stroke-width="1" opacity="0.7" />
        <ellipse cx="19.5" cy="19.5" rx="2.5" ry="2" fill="#3E2723" />
        <!-- Golden Aura Radiance -->
        <circle cx="19.5" cy="19.5" r="14" fill="none" stroke="#FFD54F" stroke-width="0.8" opacity="0.4" stroke-dasharray="2 3" />
      </svg>
    `;
  }

  // 5. ROASTED ESPRESSO / COFFEE BEANS (Dark whole beans with rising aromatic steam)
  if (normType === 'coffee') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-coffee-steam" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Bean 1 (Tilted Left) -->
        <g transform="rotate(-20 16 26)">
          <ellipse cx="16" cy="26" rx="7.5" ry="11" fill="#2E1C14" />
          <path d="M16 16 C18 20 14 26 17 31 C18 33 17 36 17 36" stroke="#C59B27" stroke-width="1.3" fill="none" stroke-linecap="round" />
          <path d="M12 20 Q14 24 13 28" stroke="#5D4037" stroke-width="0.8" fill="none" />
        </g>
        <!-- Bean 2 (Tilted Right) -->
        <g transform="rotate(35 26 24)">
          <ellipse cx="26" cy="24" rx="6" ry="8.5" fill="#4E342E" />
          <path d="M26 16 C27.5 19 24.5 24 26.5 28" stroke="#D7CCC8" stroke-width="1.1" fill="none" stroke-linecap="round" />
        </g>
        <!-- Rising Aromatic Steam Waves -->
        <path d="M15 15 C13 11 18 9 16 5" stroke="#E6D3B3" stroke-width="1.4" stroke-linecap="round" fill="none" opacity="0.8" class="anim-steam-1" />
        <path d="M22 13 C24 9 20 7 23 3" stroke="#F4EDE2" stroke-width="1.3" stroke-linecap="round" fill="none" opacity="0.7" class="anim-steam-2" />
      </svg>
    `;
  }

  // 6. BOURBON VANILLA PODS (Dark slender vanilla pods with tiny orchid blossom)
  if (normType === 'vanilla') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-vanilla-gleam" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Pod 1 -->
        <path d="M8 8 C14 16 20 25 32 34" stroke="#1C140D" stroke-width="3.5" stroke-linecap="round" fill="none" />
        <path d="M9 9 C15 17 21 26 31 33" stroke="#5D4037" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.8" />
        <!-- Pod 2 -->
        <path d="M12 6 C16 15 24 24 35 30" stroke="#2E1C14" stroke-width="3" stroke-linecap="round" fill="none" />
        <!-- Vanilla Bean Specks -->
        <circle cx="16" cy="18" r="0.8" fill="#FFD54F" />
        <circle cx="24" cy="26" r="0.8" fill="#FFD54F" />
        <circle cx="20" cy="22" r="0.7" fill="#FFF9C4" />
        <!-- Tiny Vanilla Orchid Bloom Accent -->
        <path d="M10 8 C9 6 12 5 13 7 C14 8 12 9 10 8 Z" fill="#FFF9C4" />
        <circle cx="11.5" cy="7" r="1.2" fill="#FBC02D" />
      </svg>
    `;
  }

  // 7. CITRUS / BERGAMOT / BITTER ORANGE (Sunlit sliced citrus half with glistening pulp)
  if (normType === 'citrus') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-citrus-glisten" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Outer Vibrant Peel -->
        <path d="M6 22 C6 13 12 7 20 7 C28 7 34 13 34 22 Z" fill="#E65100" />
        <!-- White Pith Ring -->
        <path d="M8 22 C8 14 13 9 20 9 C27 9 32 14 32 22 Z" fill="#FFF9C4" />
        <!-- Translucent Citrus Pulp Segments -->
        <path d="M10 21 C11 16 14 12 18 11 L18 21 Z" fill="#FFB300" />
        <path d="M20 11 C24 12 28 16 29 21 L20 21 Z" fill="#FF8F00" />
        <path d="M12 21 L16 15 L19 21 Z" fill="#FFC107" />
        <path d="M21 21 L24 15 L28 21 Z" fill="#FFA000" />
        <!-- Glistening Juice Dew Droplets -->
        <circle cx="14" cy="17" r="1" fill="#FFFFFF" opacity="0.9" />
        <circle cx="25" cy="16" r="1.2" fill="#FFFFFF" opacity="0.9" />
        <path d="M20 24 C19 26 21 29 20 31 C19 31 18 29 19 26 Z" fill="#FFB300" />
      </svg>
    `;
  }

  // 8. CARAMEL / HONEY (Viscous golden drop of salted caramel / raw forest honey)
  if (normType === 'caramel' || normType === 'honey') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-caramel-drip" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Molten Caramel Droplet -->
        <path d="M20 6 C20 6 25 16 26 22 C27 28 24 33 20 33 C16 33 13 28 14 22 C15 16 20 6 20 6 Z" fill="#D97706" />
        <!-- Amber Translucent Inner Layer -->
        <path d="M20 9 C20 9 23 17 24 22 C25 26 23 30 20 30 C17 30 15 26 16 22 C17 17 20 9 20 9 Z" fill="#F59E0B" />
        <!-- Light Refraction Highlight -->
        <path d="M17 19 C18 16 19 14 20 12 C19 14 18 17 17 21 C16.5 24 17 27 18 29 C17 27 16 23 17 19 Z" fill="#FEF3C7" opacity="0.9" />
        <ellipse cx="20" cy="27" rx="2" ry="1.2" fill="#FFFBEB" opacity="0.8" />
      </svg>
    `;
  }

  // 9. CEYLON CINNAMON & SPICES (Rolled cinnamon quill with spice dust motes)
  if (normType === 'cinnamon' || normType === 'spice') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-spice-float" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Rolled Cinnamon Quill Cylinder -->
        <path d="M10 26 L26 10 L30 14 L14 30 Z" fill="#8D4925" />
        <path d="M12 25 L26 11 L28 13 L14 27 Z" fill="#A0522D" />
        <!-- Curled Inner Layer -->
        <ellipse cx="12" cy="28" rx="3.5" ry="2.2" transform="rotate(-45 12 28)" fill="#5C2C16" stroke="#C67C48" stroke-width="1" />
        <ellipse cx="28" cy="12" rx="3.5" ry="2.2" transform="rotate(-45 28 12)" fill="#8D4925" stroke="#C67C48" stroke-width="1" />
        <!-- Floating Golden Spice Dust Motes -->
        <circle cx="8" cy="16" r="1" fill="#FFC107" opacity="0.85" />
        <circle cx="22" cy="6" r="1.2" fill="#FFA000" opacity="0.85" />
        <circle cx="32" cy="22" r="0.9" fill="#FFD54F" opacity="0.85" />
        <circle cx="24" cy="32" r="1" fill="#FF8F00" opacity="0.85" />
      </svg>
    `;
  }

  // 10. FRENCH LAVENDER & WHITE FLORALS (Flowering lavender sprig with violet florets)
  if (normType === 'flower' || normType === 'lavender') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-flower-nod" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Slender Green Stem -->
        <path d="M16 35 C17 26 21 16 23 6" stroke="#4CAF50" stroke-width="1.8" stroke-linecap="round" fill="none" />
        <!-- Lavender Buds / Florets -->
        <ellipse cx="23" cy="6" rx="2" ry="3" fill="#7E57C2" />
        <ellipse cx="20" cy="10" rx="2.5" ry="2.2" fill="#9575CD" />
        <ellipse cx="24" cy="11" rx="2.5" ry="2.2" fill="#673AB7" />
        <ellipse cx="19" cy="15" rx="3" ry="2.5" fill="#B39DDB" />
        <ellipse cx="24" cy="16" rx="3" ry="2.5" fill="#7E57C2" />
        <ellipse cx="18" cy="21" rx="3" ry="2.5" fill="#9575CD" />
        <ellipse cx="23" cy="22" rx="3" ry="2.5" fill="#512DA8" />
        <!-- Soft Leaf -->
        <path d="M17 26 Q12 24 10 26 Q14 28 17 26 Z" fill="#81C784" />
      </svg>
    `;
  }

  // 11. CURED TOBACCO LEAF (Golden russet cured leaf with branching veins)
  if (normType === 'tobacco') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-leaf-flutter" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Tobacco Leaf Body -->
        <path d="M20 5 C28 9 32 18 28 28 C25 34 20 36 20 36 C20 36 15 34 12 28 C8 18 12 9 20 5 Z" fill="#8D6E63" />
        <path d="M20 7 C26 11 29 18 26 27 C23 32 20 34 20 34 C20 34 17 32 14 27 C11 18 14 11 20 7 Z" fill="#A1887F" />
        <!-- Central Rib & Lateral Veins -->
        <path d="M20 8 L20 33" stroke="#4E342E" stroke-width="1.2" stroke-linecap="round" />
        <path d="M20 14 Q24 16 26 18" stroke="#5D4037" stroke-width="0.8" fill="none" />
        <path d="M20 16 Q16 18 14 20" stroke="#5D4037" stroke-width="0.8" fill="none" />
        <path d="M20 22 Q24 24 25 26" stroke="#5D4037" stroke-width="0.8" fill="none" />
        <path d="M20 24 Q16 26 15 28" stroke="#5D4037" stroke-width="0.8" fill="none" />
      </svg>
    `;
  }

  // 12. TAHARA WHITE MUSK & LOTUS PETAL (Pure pristine lotus blossom with morning dew)
  if (normType === 'musk') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-musk-float" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Ethereal Pearlescent Lotus Petals -->
        <path d="M20 6 C24 13 27 21 27 27 C27 32 24 35 20 35 C16 35 13 32 13 27 C13 21 16 13 20 6 Z" fill="#FFFFFF" stroke="#E1BEE7" stroke-width="0.8" />
        <path d="M12 18 C17 17 22 23 21 31 C17 32 12 27 12 18 Z" fill="#F3E5F5" opacity="0.9" />
        <path d="M28 18 C23 17 18 23 19 31 C23 32 28 27 28 18 Z" fill="#EDE7F6" opacity="0.9" />
        <!-- Golden Core -->
        <circle cx="20" cy="27" r="2.5" fill="#FFD54F" />
        <!-- Glistening Dewdrops -->
        <circle cx="20" cy="14" r="1.1" fill="#80DEEA" opacity="0.85" />
        <circle cx="16" cy="22" r="0.8" fill="#80DEEA" opacity="0.85" />
      </svg>
    `;
  }

  // 13. EXOTIC FRUITS / PINEAPPLE / BERRIES (Sunlit tropical fruit slice)
  if (normType === 'fruit') {
    return `
      <svg viewBox="0 0 40 40" class="organic-art anim-fruit-bob" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
        <!-- Sliced Exotic Tropical Fruit / Passionfruit & Berries -->
        <path d="M8 20 C8 11 13 6 20 6 C27 6 32 11 32 20 C32 29 27 34 20 34 C13 34 8 29 8 20 Z" fill="#FF6F00" />
        <path d="M10 20 C10 13 14 8 20 8 C26 8 30 13 30 20 C30 27 26 32 20 32 C14 32 10 27 10 20 Z" fill="#FFD54F" />
        <!-- Glistening Fruit Seeds -->
        <ellipse cx="16" cy="16" rx="1.5" ry="2.2" fill="#3E2723" transform="rotate(20 16 16)" />
        <ellipse cx="23" cy="15" rx="1.5" ry="2.2" fill="#3E2723" transform="rotate(-30 23 15)" />
        <ellipse cx="22" cy="23" rx="1.5" ry="2.2" fill="#3E2723" transform="rotate(40 22 23)" />
        <ellipse cx="16" cy="24" rx="1.5" ry="2.2" fill="#3E2723" transform="rotate(-15 16 24)" />
        <circle cx="17.5" cy="14.5" r="0.8" fill="#FFFFFF" opacity="0.8" />
      </svg>
    `;
  }

  // 14. DEFAULT / SOLAR AMBER CRYSTAL (Faceted warm golden resin with light radiance)
  return `
    <svg viewBox="0 0 40 40" class="organic-art anim-amber-pulse" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
      <!-- Faceted Golden Amber Crystal -->
      <polygon points="20,5 31,14 27,33 13,33 9,14" fill="#F59E0B" />
      <polygon points="20,5 27,15 20,28 13,15" fill="#FBBF24" />
      <polygon points="20,5 31,14 27,15" fill="#D97706" />
      <polygon points="20,28 27,15 27,33" fill="#B45309" />
      <polygon points="20,28 13,15 13,33" fill="#92400E" />
      <polygon points="20,5 9,14 13,15" fill="#FDE68A" />
      <!-- Specular Facet Gleam -->
      <circle cx="18" cy="12" r="1.2" fill="#FFFFFF" opacity="0.9" />
    </svg>
  `;
}

/**
 * Procedural Luxury Roll-on Bottle Visual
 */
function renderProceduralBottle(product) {
  const accent = product.bottleColor || "#C59B27";
  const name = product.name;

  const mediaList = (product.images && product.images.length)
    ? product.images.filter(Boolean)
    : [product.image, product.image2].filter(Boolean);
  const hasRealImage = Boolean(mediaList[0] && (mediaList[0].startsWith('http://') || mediaList[0].startsWith('https://') || mediaList[0].startsWith('//') || mediaList[0].startsWith('data:') || mediaList[0].startsWith('Pics/') || mediaList[0].startsWith('assets/')));

  return `
    <div class="procedural-bottle bottle-3d-stage" data-product-id="${product.id}" title="${name} by Nuraan Perfumes">
      <div class="bottle-3d-chassis">
        ${mediaList.length ? `
          <div class="product-photo-slider" id="photo-slider-${product.id}">
            ${mediaList.map((src, idx) => `
              <div class="product-photo-slide ${idx === 0 ? 'slide-primary active' : 'slide-secondary'}" data-slide-idx="${idx}">
                <img 
                  src="${src}" 
                  alt="${name} view ${idx + 1} by Nuraan Perfumes" 
                  class="real-product-photo"
                  style="max-height: 220px; width: auto; object-fit: contain; border-radius: 6px; cursor: zoom-in; ${idx === 0 ? (hasRealImage ? 'display: block;' : 'display: none;') : ''}"
                  onclick="event.stopPropagation(); window.pauseCardSlider('product', '${product.id}'); window.openItemLightbox('product', '${product.id}', ${idx});"
                  title="Click to view full image & swipe gallery"
                  ${idx === 0 ? `onload="const s = this.closest('.bottle-3d-chassis').querySelector('.svg-bottle-wrapper'); if(s) s.style.display='none'; this.style.display='block';" onerror="this.style.display='none'; const s = this.closest('.bottle-3d-chassis').querySelector('.svg-bottle-wrapper'); if(s) s.style.display='flex';"` : ''}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            `).join('')}
          </div>
          ${mediaList.length > 1 ? `
            <div class="product-slide-dots" id="product-dots-${product.id}" onclick="event.stopPropagation()">
              ${mediaList.map((_, idx) => `
                <button type="button" class="product-slide-dot ${idx === 0 ? 'active' : ''}" onclick="window.selectProductSlide('${product.id}', ${idx})" aria-label="View image ${idx + 1}"></button>
              `).join('')}
            </div>
          ` : ''}
        ` : ''}

        <div class="svg-bottle-wrapper" style="width: 100%; height: 100%; display: ${hasRealImage ? 'none' : 'flex'}; align-items: center; justify-content: center;">
          <svg viewBox="0 0 200 320" class="svg-bottle" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="goldCapGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#9A783E" />
                <stop offset="25%" stop-color="#E5CA85" />
                <stop offset="50%" stop-color="#FDF4DC" />
                <stop offset="75%" stop-color="#D4AF37" />
                <stop offset="100%" stop-color="#84652F" />
              </linearGradient>

              <linearGradient id="oilGrad-${product.id}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="${accent}" stop-opacity="0.9" />
                <stop offset="60%" stop-color="${accent}" stop-opacity="0.96" />
                <stop offset="100%" stop-color="#1A1208" stop-opacity="0.95" />
              </linearGradient>
            </defs>

            <ellipse cx="100" cy="305" rx="55" ry="10" fill="#140E0A" opacity="0.18" filter="blur(4px)" />

            <rect x="76" y="25" width="48" height="75" rx="3" fill="url(#goldCapGrad)" />
            <line x1="77" y1="40" x2="123" y2="40" stroke="#7A5D2A" stroke-width="0.8" opacity="0.6"/>
            <line x1="77" y1="65" x2="123" y2="65" stroke="#7A5D2A" stroke-width="0.8" opacity="0.6"/>
            <line x1="77" y1="90" x2="123" y2="90" stroke="#7A5D2A" stroke-width="0.8" opacity="0.6"/>
            <rect x="73" y="97" width="54" height="8" rx="2" fill="url(#goldCapGrad)" />

            <rect x="62" y="105" width="76" height="188" rx="7" fill="#FFFFFF" stroke="#C5A059" stroke-width="1.5" />
            <rect class="oil-pulse" x="70" y="115" width="60" height="170" rx="4" fill="url(#oilGrad-${product.id})" />
            <line x1="72" y1="120" x2="72" y2="280" stroke="#FFFFFF" stroke-width="2.5" opacity="0.6" stroke-linecap="round" />

            <g transform="translate(68, 145)">
              <rect x="0" y="0" width="64" height="105" rx="2" fill="#FAF8F5" stroke="#C5A059" stroke-width="1" />
              <rect x="3" y="3" width="58" height="99" rx="1" fill="none" stroke="#D4AF37" stroke-width="0.5" opacity="0.7" />
              
              <text x="32" y="26" text-anchor="middle" font-family="'Cinzel', serif" font-size="8" fill="#14171E" font-weight="bold" letter-spacing="1">NURAAN</text>
              <line x1="16" y1="34" x2="48" y2="34" stroke="#C5A059" stroke-width="0.7"/>

              <text x="32" y="58" text-anchor="middle" font-family="'Cormorant Garamond', serif" font-size="10" fill="#14171E" font-weight="bold">
                ${name.length > 11 ? name.substring(0, 9) + '..' : name}
              </text>

              <text x="32" y="74" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="5" fill="#8C734F" font-weight="bold" letter-spacing="0.5">ATTAR OIL</text>
              <text x="32" y="85" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="5" fill="#8C734F">12ml • ROLL-ON</text>
            </g>

            <rect x="64" y="286" width="72" height="7" rx="2" fill="#E2E6ED" opacity="0.7"/>
          </svg>
        </div>

        <!-- Dynamic Specular Glare Layer (Light glint follows pointer) -->
        <div class="bottle-specular-glare"></div>
      </div>

      <!-- Reactive Dynamic Floor Shadow -->
      <div class="bottle-3d-floor-shadow"></div>

      <!-- Micro 3D Inspection Badge -->
      <span class="bottle-3d-hint">✦ 3D Refraction</span>
    </div>
  `;
}

window.comboSelectedSizes = window.comboSelectedSizes || {};

window.switchComboSize = function(comboId, size) {
  window.comboSelectedSizes[comboId] = size;
  const combo = (window.NURAAN_COMBOS || []).find(c => c.id === comboId);
  if (!combo) return;

  const currency = (window.NURAAN_CONFIG && window.NURAAN_CONFIG.currencySymbol) || "₹";
  const is12ml = size === '12ml';
  const price = is12ml ? (combo.price12ml || 2999) : (combo.price3ml || combo.price || 1299);
  const mrp = is12ml ? (combo.mrp12ml || 4299) : (combo.mrp3ml || combo.mrp || 3299);
  const savings = mrp - price;

  // Update Button States
  const btn3 = document.getElementById(`combo-btn-3ml-${comboId}`);
  const btn12 = document.getElementById(`combo-btn-12ml-${comboId}`);
  if (btn3 && btn12) {
    if (is12ml) {
      btn12.classList.add("active");
      btn3.classList.remove("active");
    } else {
      btn3.classList.add("active");
      btn12.classList.remove("active");
    }
  }

  // Update Price, MRP, Savings Badge
  const priceEl = document.getElementById(`combo-price-${comboId}`);
  if (priceEl) priceEl.textContent = `${currency}${price.toLocaleString('en-IN')}`;

  const mrpEl = document.getElementById(`combo-mrp-${comboId}`);
  if (mrpEl) mrpEl.textContent = `${currency}${mrp.toLocaleString('en-IN')}`;

  const saveEl = document.getElementById(`combo-save-${comboId}`);
  if (saveEl) saveEl.textContent = `SAVE ${currency}${savings.toLocaleString('en-IN')}`;

  const tagEl = document.getElementById(`combo-tag-${comboId}`);
  if (tagEl) {
    tagEl.textContent = is12ml ? "6 × 12ml LUXURY COFFRET" : "6 × 3ml PRECISION ROLL-ONS";
  }

  const lidTagEl = document.getElementById(`combo-lid-tag-${comboId}`);
  if (lidTagEl) {
    lidTagEl.textContent = is12ml ? "6 × 12ml LUXURY COFFRET" : "6 × 3ml PRECISION ROLL-ONS";
  }

  const boxEl = document.getElementById(`combo-box-${comboId}`);
  if (boxEl) {
    if (is12ml) {
      boxEl.classList.add("size-12ml");
    } else {
      boxEl.classList.remove("size-12ml");
    }
  }

  const illustEl = document.getElementById(`combo-illust-${comboId}`);
  if (illustEl) {
    if (is12ml) {
      illustEl.classList.add("size-12ml");
    } else {
      illustEl.classList.remove("size-12ml");
    }
  }
};

/**
 * Render Curated Gift Sets (Handcrafted 6 × 3ml Precision Roll-Ons)
 */
function renderCombos(combos) {
  const container = document.getElementById("combos-grid");
  if (!container) return;

  const currency = (window.NURAAN_CONFIG && window.NURAAN_CONFIG.currencySymbol) || "₹";

  container.innerHTML = combos.map(combo => {
    const isIntroOffer = Boolean(window.NURAAN_CONFIG && window.NURAAN_CONFIG.introductoryOfferEnabled);
    const activePrice = isIntroOffer ? (window.NURAAN_CONFIG.offerPriceCombos || 749) : ((combo.price && combo.price !== 1299) ? combo.price : 999);
    const regularPrice = (combo.price && combo.price !== 1299) ? combo.price : 999;
    const activeMRP = (combo.mrp && combo.mrp !== 3299) ? combo.mrp : 2499;
    const activeSavings = activeMRP - activePrice;

    const itemsHtml = (combo.itemsIncluded || [])
      .map(item => `<li><span class="bullet">✦</span> <strong>${item}</strong></li>`)
      .join("");

    const comboMedia = (combo.images && combo.images.length)
      ? combo.images.filter(Boolean)
      : [combo.image, combo.image2].filter(Boolean);
    const hasRealComboImage = Boolean(comboMedia[0] && (comboMedia[0].startsWith('http://') || comboMedia[0].startsWith('https://') || comboMedia[0].startsWith('//') || comboMedia[0].startsWith('data:') || comboMedia[0].startsWith('Pics/') || comboMedia[0].startsWith('assets/')));

    return `
      <div class="combo-card" id="combo-${combo.id}">
        <div class="combo-badge-wrapper">
          <span class="badge badge-collection">${combo.badge}</span>
          <span class="badge badge-subtle" id="combo-save-${combo.id}" style="font-weight: 800; color: var(--wa-green);">SAVE ${currency}${activeSavings.toLocaleString('en-IN')} (60% OFF)</span>
        </div>

        <div class="combo-body">
          <div class="combo-visual">
            ${hasRealComboImage ? `
              <div class="combo-photo-container">
                <div class="combo-main-photo-wrap" id="combo-photo-wrap-${combo.id}">
                  ${comboMedia.map((src, idx) => `
                    <div class="combo-photo-slide ${idx === 0 ? 'combo-slide-primary active' : 'combo-slide-secondary'}" data-slide-idx="${idx}">
                      <img 
                        src="${src}" 
                        alt="${combo.name} view ${idx + 1} by Nuraan Perfumes" 
                        class="combo-real-photo"
                        id="${idx === 0 ? `combo-img-${combo.id}` : `combo-img-${idx}-${combo.id}`}"
                        onclick="window.pauseCardSlider('combo', '${combo.id}'); window.openItemLightbox('combo', '${combo.id}', ${idx});"
                        style="cursor: zoom-in;"
                        title="Click to view full photo & swipe gallery"
                        ${idx === 0 ? `onerror="this.style.display='none'; const b = this.parentElement.parentElement.parentElement.querySelector('.combo-interactive-box'); if(b) b.style.display='block';"` : ''}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  `).join('')}
                </div>
                ${comboMedia.length > 1 ? `
                  <div class="combo-thumbs-row">
                    ${comboMedia.map((imgUrl, idx) => `
                      <button type="button" class="combo-thumb-btn ${idx === 0 ? 'active' : ''}" onclick="window.switchComboImage('${combo.id}', '${imgUrl}', this, ${idx})" aria-label="View angle ${idx + 1}">
                        <img src="${imgUrl}" alt="${combo.name} angle ${idx + 1}" />
                      </button>
                    `).join('')}
                  </div>
                ` : ''}
                <div class="combo-interactive-box is-open" id="combo-box-${combo.id}" style="display: none;" onclick="window.toggleComboUnbox('${combo.id}')" title="Tap to toggle magnetic unboxing">
                  <!-- 3D Box Lid (Lifts and tilts in 3D perspective) -->
                  <div class="combo-box-lid" id="combo-lid-${combo.id}">
                    <div class="combo-lid-face">
                      <span class="lid-foil-badge">✦ NURAAN LUXURY COFFRET ✦</span>
                      <div class="lid-gold-stripe"></div>
                      <span class="lid-size-tag" id="combo-lid-tag-${combo.id}">6 × 3ml PRECISION ROLL-ONS</span>
                    </div>
                  </div>

                  <!-- 3D Box Tray (Velvet cushion with 6 nestled flacons) -->
                  <div class="combo-box-tray">
                    <div class="combo-velvet-bed">
                      <div class="combo-flacons-row" id="combo-flacons-${combo.id}">
                        <div class="combo-flacon-slot cf-1"><div class="combo-flacon-cap"></div><div class="combo-flacon-body"></div></div>
                        <div class="combo-flacon-slot cf-2"><div class="combo-flacon-cap"></div><div class="combo-flacon-body"></div></div>
                        <div class="combo-flacon-slot cf-3"><div class="combo-flacon-cap"></div><div class="combo-flacon-body"></div></div>
                        <div class="combo-flacon-slot cf-4"><div class="combo-flacon-cap"></div><div class="combo-flacon-body"></div></div>
                        <div class="combo-flacon-slot cf-5"><div class="combo-flacon-cap"></div><div class="combo-flacon-body"></div></div>
                        <div class="combo-flacon-slot cf-6"><div class="combo-flacon-cap"></div><div class="combo-flacon-body"></div></div>
                      </div>
                    </div>
                  </div>

                  <!-- Micro unbox status badge -->
                  <button type="button" class="combo-unbox-toggle-pill" id="combo-unbox-pill-${combo.id}" aria-label="Toggle Unboxing">
                    <span class="unbox-icon">✦</span>
                    <span class="unbox-text">Lid Open • Tap to Close</span>
                  </button>
                </div>
              </div>
            ` : `
              <div class="combo-interactive-box is-open" id="combo-box-${combo.id}" onclick="window.toggleComboUnbox('${combo.id}')" title="Tap to toggle magnetic unboxing">
                <!-- 3D Box Lid (Lifts and tilts in 3D perspective) -->
                <div class="combo-box-lid" id="combo-lid-${combo.id}">
                  <div class="combo-lid-face">
                    <span class="lid-foil-badge">✦ NURAAN LUXURY COFFRET ✦</span>
                    <div class="lid-gold-stripe"></div>
                    <span class="lid-size-tag" id="combo-lid-tag-${combo.id}">6 × 3ml PRECISION ROLL-ONS</span>
                  </div>
                </div>

                <!-- 3D Box Tray (Velvet cushion with 6 nestled flacons) -->
                <div class="combo-box-tray">
                  <div class="combo-velvet-bed">
                    <div class="combo-flacons-row" id="combo-flacons-${combo.id}">
                      <div class="combo-flacon-slot cf-1"><div class="combo-flacon-cap"></div><div class="combo-flacon-body"></div></div>
                      <div class="combo-flacon-slot cf-2"><div class="combo-flacon-cap"></div><div class="combo-flacon-body"></div></div>
                      <div class="combo-flacon-slot cf-3"><div class="combo-flacon-cap"></div><div class="combo-flacon-body"></div></div>
                      <div class="combo-flacon-slot cf-4"><div class="combo-flacon-cap"></div><div class="combo-flacon-body"></div></div>
                      <div class="combo-flacon-slot cf-5"><div class="combo-flacon-cap"></div><div class="combo-flacon-body"></div></div>
                      <div class="combo-flacon-slot cf-6"><div class="combo-flacon-cap"></div><div class="combo-flacon-body"></div></div>
                    </div>
                  </div>
                </div>

                <!-- Micro unbox status badge -->
                <button type="button" class="combo-unbox-toggle-pill" id="combo-unbox-pill-${combo.id}" aria-label="Toggle Unboxing">
                  <span class="unbox-icon">✦</span>
                  <span class="unbox-text">Lid Open • Tap to Close</span>
                </button>
              </div>
            `}
          </div>

          <h3 class="combo-title">${combo.name}</h3>
          <p class="combo-tagline">"${combo.tagline}"</p>
          <div class="combo-format-tag">✦ 6 × 3ml PRECISION ROLL-ONS • LUXURY GIFT SET</div>
          <p class="combo-description">${combo.description}</p>

          <div class="combo-included-box">
            <span class="included-title">Attars in this Box Set:</span>
            <ul class="combo-items-grid">
              ${itemsHtml}
            </ul>
            <button 
              type="button" 
              class="btn-inspect-coffret-scents" 
              onclick="window.openCoffretScentsModal('${combo.id}')" 
              aria-label="Inspect all 6 scent pyramids and fragrance profiles in ${combo.name}"
            >
              <span class="coffret-btn-sparkle">✦</span>
              <span class="coffret-btn-text">Inspect All 6 Scent Pyramids & Notes</span>
              <span class="coffret-btn-arrow">➔</span>
            </button>
          </div>

          <div class="combo-pricing-bar">
            <div class="combo-prices">
              <div class="combo-price-stack">
                <span class="combo-current-price" id="combo-price-${combo.id}">${currency}${activePrice.toLocaleString('en-IN')}</span>
                ${isIntroOffer ? `<span class="combo-regular-price">${currency}${regularPrice}</span>` : ''}
                <span class="combo-mrp" id="combo-mrp-${combo.id}">MRP ${currency}${activeMRP.toLocaleString('en-IN')}</span>
              </div>
              <div class="combo-perk-tags">
                ${isIntroOffer ? `<span class="badge-inaugural">✦ Inaugural Launch Offer</span>` : ''}
              </div>
            </div>

            <div class="combo-cta-buttons">
              <button 
                type="button" 
                class="btn-add-combo-sel" 
                onclick="window.addComboToSelection('${combo.id}')"
                style="background: var(--accent-gold, #C5A059); color: #14171E; font-family: var(--font-body, 'Plus Jakarta Sans', sans-serif); font-weight: 800; padding: 14px 18px; border-radius: 8px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; font-size: 0.95rem; box-shadow: 0 4px 14px rgba(197, 160, 89, 0.28); transition: transform 0.2s ease;"
              >
                <span>+ Add Gift Set to Cart (${currency}${activePrice.toLocaleString('en-IN')})</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join("");

  // Initialize the moving carousel and pagination dots
  initComboCarousel();
  if (typeof window.initComboAutoSliders === 'function') {
    window.initComboAutoSliders();
  }
}

// ==============================================================================
// 6.5. COMBO DISCOVERY BOXES MOVING CAROUSEL (DESKTOP & MOBILE REDUCED SCROLL)
// ==============================================================================
let comboCarouselTimer = null;
let comboCurrentIndex = 0;
let isComboUserInteracting = false;
let comboInteractionResumeTimer = null;

function initComboCarousel() {
  const track = document.getElementById("combos-grid");
  const dotsContainer = document.getElementById("combo-carousel-dots");
  if (!track) return;

  const cards = track.querySelectorAll(".combo-card");
  if (!cards.length) return;

  // Render Dots
  if (dotsContainer) {
    dotsContainer.innerHTML = Array.from(cards).map((_, i) => `
      <button 
        type="button" 
        class="combo-dot ${i === 0 ? 'active' : ''}" 
        data-index="${i}" 
        aria-label="Discovery box ${i + 1}"
        onclick="scrollToComboCard(${i})"
      ></button>
    `).join("");
  }

  // Real-time scroll listener to sync active dot
  track.addEventListener("scroll", () => {
    updateActiveComboDotFromScroll();
  }, { passive: true });

  // Interrupt auto-play on hover or touch
  const wrapper = document.getElementById("combo-carousel-wrapper") || track;

  wrapper.addEventListener("mouseenter", pauseComboAutoplay);
  wrapper.addEventListener("mouseleave", resumeComboAutoplay);
  wrapper.addEventListener("touchstart", pauseComboAutoplay, { passive: true });
  wrapper.addEventListener("touchend", resumeComboAutoplay, { passive: true });

  window.addEventListener("resize", () => {
    updateActiveComboDotFromScroll();
  }, { passive: true });

  // Start auto-slide
  startComboAutoplay();
}

function updateActiveComboDotFromScroll() {
  const track = document.getElementById("combos-grid");
  if (!track) return;

  const cards = track.querySelectorAll(".combo-card");
  if (!cards.length) return;

  const trackScrollLeft = track.scrollLeft;
  let closestIndex = 0;
  let minDiff = Infinity;

  cards.forEach((card, index) => {
    const cardLeft = card.offsetLeft - track.offsetLeft;
    const diff = Math.abs(cardLeft - trackScrollLeft);
    if (diff < minDiff) {
      minDiff = diff;
      closestIndex = index;
    }
  });

  comboCurrentIndex = closestIndex;
  syncComboDots(comboCurrentIndex);
}

function syncComboDots(index) {
  const dots = document.querySelectorAll("#combo-carousel-dots .combo-dot");
  dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
  });
}

function scrollToComboCard(index) {
  const track = document.getElementById("combos-grid");
  if (!track) return;

  const cards = track.querySelectorAll(".combo-card");
  if (!cards.length) return;

  if (index < 0) index = cards.length - 1;
  if (index >= cards.length) index = 0;

  comboCurrentIndex = index;
  const targetCard = cards[comboCurrentIndex];
  if (targetCard) {
    const isMobile = window.innerWidth < 768;
    const targetLeft = targetCard.offsetLeft - track.offsetLeft - (isMobile ? 12 : 0);
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth"
    });
  }

  syncComboDots(comboCurrentIndex);
}

function moveComboCarousel(direction) {
  pauseComboAutoplay();
  scrollToComboCard(comboCurrentIndex + direction);
  resumeComboAutoplay();
}

function startComboAutoplay() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  clearInterval(comboCarouselTimer);
  comboCarouselTimer = setInterval(() => {
    if (!isComboUserInteracting) {
      const track = document.getElementById("combos-grid");
      if (!track) return;
      const cards = track.querySelectorAll(".combo-card");
      if (!cards.length) return;

      let nextIndex = comboCurrentIndex + 1;
      if (nextIndex >= cards.length) {
        nextIndex = 0;
      }
      scrollToComboCard(nextIndex);
    }
  }, 4800);
}

function pauseComboAutoplay(permanent) {
  isComboUserInteracting = true;
  clearTimeout(comboInteractionResumeTimer);
  if (permanent && comboCarouselTimer) {
    clearInterval(comboCarouselTimer);
    comboCarouselTimer = null;
  }
}

function resumeComboAutoplay() {
  if (!comboCarouselTimer) return; // Permanently stopped by user click
  clearTimeout(comboInteractionResumeTimer);
  comboInteractionResumeTimer = setTimeout(() => {
    isComboUserInteracting = false;
  }, 4000);
}

window.moveComboCarousel = moveComboCarousel;
window.scrollToComboCard = scrollToComboCard;
window.initComboCarousel = initComboCarousel;
window.pauseComboAutoplay = pauseComboAutoplay;

// ==============================================================================
// 7. BESPOKE "BUILD YOUR ATTAR BOX" CUSTOM GIFT SET (6 × 3ml PRECISION ROLL-ONS)
// ==============================================================================
const customBoxState = {
  size: '1ml',
  selectedAttars: []
};

window.switchDiscoverySetsTab = function(tab) {
  const is1ml = tab !== '3ml';
  const p1 = document.getElementById("sets-panel-1ml");
  const p3 = document.getElementById("sets-panel-3ml");
  const b1 = document.getElementById("sets-tab-1ml");
  const b3 = document.getElementById("sets-tab-3ml");
  if (p1) p1.style.display = is1ml ? "block" : "none";
  if (p3) p3.style.display = is1ml ? "none" : "block";
  if (b1) {
    b1.classList.toggle("active", is1ml);
    b1.setAttribute("aria-selected", String(is1ml));
  }
  if (b3) {
    b3.classList.toggle("active", !is1ml);
    b3.setAttribute("aria-selected", String(!is1ml));
  }
  if (!is1ml && typeof initComboCarousel === 'function') {
    initComboCarousel();
  }
};

window.toggleCustomBoxPanel = function() {
  const body = document.getElementById("custom-box-collapsible-body");
  const btn = document.getElementById("btn-toggle-custom-box");
  const mini = document.getElementById("custom-box-mini-preview");
  if (!body) return;
  const isOpen = body.style.display !== "none";
  body.style.display = isOpen ? "none" : "block";
  const count = (customBoxState && customBoxState.selectedAttars) ? customBoxState.selectedAttars.length : 0;
  if (btn) {
    btn.setAttribute("aria-expanded", String(!isOpen));
    btn.innerHTML = isOpen ? `<span>✦ Open Scent Picker (${count}/6) ▾</span>` : "<span>▲ Hide Scent Picker</span>";
  }
  if (mini) {
    mini.style.display = isOpen ? "inline-flex" : "none";
  }
};

window.applyCustomBoxPreset = function(presetKey) {
  const presetMap = {
    bestsellers: ['garnet-540', 'monarch', 'wazir', 'shaan', 'velvet-oud', 'bayan'],
    office: ['regent', 'cedar', 'musk-safa', 'shaan', 'garden-bloom', 'raqeeq'],
    datenight: ['garnet-540', 'black-night', 'safwan-oud', 'camel-oud', 'surkh-oud', 'amir-majlis']
  };
  const ids = presetMap[presetKey] || presetMap.bestsellers;
  const catalog = window.NURAAN_CATALOG || [];
  customBoxState.selectedAttars = ids.map(id => catalog.find(p => p.id === id)).filter(Boolean).slice(0, 6);
  renderCustomBoxSlots();
  if (window.SocialCheckout && window.SocialCheckout.showToast) {
    window.SocialCheckout.showToast('✦ 6-Scent Preset loaded! Tap Add Custom Box to Cart.', 'success');
  }
};

function initCustomBoxBuilder() {
  updateCustomBoxTotal();
  renderCustomBoxSlots();
  renderCustomBoxPillTray();
}

window.setCustomBoxSize = function(size) {
  customBoxState.size = size === '3ml' ? '3ml' : '1ml';
  const btn1 = document.getElementById("custom-size-btn-1ml");
  const btn3 = document.getElementById("custom-size-btn-3ml");
  if (btn1) btn1.classList.toggle("active", customBoxState.size === '1ml');
  if (btn3) btn3.classList.toggle("active", customBoxState.size === '3ml');
  updateCustomBoxTotal();
};

function getCustomBoxActivePrice() {
  if (customBoxState.size === '1ml') return 299;
  const config = window.NURAAN_CONFIG || {};
  const isOffer = Boolean(config.introductoryOfferEnabled);
  const regularPrice = config.regularCustomBox3mlPrice || 999;
  return (isOffer && config.offerPriceCustomBox) ? config.offerPriceCustomBox : regularPrice;
}
window.getCustomBoxActivePrice = getCustomBoxActivePrice;

function updateCustomBoxTotal() {
  const config = window.NURAAN_CONFIG || {};
  const currency = config.currencySymbol || "₹";
  const is1ml = customBoxState.size === '1ml';
  const isOffer = !is1ml && Boolean(config.introductoryOfferEnabled);
  const activePrice = getCustomBoxActivePrice();
  const regularPrice = is1ml ? 299 : (config.regularCustomBox3mlPrice || 999);
  const mrp = is1ml ? 699 : (config.customBoxMRP || 2499);

  const totalEl = document.getElementById("custom-box-total");
  if (totalEl) totalEl.textContent = `${currency}${activePrice.toLocaleString('en-IN')}`;

  const headerPriceEl = document.getElementById("custom-box-header-price");
  if (headerPriceEl) headerPriceEl.textContent = `${currency}${activePrice.toLocaleString('en-IN')}`;

  const headerMrpEl = document.getElementById("custom-box-header-mrp");
  if (headerMrpEl) headerMrpEl.textContent = `MRP ${currency}${mrp.toLocaleString('en-IN')}`;

  const subPriceEl = document.getElementById("custom-box-sub-price");
  if (subPriceEl) subPriceEl.textContent = `${currency}${activePrice.toLocaleString('en-IN')}`;

  const headerBadgeEl = document.getElementById("custom-box-header-badge");
  if (headerBadgeEl) {
    const savingsPercent = Math.round(((mrp - activePrice) / mrp) * 100);
    if (isOffer && config.offerPriceCustomBox && activePrice < regularPrice) {
      const badgeText = config.introductoryBadgeText ? ` (${config.introductoryBadgeText})` : ' (Offer)';
      headerBadgeEl.textContent = `Save ${savingsPercent}%${badgeText}`;
    } else {
      headerBadgeEl.textContent = `Save ${savingsPercent}%`;
    }
  }

  const formatNotice = document.getElementById("custom-format-notice");
  if (formatNotice) {
    formatNotice.textContent = is1ml ? "6 × 1ml Clip-Cap Vials" : "6 × 3ml Precision Roll-ons";
  }

  const perkNote = document.getElementById("custom-box-perk-note");
  if (perkNote) {
    perkNote.textContent = is1ml
      ? "Counts toward Buy 3, Get 1 Free (All 24 Scents @ ₹897)"
      : "Includes Luxury Gift Coffret & Free All-India Express Dispatch";
  }

  const btnPriceEl = document.getElementById("custom-box-btn-price");
  if (btnPriceEl) btnPriceEl.textContent = `${currency}${activePrice.toLocaleString('en-IN')}`;
}

function renderCustomBoxSlots() {
  const slotsContainer = document.getElementById("custom-box-slots");
  if (!slotsContainer) return;

  const totalSlots = 6;
  let html = "";

  for (let i = 0; i < totalSlots; i++) {
    const item = customBoxState.selectedAttars[i];
    if (item) {
      html += `
        <div class="builder-slot filled" style="--slot-color: ${item.bottleColor || '#C59B27'};">
          <button class="slot-remove-btn" onclick="removeAttarFromCustomBox(${i})" aria-label="Remove">✕</button>
          <span class="slot-num-badge">Slot ${i + 1}</span>
          <div class="slot-filled-bottle">
            ${item.image ? `<img src="${item.image}" alt="${item.name}" class="slot-bottle-photo" />` : ''}
          </div>
          <span class="slot-filled-name">${item.name}</span>
        </div>
      `;
    } else {
      html += `
        <div class="builder-slot">
          <span class="slot-num-badge">Slot ${i + 1}</span>
          <span class="slot-empty-icon">+</span>
          <span class="slot-empty-text">Empty Slot</span>
        </div>
      `;
    }
  }

  slotsContainer.innerHTML = html;

  const count = customBoxState.selectedAttars.length;
  const progressEl = document.getElementById("custom-box-progress-bar");
  if (progressEl) {
    progressEl.style.width = `${Math.round((count / 6) * 100)}%`;
  }

  // Counter indicator
  const indicator = document.getElementById("custom-box-count-indicator");
  if (indicator) {
    const count = customBoxState.selectedAttars.length;
    indicator.textContent = `${count} of 6 Attars Selected`;
    if (count === 6) {
      indicator.innerHTML = `<span style="color: var(--wa-green);">✓ Box Complete (6/6 Selected)</span>`;
    }
  }

  updateCustomBoxPillStates();
}

function renderCustomBoxPillTray() {
  const tray = document.getElementById("custom-box-attar-pills");
  if (!tray) return;

  const products = window.NURAAN_CATALOG || [];
  tray.innerHTML = products.map(product => {
    const shortNotes = (product.accords && product.accords.length)
      ? product.accords.slice(0, 2).join(' • ')
      : ((product.notes && product.notes.top && product.notes.top.slice(0, 2).join(' • ')) || product.category || 'Pure Attar');
    return `
      <div class="attar-picker-pill custom-box-mini-card" id="picker-${product.id}" data-pill-id="${product.id}">
        <button 
          type="button" 
          class="custom-box-select-area" 
          onclick="toggleAttarInCustomBox('${product.id}', event)"
          aria-label="Select ${product.name} for custom box"
        >
          ${product.image ? `<img src="${product.image}" alt="${product.name}" class="picker-pill-thumb" loading="lazy" />` : `<span class="picker-pill-fallback">✦</span>`}
          <span class="picker-pill-gem" style="display: none; width: 10px; height: 10px; border-radius: 50%; background: ${product.bottleColor || '#C59B27'}; border: 1px solid #D4AF37;"></span>
          <span class="picker-pill-info">
            <span class="picker-pill-name">${product.name}</span>
            <span class="picker-pill-notes">${shortNotes}</span>
          </span>
        </button>
        <button 
          type="button" 
          class="custom-box-inspect-footer" 
          onclick="event.stopPropagation(); openNotesModal('${product.id}', { fromCustomBox: true })"
          aria-label="Inspect ${product.name} notes and details"
        >
          Inspect Notes ↗
        </button>
      </div>
    `;
  }).join("");

  updateCustomBoxPillStates();
}

function updateCustomBoxPillStates() {
  const products = window.NURAAN_CATALOG || [];
  const selectedIds = customBoxState.selectedAttars.map(p => p.id);
  const isFull = customBoxState.selectedAttars.length >= 6;

  products.forEach(p => {
    const pill = document.getElementById(`picker-${p.id}`);
    if (pill) {
      const isSelected = selectedIds.includes(p.id);
      const selectBtn = pill.querySelector('.custom-box-select-area');
      if (isSelected) {
        pill.classList.add("selected");
        if (selectBtn) selectBtn.disabled = false;
      } else {
        pill.classList.remove("selected");
        if (selectBtn) selectBtn.disabled = isFull;
      }
    }
  });
}

/**
 * Emil Kowalski Fluid Flacon Addition Animation & Subtle Brass Gleam
 */
window.toggleAttarInCustomBox = function(productId, evt) {
  const product = (window.NURAAN_CATALOG || []).find(p => p.id === productId);
  if (!product) return;

  const existingIdx = customBoxState.selectedAttars.findIndex(p => p.id === productId);

  if (existingIdx !== -1) {
    // Remove if already selected
    customBoxState.selectedAttars.splice(existingIdx, 1);
    renderCustomBoxSlots();
    return;
  }

  // Check if box is full (6 attars max)
  if (customBoxState.selectedAttars.length >= 6) {
    window.SocialCheckout.showToast("Your Discovery Box is full (6 attars max). Remove one to replace.", "info");
    return;
  }

  // Haptic Visual Pop on Flacon Addition (emil-design-eng)
  const pillBtn = (evt && evt.currentTarget) || document.getElementById(`picker-${productId}`);
  const targetSlotIdx = customBoxState.selectedAttars.length;
  const slots = document.querySelectorAll('.builder-slot');
  const targetSlot = slots[targetSlotIdx];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (pillBtn && targetSlot && !prefersReducedMotion) {
    const startRect = pillBtn.getBoundingClientRect();
    const endRect = targetSlot.getBoundingClientRect();

    if (startRect.width > 0 && endRect.width > 0) {
      const ghost = document.createElement('div');
      ghost.className = 'flying-flacon-ghost';
      ghost.style.setProperty('--flacon-color', product.bottleColor || '#C59B27');
      ghost.innerHTML = `
        <div class="ghost-bottle">
          <div class="ghost-cap"></div>
          <div class="ghost-body">
            <span class="ghost-label">${product.name}</span>
          </div>
        </div>
      `;

      const startCenterX = startRect.left + startRect.width / 2;
      const startCenterY = startRect.top + startRect.height / 2;
      const endCenterX = endRect.left + endRect.width / 2;
      const endCenterY = endRect.top + endRect.height / 2;

      ghost.style.left = `${startCenterX}px`;
      ghost.style.top = `${startCenterY}px`;
      ghost.style.transform = 'translate(-50%, -50%) scale(0.6)';
      document.body.appendChild(ghost);

      const deltaX = endCenterX - startCenterX;
      const deltaY = endCenterY - startCenterY;
      const arcMidY = deltaY * 0.5 - 65; // Fluid high arc

      const anim = ghost.animate([
        {
          transform: 'translate(-50%, -50%) scale(0.6) rotate(0deg)',
          opacity: 0.85
        },
        {
          transform: `translate(calc(-50% + ${deltaX * 0.45}px), calc(-50% + ${arcMidY}px)) scale(1.18) rotate(6deg)`,
          opacity: 1,
          offset: 0.45
        },
        {
          transform: `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px)) scale(1) rotate(0deg)`,
          opacity: 1
        }
      ], {
        duration: 380,
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)'
      });

      anim.onfinish = () => {
        ghost.remove();
        customBoxState.selectedAttars.push(product);
        renderCustomBoxSlots();

        // Trigger subtle brass gleam on newly filled slot
        const filledSlots = document.querySelectorAll('.builder-slot.filled');
        const newlyFilled = filledSlots[customBoxState.selectedAttars.length - 1];
        if (newlyFilled) {
          newlyFilled.classList.add('slot-brass-gleam');
          setTimeout(() => newlyFilled.classList.remove('slot-brass-gleam'), 700);
        }
      };
      return;
    }
  }

  // Fallback if elements not visible
  customBoxState.selectedAttars.push(product);
  renderCustomBoxSlots();
};

window.removeAttarFromCustomBox = function(index) {
  customBoxState.selectedAttars.splice(index, 1);
  renderCustomBoxSlots();
};

window.clearCustomBox = function() {
  customBoxState.selectedAttars = [];
  renderCustomBoxSlots();
};

window.addCustomBoxToCart = function() {
  const selected = (customBoxState && customBoxState.selectedAttars) || [];
  const count = selected.length;
  if (count < 6) {
    const remaining = 6 - count;
    if (window.SocialCheckout && window.SocialCheckout.showToast) {
      window.SocialCheckout.showToast(`Please select ${remaining} more fragrance${remaining > 1 ? 's' : ''} to complete your 6-box coffret (${count} of 6 selected).`, 'error');
    } else {
      alert(`Please select ${remaining} more fragrance(s) to complete your 6-box coffret.`);
    }
    return;
  }

  const price = getCustomBoxActivePrice();
  const names = selected.map(p => p.name);
  const namesSummary = names.join(', ');

  const is1ml = customBoxState.size === '1ml';
  const customItem = is1ml ? {
    id: `custom-1ml-${Date.now()}`,
    sku: 'NP-1ML-BESPOKE-6X1',
    name: 'Custom 1ml Discovery Box (6 × 1ml)',
    collection: 'Bespoke 1ml Discovery',
    size: '6x1ml Discovery Pack',
    customNotes: namesSummary,
    price: 299,
    qty: 1,
    bottleColor: '#C5A059',
    isCustomBox: true,
    is1mlPack: true
  } : {
    id: `custom-coffret-${Date.now()}`,
    sku: 'NP-SET-BESPOKE-6X3',
    name: 'Custom Attar Box (6 × 3ml)',
    collection: 'Bespoke Wardrobe',
    size: '6 × 3ml Gift Coffret',
    customNotes: namesSummary,
    price: price,
    bottleColor: '#C5A059',
    isCustomBox: true,
    isGiftSet: true
  };

  window.selectionList.push(customItem);
  window.updateSelectionUI();
  window.openSelectionDrawer();

  if (window.SocialCheckout && window.SocialCheckout.showToast) {
    window.SocialCheckout.showToast('✓ Added Bespoke Gift Box to your Cart!', 'success');
  }

  trackEvent('add_to_cart', {
    currency: 'INR',
    value: Number(price || 0),
    custom_scents: namesSummary,
    items: [{
      item_id: customItem.id,
      item_name: customItem.name,
      item_category: 'Custom Gift Set',
      item_variant: '6 × 3ml',
      price: Number(price || 0),
      quantity: 1
    }]
  });
};

window.triggerCustomBoxWhatsApp = function() {
  const price = getCustomBoxActivePrice();
  const sizeLabel = "6 × 3ml Precision Roll-ons";
  const names = customBoxState.selectedAttars.map(p => p.name);

  trackEvent('whatsapp_custom_box_click', {
    item_name: 'Custom Gift Set',
    item_category: 'Custom Gift Set',
    box_size: sizeLabel,
    item_count: names.length,
    value: price,
    currency: 'INR'
  });

  window.SocialCheckout.orderCustomBoxOnWhatsApp(sizeLabel, names, price);
};

window.triggerCustomBoxInstagram = function() {
  const price = getCustomBoxActivePrice();
  const sizeLabel = "6 × 3ml Precision Roll-ons";
  const names = customBoxState.selectedAttars.map(p => p.name);

  trackEvent('instagram_custom_box_click', {
    item_name: 'Custom Gift Set',
    item_category: 'Custom Gift Set',
    box_size: sizeLabel,
    item_count: names.length,
    value: price,
    currency: 'INR'
  });

  window.SocialCheckout.inquireCustomBoxOnInstagram(sizeLabel, names, price);
};

/**
 * Switch product size between 12ml and 3ml
 */
window.switchProductSize = function(productId, size) {
  productSelectedSizes[productId] = size;
  const product = (window.NURAAN_CATALOG || []).find(p => p.id === productId);
  if (!product) return;

  const is12ml = size === '12ml';
  const priceVal = is12ml ? product.price12ml : product.price3mlOption;

  const btn12 = document.getElementById(`btn-12ml-${productId}`);
  const btn3 = document.getElementById(`btn-3ml-${productId}`);
  if (btn12 && btn3) {
    if (is12ml) {
      btn12.classList.add("active");
      btn3.classList.remove("active");
    } else {
      btn12.classList.remove("active");
      btn3.classList.add("active");
    }
  }

  const labelEl = document.getElementById(`size-label-${productId}`);
  if (labelEl) {
    labelEl.textContent = is12ml ? "12ml Luxury Single" : "3ml Discovery Option";
  }

  const priceEl = document.getElementById(`price-val-${productId}`);
  if (priceEl) {
    priceEl.textContent = priceVal.toLocaleString('en-IN');
  }

  const compactPriceEl = document.getElementById(`compact-price-val-${productId}`);
  if (compactPriceEl) {
    const currency = (window.NURAAN_CONFIG && window.NURAAN_CONFIG.currencySymbol) || "₹";
    compactPriceEl.textContent = `${currency}${priceVal.toLocaleString('en-IN')}`;
  }

  const compactSizeEl = document.getElementById(`compact-size-label-${productId}`);
  if (compactSizeEl) {
    compactSizeEl.textContent = is12ml ? '12ml' : '3ml';
  }

  // Update in selection list if already added
  if (window.selectionList) {
    const existing = window.selectionList.find(item => item.id === productId);
    if (existing) {
      existing.size = size;
      existing.price = priceVal;
    }
  }
  updateSelectionUI();
};

window.triggerWhatsAppOrder = function(productId) {
  const product = (window.NURAAN_CATALOG || []).find(p => p.id === productId);
  if (!product) return;
  const size = productSelectedSizes[productId] || '12ml';
  const price = size === '12ml' ? product.price12ml : product.price3mlOption;
  trackEvent('whatsapp_click', {
    item_id: product.id,
    item_name: product.name,
    item_category: product.category,
    size: size,
    value: price,
    currency: 'INR'
  });
  window.SocialCheckout.orderOnWhatsApp(product, size);
};

window.triggerInstagramInquiry = function(productId) {
  const product = (window.NURAAN_CATALOG || []).find(p => p.id === productId);
  if (!product) return;
  const size = productSelectedSizes[productId] || '12ml';
  const price = size === '12ml' ? product.price12ml : product.price3mlOption;
  trackEvent('instagram_click', {
    item_id: product.id,
    item_name: product.name,
    item_category: product.category,
    size: size,
    value: price,
    currency: 'INR'
  });
  window.SocialCheckout.inquireOnInstagram(product, size);
};

window.selectedComboTiers = window.selectedComboTiers || {};

window.selectComboTier = function(comboId, qty) {
  window.selectedComboTiers[comboId] = qty;
  const currency = (window.NURAAN_CONFIG && window.NURAAN_CONFIG.currencySymbol) || "₹";

  // Update pill active classes
  const pills = document.querySelectorAll(`.combo-tier-btn-${comboId}`);
  pills.forEach(pill => {
    const pillQty = Number(pill.getAttribute('data-qty'));
    pill.classList.toggle('active', pillQty === qty);
  });

  const combo = (window.NURAAN_COMBOS || []).find(c => c.id === comboId);
  const comboName = combo ? combo.name : 'Gift Set';

  let price = 999;
  let mrp = 2499;
  let saveText = `SAVE ${currency}1,500 (60% OFF)`;
  let btnWaText = `Order ${comboName} on WhatsApp (${currency}999)`;

  if (qty === 2) {
    price = 1699;
    mrp = 4998;
    saveText = `SAVE ${currency}3,299 (30% OFF 2ND BOX)`;
    btnWaText = `Order 2 Sets (Mix & Match) on WhatsApp (${currency}1,699)`;
  } else if (qty === 4) {
    price = 2999;
    mrp = 9996;
    saveText = `BUY 3, GET 1 FREE (SAVE ${currency}6,997)`;
    btnWaText = `Order All 4 Gift Sets on WhatsApp (${currency}2,999)`;
  }

  const priceEl = document.getElementById(`combo-price-${comboId}`);
  if (priceEl) priceEl.textContent = `${currency}${price.toLocaleString('en-IN')}`;

  const mrpEl = document.getElementById(`combo-mrp-${comboId}`);
  if (mrpEl) mrpEl.textContent = `${currency}${mrp.toLocaleString('en-IN')}`;

  const saveEl = document.getElementById(`combo-save-${comboId}`);
  if (saveEl) saveEl.textContent = saveText;

  const btnWa = document.getElementById(`combo-wa-btn-${comboId}`);
  if (btnWa) {
    const span = btnWa.querySelector('span');
    if (span) span.textContent = btnWaText;
  }
};

window.addComboToSelection = function(comboId, openDrawer = true) {
  const combo = (window.NURAAN_COMBOS || []).find(c => c.id === comboId);
  if (!combo) return;
  const qty = (window.selectedComboTiers && window.selectedComboTiers[comboId]) || 1;
  const isIntroOffer = Boolean(window.NURAAN_CONFIG && window.NURAAN_CONFIG.introductoryOfferEnabled);
  const activePrice = isIntroOffer ? (window.NURAAN_CONFIG.offerPriceCombos || 899) : (combo.price || 999);

  const existing = window.selectionList.find(item => item.comboId === combo.id && item.isGiftSet);
  if (existing) {
    existing.qty = (Number(existing.qty) || 1) + qty;
  } else {
    window.selectionList.push({
      id: `${combo.id}-set`,
      comboId: combo.id,
      sku: combo.sku || `NP-SET-${combo.id.replace('combo-', '').toUpperCase()}-6X3`,
      name: combo.name,
      collection: 'Curated Gift Set',
      size: '6 × 3ml Gift Coffret',
      price: activePrice,
      qty: qty,
      bottleColor: '#C5A059',
      isGiftSet: true
    });
  }
  window.updateSelectionUI();
  if (openDrawer) {
    window.openSelectionDrawer();
  }
  if (window.SocialCheckout && window.SocialCheckout.showToast) {
    window.SocialCheckout.showToast(`✓ Added ${qty} × ${combo.name} to your Order List!`, 'success');
  }
};

// ==============================================================================
// 6.6. 1ML DISCOVERY PACKS & CUSTOM 6x1ML BUILDER
// ==============================================================================
function render1mlDiscoveryPacks(packs) {
  const container = document.getElementById("packs-1ml-grid");
  if (!container) return;
  const currency = (window.NURAAN_CONFIG && window.NURAAN_CONFIG.currencySymbol) || "₹";

  container.innerHTML = (packs || []).map(pack => {
    const scentsHtml = (pack.itemsIncluded || [])
      .map(s => `<span class="pack-1ml-scent-chip">${s}</span>`)
      .join("");
    const savings = (pack.mrp || 699) - (pack.price || 299);
    const inCart = (window.selectionList || []).some(it => it.comboId === pack.id && it.is1mlPack);

    return `
      <article class="pack-1ml-card" id="card-${pack.id}">
        <div class="pack-1ml-img-wrap">
          <img src="${pack.image}" alt="${pack.name}" loading="lazy" />
          <span class="pack-1ml-badge">${pack.badge || '6 × 1ml Vials'}</span>
        </div>
        <div class="pack-1ml-content">
          <h3 class="pack-1ml-title">${pack.name}</h3>
          <div class="pack-1ml-scents">${scentsHtml}</div>
          <p class="pack-1ml-desc">${pack.description || ''}</p>
          <div class="pack-1ml-price-row">
            <div>
              <span class="pack-1ml-price">${currency}${pack.price}</span>
              <span class="pack-1ml-mrp">${currency}${pack.mrp}</span>
            </div>
            <span class="pack-1ml-save">Save ${currency}${savings}</span>
          </div>
          <button type="button" class="btn-add-1ml-pack ${inCart ? 'added' : ''}" data-1ml-id="${pack.id}" onclick="window.add1mlPackToSelection('${pack.id}')">
            ${inCart ? '✓ Added — Add Another (₹299)' : `+ Add 1ml Pack (${currency}${pack.price})`}
          </button>
        </div>
      </article>
    `;
  }).join("");
}
window.render1mlDiscoveryPacks = render1mlDiscoveryPacks;

window.add1mlPackToSelection = function(packId, openDrawer = true) {
  const pack = (window.NURAAN_1ML_PACKS || []).find(p => p.id === packId);
  if (!pack) return;
  const existing = window.selectionList.find(item => item.comboId === pack.id && item.is1mlPack);
  if (existing) {
    existing.qty = (Number(existing.qty) || 1) + 1;
  } else {
    window.selectionList.push({
      id: `${pack.id}-1ml`,
      comboId: pack.id,
      sku: pack.sku,
      name: pack.name,
      collection: `${pack.collection} • 1ml Discovery`,
      size: '6x1ml Discovery Pack',
      price: pack.price || 299,
      qty: 1,
      bottleColor: pack.bottleColor || '#C5A059',
      is1mlPack: true
    });
  }
  window.updateSelectionUI();
  if (openDrawer) window.openSelectionDrawer();
  if (window.SocialCheckout && window.SocialCheckout.showToast) {
    window.SocialCheckout.showToast(`✓ Added ${pack.name} (₹299) to your Cart!`, 'success');
  }
};

const custom1mlState = { selectedAttars: [] };

window.toggleCustom1mlPanel = function() {
  const panel = document.getElementById("custom-1ml-panel");
  const btn = document.getElementById("btn-toggle-custom-1ml");
  if (!panel) return;
  const isOpen = panel.style.display !== "none";
  panel.style.display = isOpen ? "none" : "block";
  if (btn) {
    btn.setAttribute("aria-expanded", String(!isOpen));
    btn.innerHTML = isOpen ? "<span>✦ Customize My 6 Scents</span>" : "<span>▲ Hide Custom Builder</span>";
  }
};

function initCustom1mlBuilder() {
  renderCustom1mlSlots();
  renderCustom1mlPillTray();
}

function renderCustom1mlSlots() {
  const container = document.getElementById("custom-1ml-slots");
  const counterEl = document.getElementById("custom-1ml-counter");
  const btnEl = document.getElementById("btn-add-custom-1ml");
  if (!container) return;

  let html = "";
  for (let i = 0; i < 6; i++) {
    const item = custom1mlState.selectedAttars[i];
    if (item) {
      html += `
        <div class="custom-1ml-slot filled">
          <button type="button" class="custom-1ml-slot-remove" onclick="removeAttarFromCustom1ml(${i})" aria-label="Remove ${item.name}">✕</button>
          <span>${item.name}</span>
          <span style="font-size:0.65rem;color:#7D8883;font-weight:500;">1ml Vial</span>
        </div>
      `;
    } else {
      html += `
        <div class="custom-1ml-slot">
          <span>Slot ${i + 1}</span>
          <span style="font-size:0.65rem;">Tap scent below</span>
        </div>
      `;
    }
  }
  container.innerHTML = html;

  const count = custom1mlState.selectedAttars.length;
  if (counterEl) {
    counterEl.textContent = count === 6 ? "✓ 6 / 6 Scents Ready!" : `${count} / 6 Scents Selected`;
  }
  if (btnEl) {
    btnEl.textContent = count === 6 ? "✓ Add Custom 1ml Pack to Cart (₹299)" : `+ Add Custom 1ml Pack (${count}/6 • ₹299)`;
  }
  updateCustom1mlPillStates();
}

function renderCustom1mlPillTray() {
  const tray = document.getElementById("custom-1ml-pill-tray");
  if (!tray) return;
  const catalog = window.NURAAN_CATALOG || [];
  tray.innerHTML = catalog.map(p => `
    <button type="button" class="custom-1ml-pill" data-1ml-pill="${p.id}" onclick="toggleAttarInCustom1ml('${p.id}')">
      ${p.name}
    </button>
  `).join("");
  updateCustom1mlPillStates();
}

function updateCustom1mlPillStates() {
  const selectedIds = custom1mlState.selectedAttars.map(p => p.id);
  document.querySelectorAll('.custom-1ml-pill').forEach(btn => {
    const id = btn.getAttribute('data-1ml-pill');
    btn.classList.toggle('selected', selectedIds.includes(id));
  });
}

window.toggleAttarInCustom1ml = function(productId) {
  const idx = custom1mlState.selectedAttars.findIndex(p => p.id === productId);
  if (idx > -1) {
    custom1mlState.selectedAttars.splice(idx, 1);
    renderCustom1mlSlots();
    return;
  }
  if (custom1mlState.selectedAttars.length >= 6) {
    if (window.SocialCheckout && window.SocialCheckout.showToast) {
      window.SocialCheckout.showToast('All 6 vials selected! Remove one or click Add to Cart.', 'error');
    }
    return;
  }
  const prod = (window.NURAAN_CATALOG || []).find(p => p.id === productId);
  if (prod) {
    custom1mlState.selectedAttars.push(prod);
    renderCustom1mlSlots();
  }
};

window.removeAttarFromCustom1ml = function(index) {
  custom1mlState.selectedAttars.splice(index, 1);
  renderCustom1mlSlots();
};

window.clearCustom1mlPack = function() {
  custom1mlState.selectedAttars = [];
  renderCustom1mlSlots();
};

window.addCustom1mlPackToCart = function() {
  const selected = custom1mlState.selectedAttars || [];
  if (selected.length < 6) {
    const rem = 6 - selected.length;
    if (window.SocialCheckout && window.SocialCheckout.showToast) {
      window.SocialCheckout.showToast(`Please select ${rem} more scent${rem > 1 ? 's' : ''} for your 6 × 1ml pack (${selected.length}/6).`, 'error');
    }
    return;
  }
  const namesSummary = selected.map(p => p.name).join(', ');
  window.selectionList.push({
    id: `custom-1ml-${Date.now()}`,
    sku: 'NP-1ML-BESPOKE-6X1',
    name: 'Custom 1ml Discovery Box (6 × 1ml)',
    collection: 'Bespoke 1ml Discovery',
    size: '6x1ml Discovery Pack',
    customNotes: namesSummary,
    price: 299,
    qty: 1,
    bottleColor: '#C5A059',
    isCustomBox: true,
    is1mlPack: true
  });
  window.updateSelectionUI();
  window.openSelectionDrawer();
  if (window.SocialCheckout && window.SocialCheckout.showToast) {
    window.SocialCheckout.showToast('✓ Added Custom 6 × 1ml Discovery Pack (₹299) to Cart!', 'success');
  }
};

window.triggerComboWhatsApp = function(comboId) {
  const combo = (window.NURAAN_COMBOS || []).find(c => c.id === comboId);
  if (!combo) return;
  const qty = (window.selectedComboTiers && window.selectedComboTiers[comboId]) || 1;
  let price = 999;
  if (qty === 2) price = 1699;
  else if (qty === 4) price = 2999;
  else if (qty > 1) price = qty * 999;

  trackEvent('whatsapp_combo_click', {
    item_name: combo.name,
    item_category: 'Gift Set',
    combo_id: combo.id,
    combo_name: combo.name,
    quantity: qty,
    value: price,
    currency: 'INR'
  });
  window.SocialCheckout.orderComboOnWhatsApp(combo, qty);
};

window.triggerComboInstagram = function(comboId) {
  const combo = (window.NURAAN_COMBOS || []).find(c => c.id === comboId);
  if (!combo) return;
  const qty = (window.selectedComboTiers && window.selectedComboTiers[comboId]) || 1;
  let price = 999;
  if (qty === 2) price = 1699;
  else if (qty === 4) price = 2999;
  else if (qty > 1) price = qty * 999;

  trackEvent('instagram_combo_click', {
    item_name: combo.name,
    item_category: 'Gift Set',
    combo_id: combo.id,
    combo_name: combo.name,
    quantity: qty,
    value: price,
    currency: 'INR'
  });
  window.SocialCheckout.inquireComboOnInstagram(combo, qty);
};

/**
 * Category & Indian Buyer's Compass Filtering
 * Divides the collection into distinct parts to eliminate long scrolling fatigue
 */
let currentCategory = "all";
let currentOccasion = "all";
let currentSeason = "all";
let showAllAttarsInHighlights = false;

window.toggleShowAllAttars = function() {
  showAllAttarsInHighlights = !showAllAttarsInHighlights;
  applyFilters();
  if (showAllAttarsInHighlights) {
    const grid = document.getElementById("fragrance-grid");
    const seventhCard = grid && grid.children && grid.children[6];
    if (seventhCard) {
      seventhCard.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  } else {
    const catalogHeader = document.getElementById("catalog");
    if (catalogHeader) {
      catalogHeader.scrollIntoView({ behavior: "smooth" });
    }
  }
};

// Auto-Sliding Google Reviews Carousel
let reviewsCarouselTimer = null;
let reviewsCarouselIdx = 0;

function initReviewsCarousel() {
  const track = document.getElementById("reviews-grid");
  const dotsEl = document.getElementById("reviews-carousel-dots");
  if (!track) return;
  const cards = track.querySelectorAll(".review-card");
  if (!cards.length) return;

  if (dotsEl) {
    dotsEl.innerHTML = Array.from(cards).map((_, i) =>
      `<button type="button" class="combo-dot ${i === 0 ? 'active' : ''}" onclick="goToReviewSlide(${i})" aria-label="Review ${i + 1}"></button>`
    ).join("");
  }

  const startAuto = () => {
    if (reviewsCarouselTimer) clearInterval(reviewsCarouselTimer);
    reviewsCarouselTimer = setInterval(() => {
      moveReviewsCarousel(1);
    }, 4200);
  };

  track.addEventListener("mouseenter", () => { if (reviewsCarouselTimer) clearInterval(reviewsCarouselTimer); });
  track.addEventListener("mouseleave", startAuto);
  track.addEventListener("touchstart", () => { if (reviewsCarouselTimer) clearInterval(reviewsCarouselTimer); }, { passive: true });
  startAuto();
}

window.goToReviewSlide = function(idx) {
  const track = document.getElementById("reviews-grid");
  if (!track) return;
  const cards = track.querySelectorAll(".review-card");
  if (!cards.length) return;
  reviewsCarouselIdx = ((idx % cards.length) + cards.length) % cards.length;
  const step = cards[0].offsetWidth + 18;
  track.scrollTo({ left: reviewsCarouselIdx * step, behavior: "smooth" });
  const dots = document.querySelectorAll("#reviews-carousel-dots .combo-dot");
  dots.forEach((d, i) => d.classList.toggle("active", i === reviewsCarouselIdx));
};

window.moveReviewsCarousel = function(dir) {
  goToReviewSlide(reviewsCarouselIdx + dir);
};

// Full-Width Visual Offer Banner Carousel
let promoCarouselTimer = null;
let promoCarouselIdx = 0;

function initPromoHeroCarousel() {
  const track = document.getElementById("promo-carousel-track");
  const dotsEl = document.getElementById("promo-carousel-dots");
  if (!track) return;
  const slides = track.querySelectorAll(".promo-slide");
  if (!slides.length) return;

  if (dotsEl) {
    dotsEl.innerHTML = Array.from(slides).map((_, i) =>
      `<button type="button" class="promo-dot ${i === 0 ? 'active' : ''}" onclick="goToPromoSlide(${i})" aria-label="Offer ${i + 1}"></button>`
    ).join("");
  }

  const startAuto = () => {
    if (promoCarouselTimer) clearInterval(promoCarouselTimer);
    promoCarouselTimer = setInterval(() => {
      movePromoCarousel(1);
    }, 5000);
  };

  track.addEventListener("mouseenter", () => { if (promoCarouselTimer) clearInterval(promoCarouselTimer); });
  track.addEventListener("mouseleave", startAuto);
  startAuto();
}

window.goToPromoSlide = function(idx) {
  const track = document.getElementById("promo-carousel-track");
  if (!track) return;
  const slides = track.querySelectorAll(".promo-slide");
  if (!slides.length) return;
  promoCarouselIdx = ((idx % slides.length) + slides.length) % slides.length;
  track.scrollTo({ left: promoCarouselIdx * track.clientWidth, behavior: "smooth" });
  const dots = document.querySelectorAll("#promo-carousel-dots .promo-dot");
  dots.forEach((d, i) => d.classList.toggle("active", i === promoCarouselIdx));
};

window.movePromoCarousel = function(dir) {
  goToPromoSlide(promoCarouselIdx + dir);
};

// Dynamic Hero Scent Mood Switcher (@synctrix.in)
window.setHeroScentTheme = function(scentKey) {
  const map = {
    garnet: { glow: 'rgba(155, 27, 48, 0.14)', html: '<span>✦ <strong>Garnet 540:</strong> Saffron • Spun Sugar • Solar Ambergris • 12–16h Wear</span>' },
    bayan: { glow: 'rgba(197, 139, 39, 0.16)', html: '<span>✦ <strong>Bayan:</strong> Honeyed Amber • Sandalwood • Smoked Oud • 18–24h+ Wear</span>' },
    wazir: { glow: 'rgba(31, 122, 140, 0.14)', html: '<span>✦ <strong>Wazir:</strong> Watermelon Mist • Sea Salt • White Musk • 8–12h Fresh</span>' },
    garden: { glow: 'rgba(200, 125, 135, 0.15)', html: '<span>✦ <strong>Garden Bloom:</strong> Rangoon Creeper • Jasmine • Tuberose • 10–14h Floral</span>' },
    blacknight: { glow: 'rgba(45, 36, 39, 0.16)', html: '<span>✦ <strong>Black Night:</strong> Roasted Espresso • Vanilla • Pink Pepper • 12–16h Evening</span>' }
  };
  const entry = map[scentKey] || map.garnet;
  const heroEl = document.getElementById('hero');
  if (heroEl) heroEl.style.setProperty('--hero-scent-glow', entry.glow);
  const bar = document.getElementById('hero-scent-note-bar');
  if (bar) bar.innerHTML = entry.html;
  document.querySelectorAll('.scent-swatch-pill').forEach(p => {
    p.classList.toggle('active', p.getAttribute('data-scent') === scentKey);
  });
};

// Pulse-Point Application Guide (@fragscience)
window.selectPulsePoint = function(pointKey, btn) {
  const tips = {
    neck: '<strong>Sides of Neck:</strong> Warmest airflow zone — 1 light roll each side creates a natural 8–16h scent aura without overwhelming.',
    ears: '<strong>Behind Ears:</strong> Thin skin + gentle body heat projects soft floral &amp; saffron notes whenever you turn your head.',
    wrists: '<strong>Inner Wrists:</strong> Roll 1 gentle swipe and air-dry — <em>never rub wrists together</em> so top notes stay crisp.',
    collar: '<strong>Shirt Collar / Cuff:</strong> Best for heavy sweat or outdoor heat — fabric locks pure attar oil for 24+ hours.'
  };
  document.querySelectorAll('.pulse-chip').forEach(c => c.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const box = document.getElementById('pulse-tip-box');
  if (box) box.innerHTML = tips[pointKey] || tips.neck;
};

// Bestseller Spotlight Shelf (Real 12ml Bottle Photos, Zero Tilt Gimmick)
const SHELF_PHOTOS = {
  'garnet-540': 'assets/images/single-garnet-540-new.jpg',
  'bayan': 'assets/images/single-bayan.png',
  'wazir': 'assets/images/single-wazir.png',
  'wood-glare': 'assets/images/single-wood-glare.jpg',
  'pink-pepper': 'assets/images/single-pink-pepper.jpg'
};
const SHELF_IDS = ['garnet-540', 'bayan', 'wazir', 'wood-glare', 'pink-pepper'];

function initBottleShelf() {
  const row = document.getElementById('shelf-bottles-row');
  if (!row) return;
  const catalog = window.NURAAN_CATALOG || [];
  const bottles = SHELF_IDS.map(id => catalog.find(p => p.id === id)).filter(Boolean);
  if (!bottles.length) return;
  row.innerHTML = bottles.map((b, idx) => `
    <button type="button" class="shelf-bottle-btn ${idx === 0 ? 'active' : ''}" data-shelf-id="${b.id}" onclick="inspectShelfBottle('${b.id}')">
      <img src="${SHELF_PHOTOS[b.id] || b.image}" alt="${b.name} 12ml" class="shelf-bottle-thumb" loading="lazy" />
      <span style="font-size:0.78rem;font-weight:700;">${b.name}</span>
      <span style="font-size:0.68rem;color:#E8C984;">₹${b.price12ml}</span>
    </button>
  `).join('');
  inspectShelfBottle(bottles[0].id);
}

window.inspectShelfBottle = function(id) {
  const catalog = window.NURAAN_CATALOG || [];
  const p = catalog.find(x => x.id === id);
  const inspector = document.getElementById('shelf-inspector');
  if (!p || !inspector) return;
  document.querySelectorAll('.shelf-bottle-btn').forEach(el => {
    el.classList.toggle('active', el.getAttribute('data-shelf-id') === id);
  });
  const topN = (p.notes && p.notes.top || []).slice(0, 2).join(', ');
  const heartN = (p.notes && p.notes.heart || []).slice(0, 2).join(', ');
  const baseN = (p.notes && p.notes.base || []).slice(0, 2).join(', ');
  inspector.innerHTML = `
    <div style="flex:1 1 260px;">
      <div style="font-size:0.95rem;font-weight:800;color:#FFFFFF;">${p.name} <span style="font-size:0.74rem;color:#E8C984;font-weight:600;">• 12ml Crown-Cap Roll-On • ${p.longevityLabel || '8+ Hr Wear'}</span></div>
      <div style="font-size:0.76rem;color:rgba(250,247,242,0.86);margin-top:4px;">
        <strong>Top:</strong> ${topN} &nbsp;|&nbsp; <strong>Heart:</strong> ${heartN} &nbsp;|&nbsp; <strong>Base:</strong> ${baseN}
      </div>
    </div>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
      <button type="button" class="btn-primary-brass" style="padding:8px 16px;font-size:0.78rem;" onclick="toggleSelection('${p.id}')">+ Add 12ml (₹${p.price12ml})</button>
      <a href="#discovery-sets" onclick="switchDiscoverySetsTab('1ml')" style="font-size:0.74rem;color:#E8C984;text-decoration:underline;">Or Try in ₹299 1ml Pack</a>
    </div>
  `;
};

function setupFilterTabs() {
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      buttons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.getAttribute("data-category");
      // Reset expanded state when changing categories
      showAllAttarsInHighlights = false;
      applyFilters();
      trackEvent('filter_collection', { 
        category: currentCategory,
        item_category: currentCategory 
      });
    });
  });
}

function setupCompassFilters() {
  const occButtons = document.querySelectorAll("#occasion-filter-group .compass-chip");
  occButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      occButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentOccasion = btn.getAttribute("data-occasion");
      showAllAttarsInHighlights = true;
      applyFilters();
      trackEvent('filter_compass', { occasion: currentOccasion, season: currentSeason });
    });
  });

  const seaButtons = document.querySelectorAll("#season-filter-group .compass-chip");
  seaButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      seaButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentSeason = btn.getAttribute("data-season");
      showAllAttarsInHighlights = true;
      applyFilters();
      trackEvent('filter_compass', { occasion: currentOccasion, season: currentSeason });
    });
  });
}

window.resetCompassFilters = function() {
  currentOccasion = "all";
  currentSeason = "all";
  
  const occButtons = document.querySelectorAll("#occasion-filter-group .compass-chip");
  occButtons.forEach(b => {
    b.classList.toggle("active", b.getAttribute("data-occasion") === "all");
  });

  const seaButtons = document.querySelectorAll("#season-filter-group .compass-chip");
  seaButtons.forEach(b => {
    b.classList.toggle("active", b.getAttribute("data-season") === "all");
  });

  applyFilters();
};

function setupSearch() {
  const searchInput = document.getElementById("search-input");
  if (!searchInput) return;

  let searchDebounceTimer = null;
  searchInput.addEventListener("input", (e) => {
    const val = e.target.value.trim().toLowerCase();
    applyFilters(val);
    clearTimeout(searchDebounceTimer);
    if (val.length >= 2) {
      searchDebounceTimer = setTimeout(() => {
        trackEvent('search_perfume', { search_term: val });
      }, 700);
    }
  });
}

function applyFilters(query = "") {
  const searchInput = document.getElementById("search-input");
  const searchQuery = query || (searchInput ? searchInput.value.trim().toLowerCase() : "");

  let filtered = window.NURAAN_CATALOG || [];

  if (currentCategory === "sweatproof") {
    filtered = filtered.filter(p => p.longevityTier === "beast" || p.sweatResilience === "high");
  } else if (currentCategory !== "all") {
    filtered = filtered.filter(p => p.category === currentCategory || p.collection === currentCategory);
  }

  if (currentOccasion !== "all") {
    filtered = filtered.filter(p => (p.occasions || []).includes(currentOccasion));
  }

  if (currentSeason !== "all") {
    filtered = filtered.filter(p => (p.seasons || []).includes(currentSeason));
  }

  if (searchQuery) {
    filtered = filtered.filter(p => {
      const matchName = p.name.toLowerCase().includes(searchQuery);
      const matchDesc = p.description.toLowerCase().includes(searchQuery);
      const matchTag = p.tagline.toLowerCase().includes(searchQuery);
      const matchAccords = (p.accords || []).some(a => a.toLowerCase().includes(searchQuery));
      const matchNotes = (
        (p.notes.top || []).concat(p.notes.heart || []).concat(p.notes.base || [])
      ).some(n => n.toLowerCase().includes(searchQuery));

      return matchName || matchDesc || matchTag || matchAccords || matchNotes;
    });
  }

  // Update Compass Active Bar
  const compassBar = document.getElementById("compass-active-bar");
  const matchCountEl = document.getElementById("compass-match-count");
  const isCompassFiltering = currentOccasion !== "all" || currentSeason !== "all";

  if (compassBar) {
    if (isCompassFiltering) {
      compassBar.style.display = "flex";
      if (matchCountEl) {
        const occLabel = currentOccasion !== 'all' ? formatOccasion(currentOccasion, true) : '';
        const seaLabel = currentSeason !== 'all' ? formatSeason(currentSeason, true) : '';
        const filterSummary = [occLabel, seaLabel].filter(Boolean).join(" & ");
        matchCountEl.textContent = `${filtered.length} Attar${filtered.length === 1 ? '' : 's'} Found for ${filterSummary}`;
      }
    } else {
      compassBar.style.display = "none";
    }
  }

  // Handle dividing the list into parts
  const expandWrapper = document.getElementById("catalog-expand-wrapper");
  const isHighlightMode = currentCategory === "all" && !searchQuery && !isCompassFiltering;

  if (isHighlightMode) {
    const totalCount = filtered.length;
    if (!showAllAttarsInHighlights && totalCount > 6) {
      const topSix = filtered.slice(0, 6);
      renderCatalog(topSix);
      if (expandWrapper) {
        expandWrapper.innerHTML = `
          <button type="button" class="btn-primary-brass" onclick="toggleShowAllAttars()" style="padding: 14px 34px; font-size: 0.92rem; background: #163028; color: #FAF7F2; border: 1px solid #C5A059; box-shadow: 0 8px 24px rgba(22, 48, 40, 0.22); border-radius: 30px; cursor: pointer;">
            <span>Explore All Attars (${totalCount - 6} More)</span>
            <span style="margin-left: 6px;">▾</span>
          </button>
        `;
      }
      return;
    } else if (showAllAttarsInHighlights) {
      renderCatalog(filtered);
      if (expandWrapper) {
        expandWrapper.innerHTML = `
          <button type="button" class="btn-secondary-outline" onclick="toggleShowAllAttars()" style="padding: 12px 28px; font-size: 0.86rem; border-radius: 30px; cursor: pointer;">
            <span>Show Fewer (Top 6 Highlights)</span>
            <span style="margin-left: 6px;">▴</span>
          </button>
        `;
      }
      return;
    }
  }

  if (expandWrapper) {
    const allCount = (typeof catalogData !== 'undefined' && Array.isArray(catalogData)) ? catalogData.length : 24;
    expandWrapper.innerHTML = `
      <button type="button" class="btn-primary-brass" onclick="exploreAllAttarsFromFilter()" style="padding: 14px 34px; font-size: 0.92rem; background: #163028; color: #FAF7F2; border: 1px solid #C5A059; box-shadow: 0 8px 24px rgba(22, 48, 40, 0.22); border-radius: 30px; cursor: pointer;">
        <span>Explore All Attars (${allCount} Scents)</span>
        <span style="margin-left: 6px;">▾</span>
      </button>
    `;
  }
  renderCatalog(filtered);
}
window.applyFilters = applyFilters;

window.exploreAllAttarsFromFilter = function() {
  currentCategory = "all";
  currentOccasion = "all";
  currentSeason = "all";
  searchQuery = "";
  const searchInput = document.getElementById("catalog-search");
  if (searchInput) searchInput.value = "";
  document.querySelectorAll(".filter-btn").forEach(b => {
    b.classList.toggle("active", b.getAttribute("data-category") === "all");
  });
  document.querySelectorAll(".compass-pill").forEach(p => {
    const val = p.getAttribute("data-occasion") || p.getAttribute("data-season");
    p.classList.toggle("active", val === "all");
  });
  showAllAttarsInHighlights = true;
  applyFilters();
  const grid = document.getElementById("fragrance-grid");
  if (grid) grid.scrollIntoView({ behavior: "smooth", block: "start" });
};

window.resetFilters = function() {
  currentCategory = "all";
  currentOccasion = "all";
  currentSeason = "all";
  showAllAttarsInHighlights = false;
  const searchInput = document.getElementById("search-input");
  if (searchInput) searchInput.value = "";
  
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach(b => {
    b.classList.toggle("active", b.getAttribute("data-category") === "all");
  });

  const occButtons = document.querySelectorAll("#occasion-filter-group .compass-chip");
  occButtons.forEach(b => {
    b.classList.toggle("active", b.getAttribute("data-occasion") === "all");
  });

  const seaButtons = document.querySelectorAll("#season-filter-group .compass-chip");
  seaButtons.forEach(b => {
    b.classList.toggle("active", b.getAttribute("data-season") === "all");
  });

  applyFilters();
};

/**
 * Olfactory Notes Modal
 */
let currentModalProductId = null;

window.openNotesModal = function(productId, opts) {
  const product = (window.NURAAN_CATALOG || []).find(p => p.id === productId);
  if (!product) return;

  const fromCustomBox = Boolean(opts && opts.fromCustomBox);
  window._notesModalFromCustomBox = fromCustomBox;
  currentModalProductId = productId;
  const modal = document.getElementById("notes-modal");
  if (!modal) return;

  const currency = (window.NURAAN_CONFIG && window.NURAAN_CONFIG.currencySymbol) || "₹";
  const is12ml = (productSelectedSizes[productId] || '12ml') === '12ml';

  const modalTitleEl = document.getElementById("modal-title");
  const modalInspiredEl = document.getElementById("modal-inspired-by");
  const inspInfo = getInspirationInfo(product);

  if (modalTitleEl) {
    if (inspInfo.modalTitleSubtitle) {
      modalTitleEl.innerHTML = `${product.name} <span class="modal-title-inspired">${inspInfo.modalTitleSubtitle}</span>`;
    } else {
      modalTitleEl.textContent = product.name;
    }
  }

  if (modalInspiredEl) {
    if (inspInfo.modalLead) {
      modalInspiredEl.innerHTML = `
        <div class="modal-inspired-banner">
          <span class="modal-inspired-pill">✦ INSPIRATION</span>
          <span class="modal-inspired-lead">${inspInfo.modalLead}</span>
        </div>
      `;
      modalInspiredEl.style.display = 'block';
    } else {
      modalInspiredEl.style.display = 'none';
    }
  }

  document.getElementById("modal-category").textContent = `${product.collection.toUpperCase()} COLLECTION • 100% ALCOHOL-FREE OIL`;
  document.getElementById("modal-tagline").textContent = `"${product.tagline}"`;
  document.getElementById("modal-story").textContent = product.description;

  document.getElementById("modal-top-notes").innerHTML = (product.notes.top || []).map(n => `<span class="note-tag">${n}</span>`).join("");
  document.getElementById("modal-heart-notes").innerHTML = (product.notes.heart || []).map(n => `<span class="note-tag">${n}</span>`).join("");
  document.getElementById("modal-base-notes").innerHTML = (product.notes.base || []).map(n => `<span class="note-tag">${n}</span>`).join("");

  document.getElementById("modal-longevity").textContent = product.longevity ? `${product.longevity}* (varies by weather & skin)` : "Up to 14+ Hours* (varies by weather & skin)";
  document.getElementById("modal-sillage").textContent = product.sillage || "Regal Aura";
  
  const occEl = document.getElementById("modal-occasion");
  if (occEl) {
    occEl.innerHTML = (product.occasions || []).map(o => `<span class="lifestyle-tag occ-tag">${formatOccasion(o)}</span>`).join(" ") || "All Occasions";
  }
  const seaEl = document.getElementById("modal-season");
  if (seaEl) {
    seaEl.innerHTML = (product.seasons || []).map(s => `<span class="lifestyle-tag sea-tag">${formatSeason(s)}</span>`).join(" ") || product.season || "All Season";
  }

  const bottleContainer = document.getElementById("modal-bottle-container");
  if (bottleContainer) {
    // Collect strictly distinct images for this product
    const extractFileKey = (u) => {
      if (!u || typeof u !== 'string') return '';
      const m = u.match(/\/d\/([a-zA-Z0-9_-]+)/) || u.match(/[?&]id=([a-zA-Z0-9_-]+)/);
      if (m && m[1]) return m[1];
      return u.split('?')[0].split('=')[0].trim();
    };

    const rawList = [];
    if (Array.isArray(product.images) && product.images.length > 0) {
      rawList.push(...product.images);
    } else {
      if (product.image) rawList.push(product.image);
      if (product.image2) rawList.push(product.image2);
    }

    const seenKeys = new Set();
    const productImages = [];
    for (const url of rawList) {
      if (!url) continue;
      const k = extractFileKey(url);
      if (k && !seenKeys.has(k)) {
        seenKeys.add(k);
        productImages.push(url);
      }
    }

    const hasMultipleImages = productImages.length > 1;
    const primaryImg = productImages[0] || product.image;
    window._currentModalImages = productImages.length ? productImages : [primaryImg];
    window._currentModalIdx = 0;

    if (primaryImg) {
      bottleContainer.innerHTML = `
        <div class="modal-gallery-container">
          <div class="modal-active-img-wrap">
            <img 
              src="${primaryImg}" 
              alt="${product.name}" 
              class="modal-product-img" 
              id="modal-active-display-img" 
              onclick="window.openLightbox(window._currentModalImages, '${product.name}', window._currentModalIdx || 0)" 
              style="cursor: zoom-in;" 
              title="Click to view full photo & swipe gallery" 
            />
          </div>
          ${hasMultipleImages ? `
            <div class="modal-thumbs-row">
              ${productImages.map((imgUrl, idx) => `
                <button type="button" class="modal-thumb-btn ${idx === 0 ? 'active' : ''}" onclick="window.switchModalImage('${imgUrl}', this, ${idx})" aria-label="View angle ${idx + 1}">
                  <img src="${imgUrl}" alt="${product.name} angle ${idx + 1}" />
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `;

      if (hasMultipleImages) {
        if (window._modalSlideInterval) clearInterval(window._modalSlideInterval);
        const modalImages = productImages;
        let modalIdx = 0;
        window._modalSlideInterval = setInterval(() => {
          const modal = document.getElementById("notes-modal");
          if (!modal || !modal.classList.contains("active")) {
            clearInterval(window._modalSlideInterval);
            return;
          }
          modalIdx = (modalIdx + 1) % modalImages.length;
          const nextSrc = modalImages[modalIdx];
          const activeImg = document.getElementById("modal-active-display-img");
          if (activeImg) {
            activeImg.style.opacity = '0.35';
            setTimeout(() => {
              activeImg.src = nextSrc;
              activeImg.style.opacity = '1';
            }, 180);
          }
          const thumbs = document.querySelectorAll('.modal-thumb-btn');
          thumbs.forEach((t, i) => t.classList.toggle('active', i === modalIdx));
        }, 3200);
      } else {
        if (window._modalSlideInterval) {
          clearInterval(window._modalSlideInterval);
          window._modalSlideInterval = null;
        }
      }
    } else {
      bottleContainer.innerHTML = renderProceduralBottle(product);
    }
  }

  let modalPriceVal = is12ml ? product.price12ml : product.price3mlOption;
  let regularModalPrice = modalPriceVal;
  let isOfferActive = false;
  if (window.NURAAN_CONFIG && window.NURAAN_CONFIG.introductoryOfferEnabled && is12ml) {
    if (product.category === 'Oud' || (product.collection && product.collection.toLowerCase().includes('oud')) || product.price12ml >= 699) {
      modalPriceVal = window.NURAAN_CONFIG.offerPrice12mlReserve || 599;
      regularModalPrice = product.price12ml || 699;
      isOfferActive = true;
    } else {
      modalPriceVal = window.NURAAN_CONFIG.offerPrice12mlClassic || 399;
      regularModalPrice = product.price12ml || 499;
      isOfferActive = true;
    }
  }
  document.getElementById("modal-price").textContent = `${currency}${modalPriceVal.toLocaleString('en-IN')}`;
  document.getElementById("modal-format").textContent = is12ml ? "12ml Luxury Roll-On Single" : "3ml Discovery Option";

  // Savings and Designer Retail MRP Benchmark
  const modalMrpEl = document.getElementById("modal-original-mrp");
  const modalSavingsPillEl = document.getElementById("modal-savings-pill");
  const modalSavingsHighlightEl = document.getElementById("modal-savings-highlight");

  if (is12ml && product.originalMrp && product.originalMrp > modalPriceVal) {
    const savingsAmt = product.originalMrp - modalPriceVal;
    const savingsPct = Math.round((savingsAmt / product.originalMrp) * 100);

    if (modalMrpEl) {
      modalMrpEl.textContent = `MRP ${currency}${product.originalMrp.toLocaleString('en-IN')}`;
      modalMrpEl.style.display = 'inline-block';
    }
    if (modalSavingsPillEl) {
      modalSavingsPillEl.textContent = `Save ${savingsPct}%`;
      modalSavingsPillEl.style.display = 'inline-flex';
    }
    if (modalSavingsHighlightEl) {
      modalSavingsHighlightEl.innerHTML = `
        <span><strong>Direct-from-House Pricing:</strong> Regular Retail MRP ${currency}${product.originalMrp.toLocaleString('en-IN')}.<br>
        You pay <strong>${currency}${modalPriceVal.toLocaleString('en-IN')}</strong> (Save <strong>${currency}${savingsAmt.toLocaleString('en-IN')} / ${savingsPct}%</strong>) in 100% pure alcohol-free perfume oil.</span>
      `;
      modalSavingsHighlightEl.style.display = 'block';
    }
  } else {
    if (modalMrpEl) modalMrpEl.style.display = 'none';
    if (modalSavingsPillEl) modalSavingsPillEl.style.display = 'none';
    if (modalSavingsHighlightEl) modalSavingsHighlightEl.style.display = 'none';
  }

  // Analytics: Track product modal view
  trackEvent('view_item', {
    currency: 'INR',
    value: Number(modalPriceVal || 0),
    items: [{
      item_id: product.id,
      item_name: product.name,
      item_category: product.collection || product.category || 'Attar',
      item_variant: is12ml ? '12ml' : '3ml',
      price: Number(modalPriceVal || 0),
      quantity: 1
    }]
  });

  const pricingRow = modal.querySelector(".modal-pricing-row");
  const modalSelBtn = document.getElementById("modal-sel-btn");
  const modalQtyWrap = document.getElementById("modal-qty-stepper-wrap");
  const modalUpsellWrap = document.getElementById("modal-upsell-3ml-wrap");

  if (fromCustomBox) {
    if (pricingRow) pricingRow.style.display = "none";
    if (modalQtyWrap) modalQtyWrap.style.display = "none";
    if (modalUpsellWrap) modalUpsellWrap.innerHTML = "";
    if (modalSelBtn) {
      modalSelBtn.style.display = "flex";
      const inCustomBox = (customBoxState && customBoxState.selectedAttars || []).some(p => p.id === productId);
      const boxCount = (customBoxState && customBoxState.selectedAttars || []).length;
      modalSelBtn.classList.toggle("added", inCustomBox);
      if (inCustomBox) {
        modalSelBtn.innerHTML = `<span class="selection-icon">✓</span><span class="selection-label">In Custom Box • Remove</span>`;
      } else if (boxCount >= 6) {
        modalSelBtn.innerHTML = `<span class="selection-icon">✦</span><span class="selection-label">Custom Box Full (6/6 Selected)</span>`;
      } else {
        modalSelBtn.innerHTML = `<span class="selection-icon">+</span><span class="selection-label">Add to Custom Box (${boxCount}/6)</span>`;
      }
      modalSelBtn.onclick = () => {
        if (typeof window.toggleAttarInCustomBox === 'function') {
          window.toggleAttarInCustomBox(productId);
        }
        window.closeNotesModal();
      };
    }
  } else {
    if (pricingRow) pricingRow.style.display = "";
    if (modalSelBtn) {
      modalSelBtn.onclick = () => {
        if (currentModalProductId) toggleSelection(currentModalProductId);
      };
      const isSelected = window.selectionList.some(item => item.id === productId && item.size === (is12ml ? '12ml' : '3ml'));
      if (isSelected) {
        modalSelBtn.classList.add("added");
        modalSelBtn.innerHTML = `<span class="selection-icon">✓</span><span class="selection-label">In Cart (${is12ml ? '12ml' : '3ml'}) • Remove</span>`;
      } else {
        modalSelBtn.classList.remove("added");
        modalSelBtn.innerHTML = `<span class="selection-icon">+</span><span class="selection-label">Add to Cart</span>`;
      }
    }
    if (modalUpsellWrap) {
      const upsellInfo = getUpsellGiftSetInfo(product);
      modalUpsellWrap.innerHTML = `
        <div class="modal-upsell-3ml-box">
          <span class="upsell-3ml-text">✦ Also available in 3ml gift set</span>
          <button type="button" class="upsell-3ml-cta-btn" onclick="window.jumpToUpsellGiftSet('${upsellInfo.targetId}', '${product.name.replace(/'/g, "\\'")}')">
            <span>${upsellInfo.ctaLabel}</span>
            <span>➔</span>
          </button>
        </div>
      `;
    }
  }

  modal.classList.add("active");
  document.body.style.overflow = "hidden";
  if (!fromCustomBox && typeof updateSelectionUI === 'function') updateSelectionUI();

  // Sync address bar hash for deep-linking & WhatsApp catalog sharing
  if (window.location.hash !== '#' + productId) {
    try {
      history.replaceState(null, null, '#' + productId);
    } catch (e) {}
  }
};

window.closeNotesModal = function() {
  if (window._modalSlideInterval) {
    clearInterval(window._modalSlideInterval);
    window._modalSlideInterval = null;
  }
  const modal = document.getElementById("notes-modal");
  if (modal) {
    modal.classList.remove("active");
    document.body.style.overflow = "";

    // Clear product hash from address bar when closing modal
    const currentHash = window.location.hash ? window.location.hash.replace('#', '').trim() : '';
    const catalog = window.NURAAN_CATALOG || [];
    if (catalog.some(p => p.id === currentHash || p.id.toLowerCase() === currentHash.toLowerCase())) {
      try {
        history.replaceState(null, null, window.location.pathname + window.location.search);
      } catch (e) {}
    }
  }
};

/**
 * Product & Scent Deep-Linking System
 * Handles URLs like https://nuraanperfumes.in/#bayan or /#garnet-540 or /#combo-french
 * Seamlessly scrolls to the item, opens its notes inspection modal, and tracks event.
 */
function handleDeepLink() {
  const scentParam = new URLSearchParams(window.location.search).get('scent');
  const hash = (scentParam || (window.location.hash ? window.location.hash.replace('#', '') : '')).trim();
  if (!hash) return;

  const hashLower = hash.toLowerCase();

  // Skip standard UI section hashes
  if (['combos', 'custom-builder', 'catalog', 'guide', 'hero', 'footer', 'track', 'discovery-sets', 'budget-bento'].includes(hashLower)) {
    return;
  }

  const catalog = window.NURAAN_CATALOG || [];
  const targetProduct = catalog.find(p => p.id === hash || p.id.toLowerCase() === hashLower);

  if (targetProduct) {
    if (!showAllAttarsInHighlights) {
      showAllAttarsInHighlights = true;
      applyFilters();
    }
    setTimeout(() => {
      const card = document.getElementById('card-' + targetProduct.id);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      openNotesModal(targetProduct.id);
      trackEvent('catalog_deep_link', {
        item_id: targetProduct.id,
        item_name: targetProduct.name
      });
    }, 250);
    return;
  }

  // Also support combo deep links e.g. #combo-french or #french-gift-set
  const combos = window.NURAAN_COMBOS || [];
  const targetCombo = combos.find(c => c.id === hash || c.id === 'combo-' + hash || c.id.replace('combo-', '') === hashLower);
  if (targetCombo) {
    setTimeout(() => {
      const el = document.getElementById(targetCombo.id) || document.getElementById('combo-' + targetCombo.id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        const combosSection = document.getElementById('combos');
        if (combosSection) combosSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      trackEvent('combo_deep_link', {
        combo_id: targetCombo.id,
        combo_name: targetCombo.name
      });
    }, 250);
  }
}

function setupModalEvents() {
  const modal = document.getElementById("notes-modal");
  const ritualModal = document.getElementById("ritual-modal");
  const trackingModal = document.getElementById("tracking-modal");

  // Native Mobile Back Button Support: Close modal instead of leaving page
  window.addEventListener('popstate', () => {
    const activeModal = document.getElementById("notes-modal");
    if (activeModal && activeModal.classList.contains("active")) {
      closeNotesModal();
    }
  });

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.classList.contains("modal-overlay")) {
        closeNotesModal();
      }
    });
  }

  if (ritualModal) {
    ritualModal.addEventListener("click", (e) => {
      if (e.target === ritualModal || e.target.classList.contains("ritual-modal-backdrop")) {
        closeRitualModal();
      }
    });
  }

  if (trackingModal) {
    trackingModal.addEventListener("click", (e) => {
      if (e.target === trackingModal || e.target.classList.contains("tracking-modal-backdrop")) {
        closeTrackingModal();
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (modal && modal.classList.contains("active")) {
        closeNotesModal();
      }
      if (ritualModal && ritualModal.classList.contains("active")) {
        closeRitualModal();
      }
      if (trackingModal && trackingModal.classList.contains("active")) {
        closeTrackingModal();
      }
    }
  });

  const modalWaBtn = document.getElementById("modal-wa-btn");
  if (modalWaBtn) {
    modalWaBtn.addEventListener("click", () => {
      if (currentModalProductId) {
        triggerWhatsAppOrder(currentModalProductId);
      }
    });
  }

  const modalIgBtn = document.getElementById("modal-ig-btn");
  if (modalIgBtn) {
    modalIgBtn.addEventListener("click", () => {
      if (currentModalProductId) {
        triggerInstagramInquiry(currentModalProductId);
      }
    });
  }
}

// ==============================================================================
// HOW TO APPLY RITUAL MASTER SUITE (INTERACTIVE POP-UP MODAL)
// ==============================================================================
const RITUAL_DATA = {
  1: {
    kicker: "RITUAL 01 • THE RADIAL PULSE POINT",
    title: "Inner Wrists",
    badge: "TOUCH • STRICTLY NEVER RUB",
    subtitle: "The Body Warmth Scent Awakener",
    rule: "Strict master rule: Never rub wrists together! Frictional shear generates heat exceeding 45°C that instantly bruises and evaporates fragile top-note volatile molecules (Taif rose, Kashmiri saffron, Italian bergamot), cutting longevity in half.",
    science: "The radial artery sits directly beneath thin wrist skin, delivering steady rhythmic micro-pulses of body warmth (36.5°C to 37°C). This gentle warmth acts as a slow-release hotplate, steadily activating pure perfume oil without degrading delicate florals.",
    steps: [
      "Glide the precision roll-on once or twice gently across the inner wrist over the radial artery pulse point.",
      "Lightly dab your wrists together—strictly touch without rubbing or friction.",
      "Allow 30 seconds for your body warmth to awaken the sparkling opening top notes."
    ],
    tags: ["Radial Artery", "Never Rub (Preserves Notes)", "Long-Lasting Anchor"]
  },
  2: {
    kicker: "RITUAL 02 • INTIMATE CONVECTION SILLAGE",
    title: "Neck & Behind Ears",
    badge: "CAROTID SILLAGE CHIMNEY",
    subtitle: "The Personal Projection Aura",
    rule: "Touch applicator behind your earlobes and along the carotid artery pulse groove. Never spray or douse; a gentle roll-on glide creates an intimate 2-to-3 foot projection cloud that moves with you.",
    science: "Because warm air naturally rises, the carotid pulse groove acts as a natural convection chimney. As your blood pumps, body heat carries the scent upwards, creating a personal aura whenever you turn your head, speak, or gesture.",
    steps: [
      "Tilt your head slightly and dab the roll-on behind each earlobe in the warm hollow.",
      "Touch lightly along the carotid pulse groove on the sides of the neck.",
      "Enjoy an intimate projection aura that greets anyone entering your conversational space."
    ],
    tags: ["Carotid Pulse", "Upward Convection Aura", "Royal Awadhi Technique"]
  },
  3: {
    kicker: "RITUAL 03 • PROTECTED WARMTH TRAP",
    title: "Inner Elbow Crease",
    badge: "BODY HEAT POCKET",
    subtitle: "The Oud & Heavy Resin Anchor",
    rule: "The inner elbow fold (antecubital fossa) is shielded from open air, wind, and frequent handwashing. It is the single best location to anchor heavy Assam agarwood, amber, and leather base notes.",
    science: "Joint flexion creates a constant micro-climate of concentrated warmth and humidity. This natural warmth pocket slows down rapid evaporation, allowing deep base resins to linger for up to 18+ hours* (depending on weather and skin chemistry).",
    steps: [
      "Roll a small amount into the soft crease of your inner arm.",
      "Bend arm gently once to spread the pure oil evenly along the skin fold.",
      "Ideal for evening occasions, deep ouds, and opulent amber compositions."
    ],
    tags: ["Antecubital Fold", "Anchors Oud & Resins", "Shielded from Handwashing"]
  },
  4: {
    kicker: "RITUAL 04 • PALM-WARMED CONDITIONING AURA",
    title: "Beard & Hair Scenting",
    badge: "WARM IN PALMS → STROKE BEARD",
    subtitle: "0% Alcohol Scent Halo",
    rule: "Never roll heavy perfume oil directly into beard roots. Warm 1 single drop between palms for 3 seconds, then lightly stroke through the outer beard and hair tips.",
    science: "Unlike commercial sprays with 80% drying ethanol, pure attar is 100% alcohol-free oil. A tiny warmed drop helps condition beard hair cuticles while creating a rich, long-lasting scent halo (up to 24–48 hours* on hair, varying by climate and wash cycle).",
    steps: [
      "Roll one precision drop onto the center of one palm.",
      "Rub palms together gently for 3 seconds to warm and spread the pure oil.",
      "Lightly comb palms downward through the beard and hair ends for an all-day luxury halo."
    ],
    tags: ["0% Alcohol (Non-Drying)", "Warm in Palms First", "Up to 24–48H* Hair Sillage"]
  },
  5: {
    kicker: "RITUAL 05 • 72H+ LONGEVITY WITHOUT STAINING",
    title: "Collars & 'Faha' Secret",
    badge: "INNER SEAMS • ZERO EXTERNAL STAINS",
    subtitle: "Awadhi Royal Fabric Infusion",
    rule: "Pure artisanal attars are concentrated natural oils and will stain white fabrics if rolled externally. Apply strictly to inner collar folds or cuff linings—or use the Awadhi Faha (फाहा) method.",
    science: "Natural plant and animal fibers (cotton, linen, pashmina, wool) lack skin enzymes and body heat, preserving the fragrance in a state of suspended animation for 72+ hours without degradation.",
    steps: [
      "Turn collar inside-out and dab the applicator lightly along the interior lining seam.",
      "Alternatively, prepare an Awadhi Faha (फाहा): scent a tiny wisp of raw cotton and tuck it into your shirt chest pocket.",
      "Your attire will hold the regal sillage for days, even through mild temperature changes."
    ],
    tags: ["Inner Collar Seams", "Awadhi Cotton Faha (फाहा)", "72H+ Fabric Longevity"]
  }
};

window.openRitualModal = function(id) {
  const data = RITUAL_DATA[id];
  if (!data) return;

  const modal = document.getElementById("ritual-modal");
  if (!modal) return;

  document.getElementById("ritual-modal-kicker").textContent = data.kicker;
  document.getElementById("ritual-modal-title").textContent = data.title;
  document.getElementById("ritual-modal-badge").textContent = data.badge;
  document.getElementById("ritual-modal-rule").textContent = data.rule;
  document.getElementById("ritual-modal-science").textContent = data.science;

  const stepsList = document.getElementById("ritual-modal-steps");
  if (stepsList) {
    stepsList.innerHTML = data.steps.map(s => `<li>${s}</li>`).join("");
  }

  // Clone visual artwork from corresponding guide card
  const guideCards = document.querySelectorAll('.guide-card');
  const sourceCard = guideCards[id - 1] ? guideCards[id - 1].querySelector('.guide-visual-container') : null;
  const modalVisual = document.getElementById("ritual-modal-visual");
  if (sourceCard && modalVisual) {
    modalVisual.innerHTML = sourceCard.innerHTML;
  }

  modal.classList.add("active");
  document.body.style.overflow = "hidden";
};

window.closeRitualModal = function() {
  const modal = document.getElementById("ritual-modal");
  if (!modal) return;
  modal.classList.remove("active");
  document.body.style.overflow = "";
};

/**
 * Mobile Sticky Concierge Dock
 */
function setupStickyMobileBar() {
  const dock = document.getElementById("mobile-sticky-dock");
  if (!dock) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
      dock.classList.add("visible");
      dock.style.display = "flex";
    } else {
      dock.classList.remove("visible");
      dock.style.display = "none";
    }
  }, { passive: true });
}

/**
 * Automated Section Impression & Funnel Tracking (GA4)
 * Passively observes when a visitor scrolls to distinct storefront sections
 */
function setupSectionTracking() {
  if (typeof IntersectionObserver !== 'function') return;

  const sectionMap = {
    'hero': 'Hero & Brand Pillars',
    'combos': 'Curated Discovery Sets',
    'custom-builder': 'Build Your Own Attar Box',
    'catalog': 'Fragrance Collection Catalog',
    'guide': 'How to Apply Ritual Guide'
  };

  const trackedSections = new Set();

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        if (id && sectionMap[id] && !trackedSections.has(id)) {
          trackedSections.add(id);
          trackEvent('section_view', {
            section_id: id,
            section_name: sectionMap[id]
          });
        }
      }
    });
  }, {
    threshold: 0.35 // Triggers when 35% of the section enters the viewport
  });

  Object.keys(sectionMap).forEach(id => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });

  // Track Header & Hero Navigation link clicks
  document.querySelectorAll('.header-nav a, .hero-cta-group a, .announcement-track-link').forEach(link => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href') || '';
      const text = (link.textContent || '').trim().replace(/\s+/g, ' ');
      trackEvent('nav_click', {
        link_text: text,
        target_section: href
      });
    });
  });
}

// ==============================================================================
// 13B. 12ML -> 3ML GIFT SET UPSELL ROUTING
// ==============================================================================
function getUpsellGiftSetInfo(product) {
  const combos = window.NURAAN_COMBOS || [];
  const pName = (product && product.name ? product.name : '').toLowerCase();
  const matchedCombo = combos.find(c =>
    (c.itemsIncluded || []).some(item => item.toLowerCase() === pName)
  );
  if (matchedCombo) {
    return {
      targetId: `combo-${matchedCombo.id}`,
      ctaLabel: `View ${matchedCombo.name}`
    };
  }
  return {
    targetId: 'custom-builder',
    ctaLabel: 'Build Custom 3ml Box'
  };
}

window.jumpToUpsellGiftSet = function(targetId, productName) {
  if (typeof window.closeNotesModal === 'function') {
    window.closeNotesModal();
  }
  const el = document.getElementById(targetId);
  if (!el) return;

  // If targeting a combo card inside the horizontal carousel, scroll the carousel track too
  if (targetId.startsWith('combo-')) {
    const track = document.getElementById('combos-grid');
    if (track) {
      const cards = Array.from(track.querySelectorAll('.combo-card'));
      const idx = cards.indexOf(el);
      if (idx !== -1 && typeof window.scrollToComboCard === 'function') {
        if (typeof window.pauseComboAutoplay === 'function') window.pauseComboAutoplay(true);
        window.scrollToComboCard(idx);
      }
    }
  }

  const header = document.querySelector('.site-header');
  const offset = header ? header.offsetHeight + 16 : 76;
  const top = el.getBoundingClientRect().top + window.pageYOffset - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });

  el.classList.remove('upsell-highlight-pulse');
  void el.offsetWidth;
  el.classList.add('upsell-highlight-pulse');
  setTimeout(() => el.classList.remove('upsell-highlight-pulse'), 2400);

  if (window.SocialCheckout && window.SocialCheckout.showToast) {
    window.SocialCheckout.showToast(`✦ "${productName}" is also available in our 3ml Gift Set!`, 'info');
  }
};

// ==============================================================================
// 14. MULTI-ITEM SCENT SELECTION LIST SYSTEM ("ORDER A COUPLE OF ATTARS")
// ==============================================================================
window.selectionList = [];

window.toggleSelection = function(productId) {
  const product = (window.NURAAN_CATALOG || []).find(p => p.id === productId);
  if (!product) return;

  const currentSize = productSelectedSizes[productId] || '12ml';
  const is12ml = currentSize === '12ml';
  const price = is12ml ? product.price12ml : product.price3mlOption;

  const existingIdx = window.selectionList.findIndex(item => item.id === productId && item.size === currentSize);

  if (existingIdx !== -1) {
    window.selectionList.splice(existingIdx, 1);
    window.SocialCheckout.showToast(`Removed "${product.name}" from your order list.`, "info");
    trackEvent('remove_from_cart', {
      item_id: product.id,
      item_name: product.name,
      item_size: currentSize,
      price: price
    });
  } else {
    const activeSku = is12ml 
      ? (product.sku || `NP-${product.id.toUpperCase()}-12ML`) 
      : (product.sku ? product.sku.replace('12ML', '3ML') : `NP-${product.id.toUpperCase()}-3ML`);

    window.selectionList.push({
      id: product.id,
      sku: activeSku,
      name: product.name,
      collection: product.collection,
      size: currentSize,
      price: price,
      qty: 1,
      bottleColor: product.bottleColor || "#C59B27"
    });
    window.SocialCheckout.showToast(`✓ Added "${product.name} (${currentSize})" to your order list!`, "success");
    trackEvent('add_to_cart', {
      currency: 'INR',
      value: Number(price || 0),
      items: [{
        item_id: product.id,
        item_name: product.name,
        item_category: product.collection || product.category || 'Attar',
        item_variant: currentSize || '12ml',
        price: Number(price || 0),
        quantity: 1
      }]
    });
  }

  updateSelectionUI();
};

window.updateItemQuantity = function(productId, size, delta) {
  const targetSize = size || productSelectedSizes[productId] || '12ml';
  const existingIdx = window.selectionList.findIndex(item => item.id === productId && item.size === targetSize);
  if (existingIdx !== -1) {
    window.updateCartItemQty(existingIdx, delta);
  } else if (delta > 0) {
    window.toggleSelection(productId);
  }
};

window.updateCartItemQty = function(index, delta) {
  if (index < 0 || index >= window.selectionList.length) return;
  const item = window.selectionList[index];
  const nextQty = (Number(item.qty) || 1) + delta;
  if (nextQty <= 0) {
    window.removeFromSelection(index);
  } else {
    item.qty = nextQty;
    updateSelectionUI();
  }
};

window.removeFromSelection = function(index) {
  if (index >= 0 && index < window.selectionList.length) {
    const item = window.selectionList[index];
    window.selectionList.splice(index, 1);
    window.SocialCheckout.showToast(`Removed "${item.name}" from your selection.`, "info");
    trackEvent('remove_from_cart', {
      item_id: item.id,
      item_name: item.name,
      item_size: item.size
    });
    updateSelectionUI();
  }
};

window.clearSelection = function() {
  window.selectionList = [];
  window.SocialCheckout.showToast("Your scent selection list has been cleared.", "info");
  updateSelectionUI();
};

window.openSelectionDrawer = function() {
  const overlay = document.getElementById("selection-drawer-overlay");
  if (overlay) overlay.classList.add("open");
  if (typeof document !== 'undefined' && document.body) {
    document.body.style.overflow = "hidden";
  }
  trackEvent('view_cart', {
    item_count: window.selectionList.length,
    total_value: window.selectionList.reduce((acc, i) => acc + (i.price || 0), 0),
    currency: 'INR'
  });
};

window.closeSelectionDrawer = function() {
  const overlay = document.getElementById("selection-drawer-overlay");
  if (overlay) overlay.classList.remove("open");
  if (typeof document !== 'undefined' && document.body) {
    document.body.style.overflow = "";
  }
};

function updateSelectionUI() {
  const currency = (window.NURAAN_CONFIG && window.NURAAN_CONFIG.currencySymbol) || "₹";
  
  // Calculate dynamic volume tiers & cross-set bundling
  const summary = (window.SocialCheckout && window.SocialCheckout.calculateCartSummary) 
    ? window.SocialCheckout.calculateCartSummary(window.selectionList) 
    : { grossSubtotal: 0, finalPayable: 0, totalDiscount: 0, n12: 0, nSets: 0, totalItemsQty: window.selectionList.length, totalFreeVials: 0 };
  const count = summary.totalItemsQty !== undefined ? summary.totalItemsQty : window.selectionList.length;

  // 1. Update Card buttons & Quantity Steppers (Desktop Full & Mobile Compact)
  (window.NURAAN_CATALOG || []).forEach(product => {
    const btn = document.getElementById(`btn-sel-${product.id}`);
    const desktopWrap = document.getElementById(`desktop-qty-wrap-${product.id}`);
    const desktopVal = document.getElementById(`desktop-qty-val-${product.id}`);
    const compactBtn = document.getElementById(`btn-sel-compact-${product.id}`);
    const compactWrap = document.getElementById(`compact-qty-wrap-${product.id}`);
    const compactVal = document.getElementById(`compact-qty-val-${product.id}`);

    const currentSize = productSelectedSizes[product.id] || '12ml';
    const cartItem = window.selectionList.find(item => item.id === product.id && item.size === currentSize);
    const qty = cartItem ? (Number(cartItem.qty) || 1) : 0;
    const isSelected = qty > 0;

    if (btn && desktopWrap) {
      btn.style.display = isSelected ? "none" : "flex";
      desktopWrap.style.display = isSelected ? "flex" : "none";
      if (desktopVal) desktopVal.textContent = `${qty} in Cart`;
    } else if (btn) {
      if (isSelected) {
        btn.classList.add("added");
        btn.innerHTML = `<span class="selection-icon">✓</span><span class="selection-label">In Cart (${qty}) • Remove</span>`;
      } else {
        btn.classList.remove("added");
        btn.innerHTML = `<span class="selection-icon">+</span><span class="selection-label">Add to Cart</span>`;
      }
    }

    if (compactBtn && compactWrap) {
      compactBtn.style.display = isSelected ? "none" : "inline-flex";
      compactWrap.style.display = isSelected ? "inline-flex" : "none";
      if (compactVal) compactVal.textContent = String(qty || 1);
    } else if (compactBtn) {
      if (isSelected) {
        compactBtn.classList.add("added");
        compactBtn.innerHTML = `<span class="selection-icon">✓</span><span class="selection-label">In Cart (${qty})</span>`;
      } else {
        compactBtn.classList.remove("added");
        compactBtn.innerHTML = `<span class="selection-icon">+</span><span class="selection-label">Add to Cart</span>`;
      }
    }
  });

  // 1B. Update Active Notes Modal Button & Stepper (skip when inspecting from Custom Box)
  const modalSelBtn = document.getElementById("modal-sel-btn");
  const modalQtyWrap = document.getElementById("modal-qty-stepper-wrap");
  if (modalSelBtn && window.currentModalProductId && !window._notesModalFromCustomBox) {
    const modalSize = productSelectedSizes[window.currentModalProductId] || '12ml';
    const modalCartItem = window.selectionList.find(item => item.id === window.currentModalProductId && item.size === modalSize);
    const modalQty = modalCartItem ? (Number(modalCartItem.qty) || 1) : 0;
    if (modalQty > 0 && modalQtyWrap) {
      modalSelBtn.style.display = "none";
      modalQtyWrap.style.display = "flex";
      modalQtyWrap.innerHTML = `
        <div class="qty-stepper-control modal-qty-stepper" style="width: 100%; justify-content: space-between;">
          <button type="button" class="qty-step-btn" onclick="window.updateItemQuantity('${window.currentModalProductId}', '${modalSize}', -1)" aria-label="Decrease quantity">−</button>
          <span class="qty-step-val">${modalQty} × ${modalSize} in Cart</span>
          <button type="button" class="qty-step-btn" onclick="window.updateItemQuantity('${window.currentModalProductId}', '${modalSize}', 1)" aria-label="Increase quantity">+</button>
        </div>
      `;
    } else {
      modalSelBtn.style.display = "flex";
      if (modalQtyWrap) modalQtyWrap.style.display = "none";
      modalSelBtn.classList.remove("added");
      modalSelBtn.innerHTML = `<span class="selection-icon">+</span><span class="selection-label">Add to Cart</span>`;
    }
  }

  // 2. Update Header Count Badge
  const headerBadge = document.getElementById("header-selection-badge");
  if (headerBadge) {
    headerBadge.textContent = count;
    headerBadge.style.display = count > 0 ? "inline-flex" : "none";
  }

  // 3. Update Floating Pill
  const pill = document.getElementById("floating-selection-pill");
  if (pill) {
    if (count > 0) {
      pill.classList.add("active");
      const pillCount = document.getElementById("pill-selection-count");
      if (pillCount) pillCount.textContent = count;
      const pillTotal = document.getElementById("pill-selection-total");
      if (pillTotal) pillTotal.textContent = `${currency}${summary.finalPayable.toLocaleString('en-IN')}`;
    } else {
      pill.classList.remove("active");
    }
  }

  // 3B. Update Floating Mobile Dock Badge
  const dockBadge = document.getElementById("dock-selection-badge");
  if (dockBadge) {
    dockBadge.textContent = count;
  }

  // 4. Update Wardrobe Progress (12ml bottles gamification)
  const wardrobeCard = document.getElementById("drawer-wardrobe-progress");
  if (wardrobeCard) {
    if (summary.n12 > 0) {
      wardrobeCard.style.display = "block";
      const countEl = document.getElementById("drawer-wardrobe-count");
      if (countEl) countEl.textContent = `${summary.n12} of 6 Added`;
      const barEl = document.getElementById("drawer-wardrobe-bar");
      if (barEl) barEl.style.width = `${Math.min(100, Math.round((summary.n12 / 6) * 100))}%`;
      const msgEl = document.getElementById("drawer-wardrobe-msg");
      if (msgEl) {
        let msg = "";
        if (summary.n12 === 1) msg = "Add 2 more bottles to unlock 10% OFF your entire cart!";
        else if (summary.n12 === 2) msg = "Add 1 more bottle to unlock 10% OFF your entire cart!";
        else if (summary.n12 === 3) msg = "10% OFF Unlocked! Add 1 more to reach 15% OFF!";
        else if (summary.n12 === 4) msg = "15% OFF Unlocked! Add 1 more to get 20% OFF!";
        else if (summary.n12 === 5) msg = "20% OFF Unlocked! Just 1 more bottle for the Full Wardrobe 25% OFF!";
        else msg = "CONNOISSEUR TIER UNLOCKED: 25% OFF Full 6+ Bottle Wardrobe!";
        msgEl.innerHTML = `<span>${msg}</span>`;
      }
    } else {
      wardrobeCard.style.display = "none";
    }
  }

  // 5. Update Universal Gift Set Progress
  const giftCard = document.getElementById("drawer-giftset-progress");
  if (giftCard) {
    if (summary.nSets > 0) {
      giftCard.style.display = "block";
      const badgeEl = document.getElementById("drawer-giftset-badge");
      if (badgeEl) badgeEl.textContent = `${summary.nSets} of 4 Sets Added`;
      const msgEl = document.getElementById("drawer-giftset-msg");
      if (msgEl) {
        let msg = "";
        if (summary.nSets === 1) msg = "<strong>Mix & Match Deal:</strong> Add any 2nd Gift Set below to get 30% OFF the 2nd box (2 Sets for ₹1,699)!";
        else if (summary.nSets === 2) msg = "<strong>Tier Unlocked:</strong> 2 Sets @ ₹1,699! Add 2 more sets to unlock <strong>BUY 3, GET 1 FREE (4 sets for ₹2,999)</strong>!";
        else if (summary.nSets === 3) msg = "<strong>Special Privilege:</strong> Add 1 more Gift Set for just ₹301 more to unlock <strong>BUY 3, GET 1 FREE @ ₹2,999</strong>!";
        else msg = `<strong>COMPLETE 4-SET COLLECTION UNLOCKED!</strong> You are getting ${summary.nSets} luxury coffrets at maximum bundle savings!`;

        const availableSets = [
          { id: 'combo-french', label: 'French Set' },
          { id: 'combo-arabic', label: 'Arabic Set' },
          { id: 'combo-women', label: "Women's Set" },
          { id: 'combo-oud', label: 'Oud Set' }
        ];

        const chips = availableSets.map(s => {
          const countInCart = window.selectionList
            .filter(item => item.comboId === s.id)
            .reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
          return `<button type="button" class="btn-drawer-quick-set ${countInCart > 0 ? 'added' : ''}" onclick="window.addComboToSelection('${s.id}')">+ ${s.label} ${countInCart > 0 ? `(${countInCart})` : ''}</button>`;
        }).join('');

        msgEl.innerHTML = `
          <div style="margin-bottom: 8px;">${msg}</div>
          <div class="drawer-quick-sets-bar">
            <span class="quick-sets-label">✦ Quick Mix & Match Sets:</span>
            <div class="quick-sets-chips">${chips}</div>
          </div>
        `;
      }
    } else {
      giftCard.style.display = "none";
    }
  }

  // 5B. Update 1ml Discovery Pack Bundle Progress (Buy 3, Get 1 FREE)
  const pack1mlCard = document.getElementById("drawer-1ml-progress");
  if (pack1mlCard) {
    if (summary.n1ml > 0) {
      pack1mlCard.style.display = "block";
      const badgeEl = document.getElementById("drawer-1ml-badge");
      if (badgeEl) badgeEl.textContent = `${summary.n1ml} Pack${summary.n1ml > 1 ? 's' : ''} Added`;
      const msgEl = document.getElementById("drawer-1ml-msg");
      if (msgEl) {
        const rem = 4 - (summary.n1ml % 4);
        let msg = "";
        if (summary.n1ml >= 4 && summary.n1ml % 4 === 0) {
          msg = `<strong>BUY 3, GET 1 FREE UNLOCKED!</strong> ${summary.n1ml} × 1ml Discovery Packs for just <strong>${currency}${summary.payable1ml.toLocaleString('en-IN')}</strong> (Saved ${currency}${summary.disc1mlAmount})!`;
        } else if (summary.n1ml > 4) {
          msg = `<strong>Buy 3, Get 1 FREE Applied (-${currency}${summary.disc1mlAmount})!</strong> Add <strong>${rem} more</strong> 1ml Pack${rem > 1 ? 's' : ''} to unlock another FREE pack!`;
        } else {
          msg = `Add <strong>${rem} more 1ml Pack${rem > 1 ? 's' : ''}</strong> to unlock <strong>BUY 3, GET 1 FREE (4 Packs / 24 Scents @ ₹897)</strong>!`;
        }
        const quick1ml = [
          { id: 'combo-1ml-french', label: 'French 1ml' },
          { id: 'combo-1ml-arabic', label: 'Arabic 1ml' },
          { id: 'combo-1ml-women', label: "Women's 1ml" },
          { id: 'combo-1ml-oud', label: 'Oud 1ml' }
        ];
        const chips = quick1ml.map(p => {
          const c = window.selectionList
            .filter(item => item.comboId === p.id && item.is1mlPack)
            .reduce((s, item) => s + (Number(item.qty) || 1), 0);
          return `<button type="button" class="btn-drawer-quick-set ${c > 0 ? 'added' : ''}" onclick="window.add1mlPackToSelection('${p.id}')">+ ${p.label} ${c > 0 ? `(${c})` : ''}</button>`;
        }).join('');
        msgEl.innerHTML = `<div style="margin-bottom:8px;">${msg}</div><div class="drawer-quick-sets-bar"><span class="quick-sets-label">✦ Quick Add 1ml Packs (₹299):</span><div class="quick-sets-chips">${chips}</div></div>`;
      }
    } else {
      pack1mlCard.style.display = "none";
    }
  }

  // 6. Update Drawer Items
  const itemsContainer = document.getElementById("drawer-items-list");
  if (itemsContainer) {
    if (count === 0) {
      itemsContainer.innerHTML = `
        <div class="drawer-empty-state">
          <div style="margin: 0 auto 12px; display: flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 50%; background: rgba(197, 160, 89, 0.1); border: 1px solid var(--border-gold); color: var(--accent-gold);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
          </div>
          <h4 style="font-size: 1.1rem; margin-bottom: 6px; color: var(--color-text-main);">Your Cart is Empty</h4>
          <p style="color: var(--color-text-muted); font-size: 0.82rem; line-height: 1.5; max-width: 260px; margin: 0 auto;">
            Tap <strong>"+ Add to Cart"</strong> on any fragrance card to build your personalized multi-bottle order.
          </p>
        </div>
      `;
    } else {
      itemsContainer.innerHTML = window.selectionList.map((item, idx) => {
        const is1ml = Boolean(item.is1mlPack || (item.size && /1ml/i.test(item.size)));
        const isSet = !is1ml && Boolean(item.isGiftSet || item.isCombo || (item.size && item.size.toLowerCase().includes('set')));
        const formatLabel = is1ml ? '6 × 1ml Discovery Pack' : (isSet ? '6 × 3ml Precision Coffret' : (item.size === '12ml' ? '12ml Luxury Single' : '3ml Discovery Option'));
        const qty = Number(item.qty) || 1;
        const unitPrice = item.price || (is1ml ? 299 : (isSet ? 999 : 499));
        const lineTotal = unitPrice * qty;
        return `
          <div class="drawer-item-card">
            <div class="drawer-item-swatch" style="--item-color: ${item.bottleColor || '#C5A059'};"></div>
            <div class="drawer-item-info">
              <div class="drawer-item-name">${item.name}</div>
              <div class="drawer-item-format">${formatLabel} • ${item.collection || 'Nuraan'}</div>
              ${item.customNotes ? `<div style="font-size: 0.72rem; color: var(--accent-gold); margin-top: 3px; line-height: 1.35; padding: 4px 6px; background: rgba(197, 160, 89, 0.08); border-radius: 4px; border-left: 2px solid var(--accent-gold);">✦ <strong>Box:</strong> ${item.customNotes}</div>` : ''}
              <div class="drawer-item-price-qty-row">
                <div class="drawer-item-price">${currency}${lineTotal.toLocaleString('en-IN')}${qty > 1 ? ` <span class="drawer-unit-hint">(${currency}${unitPrice} × ${qty})</span>` : ''}</div>
                <div class="qty-stepper-control drawer-qty-stepper">
                  <button type="button" class="qty-step-btn" onclick="window.updateCartItemQty(${idx}, -1)" aria-label="Decrease quantity">−</button>
                  <span class="qty-step-val">${qty}</span>
                  <button type="button" class="qty-step-btn" onclick="window.updateCartItemQty(${idx}, 1)" aria-label="Increase quantity">+</button>
                </div>
              </div>
            </div>
            <button type="button" class="drawer-item-remove-btn" onclick="removeFromSelection(${idx})" aria-label="Remove item">✕</button>
          </div>
        `;
      }).join("");
    }
  }

  // 6B. Free 1ml Tester Vials Banner (Hidden: 1ml vials currently out of stock)
  const vialsBanner = document.getElementById("drawer-free-vials-banner");
  if (vialsBanner) {
    vialsBanner.style.display = "none";
  }

  // 6C. Clean Coupon Box & High-Contrast Value-Based Coupon Suggestion
  const promoBox = document.querySelector(".drawer-promo-box");
  if (promoBox) {
    promoBox.style.display = count > 0 ? "block" : "none";
  }

  const cfg = window.NURAAN_CONFIG || {};
  const w100Enabled = cfg.welcome100Enabled !== false;
  const w100Min = Number(cfg.welcome100MinOrder) || 799;
  const w100Disc = Number(cfg.welcome100Discount) || 100;
  const w100Code = cfg.welcome100Code || "WELCOME100";
  const suggestionEl = document.getElementById("drawer-coupon-suggestion");
  if (suggestionEl) {
    const redeemed = typeof window.hasWelcome100Flag === 'function' && window.hasWelcome100Flag('nuraan_welcome100_redeemed');
    const hasBundleDiscount = (summary.disc12Amount > 0 || summary.discSetsAmount > 0 || summary.disc1mlAmount > 0);
    const hasRepeatDiscount = (summary.repeatDiscountAmount > 0);
    const basePayable = summary.payable12ml + summary.payableSets + (summary.payable1ml || 0) + (summary.otherItems || []).reduce((s, o) => s + (Number(o.price) || 0) * (Number(o.qty) || 1), 0);

    suggestionEl.classList.remove("eligible", "applied");
    if (count === 0) {
      suggestionEl.style.display = "none";
    } else if (hasBundleDiscount) {
      const bundleSaved = (summary.disc12Amount || 0) + (summary.discSetsAmount || 0) + (summary.disc1mlAmount || 0);
      suggestionEl.style.display = "flex";
      suggestionEl.classList.add("applied");
      suggestionEl.innerHTML = `<span>✓ Best-value <strong>Bundle Savings</strong> applied (-${currency}${bundleSaved.toLocaleString('en-IN')})</span>`;
    } else if (hasRepeatDiscount) {
      suggestionEl.style.display = "flex";
      suggestionEl.classList.add("applied");
      suggestionEl.innerHTML = `<span>✓ Repeat Patron discount applied (-${currency}${summary.repeatDiscountAmount.toLocaleString('en-IN')})</span>`;
    } else if (window.appliedWelcome100 && summary.welcome100Amount > 0) {
      suggestionEl.style.display = "flex";
      suggestionEl.classList.add("applied");
      suggestionEl.innerHTML = `<span>✓ <strong>${w100Code}</strong> applied (-${currency}${w100Disc})</span><button type="button" class="btn-remove-coupon-link" onclick="window.toggleWelcome100Offer()">Remove</button>`;
    } else if (w100Enabled && !redeemed) {
      if (basePayable >= w100Min) {
        suggestionEl.style.display = "flex";
        suggestionEl.classList.add("eligible");
        suggestionEl.innerHTML = `<span>✦ Eligible for <strong>${currency}${w100Disc} Off</strong> • Code: <strong>${w100Code}</strong></span><button type="button" class="btn-copy-apply-coupon" onclick="window.copyAndApplyWelcome100()">Copy &amp; Apply</button>`;
      } else {
        const diff = w100Min - basePayable;
        suggestionEl.style.display = "flex";
        suggestionEl.innerHTML = `<span>✦ Add <strong>${currency}${diff.toLocaleString('en-IN')}</strong> more to unlock <strong>${w100Code}</strong> (${currency}${w100Disc} off ${currency}${w100Min}+)</span>`;
      }
    } else {
      suggestionEl.style.display = "flex";
      suggestionEl.innerHTML = `<span>✦ Returning patron? Enter your last <strong>NP-XXXX</strong> Order ID above for 15% off.</span>`;
    }
  }

  // 7. Update Drawer Totals
  const drawerSubtotal = document.getElementById("drawer-subtotal");
  if (drawerSubtotal) drawerSubtotal.textContent = `${currency}${summary.grossSubtotal.toLocaleString('en-IN')}`;

  const discountRow = document.getElementById("drawer-discount-row");
  const discountVal = document.getElementById("drawer-discount-val");
  if (discountRow && discountVal) {
    if (summary.totalDiscount > 0) {
      discountRow.style.display = "flex";
      discountVal.textContent = `-${currency}${summary.totalDiscount.toLocaleString('en-IN')}`;
    } else {
      discountRow.style.display = "none";
    }
  }

  const drawerTotal = document.getElementById("drawer-total-amount");
  if (drawerTotal) drawerTotal.textContent = `${currency}${summary.finalPayable.toLocaleString('en-IN')}`;

  const drawerRazorpayBtn = document.getElementById("drawer-razorpay-btn");
  if (drawerRazorpayBtn) drawerRazorpayBtn.disabled = count === 0;
  const drawerUpiBtn = document.getElementById("drawer-upi-btn");
  if (drawerUpiBtn) drawerUpiBtn.disabled = count === 0;
  const drawerWaBtn = document.getElementById("drawer-wa-btn");
  if (drawerWaBtn) drawerWaBtn.disabled = count === 0;
  const drawerIgBtn = document.getElementById("drawer-ig-btn");
  if (drawerIgBtn) drawerIgBtn.disabled = count === 0;

  // 8. Update Live Catalog Wardrobe Tracker & Modal Stepper
  if (typeof window.updateCatalogWardrobeTracker === 'function') {
    window.updateCatalogWardrobeTracker();
  }
}
window.updateSelectionUI = updateSelectionUI;

window.hasWelcome100Flag = function(name) {
  try {
    if (localStorage.getItem(name) === '1') return true;
  } catch (e) {}
  return document.cookie.split('; ').some(row => row.startsWith(name + '=1'));
};

window.setWelcome100Flag = function(name, days = 90) {
  try {
    localStorage.setItem(name, '1');
  } catch (e) {}
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${name}=1; max-age=${maxAge}; path=/; SameSite=Lax`;
};

window.markWelcome100Redeemed = function() {
  window.setWelcome100Flag('nuraan_welcome100_redeemed', 90);
  window.setWelcome100Flag('nuraan_welcome100_seen', 90);
};

window.toggleWelcome100Offer = function() {
  const cfg = window.NURAAN_CONFIG || {};
  const feedback = document.getElementById("drawer-promo-feedback");
  if (cfg.welcome100Enabled === false) {
    if (feedback) {
      feedback.textContent = "WELCOME100 is currently paused.";
      feedback.className = "drawer-promo-feedback error";
      feedback.style.display = "block";
    }
    return;
  }
  if (window.hasWelcome100Flag('nuraan_welcome100_redeemed')) {
    if (feedback) {
      feedback.textContent = "WELCOME100 is valid once per first-time customer.";
      feedback.className = "drawer-promo-feedback error";
      feedback.style.display = "block";
    }
    return;
  }
  if (window.appliedWelcome100) {
    window.appliedWelcome100 = false;
    if (feedback) feedback.style.display = "none";
    window.updateSelectionUI();
    return;
  }
  const summary = (window.SocialCheckout && window.SocialCheckout.calculateCartSummary)
    ? window.SocialCheckout.calculateCartSummary(window.selectionList)
    : { grossSubtotal: 0, disc12Amount: 0, discSetsAmount: 0, repeatDiscountAmount: 0, payable12ml: 0, payableSets: 0, otherItems: [] };
  const minOrder = Number(cfg.welcome100MinOrder) || 799;
  const basePayable = (summary.payable12ml || 0) + (summary.payableSets || 0);

  if (summary.disc12Amount > 0 || summary.discSetsAmount > 0 || summary.repeatDiscountAmount > 0) {
    if (feedback) {
      feedback.textContent = "WELCOME100 cannot be combined with bundle or Repeat Patron discounts.";
      feedback.className = "drawer-promo-feedback error";
      feedback.style.display = "block";
    }
    return;
  }
  if (basePayable < minOrder) {
    if (feedback) {
      feedback.textContent = `Add ₹${(minOrder - basePayable).toLocaleString('en-IN')} more (min order ₹${minOrder}) to apply WELCOME100.`;
      feedback.className = "drawer-promo-feedback error";
      feedback.style.display = "block";
    }
    return;
  }

  window.appliedWelcome100 = true;
  if (feedback) {
    feedback.innerHTML = `✓ <strong>WELCOME100 Applied!</strong> ₹${Number(cfg.welcome100Discount) || 100} off your first order.`;
    feedback.className = "drawer-promo-feedback success";
    feedback.style.display = "block";
  }
  window.updateSelectionUI();
};

window.applyRepeatOrderDiscount = function() {
  const input = document.getElementById("drawer-promo-input");
  const feedback = document.getElementById("drawer-promo-feedback");
  if (!input || !feedback) return;
  const raw = input.value.trim();
  if (!raw) {
    feedback.textContent = "Enter WELCOME100 (first order ₹799+) or your previous Order ID (e.g. NP-1001).";
    feedback.className = "drawer-promo-feedback error";
    feedback.style.display = "block";
    return;
  }

  const cfg = window.NURAAN_CONFIG || {};
  const w100Code = (cfg.welcome100Code || "WELCOME100").toUpperCase();
  if (raw.toUpperCase() === w100Code) {
    window.appliedRepeatDiscount = null;
    window.appliedWelcome100 = false;
    window.toggleWelcome100Offer();
    return;
  }

  const lookup = (window.NuraanSheetsSync && window.NuraanSheetsSync.lookupOrder) 
    ? window.NuraanSheetsSync.lookupOrder(raw) 
    : null;

  let pct = 15;
  let orderLabel = raw.toUpperCase();
  let prevAmount = 0;

  if (lookup) {
    prevAmount = lookup.orderAmount || 0;
    orderLabel = lookup.orderId;
    if (prevAmount >= 2999) pct = 25;
    else if (prevAmount >= 2499) pct = 20;
    else if (prevAmount >= 1699) pct = 15;
    else pct = 10;
  } else {
    const cleanDigits = raw.replace(/[^0-9]/g, '');
    if (raw.toUpperCase().startsWith('NP') || cleanDigits.length >= 3) {
      pct = 15; // default generous repeat patron discount
    } else {
      feedback.textContent = "Order ID not found. Please enter your valid Order ID from your receipt or WhatsApp dispatch.";
      feedback.className = "drawer-promo-feedback error";
      feedback.style.display = "block";
      return;
    }
  }

  window.appliedRepeatDiscount = {
    orderId: orderLabel,
    pct: pct,
    prevAmount: prevAmount
  };

  feedback.innerHTML = `✓ Verified Order #${orderLabel}${prevAmount ? ' (₹' + prevAmount.toLocaleString('en-IN') + ')' : ''}! <strong>${pct}% Repeat Customer Discount Applied!</strong>`;
  feedback.className = "drawer-promo-feedback success";
  feedback.style.display = "block";

  window.updateSelectionUI();
};

window.generateNextOrderId = function() {
  let maxNum = 1000;
  const pools = [
    (window.NuraanSheetsSync && window.NuraanSheetsSync.orders) || [],
    window.NURAAN_SAMPLE_ORDERS || []
  ];
  pools.forEach(list => {
    list.forEach(o => {
      const m = String(o && o.orderId || '').match(/^NP-(\d+)$/i);
      if (m) {
        const n = parseInt(m[1], 10);
        if (!isNaN(n) && n > maxNum) maxNum = n;
      }
    });
  });
  try {
    const localMax = parseInt(localStorage.getItem('nuraan_last_order_num') || '0', 10);
    if (!isNaN(localMax) && localMax > maxNum) maxNum = localMax;
  } catch (e) {}
  const nextNum = maxNum + 1;
  try { localStorage.setItem('nuraan_last_order_num', String(nextNum)); } catch (e) {}
  return 'NP-' + String(nextNum);
};

window.triggerSelectionWhatsApp = function() {
  const summary = (window.SocialCheckout && window.SocialCheckout.calculateCartSummary) 
    ? window.SocialCheckout.calculateCartSummary(window.selectionList) 
    : { finalPayable: 0 };
  const shipping = typeof window.getValidatedInlineShipping === 'function'
    ? window.getValidatedInlineShipping(false)
    : null;
  const orderId = window.generateNextOrderId();
  const meta = shipping ? { shipping, orderId } : { orderId };
  trackEvent('begin_checkout', {
    currency: 'INR',
    value: Number(summary.finalPayable || 0),
    payment_type: 'WhatsApp',
    transaction_id: orderId,
    items: buildGa4Items(window.selectionList)
  });
  if (typeof window.logOrderToGoogleSheet === 'function' && shipping && shipping.name) {
    window.logOrderToGoogleSheet('WhatsApp', summary, shipping, orderId);
  }
  window.SocialCheckout.orderSelectionListOnWhatsApp(window.selectionList, summary.finalPayable, meta);
};

window.triggerSelectionInstagram = function() {
  const summary = (window.SocialCheckout && window.SocialCheckout.calculateCartSummary) 
    ? window.SocialCheckout.calculateCartSummary(window.selectionList) 
    : { finalPayable: 0 };
  const shipping = typeof window.getValidatedInlineShipping === 'function'
    ? window.getValidatedInlineShipping(false)
    : null;
  const orderId = window.generateNextOrderId();
  trackEvent('begin_checkout', {
    currency: 'INR',
    value: Number(summary.finalPayable || 0),
    payment_type: 'Instagram',
    transaction_id: orderId,
    items: buildGa4Items(window.selectionList)
  });
  if (typeof window.logOrderToGoogleSheet === 'function' && shipping && shipping.name) {
    window.logOrderToGoogleSheet('Instagram', summary, shipping, orderId);
  }
  window.SocialCheckout.inquireSelectionListOnInstagram(window.selectionList, summary.finalPayable, shipping);
};

// ==============================================================================
// 15. CONSIGNMENT & SHIPMENT TRACKING CONCIERGE SYSTEM
// ==============================================================================
window.openTrackingModal = function(orderId) {
  const modal = document.getElementById("tracking-modal");
  if (!modal) return;
  modal.classList.add("active");
  document.body.style.overflow = "hidden";

  const input = document.getElementById("tracking-search-input");
  if (orderId && input) {
    input.value = orderId;
    window.executeOrderSearch();
  } else if (input) {
    setTimeout(() => input.focus(), 150);
  }
};

window.closeTrackingModal = function() {
  const modal = document.getElementById("tracking-modal");
  if (!modal) return;
  modal.classList.remove("active");
  document.body.style.overflow = "";
};

window.quickFillTrack = function(orderId) {
  const input = document.getElementById("tracking-search-input");
  if (input) {
    input.value = orderId;
    window.executeOrderSearch();
  }
};

window.executeOrderSearch = function() {
  const input = document.getElementById("tracking-search-input");
  if (!input) return;
  const query = input.value.trim();
  if (!query) return;

  const resultBox = document.getElementById("tracking-result-box");
  const errorBox = document.getElementById("tracking-error-box");
  if (!resultBox || !errorBox) return;

  const order = window.NuraanSheetsSync ? window.NuraanSheetsSync.lookupOrder(query) : null;

  if (order) {
    errorBox.style.display = "none";
    renderTrackingResult(order);
    resultBox.style.display = "block";
  } else {
    resultBox.style.display = "none";
    const errMsg = document.getElementById("tracking-error-message");
    if (errMsg) {
      errMsg.textContent = `Order "${query}" was not found in our live dispatch log. If you placed this order recently via WhatsApp, please allow up to 2-4 hours for your AWB to sync.`;
    }
    errorBox.style.display = "block";
  }
};

function renderTrackingResult(order) {
  const container = document.getElementById("tracking-result-box");
  if (!container) return;

  const step = order.activeStep || 1;
  const hasCourierUrl = order.trackingUrl && order.trackingUrl.startsWith("http");
  const courierButton = hasCourierUrl ? `
    <a href="${order.trackingUrl}" target="_blank" rel="noopener noreferrer" class="btn-primary-brass tracking-courier-btn">
      <span>Track Live on ${order.courier} Website</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
    </a>
  ` : '';

  const waInquiryUrl = `https://wa.me/${(window.NURAAN_CONFIG && window.NURAAN_CONFIG.whatsappNumber) || '918591059608'}?text=${encodeURIComponent(`Hello Nuraan Perfumes, I am inquiring about tracking for my order #${order.orderId}.`)}`;

  container.innerHTML = `
    <div class="tracking-card-header">
      <div class="tracking-id-group">
        <span class="tracking-kicker">CONSIGNMENT IDENTIFIER</span>
        <h3 class="tracking-order-id">${order.orderId}</h3>
        <span class="tracking-recipient">Recipient: ${order.maskedName} (${order.city || 'India'})</span>
      </div>
      <div class="tracking-status-badge status-${order.displayStatus.toLowerCase().replace(/[^a-z]/g, '')}">
        <span class="status-pulse-dot"></span>
        <span>${order.displayStatus}</span>
      </div>
    </div>

    <!-- Stepper Progression Bar -->
    <div class="tracking-stepper">
      <div class="stepper-step ${step >= 1 ? 'completed' : ''} ${step === 1 ? 'current' : ''}">
        <div class="step-circle">${step > 1 ? '✓' : '1'}</div>
        <span class="step-label">Order Confirmed</span>
      </div>
      <div class="stepper-line ${step >= 2 ? 'filled' : ''}"></div>
      <div class="stepper-step ${step >= 2 ? 'completed' : ''} ${step === 2 ? 'current' : ''}">
        <div class="step-circle">${step > 2 ? '✓' : '2'}</div>
        <span class="step-label">Handcrafted & Bottled</span>
      </div>
      <div class="stepper-line ${step >= 3 ? 'filled' : ''}"></div>
      <div class="stepper-step ${step >= 3 ? 'completed' : ''} ${step === 3 ? 'current' : ''}">
        <div class="step-circle">${step > 3 ? '✓' : '3'}</div>
        <span class="step-label">In Transit</span>
      </div>
      <div class="stepper-line ${step >= 4 ? 'filled' : ''}"></div>
      <div class="stepper-step ${step >= 4 ? 'completed current' : ''}">
        <div class="step-circle">${step === 4 ? '✓' : '4'}</div>
        <span class="step-label">Delivered</span>
      </div>
    </div>

    <!-- Consignment Logistics Summary Grid -->
    <div class="tracking-details-grid">
      <div class="tracking-detail-item">
        <span class="td-label">Logistics Partner</span>
        <span class="td-value">${order.courier || 'Express Air'}</span>
      </div>
      <div class="tracking-detail-item">
        <span class="td-label">Consignment AWB</span>
        <span class="td-value font-mono">${order.awb || 'Pending AWB'}</span>
      </div>
      <div class="tracking-detail-item">
        <span class="td-label">Fragrance Selection</span>
        <span class="td-value">${order.items || 'Pure Attar Coffret'}</span>
      </div>
      <div class="tracking-detail-item">
        <span class="td-label">Expected Arrival</span>
        <span class="td-value text-gold">${order.eta || '2–3 Business Days'}</span>
      </div>
    </div>

    <!-- Dual Action Controls -->
    <div class="tracking-card-actions">
      ${courierButton}
      <a href="${waInquiryUrl}" target="_blank" rel="noopener noreferrer" class="btn-order-wa tracking-wa-btn">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
        <span>Direct WhatsApp Concierge Inquiries</span>
      </a>
    </div>
  `;
}

window.inquireMissingOrderWhatsApp = function() {
  const input = document.getElementById("tracking-search-input");
  const query = (input && input.value.trim()) || "Unknown";
  const num = (window.NURAAN_CONFIG && window.NURAAN_CONFIG.whatsappNumber) || '918591059608';
  window.open(`https://wa.me/${num}?text=${encodeURIComponent(`Hello Nuraan Perfumes, I would like to check the tracking status for my order #${query}.`)}`, '_blank');
};

function initTrackingDeepLink() {
  const hash = window.location.hash || '';
  const search = window.location.search || '';

  let orderId = '';
  if (hash.startsWith('#track')) {
    const hashParams = new URLSearchParams(hash.replace('#track', '').replace(/^\?/, ''));
    orderId = hashParams.get('id') || hashParams.get('order') || '';
    window.openTrackingModal(orderId);
  } else if (search) {
    const urlParams = new URLSearchParams(search);
    orderId = urlParams.get('order') || urlParams.get('track') || urlParams.get('id') || '';
    if (orderId) {
      window.openTrackingModal(orderId);
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initTrackingDeepLink();
  if (
    window.location.hash === '#quiz' ||
    window.location.hash === '#scent-finder' ||
    new URLSearchParams(window.location.search).get('quiz') === '1'
  ) {
    window.openScentFinderModal();
  }
});

// ==============================================================================
// 14. MULTI-SELECT SIGNATURE SCENT FINDER & FAQ ACCORDION CONTROLLERS
// ==============================================================================
const siteQuizState = {
  step1: [],
  step2: [],
  step3: 'long',
  sweat: 'moderate',
  skin: 'balanced'
};

window.openScentFinderModal = function() {
  const modal = document.getElementById('scent-finder-modal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    goToSiteQuizStep(1);
  }
};

window.closeScentFinderModal = function() {
  const modal = document.getElementById('scent-finder-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
};

window.toggleSiteQuizOption = function(elem, step, val) {
  elem.classList.toggle('selected');
  const arr = (step === 1) ? siteQuizState.step1 : siteQuizState.step2;
  const idx = arr.indexOf(val);
  if (idx > -1) {
    arr.splice(idx, 1);
  } else {
    arr.push(val);
  }
};

window.selectSiteQuizSingle = function(elem, step, val) {
  elem.closest('.quiz-options-grid').querySelectorAll('.quiz-option-btn').forEach(b => b.classList.remove('selected'));
  elem.classList.add('selected');
  siteQuizState.step3 = val;
};

window.selectSiteQuizSweat = function(elem, val) {
  elem.closest('.quiz-options-grid').querySelectorAll('.quiz-option-btn').forEach(b => b.classList.remove('selected'));
  elem.classList.add('selected');
  siteQuizState.sweat = val;
};

window.selectSiteQuizSkin = function(elem, val) {
  elem.closest('.quiz-options-grid').querySelectorAll('.quiz-option-btn').forEach(b => b.classList.remove('selected'));
  elem.classList.add('selected');
  siteQuizState.skin = val;
};

window.goToSiteQuizStep = function(stepNum) {
  if (stepNum === 2 && (!siteQuizState.step1 || siteQuizState.step1.length === 0)) {
    if (typeof window.showToast === 'function') {
      window.showToast('Please select at least 1 option to continue.', 'error');
    }
    return;
  }
  if (stepNum === 3 && (!siteQuizState.step2 || siteQuizState.step2.length === 0)) {
    if (typeof window.showToast === 'function') {
      window.showToast('Please select at least 1 occasion to continue.', 'error');
    }
    return;
  }
  document.querySelectorAll('#scent-finder-modal .quiz-step-pane').forEach(p => p.style.display = 'none');
  const res = document.getElementById('siteQuizResult');
  if (res) res.classList.remove('active');
  const pane = document.getElementById(`siteQuizStep${stepNum}`);
  if (pane) pane.style.display = 'block';
  const pct = (stepNum / 3) * 100;
  const bar = document.getElementById('siteQuizProgress');
  if (bar) bar.style.width = `${pct}%`;
};

window.jumpToBudgetScents = function(cat) {
  const targetCat = cat || 'all';
  const btn = document.querySelector(`[data-category="${targetCat}"]`);
  if (btn) btn.click();
  const grid = document.getElementById('fragrance-grid');
  if (grid) {
    grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

window.showSiteQuizResult = function() {
  document.querySelectorAll('#scent-finder-modal .quiz-step-pane').forEach(p => p.style.display = 'none');
  const res = document.getElementById('siteQuizResult');
  if (res) res.classList.add('active');

  const chipsContainer = document.getElementById('siteResultChipsList');
  const chips = [];

  if (siteQuizState.step2.includes('office')) chips.push('✦ Daily Office Wear');
  if (siteQuizState.step2.includes('dates')) chips.push('✦ Evening Dates');
  if (siteQuizState.step2.includes('weddings')) chips.push('✦ Weddings & Celebrations');
  if (siteQuizState.step2.includes('prayer')) chips.push('✦ Meditation & Reflection');

  if (siteQuizState.step1.includes('sweet')) chips.push('✦ Sweet & Warm');
  if (siteQuizState.step1.includes('fresh')) chips.push('✦ Fresh & Crisp');
  if (siteQuizState.step1.includes('smoky')) chips.push('✦ Smoky Birch Wood');
  if (siteQuizState.step1.includes('royal')) chips.push('✦ Royal Assam Oud');

  if (siteQuizState.sweat === 'heavy') chips.push('🔥 Heavy Sweat / Hot Outdoors');
  else if (siteQuizState.sweat === 'ac') chips.push('❄️ Mostly AC / Indoors');
  else chips.push('✦ Mixed Day');

  if (siteQuizState.skin === 'dry') chips.push('💧 Dry Skin');
  else if (siteQuizState.skin === 'oily') chips.push('✦ Oily Skin');
  else chips.push('✦ Balanced Skin');

  if (chipsContainer) {
    chipsContainer.innerHTML = chips.map(c => `<span class="result-chip">${c}</span>`).join('');
  }

  // Populate Recommendations Grid (Body-Chemistry & Sweating Scored)
  const recsGrid = document.getElementById('siteRecommendationsGrid');
  if (recsGrid) {
    const isRoyal = siteQuizState.step1.includes('royal');
    const isSmoky = siteQuizState.step1.includes('smoky');
    const isFresh = siteQuizState.step1.includes('fresh');
    const isHeavySweat = siteQuizState.sweat === 'heavy';
    const isDrySkin = siteQuizState.skin === 'dry';

    const cfg = window.NURAAN_CONFIG || {};
    const isOffer = Boolean(cfg.introductoryOfferEnabled);
    const catalog = window.NURAAN_CATALOG || [];
    const combos = window.NURAAN_COMBOS || [];
    const getProdMrp = (id, fallback) => {
      const p = catalog.find(x => x.id === id);
      return (p && p.originalMrp) ? p.originalMrp : fallback;
    };
    const getComboMrp = (id, fallback) => {
      const c = combos.find(x => x.id === id);
      return (c && c.mrp) ? c.mrp : fallback;
    };

    // Prioritize high sweat-resilience base-heavy scents when user sweats heavily or has dry skin
    const topBottle = isHeavySweat
      ? (isRoyal || !isSmoky
          ? { id: 'surkh-oud', name: 'Surkh Oud', price: isOffer ? (cfg.offerPrice12mlReserve || 599) : 699, mrp: getProdMrp('surkh-oud', 3500), desc: '🔥 18–24h+ Beast Mode. Aged Assam oud & spiced rose built to survive Indian heat & heavy sweat.' }
          : { id: 'safwan-oud', name: 'Safwan Oud', price: isOffer ? (cfg.offerPrice12mlReserve || 599) : 699, mrp: getProdMrp('safwan-oud', 3200), desc: '🔥 18–24h+ Beast Mode. Rich Arabian tobacco & honeyed agarwood that locks onto hot skin.' })
      : (isRoyal
          ? { id: 'surkh-oud', name: 'Surkh Oud', price: isOffer ? (cfg.offerPrice12mlReserve || 599) : 699, mrp: getProdMrp('surkh-oud', 3500), desc: '🔥 18–24h+ Beast Mode. Aged Assam agarwood & spiced Taif rose. Pure opulent projection.' }
          : isSmoky
          ? { id: 'monarch', name: 'Monarch', price: isOffer ? (cfg.offerPrice12mlClassic || 399) : 499, mrp: getProdMrp('monarch', 32000), desc: '✦ 12–16h All-Day. Fruity pineapple, birch smoke & royal musk. Confident sillage.' }
          : { id: 'garnet-540', name: 'Garnet 540', price: isOffer ? (cfg.offerPrice12mlClassic || 399) : 499, mrp: getProdMrp('garnet-540', 28000), desc: '✦ 12–16h All-Day. Sweet saffron, amber crystals & cedar warmth that gets compliments everywhere.' });

    const secondBottle = isHeavySweat
      ? { id: 'amir-majlis', name: 'Amir Majlis', price: isOffer ? (cfg.offerPrice12mlReserve || 599) : 699, mrp: getProdMrp('amir-majlis', 3400), desc: '🔥 18–24h+ Beast Mode. Resinous bakhoor & saffron that projects even in humid outdoors.' }
      : isDrySkin
      ? { id: 'bayan', name: 'Bayan', price: isOffer ? (cfg.offerPrice12mlReserve || 599) : 699, mrp: getProdMrp('bayan', 3200), desc: '🔥 18–24h+ Beast Mode. Honeyed amber & sandalwood—deep base oils that cling longer to dry skin.' }
      : (isFresh
          ? { id: 'regent', name: 'Regent', price: isOffer ? (cfg.offerPrice12mlClassic || 399) : 499, mrp: getProdMrp('regent', 8500), desc: '🌿 8–12h Fresh & Crisp. Italian orange blossom, black pepper & sandalwood for AC/office.' }
          : { id: 'cedar', name: 'Cedar', price: isOffer ? (cfg.offerPrice12mlClassic || 399) : 499, mrp: getProdMrp('cedar', 16500), desc: '🌿 8–12h Fresh. Calm mountain cedarwood, spiced cypress & warm tonka.' });

    const giftBox = (isRoyal || isHeavySweat)
      ? { id: 'combo-oud', name: 'Oud Gift Set', price: isOffer ? (cfg.offerPriceCombos || 899) : 999, mrp: getComboMrp('combo-oud', 2499), desc: '6 × 3ml maximum-longevity ouds (Surkh Oud, Velvet Oud, Safwan Oud & 3 more).' }
      : { id: 'combo-french', name: 'French Gift Set', price: isOffer ? (cfg.offerPriceCombos || 899) : 999, mrp: getComboMrp('combo-french', 2499), desc: 'Includes Garnet 540, Regent, Monarch, Cedar, Victor & Rumo in a luxury coffret.' };

    const tipParts = [];
    if (isHeavySweat) {
      tipParts.push('<strong>Built for Heavy Heat &amp; Sweat:</strong> We prioritized heavy agarwood, resin &amp; musk bases that resist evaporation. <em>Pro Tip:</em> Dab a tiny touch on your shirt collar or cuff—fabric holds attar 24h+ even in peak sweat.');
    } else if (isDrySkin) {
      tipParts.push('<strong>Matched for Dry Skin:</strong> Dry skin absorbs oil faster. <em>Pro Tip:</em> Apply a drop of unscented moisturizer or Vaseline on pulse points before rolling—it doubles skin longevity.');
    } else {
      tipParts.push('<strong>Matched to Your Body Chemistry:</strong> Balanced projection for your daily climate. <em>Pro Tip:</em> Never rub wrists together after rolling—let the oil settle naturally.');
    }

    const isTopInCart = window.selectionList.some(item => item.id === topBottle.id);
    const isSecondInCart = window.selectionList.some(item => item.id === secondBottle.id);
    const isGiftBoxInCart = window.selectionList.some(item => item.comboId === giftBox.id);

    recsGrid.innerHTML = `
      <div class="quiz-longevity-tip-box">${tipParts.join(' ')}</div>
      <div class="rec-card primary">
        <div>
          <span class="rec-badge rec-badge-gold">✦ #1 TOP MATCH</span>
          <h4 class="rec-bottle-name">${topBottle.name}</h4>
          <p class="rec-bottle-desc">${topBottle.desc}</p>
        </div>
        <div>
          <div class="rec-price-row">
            <span class="rec-price">₹${topBottle.price}</span>
            ${topBottle.mrp > topBottle.price ? `<span class="rec-mrp">MRP ₹${topBottle.mrp.toLocaleString('en-IN')}</span>` : ''}
            <span style="font-size: 0.72rem; color: #059669; font-weight: 700;">12ml Roll-on</span>
          </div>
          <div class="rec-card-single-action" style="margin-top: 10px;">
            <button type="button" class="btn-rec-cart ${isTopInCart ? 'added' : ''}" style="width: 100%;" onclick="window.toggleRecCart('${topBottle.id}', 'single', this)">
              <span>${isTopInCart ? '✓ In Cart' : '+ Add to Cart'}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="rec-card">
        <div>
          <span class="rec-badge rec-badge-blue">✦ FRESH DAILY PAIR</span>
          <h4 class="rec-bottle-name">${secondBottle.name}</h4>
          <p class="rec-bottle-desc">${secondBottle.desc}</p>
        </div>
        <div>
          <div class="rec-price-row">
            <span class="rec-price">₹${secondBottle.price}</span>
            ${secondBottle.mrp > secondBottle.price ? `<span class="rec-mrp">MRP ₹${secondBottle.mrp.toLocaleString('en-IN')}</span>` : ''}
            <span style="font-size: 0.72rem; color: #059669; font-weight: 700;">12ml Roll-on</span>
          </div>
          <div class="rec-card-single-action" style="margin-top: 10px;">
            <button type="button" class="btn-rec-cart ${isSecondInCart ? 'added' : ''}" style="width: 100%;" onclick="window.toggleRecCart('${secondBottle.id}', 'single', this)">
              <span>${isSecondInCart ? '✓ In Cart' : '+ Add to Cart'}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="rec-card" style="background: #FFFDF9;">
        <div>
          <span class="rec-badge rec-badge-green">✦ BEST VALUE (6-PACK BOX)</span>
          <h4 class="rec-bottle-name">${giftBox.name}</h4>
          <p class="rec-bottle-desc">${giftBox.desc}</p>
        </div>
        <div>
          <div class="rec-price-row">
            <span class="rec-price">₹${giftBox.price}</span>
            ${giftBox.mrp > giftBox.price ? `<span class="rec-mrp">MRP ₹${giftBox.mrp.toLocaleString('en-IN')}</span>` : ''}
            <span style="font-size: 0.72rem; color: #059669; font-weight: 700;">6 × 3ml Box</span>
          </div>
          <div class="rec-card-single-action" style="margin-top: 10px;">
            <button type="button" class="btn-rec-cart ${isGiftBoxInCart ? 'added' : ''}" style="width: 100%;" onclick="window.toggleRecCart('${giftBox.id}', 'set', this)">
              <span>${isGiftBoxInCart ? '✓ In Cart' : '+ Add to Cart'}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Quiz -> WhatsApp Lead Capture Card (@phanik.ig) -->
      <div class="quiz-wa-capture-card" style="grid-column: 1 / -1; margin-top: 12px; padding: 14px; border-radius: 12px; background: #163028; color: #FAF7F2; border: 1px solid #C5A059;">
        <div style="font-size: 0.72rem; font-weight: 800; letter-spacing: 0.06em; color: #E8C984; text-transform: uppercase;">✦ Save Your Scent Match</div>
        <div style="font-size: 0.88rem; font-weight: 700; margin: 4px 0 8px;">Send my matched scents + ₹299 Discovery Pack link on WhatsApp</div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          <input type="text" id="quiz-lead-name" placeholder="Your Name" style="flex: 1 1 120px; padding: 8px 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.2); font-size: 0.8rem;" />
          <input type="tel" id="quiz-lead-wa" placeholder="10-digit WhatsApp No." style="flex: 1 1 150px; padding: 8px 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.2); font-size: 0.8rem;" />
          <button type="button" onclick="submitQuizWhatsappLead('${topBottle.name}', '${secondBottle.name}')" style="padding: 8px 14px; border-radius: 8px; background: #C5A059; color: #14171E; font-weight: 800; font-size: 0.78rem; border: none; cursor: pointer;">Send on WhatsApp →</button>
        </div>
        <div id="quiz-lead-status" style="font-size: 0.74rem; color: #A7F3D0; margin-top: 6px; display: none;"></div>
      </div>

      <!-- Bottom Quiz Recommendations Action Bar -->
      <div class="rec-footer-checkout-bar" style="grid-column: 1 / -1; margin-top: 18px; padding-top: 16px; border-top: 1px solid rgba(197, 160, 89, 0.3); display: flex; flex-direction: column; gap: 10px;">
        <button type="button" class="btn-primary-brass" onclick="closeScentFinderModal(); openSelectionDrawer();" style="width: 100%; padding: 14px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 8px;">
          <span>View Cart (<span id="rec-cart-count">${window.selectionList.length}</span> Items) & Proceed ➔</span>
        </button>
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0 4px;">
          <button type="button" onclick="goToSiteQuizStep(1)" style="background: none; border: none; color: var(--color-text-muted); font-size: 0.82rem; cursor: pointer; text-decoration: underline;">
            ↺ Retake Scent Quiz
          </button>
          <button type="button" onclick="closeScentFinderModal()" style="background: none; border: none; color: var(--color-text-muted); font-size: 0.82rem; cursor: pointer;">
            Continue Browsing ✕
          </button>
        </div>
      </div>
    `;
  }
};

window.resetSiteQuiz = function() {
  const res = document.getElementById('siteQuizResult');
  if (res) res.classList.remove('active');
  goToSiteQuizStep(1);
};

window.submitQuizWhatsappLead = function(topName, secondName) {
  const nameEl = document.getElementById('quiz-lead-name');
  const waEl = document.getElementById('quiz-lead-wa');
  const statusEl = document.getElementById('quiz-lead-status');
  const name = (nameEl && nameEl.value || '').trim();
  const phone = (waEl && waEl.value || '').replace(/\D/g, '');
  if (phone.length < 10) {
    if (window.SocialCheckout) window.SocialCheckout.showToast('Please enter a valid 10-digit WhatsApp number.', 'error');
    return;
  }
  const webhookUrl = window.NURAAN_CONFIG?.googleSheet?.orderWebhookUrl;
  if (webhookUrl) {
    fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'quiz_lead',
        customerName: name || 'Quiz Visitor',
        phone,
        matchedScents: `${topName}, ${secondName}`,
        date: new Date().toISOString().slice(0, 10)
      })
    }).catch(() => {});
  }
  if (statusEl) {
    statusEl.style.display = 'block';
    statusEl.textContent = `✓ Saved! Opening WhatsApp with your match (${topName} & ${secondName})...`;
  }
  const waNum = (window.NURAAN_CONFIG && window.NURAAN_CONFIG.whatsappNumber) || '918591059608';
  const msg = `Hi Nuraan Perfumes! My Body-Chemistry Quiz matched me with *${topName}* & *${secondName}*. Please send me the ₹299 Discovery Pack link! (${name || 'Guest'})`;
  window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
};

// FAQ Accordion Toggle
window.toggleFaq = function(header) {
  const item = header.closest('.faq-item');
  if (!item) return;
  const isActive = item.classList.contains('active');
  document.querySelectorAll('.faq-item').forEach(i => {
    i.classList.remove('active');
    const h = i.querySelector('.faq-header');
    if (h) h.setAttribute('aria-expanded', 'false');
  });
  if (!isActive) {
    item.classList.add('active');
    header.setAttribute('aria-expanded', 'true');
  }
};

/**
 * 1-Click Quick Add Bundle System
 * Adds curated gift sets directly to Cart with instant discount tiers and opens cart drawer
 */
window.quickAddBundle = function(qty) {
  const combos = window.NURAAN_COMBOS || [];
  if (qty === 2) {
    const french = combos.find(c => c.id === 'combo-french') || combos[0];
    const arabic = combos.find(c => c.id === 'combo-arabic') || combos[1];
    if (french && !window.selectionList.some(i => i.comboId === french.id || i.id === french.id)) {
      window.addComboToSelection(french.id);
    }
    if (arabic && !window.selectionList.some(i => i.comboId === arabic.id || i.id === arabic.id)) {
      window.addComboToSelection(arabic.id);
    }
    if (window.SocialCheckout && window.SocialCheckout.showToast) {
      window.SocialCheckout.showToast("✓ Added 2 Gift Sets to Cart with 30% OFF 2nd Box!", "success");
    }
    window.openSelectionDrawer();
  } else if (qty === 4) {
    combos.forEach(c => {
      if (!window.selectionList.some(i => i.comboId === c.id || i.id === c.id)) {
        window.addComboToSelection(c.id);
      }
    });
    if (window.SocialCheckout && window.SocialCheckout.showToast) {
      window.SocialCheckout.showToast("✓ Added Complete 4-Set Collection (Buy 3, Get 1 FREE)!", "success");
    }
    window.openSelectionDrawer();
  }
};

// Aliases for unified programmatic access
window.trackCustomerOrder = window.executeOrderSearch;
window.showToast = function(msg, type = "success") {
  if (window.SocialCheckout && window.SocialCheckout.showToast) {
    window.SocialCheckout.showToast(msg, type);
  }
};

window.switchModalImage = function(src, btn, targetIdx) {
  if (window._modalSlideInterval) {
    clearInterval(window._modalSlideInterval);
    window._modalSlideInterval = null;
  }
  const parent = btn ? btn.parentElement : null;
  const idx = typeof targetIdx === 'number'
    ? targetIdx
    : (parent && btn ? Array.from(parent.children).indexOf(btn) : 0);
  window._currentModalIdx = idx;

  const activeImg = document.getElementById("modal-active-display-img");
  if (activeImg) {
    activeImg.style.opacity = '0.35';
    const preloader = new Image();
    preloader.onload = () => {
      activeImg.src = src;
      activeImg.style.opacity = '1';
    };
    preloader.onerror = () => {
      activeImg.src = src;
      activeImg.style.opacity = '1';
    };
    preloader.src = src;
  }
  if (parent) {
    parent.querySelectorAll('.modal-thumb-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
};

window._pausedSliders = window._pausedSliders || { combo: {}, product: {} };

window.pauseCardSlider = function(type, id) {
  if (!window._pausedSliders) window._pausedSliders = { combo: {}, product: {} };
  if (!window._pausedSliders[type]) window._pausedSliders[type] = {};
  window._pausedSliders[type][id] = true;
  if (type === 'combo' && typeof window.pauseComboAutoplay === 'function') {
    window.pauseComboAutoplay(true);
  }
};

function getItemMediaList(item) {
  if (!item) return [];
  if (item.images && item.images.length) return item.images.filter(Boolean);
  return [item.image, item.image2].filter(Boolean);
}

window.selectProductSlide = function(productId, targetIdx) {
  window.pauseCardSlider('product', productId);
  const slider = document.getElementById(`photo-slider-${productId}`);
  if (!slider) return;
  const slides = slider.querySelectorAll('.product-photo-slide');
  if (!slides.length) return;
  const idx = ((targetIdx % slides.length) + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle('active', i === idx));

  const dotsWrap = document.getElementById(`product-dots-${productId}`);
  if (dotsWrap) {
    dotsWrap.querySelectorAll('.product-slide-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
  }
};

window.switchComboImage = function(comboId, src, btn, targetIdx) {
  window.pauseCardSlider('combo', comboId);
  const cardEl = document.getElementById(`combo-${comboId}`);
  if (!cardEl) return;

  const wrap = cardEl.querySelector('.combo-main-photo-wrap');
  if (wrap) {
    const slides = wrap.querySelectorAll('.combo-photo-slide');
    const parent = btn ? btn.parentElement : null;
    const idx = typeof targetIdx === 'number'
      ? targetIdx
      : (parent && btn ? Array.from(parent.children).indexOf(btn) : 0);

    if (slides.length > 0 && idx >= 0 && idx < slides.length) {
      slides.forEach((s, i) => s.classList.toggle('active', i === idx));
    } else {
      const activeImg = document.getElementById(`combo-img-${comboId}`);
      if (activeImg && src) activeImg.src = src;
    }
  }

  if (btn && btn.parentElement) {
    btn.parentElement.querySelectorAll('.combo-thumb-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
};

/**
 * Uncapped Auto-Slideshow for Curated Gift Sets (Combos) — Stops on user click
 */
window.initComboAutoSliders = function() {
  if (window._comboSliderInterval) {
    clearInterval(window._comboSliderInterval);
    window._comboSliderInterval = null;
  }
  const combos = window.NURAAN_COMBOS || [];
  const multiCombos = combos.filter(c => getItemMediaList(c).length > 1);
  if (!multiCombos.length) return;

  multiCombos.forEach(c => {
    const urls = getItemMediaList(c);
    urls.forEach(u => { const p = new Image(); p.src = u; });

    const cardEl = document.getElementById(`combo-${c.id}`);
    if (!cardEl) return;
    const wrap = cardEl.querySelector('.combo-main-photo-wrap');
    if (!wrap) return;

    const existingCount = wrap.querySelectorAll('.combo-photo-slide').length;
    if (existingCount < urls.length) {
      wrap.innerHTML = urls.map((u, idx) => `
        <div class="combo-photo-slide ${idx === 0 ? 'combo-slide-primary active' : 'combo-slide-secondary'}" data-slide-idx="${idx}">
          <img
            src="${u}"
            alt="${c.name} view ${idx + 1} by Nuraan Perfumes"
            class="combo-real-photo"
            id="${idx === 0 ? `combo-img-${c.id}` : `combo-img-${idx}-${c.id}`}"
            onclick="window.pauseCardSlider('combo', '${c.id}'); window.openItemLightbox('combo', '${c.id}', ${idx});"
            style="cursor: zoom-in;"
            title="Click to view full photo & swipe gallery"
            loading="lazy"
            decoding="async"
          />
        </div>
      `).join('');
    }
  });

  const comboStates = {};
  multiCombos.forEach(c => { comboStates[c.id] = 0; });

  window._comboSliderInterval = setInterval(() => {
    if (document.visibilityState === 'hidden') return;
    multiCombos.forEach(c => {
      if (window._pausedSliders && window._pausedSliders.combo && window._pausedSliders.combo[c.id]) return;
      const cardEl = document.getElementById(`combo-${c.id}`);
      if (!cardEl || cardEl.matches(':hover')) return;

      const wrap = cardEl.querySelector('.combo-main-photo-wrap');
      if (!wrap) return;
      const slides = wrap.querySelectorAll('.combo-photo-slide');
      if (slides.length < 2) return;

      comboStates[c.id] = (comboStates[c.id] + 1) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === comboStates[c.id]));

      const btns = cardEl.querySelectorAll('.combo-thumb-btn');
      if (btns.length) {
        btns.forEach((btn, idx) => btn.classList.toggle('active', idx === comboStates[c.id]));
      }
    });
  }, 2800);
};

/**
 * Uncapped Auto-Slideshow for Single Perfume Cards — Stops on user click
 */
window.initProductCardAutoSliders = function() {
  if (window._productCardSliderInterval) {
    clearInterval(window._productCardSliderInterval);
    window._productCardSliderInterval = null;
  }
  const catalog = window.NURAAN_CATALOG || [];
  const multiProducts = catalog.filter(p => getItemMediaList(p).length > 1);
  if (!multiProducts.length) return;

  multiProducts.forEach(p => {
    const urls = getItemMediaList(p);
    urls.forEach(u => { const pre = new Image(); pre.src = u; });

    const cardEl = document.getElementById(`card-${p.id}`);
    if (!cardEl) return;
    const slider = cardEl.querySelector('.product-photo-slider');
    if (!slider) return;

    const existingCount = slider.querySelectorAll('.product-photo-slide').length;
    if (existingCount < urls.length) {
      slider.innerHTML = urls.map((u, idx) => `
        <div class="product-photo-slide ${idx === 0 ? 'slide-primary active' : 'slide-secondary'}" data-slide-idx="${idx}">
          <img
            src="${u}"
            alt="${p.name} view ${idx + 1} by Nuraan Perfumes"
            class="real-product-photo"
            style="max-height: 220px; width: auto; object-fit: contain; border-radius: 6px; cursor: zoom-in;"
            onclick="event.stopPropagation(); window.pauseCardSlider('product', '${p.id}'); window.openItemLightbox('product', '${p.id}', ${idx});"
            title="Click to view full image & swipe gallery"
            loading="lazy"
            decoding="async"
          />
        </div>
      `).join('');

      let dotsWrap = document.getElementById(`product-dots-${p.id}`);
      if (!dotsWrap) {
        dotsWrap = document.createElement('div');
        dotsWrap.className = 'product-slide-dots';
        dotsWrap.id = `product-dots-${p.id}`;
        dotsWrap.onclick = (e) => e.stopPropagation();
        slider.parentNode.appendChild(dotsWrap);
      }
      dotsWrap.innerHTML = urls.map((_, idx) => `
        <button type="button" class="product-slide-dot ${idx === 0 ? 'active' : ''}" onclick="window.selectProductSlide('${p.id}', ${idx})" aria-label="View image ${idx + 1}"></button>
      `).join('');
    }
  });

  const cardStates = {};
  multiProducts.forEach(p => { cardStates[p.id] = 0; });

  window._productCardSliderInterval = setInterval(() => {
    if (document.visibilityState === 'hidden') return;
    multiProducts.forEach(p => {
      if (window._pausedSliders && window._pausedSliders.product && window._pausedSliders.product[p.id]) return;
      const cardEl = document.getElementById(`card-${p.id}`);
      if (!cardEl || cardEl.matches(':hover')) return;

      const slider = cardEl.querySelector('.product-photo-slider');
      if (!slider) return;
      const slides = slider.querySelectorAll('.product-photo-slide');
      if (slides.length < 2) return;

      cardStates[p.id] = (cardStates[p.id] + 1) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === cardStates[p.id]));

      const dotsWrap = document.getElementById(`product-dots-${p.id}`);
      if (dotsWrap) {
        dotsWrap.querySelectorAll('.product-slide-dot').forEach((d, i) => d.classList.toggle('active', i === cardStates[p.id]));
      }
    });
  }, 2800);
};

/**
 * Global High-Resolution Swipeable Lightbox (Full gallery navigation)
 */
window._lightboxState = { images: [], index: 0, title: "" };

window.openItemLightbox = function(type, id, startIdx) {
  const list = type === 'combo' ? (window.NURAAN_COMBOS || []) : (window.NURAAN_CATALOG || []);
  const item = list.find(x => x.id === id);
  if (!item) return;
  const urls = getItemMediaList(item);
  if (!urls.length) return;
  window.openLightbox(urls, item.name, startIdx || 0);
};

window.openLightbox = function(imgSrcOrList, caption, startIdx) {
  const images = Array.isArray(imgSrcOrList) ? imgSrcOrList.filter(Boolean) : [imgSrcOrList].filter(Boolean);
  if (!images.length) return;

  window._lightboxState = {
    images,
    index: Math.max(0, Math.min(startIdx || 0, images.length - 1)),
    title: caption || "Nuraan Perfumes"
  };

  const lightbox = document.getElementById("nuraan-lightbox");
  if (!lightbox) return;

  renderLightboxSlide();
  lightbox.style.display = "flex";
  document.body.style.overflow = "hidden";
};

function renderLightboxSlide() {
  const st = window._lightboxState;
  const lightboxImg = document.getElementById("lightbox-img");
  const captionEl = document.getElementById("lightbox-caption");
  const prevBtn = document.getElementById("lightbox-prev-btn");
  const nextBtn = document.getElementById("lightbox-next-btn");
  const dotsEl = document.getElementById("lightbox-dots");
  if (!lightboxImg || !st.images.length) return;

  lightboxImg.src = st.images[st.index];
  lightboxImg.alt = `${st.title} (${st.index + 1}/${st.images.length})`;

  const hasMulti = st.images.length > 1;
  if (captionEl) {
    captionEl.innerHTML = hasMulti
      ? `<div>${st.title}</div><div style="font-size: 0.8rem; letter-spacing: 0.08em; opacity: 0.75; margin-top: 4px; text-transform: uppercase;">Swipe or use arrows • ${st.index + 1} of ${st.images.length}</div>`
      : st.title;
  }
  if (prevBtn) prevBtn.style.display = hasMulti ? "flex" : "none";
  if (nextBtn) nextBtn.style.display = hasMulti ? "flex" : "none";
  if (dotsEl) {
    dotsEl.innerHTML = hasMulti
      ? st.images.map((_, i) => `<button type="button" class="lightbox-dot ${i === st.index ? 'active' : ''}" onclick="window.goToLightboxSlide(${i})" aria-label="Slide ${i + 1}"></button>`).join('')
      : '';
  }
}

window.stepLightbox = function(dir) {
  const st = window._lightboxState;
  if (!st.images || st.images.length <= 1) return;
  st.index = ((st.index + dir) % st.images.length + st.images.length) % st.images.length;
  renderLightboxSlide();
};

window.goToLightboxSlide = function(idx) {
  const st = window._lightboxState;
  if (!st.images || !st.images.length) return;
  st.index = Math.max(0, Math.min(idx, st.images.length - 1));
  renderLightboxSlide();
};

(function initLightboxInteractions() {
  let touchStartX = 0;
  let touchStartY = 0;
  let isSwiping = false;

  document.addEventListener("touchstart", (e) => {
    const lb = document.getElementById("nuraan-lightbox");
    if (lb && lb.style.display === "flex" && e.touches && e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      isSwiping = true;
    }
  }, { passive: true });

  document.addEventListener("touchend", (e) => {
    const lb = document.getElementById("nuraan-lightbox");
    if (lb && lb.style.display === "flex" && isSwiping && e.changedTouches && e.changedTouches.length === 1) {
      isSwiping = false;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) {
        window.stepLightbox(dx < 0 ? 1 : -1);
      }
    }
  }, { passive: true });

  let mouseStartX = 0;
  let isMouseDown = false;
  document.addEventListener("mousedown", (e) => {
    const lb = document.getElementById("nuraan-lightbox");
    if (lb && lb.style.display === "flex" && e.target && (e.target.id === "lightbox-img" || e.target.closest("#lightbox-media-wrap"))) {
      mouseStartX = e.clientX;
      isMouseDown = true;
    }
  });
  document.addEventListener("mouseup", (e) => {
    if (isMouseDown) {
      isMouseDown = false;
      const dx = e.clientX - mouseStartX;
      if (Math.abs(dx) > 40) {
        window.stepLightbox(dx < 0 ? 1 : -1);
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    const lb = document.getElementById("nuraan-lightbox");
    if (!lb || lb.style.display !== "flex") return;
    if (e.key === "ArrowLeft") window.stepLightbox(-1);
    else if (e.key === "ArrowRight") window.stepLightbox(1);
    else if (e.key === "Escape") window.closeLightbox();
  });
})();

window.closeLightbox = function(event) {
  if (event && event.stopPropagation) {
    event.stopPropagation();
  }
  const lightbox = document.getElementById("nuraan-lightbox");
  if (!lightbox) return;
  lightbox.style.display = "none";
  document.body.style.overflow = "";
};

window.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    const lightbox = document.getElementById("nuraan-lightbox");
    if (lightbox && lightbox.style.display !== 'none') {
      window.closeLightbox();
    }
  }
});

/**
 * Dynamic Offer Banner Initializer (Controlled via Google Sheets Control Panel)
 */
function initOfferBanner() {
  const container = document.getElementById("offer-banner-container");
  const img = document.getElementById("offer-banner-img");
  const link = document.getElementById("offer-banner-link");
  if (!container || !img || !link) return;

  const cfg = window.NURAAN_CONFIG || {};
  if (cfg.offerBannerEnabled && cfg.offerBannerImage) {
    img.src = cfg.offerBannerImage;
    if (cfg.offerBannerLink) {
      link.href = cfg.offerBannerLink;
    }
    container.style.display = "block";
  } else {
    container.style.display = "none";
  }
}
window.initOfferBanner = initOfferBanner;

/**
 * Recommendation Add to Cart Toggle (Keeps Quiz Modal open so user can add multiple items)
 */
window.toggleRecCart = function(id, type, btnEl) {
  if (type === 'set') {
    const existingIdx = window.selectionList.findIndex(item => item.comboId === id);
    if (existingIdx !== -1) {
      window.removeFromSelection(existingIdx);
      if (btnEl) {
        btnEl.classList.remove('added');
        btnEl.innerHTML = `<span>+ Add to Cart</span>`;
      }
    } else {
      window.addComboToSelection(id, false); // false = do not force-open cart drawer
      if (btnEl) {
        btnEl.classList.add('added');
        btnEl.innerHTML = `<span class="selection-icon">✓</span> <span>In Cart</span>`;
      }
    }
  } else {
    const existingIdx = window.selectionList.findIndex(item => item.id === id);
    if (existingIdx !== -1) {
      window.removeFromSelection(existingIdx);
      if (btnEl) {
        btnEl.classList.remove('added');
        btnEl.innerHTML = `<span>+ Add to Cart</span>`;
      }
    } else {
      window.toggleSelection(id);
      if (btnEl) {
        btnEl.classList.add('added');
        btnEl.innerHTML = `<span class="selection-icon">✓</span> <span>In Cart</span>`;
      }
    }
  }

  // Update real-time cart item count in quiz recommendations bottom bar
  const recCartCount = document.getElementById('rec-cart-count');
  if (recCartCount) {
    recCartCount.textContent = window.selectionList.length;
  }
};

/**
 * 1-Click Recommendation Add to Cart & Open Drawer (Legacy helper)
 */
window.addAndOpenCart = function(id, type) {
  window.toggleRecCart(id, type);
};

/**
 * Option B: Interactive Coffret Scent Profiles Discovery Modal
 * Allows customers to inspect the full pyramid, longevity, season, and inspiration of all 6 bottles
 */
window.openCoffretScentsModal = function(comboId) {
  const combo = (window.NURAAN_COMBOS || []).find(c => c.id === comboId);
  if (!combo) return;

  const modal = document.getElementById("coffret-scents-modal");
  const titleEl = document.getElementById("coffret-modal-title");
  const subtitleEl = document.getElementById("coffret-modal-subtitle");
  const container = document.getElementById("coffret-scents-container");
  const addCartBtn = document.getElementById("coffret-modal-add-cart-btn");

  if (!modal || !container) return;

  if (titleEl) titleEl.innerHTML = `${combo.name} <span class="coffret-header-sub">• 6 Artisanal Scent Profiles</span>`;
  if (subtitleEl) subtitleEl.textContent = `Handcrafted 3ml precision roll-ons (100% pure alcohol-free concentrated perfume oil). Explore each fragrance pyramid below:`;

  if (addCartBtn) {
    const currency = (window.NURAAN_CONFIG && window.NURAAN_CONFIG.currencySymbol) || "₹";
    const isIntroOffer = Boolean(window.NURAAN_CONFIG && window.NURAAN_CONFIG.introductoryOfferEnabled);
    const activePrice = isIntroOffer ? (window.NURAAN_CONFIG.offerPriceCombos || 899) : (combo.price || 999);
    addCartBtn.onclick = () => {
      window.addComboToSelection(combo.id);
      window.closeCoffretScentsModal();
    };
    addCartBtn.innerHTML = `<span>+ Add ${combo.name} to Cart (${currency}${activePrice.toLocaleString('en-IN')})</span>`;
  }

  const catalog = window.NURAAN_CATALOG || [];
  const items = combo.itemsIncluded || [];

  container.innerHTML = items.map((itemName, index) => {
    const cleanItemName = itemName.trim().toLowerCase();
    const prod = catalog.find(p => p.name.trim().toLowerCase() === cleanItemName || p.id.replace(/-/g, ' ').toLowerCase() === cleanItemName);
    const insp = prod ? getInspirationInfo(prod) : { badgeText: '' };
    const topNotes = (prod && prod.notes && prod.notes.top) ? prod.notes.top.join(", ") : "Bergamot, Fresh Accords";
    const heartNotes = (prod && prod.notes && prod.notes.heart) ? prod.notes.heart.join(", ") : "Warm Florals, Precious Spices";
    const baseNotes = (prod && prod.notes && prod.notes.base) ? prod.notes.base.join(", ") : "Rare Woods, Amber, Velvet Musk";
    const longevity = (prod && prod.longevity) ? `${prod.longevity}*` : "Up to 14+ Hours*";
    const season = (prod && prod.season) ? prod.season : "All Season";
    const photo = (prod && prod.image) ? prod.image : '';

    return `
      <div class="coffret-scent-card">
        <div class="coffret-scent-head">
          <div class="coffret-scent-num">${index + 1}</div>
          ${photo ? `
            <div class="coffret-scent-thumb-wrap">
              <img src="${photo}" alt="${itemName} by Nuraan Perfumes" class="coffret-scent-thumb" loading="lazy" />
            </div>
          ` : `
            <div class="coffret-scent-thumb-wrap placeholder">
              <span class="coffret-thumb-gem" style="background: ${(prod && prod.bottleColor) || '#C59B27'};"></span>
            </div>
          `}
          <div class="coffret-scent-meta">
            <h4 class="coffret-scent-name">${itemName}</h4>
            ${insp.badgeText ? `<span class="coffret-scent-insp">✦ Inspired by <strong>${insp.badgeText}</strong></span>` : ''}
          </div>
        </div>

        <div class="coffret-scent-pyramid">
          <div class="coffret-tier">
            <span class="coffret-tier-pill top-pill">Top Notes</span>
            <span class="coffret-tier-text">${topNotes}</span>
          </div>
          <div class="coffret-tier">
            <span class="coffret-tier-pill heart-pill">Heart Notes</span>
            <span class="coffret-tier-text">${heartNotes}</span>
          </div>
          <div class="coffret-tier">
            <span class="coffret-tier-pill base-pill">Base Notes</span>
            <span class="coffret-tier-text">${baseNotes}</span>
          </div>
        </div>

        <div class="coffret-scent-footer-pills">
          <span class="coffret-footer-pill">⏳ ${longevity}</span>
          <span class="coffret-footer-pill">🍂 ${season}</span>
        </div>
      </div>
    `;
  }).join('');

  modal.classList.add("active");
  document.body.style.overflow = "hidden";
};

window.closeCoffretScentsModal = function() {
  const modal = document.getElementById("coffret-scents-modal");
  if (modal) modal.classList.remove("active");
  document.body.style.overflow = "";
};

/* ============================================================
   12ML WARDROBE OFFER POPUP & LIVE CATALOG TRACKER LOGIC
   ============================================================ */
window.currentWardrobeTargetTier = 4; // Default target tier: 4 bottles (15% OFF)

window.selectWardrobeTier = function(tier) {
  window.currentWardrobeTargetTier = Number(tier) || 4;
  document.querySelectorAll('.wardrobe-tier-btn').forEach(btn => {
    btn.classList.toggle('active-selected', Number(btn.dataset.tier) === window.currentWardrobeTargetTier);
  });
  window.updateCatalogWardrobeTracker();
};

window.openWardrobeOfferModal = function() {
  const modal = document.getElementById('wardrobe-modal');
  if (modal) {
    modal.classList.add('open');
    if (typeof window.trackEvent === 'function') {
      window.trackEvent('wardrobe_modal_opened', { targetTier: window.currentWardrobeTargetTier });
    }
  }
};

window.closeWardrobeOfferModal = function() {
  const modal = document.getElementById('wardrobe-modal');
  if (modal) modal.classList.remove('open');
};

window.chooseWardrobeTierFromModal = function(tier) {
  window.selectWardrobeTier(tier);
  window.closeWardrobeOfferModal();
  const catalogEl = document.getElementById('catalog');
  if (catalogEl) {
    catalogEl.scrollIntoView({ behavior: 'smooth' });
  }
};

window.updateCatalogWardrobeTracker = function() {
  const trackerEl = document.getElementById('live-catalog-wardrobe-tracker');
  if (!trackerEl) return;

  const items = window.selectionList || [];
  const summary = (window.SocialCheckout && typeof window.SocialCheckout.calculateCartSummary === 'function')
    ? window.SocialCheckout.calculateCartSummary(items)
    : { n12: items.filter(i => i.size === '12ml').length, subtotal12ml: 0, disc12Amount: 0, payable12ml: 0, disc12Pct: 0 };

  const count = summary.n12;
  const baseTarget = window.currentWardrobeTargetTier || 4;
  // If user adds more bottles than selected targetTier, auto-advance target
  const effectiveTarget = count > baseTarget ? Math.min(6, count + (count < 6 ? 1 : 0)) : baseTarget;

  const tierDiscounts = { 3: 10, 4: 15, 5: 20, 6: 25 };
  const targetPct = tierDiscounts[effectiveTarget] || 25;

  const msgEl = document.getElementById('tracker-msg');
  const pillEl = document.getElementById('tracker-pill');
  const pricePillEl = document.getElementById('tracker-price-pill');
  const fillEl = document.getElementById('tracker-fill');

  const modalText = document.getElementById('modal-progress-text');
  const modalCount = document.getElementById('modal-progress-count');
  const modalFill = document.getElementById('modal-progress-fill');

  const pctWidth = Math.min(100, Math.round((count / effectiveTarget) * 100));
  if (fillEl) fillEl.style.width = pctWidth + '%';
  if (modalFill) modalFill.style.width = Math.min(100, Math.round((count / 6) * 100)) + '%';
  if (modalCount) modalCount.textContent = `${count} Added`;

  let currentPct = Math.round(summary.disc12Pct * 100) || 0;
  if (currentPct === 0) {
    if (count >= 6) currentPct = 25;
    else if (count === 5) currentPct = 20;
    else if (count === 4) currentPct = 15;
    else if (count === 3) currentPct = 10;
  }

  // Live Price and Savings Pill using actual 12ml cart items
  if (pricePillEl) {
    if (count > 0 && summary.subtotal12ml > 0) {
      pricePillEl.style.display = 'inline-block';
      if (summary.disc12Amount > 0) {
        pricePillEl.textContent = `Total: ₹${summary.payable12ml.toLocaleString('en-IN')} (Saved ₹${summary.disc12Amount.toLocaleString('en-IN')})`;
      } else {
        pricePillEl.textContent = `Total: ₹${summary.subtotal12ml.toLocaleString('en-IN')}`;
      }
    } else {
      pricePillEl.style.display = 'none';
    }
  }

  // Dynamic "X Bottle(s) Away" Messaging
  if (msgEl) {
    if (count === 0) {
      msgEl.innerHTML = `<strong>${effectiveTarget}-Bottle Tier (${targetPct}% OFF)</strong> selected — add <strong>${effectiveTarget} bottles</strong> to unlock ${targetPct}% OFF.`;
      if (modalText) modalText.textContent = `Target: ${effectiveTarget} Bottles (${targetPct}% OFF)`;
    } else if (count < effectiveTarget) {
      const remaining = effectiveTarget - count;
      const unit = remaining === 1 ? 'bottle' : 'bottles';
      const prefix = currentPct > 0 ? `<strong>${currentPct}% OFF unlocked!</strong> ` : '';
      msgEl.innerHTML = `${prefix}You are <strong>${remaining} ${unit} away</strong> from unlocking <strong>${targetPct}% OFF</strong>!`;
      if (modalText) modalText.textContent = `${remaining} ${unit} away from ${targetPct}% OFF`;
    } else if (count >= effectiveTarget && count < 6) {
      const nextTier = count + 1;
      const nextPct = tierDiscounts[nextTier];
      msgEl.innerHTML = `✦ <strong>${currentPct}% OFF Unlocked!</strong> Add <strong>1 more bottle</strong> to reach <strong>${nextPct}% OFF</strong>!`;
      if (modalText) modalText.textContent = `${currentPct}% OFF Unlocked • 1 away from ${nextPct}% OFF`;
    } else {
      msgEl.innerHTML = `✦ <strong>MAXIMUM PRIVILEGE UNLOCKED:</strong> <strong>25% OFF</strong> applied to your 12ml Wardrobe!`;
      if (modalText) modalText.textContent = `25% OFF Unlocked (Max Tier)`;
    }
  }

  if (pillEl) {
    pillEl.textContent = `${count} / ${effectiveTarget} Selected`;
  }

  // Update Step Chips in Tracker Bar
  [3, 4, 5, 6].forEach(t => {
    const chip = document.getElementById(`chip-${t}`);
    if (chip) {
      chip.classList.toggle('target', t === effectiveTarget);
      chip.classList.toggle('unlocked', count >= t);
    }
  });

  // Sync modal tier active states
  document.querySelectorAll('.wardrobe-tier-btn').forEach(btn => {
    const bTier = Number(btn.dataset.tier);
    btn.classList.toggle('active-selected', bTier === baseTarget);
  });
};

function setupWardrobePopupAutoTrigger() {
  const cfg = window.NURAAN_CONFIG || {};
  const alreadySeen = typeof window.hasWelcome100Flag === 'function'
    ? (window.hasWelcome100Flag('nuraan_welcome100_seen') || window.hasWelcome100Flag('nuraan_welcome100_redeemed'))
    : !!localStorage.getItem('nuraan_welcome100_seen');
  if (alreadySeen) return;

  let triggered = false;
  const triggerPopup = () => {
    if (triggered) return;
    triggered = true;
    if (typeof window.setWelcome100Flag === 'function') {
      window.setWelcome100Flag('nuraan_welcome100_seen', 90);
    } else {
      try { localStorage.setItem('nuraan_welcome100_seen', '1'); } catch (e) {}
    }
    window.removeEventListener('scroll', checkScroll);
    clearTimeout(timerId);
    if (cfg.welcome100Enabled !== false && typeof window.openWelcome100Toast === 'function') {
      window.openWelcome100Toast();
    } else {
      window.openWardrobeOfferModal();
    }
  };

  // Timer trigger after 7 seconds
  const timerId = setTimeout(triggerPopup, 7000);

  // Scroll trigger after ~35% scroll depth
  const checkScroll = () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight > 0) {
      const scrolled = window.scrollY / docHeight;
      if (scrolled >= 0.35) {
        triggerPopup();
      }
    }
  };
  window.addEventListener('scroll', checkScroll, { passive: true });
}

// ==============================================================================
// 16. DIRECT UPI APP + QR FALLBACK CHECKOUT & WELCOME100 TOAST
// ==============================================================================
window._currentUpiOrderMeta = null;

window.openWelcome100Toast = function() {
  const cfg = window.NURAAN_CONFIG || {};
  if (cfg.welcome100Enabled === false) return;
  const el = document.getElementById('welcome100-toast');
  if (!el) return;
  const codeEl = document.getElementById('welcome100-toast-code');
  const discEl = document.getElementById('welcome100-toast-disc');
  const minEl = document.getElementById('welcome100-toast-min');
  if (codeEl) codeEl.textContent = cfg.welcome100Code || 'WELCOME100';
  if (discEl) discEl.textContent = `₹${Number(cfg.welcome100Discount) || 100}`;
  if (minEl) minEl.textContent = `₹${Number(cfg.welcome100MinOrder) || 799}`;
  el.style.display = 'flex';
};

window.closeWelcome100Toast = function() {
  const el = document.getElementById('welcome100-toast');
  if (el) el.style.display = 'none';
};

window.saveInlineShipping = function() {
  const shipping = {
    name: (document.getElementById('drawer-ship-name')?.value || '').trim(),
    phone: (document.getElementById('drawer-ship-phone')?.value || '').trim(),
    pincode: (document.getElementById('drawer-ship-pincode')?.value || '').trim(),
    state: (document.getElementById('drawer-ship-state')?.value || '').trim(),
    city: (document.getElementById('drawer-ship-city')?.value || '').trim(),
    address: (document.getElementById('drawer-ship-address')?.value || '').trim()
  };
  try { localStorage.setItem('nuraan_shipping_info', JSON.stringify(shipping)); } catch (e) {}
  return shipping;
};

window.loadInlineShipping = function() {
  try {
    const saved = JSON.parse(localStorage.getItem('nuraan_shipping_info') || 'null');
    if (!saved) return;
    if (document.getElementById('drawer-ship-name')) document.getElementById('drawer-ship-name').value = saved.name || '';
    if (document.getElementById('drawer-ship-phone')) document.getElementById('drawer-ship-phone').value = saved.phone || '';
    if (document.getElementById('drawer-ship-pincode')) document.getElementById('drawer-ship-pincode').value = saved.pincode || '';
    if (document.getElementById('drawer-ship-state')) document.getElementById('drawer-ship-state').value = saved.state || '';
    if (document.getElementById('drawer-ship-city')) document.getElementById('drawer-ship-city').value = saved.city || '';
    if (document.getElementById('drawer-ship-address')) document.getElementById('drawer-ship-address').value = saved.address || '';
  } catch (e) {}
};

window.handleDrawerPincodeInput = async function(rawPin) {
  const pin = String(rawPin || '').replace(/\D/g, '').slice(0, 6);
  const pinInput = document.getElementById('drawer-ship-pincode');
  if (pinInput && pinInput.value !== pin) pinInput.value = pin;
  window.saveInlineShipping();

  const statusEl = document.getElementById('drawer-pin-status');
  if (pin.length < 6) {
    if (statusEl) statusEl.textContent = 'Enter PIN to auto-fill';
    return;
  }

  if (statusEl) statusEl.textContent = 'Looking up PIN...';
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
    const data = await res.json();
    const postOffice = Array.isArray(data) && data[0]?.Status === 'Success' && data[0]?.PostOffice?.[0];
    if (postOffice) {
      const cityEl = document.getElementById('drawer-ship-city');
      const stateEl = document.getElementById('drawer-ship-state');
      if (cityEl && (!cityEl.value.trim() || cityEl.dataset.autoFilled === '1')) {
        cityEl.value = postOffice.District || postOffice.Block || '';
        cityEl.dataset.autoFilled = '1';
      }
      if (stateEl) {
        const targetState = postOffice.State || '';
        const matchOpt = Array.from(stateEl.options).find(o => o.value.toLowerCase() === targetState.toLowerCase());
        if (matchOpt) stateEl.value = matchOpt.value;
      }
      window.saveInlineShipping();
      if (statusEl) statusEl.textContent = `✓ ${postOffice.District}, ${postOffice.State}`;
    } else {
      if (statusEl) statusEl.textContent = 'Enter State & City';
    }
  } catch (e) {
    if (statusEl) statusEl.textContent = 'Enter State & City';
  }
};

window.getValidatedInlineShipping = function(requireValid = true) {
  const name = (document.getElementById('drawer-ship-name')?.value || '').trim();
  const phone = (document.getElementById('drawer-ship-phone')?.value || '').replace(/\s+/g, '');
  const pincode = (document.getElementById('drawer-ship-pincode')?.value || '').trim();
  const state = (document.getElementById('drawer-ship-state')?.value || '').trim();
  const city = (document.getElementById('drawer-ship-city')?.value || '').trim();
  const address = (document.getElementById('drawer-ship-address')?.value || '').trim();
  const errEl = document.getElementById('drawer-ship-error');

  if (!requireValid) {
    if (!name && !phone && !address && !city && !pincode) return null;
    return { name, phone, pincode, state, city, address };
  }

  const showErr = (msg, focusId) => {
    if (errEl) {
      errEl.textContent = msg;
      errEl.style.display = 'block';
    }
    const target = document.getElementById(focusId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.focus();
    }
    return null;
  };

  if (name.length < 2) return showErr('Please enter your full name.', 'drawer-ship-name');
  if (!/^(\+?91)?[6-9]\d{9}$/.test(phone)) return showErr('Please enter a valid 10-digit Indian mobile/WhatsApp number.', 'drawer-ship-phone');
  if (!/^\d{6}$/.test(pincode)) return showErr('Please enter a valid 6-digit PIN code.', 'drawer-ship-pincode');
  if (!state) return showErr('Please select your State / UT.', 'drawer-ship-state');
  if (city.length < 2) return showErr('Please enter your City / District.', 'drawer-ship-city');
  if (address.length < 6) return showErr('Please enter your complete delivery address.', 'drawer-ship-address');

  if (errEl) errEl.style.display = 'none';
  const shipping = { name, phone, pincode, state, city, address };
  try { localStorage.setItem('nuraan_shipping_info', JSON.stringify(shipping)); } catch (e) {}
  return shipping;
};

window.logOrderToGoogleSheet = function(source, summary, shipping, orderId) {
  const webhookUrl = window.NURAAN_CONFIG?.googleSheet?.orderWebhookUrl;
  if (!webhookUrl) return;
  try {
    const items = window.selectionList || [];
    let discountType = 'None';
    if (summary?.welcome100Amount > 0) discountType = 'WELCOME100';
    else if (summary?.repeatDiscountAmount > 0) discountType = `Repeat (${summary.repeatDiscountPct || 15}%)`;
    else if ((summary?.disc12Amount || 0) + (summary?.discSetsAmount || 0) + (summary?.disc1mlAmount || 0) > 0) discountType = 'Bundle Tier';

    const payload = {
      orderId: orderId || ('NP-' + String(Math.floor(1003 + Math.random() * 900))),
      source: source || 'Website',
      date: new Date().toISOString().slice(0, 10),
      customerName: shipping?.name || '',
      city: shipping?.city || '',
      state: shipping?.state || '',
      pincode: shipping?.pincode || '',
      streetAddress: shipping?.address || '',
      landmark: shipping?.landmark || '',
      shippingAddress: [shipping?.address, shipping?.city, shipping?.state, shipping?.pincode].filter(Boolean).join(', '),
      phone: shipping?.phone || '',
      paymentMethod: shipping?.paymentMethod || (source === 'Website UPI' ? 'prepaid' : 'cod'),
      totalQty: summary?.totalItemsQty || items.length,
      freeVials: summary?.totalFreeVials || 0,
      discountAmount: Number(summary?.totalDiscount || 0),
      discountType,
      grossSubtotal: Number(summary?.grossSubtotal || 0),
      sellingPrice: summary?.finalPayable || 0,
      items: items.map(i => ({
        name: i.name,
        sku: i.sku || '',
        size: i.size,
        qty: Number(i.qty) || 1,
        unit_price: Number(i.price) || 0,
        isGiftSet: Boolean(i.isGiftSet),
        customNotes: Array.isArray(i.customNotes) ? i.customNotes.join(', ') : (i.customNotes || '')
      }))
    };
    fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(() => {});
  } catch (e) {}
};

window.logUpiAttemptToSheet = function(summary, shipping, orderId) {
  const webhookUrl = window.NURAAN_CONFIG?.googleSheet?.orderWebhookUrl;
  if (!webhookUrl) return;
  try {
    const items = window.selectionList || [];
    let discountType = 'None';
    if (summary?.welcome100Amount > 0) discountType = 'WELCOME100';
    else if (summary?.repeatDiscountAmount > 0) discountType = `Repeat (${summary.repeatDiscountPct || 15}%)`;
    else if ((summary?.disc12Amount || 0) + (summary?.discSetsAmount || 0) + (summary?.disc1mlAmount || 0) > 0) discountType = 'Bundle Tier';

    const payload = {
      type: 'upi_attempt',
      orderId: orderId || '',
      timestamp: new Date().toISOString(),
      customerName: shipping?.name || '',
      phone: shipping?.phone || '',
      city: shipping?.city || '',
      shippingAddress: [shipping?.address, shipping?.city, shipping?.state, shipping?.pincode].filter(Boolean).join(', '),
      totalQty: summary?.totalItemsQty || items.length,
      discountAmount: Number(summary?.totalDiscount || 0),
      discountType,
      grossSubtotal: Number(summary?.grossSubtotal || 0),
      sellingPrice: summary?.finalPayable || 0,
      items: items.map(i => ({
        name: i.name,
        size: i.size,
        qty: Number(i.qty) || 1,
        customNotes: Array.isArray(i.customNotes) ? i.customNotes.join(', ') : (i.customNotes || '')
      }))
    };
    fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(() => {});
  } catch (e) {}
};

document.addEventListener('DOMContentLoaded', () => {
  if (typeof window.loadInlineShipping === 'function') window.loadInlineShipping();
  if (typeof window.checkPendingUpiRestore === 'function') window.checkPendingUpiRestore();
});

window.copyAndApplyWelcome100 = function() {
  const cfg = window.NURAAN_CONFIG || {};
  const code = cfg.welcome100Code || 'WELCOME100';
  const input = document.getElementById('drawer-promo-input');
  if (input) input.value = code;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(code).catch(() => {});
  }
  if (!window.appliedWelcome100) {
    window.toggleWelcome100Offer();
  }
};

window.toggleUpiQrSection = function(forceOpen) {
  const body = document.getElementById('upi-qr-collapsible');
  const btn = document.getElementById('upi-qr-toggle-btn');
  const icon = document.getElementById('upi-qr-toggle-icon');
  if (!body) return;
  const isCurrentlyOpen = body.style.display === 'block';
  const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : !isCurrentlyOpen;
  body.style.display = nextOpen ? 'block' : 'none';
  if (btn) btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
  if (icon) icon.textContent = nextOpen ? '▴ Hide' : '▾ Show';
};

window.openUpiCheckoutModal = function() {
  if (typeof window.toggleUpiQrSection === 'function') window.toggleUpiQrSection(false);
  if (!window.selectionList || window.selectionList.length === 0) {
    if (window.SocialCheckout) window.SocialCheckout.showToast("Your Cart is empty! Add scents first.", "error");
    return;
  }

  // Validate inline Delivery Address inside Cart Drawer before opening UPI QR/App
  const shipping = window.getValidatedInlineShipping(true);
  if (!shipping) return;

  const cfg = window.NURAAN_CONFIG || {};
  const summary = window.SocialCheckout.calculateCartSummary(window.selectionList);
  const amount = Number(summary.finalPayable || 0);
  if (amount <= 0) return;

  const orderId = typeof window.generateNextOrderId === 'function'
    ? window.generateNextOrderId()
    : 'NP-' + String(Math.floor(1003 + Math.random() * 900));
  const upiId = cfg.upiId || '7710030099-4@ibl';
  const payeeName = cfg.upiPayeeName || 'IRFAN BADAL SHAIKH';
  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(orderId)}`;

  window._currentUpiOrderMeta = { orderId, upiId, payeeName, amount, shipping };
  try {
    localStorage.setItem('nuraan_pending_upi_order', JSON.stringify({
      orderId, upiId, payeeName, amount, shipping,
      items: window.selectionList || [],
      summary,
      ts: Date.now()
    }));
  } catch (e) {}
  if (typeof window.logUpiAttemptToSheet === 'function') {
    window.logUpiAttemptToSheet(summary, shipping, orderId);
  }

  const modal = document.getElementById('upi-payment-modal');
  const amtEl = document.getElementById('upi-modal-amount');
  const orderEl = document.getElementById('upi-modal-order-id');
  const payeeEl = document.getElementById('upi-modal-payee');
  const vpaEl = document.getElementById('upi-modal-vpa');
  const appBtn = document.getElementById('upi-pay-app-btn');
  const qrBox = document.getElementById('upi-qr-box');
  const fallbackImg = document.getElementById('upi-qr-fallback-img');
  const sumEl = document.getElementById('upi-ship-summary');

  if (amtEl) amtEl.textContent = `₹${amount.toLocaleString('en-IN')}`;
  if (orderEl) orderEl.textContent = orderId;
  if (payeeEl) payeeEl.textContent = payeeName;
  if (vpaEl) vpaEl.textContent = upiId;
  if (appBtn) {
    appBtn.href = upiUri;
    if (!appBtn.dataset.ga4Bound) {
      appBtn.dataset.ga4Bound = '1';
      appBtn.addEventListener('click', () => {
        const current = window._currentUpiOrderMeta || {};
        trackEvent('upi_app_deeplink_click', {
          currency: 'INR',
          value: Number(current.amount || 0),
          transaction_id: current.orderId || ''
        });
      });
    }
  }
  if (sumEl) sumEl.textContent = `${shipping.name} • ${shipping.phone} • ${shipping.city}, ${shipping.state} (${shipping.pincode})`;

  trackEvent('begin_checkout', {
    currency: 'INR',
    value: amount,
    payment_type: 'UPI',
    transaction_id: orderId,
    items: buildGa4Items(window.selectionList)
  });

  if (qrBox && fallbackImg) {
    qrBox.innerHTML = '';
    fallbackImg.style.display = 'none';
    try {
      if (typeof window.QRCode === 'function') {
        new window.QRCode(qrBox, {
          text: upiUri,
          width: 190,
          height: 190,
          colorDark: '#14171E',
          colorLight: '#FFFFFF',
          correctLevel: window.QRCode.CorrectLevel.H
        });
      } else {
        fallbackImg.src = cfg.upiFallbackQrImage || 'assets/images/upi-qr-fallback.jpg';
        fallbackImg.style.display = 'block';
      }
    } catch (err) {
      fallbackImg.src = cfg.upiFallbackQrImage || 'assets/images/upi-qr-fallback.jpg';
      fallbackImg.style.display = 'block';
    }
  }

  const payStep = document.getElementById('upi-payment-step');
  if (payStep) payStep.style.display = 'block';
  const confirmedStep = document.getElementById('upi-confirmed-step');
  if (confirmedStep) confirmedStep.style.display = 'none';
  const saveFallback = document.getElementById('upi-qr-save-fallback');
  if (saveFallback) saveFallback.style.display = 'none';

  // Close Cart Drawer so it never occludes the UPI Payment modal
  if (typeof window.closeSelectionDrawer === 'function') window.closeSelectionDrawer();
  if (modal) modal.classList.add('active');
  document.body.style.overflow = 'hidden';
};

window.editUpiShippingStep = function() {
  window.closeUpiCheckoutModal();
  if (typeof window.openSelectionDrawer === 'function') window.openSelectionDrawer();
  const nameEl = document.getElementById('drawer-ship-name');
  if (nameEl) {
    setTimeout(() => {
      nameEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      nameEl.focus();
    }, 220);
  }
};

window.closeUpiCheckoutModal = function() {
  const modal = document.getElementById('upi-payment-modal');
  if (modal) modal.classList.remove('active');
  document.body.style.overflow = '';
};

window.trackConfirmedUpiOrder = function() {
  const orderId = window._lastConfirmedOrderId || '';
  window.closeUpiCheckoutModal();
  if (typeof window.openTrackingModal === 'function') {
    window.openTrackingModal(orderId);
  }
};

window.copyUpiId = function() {
  const cfg = window.NURAAN_CONFIG || {};
  const vpa = (window._currentUpiOrderMeta && window._currentUpiOrderMeta.upiId) || cfg.upiId || '7710030099-4@ibl';
  const btn = document.getElementById('upi-copy-vpa-btn');
  const onDone = () => {
    trackEvent('upi_copy_id', {
      transaction_id: (window._currentUpiOrderMeta && window._currentUpiOrderMeta.orderId) || ''
    });
    if (btn) {
      btn.innerHTML = '<span>✓ Copied!</span>';
      setTimeout(() => { btn.innerHTML = '<span>📋 Copy UPI ID</span>'; }, 2200);
    }
    if (window.SocialCheckout && window.SocialCheckout.showToast) {
      window.SocialCheckout.showToast(`✓ Copied UPI ID: ${vpa}`, 'success');
    }
  };

  // Synchronous fallback copy first (reliable inside mobile/Instagram WebViews)
  let copied = false;
  try {
    const ta = document.createElement('textarea');
    ta.value = vpa;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:2em;height:2em;padding:0;border:none;outline:none;opacity:0;';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, vpa.length);
    copied = document.execCommand('copy');
    document.body.removeChild(ta);
  } catch (e) {}

  if (copied) {
    onDone();
    return;
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(vpa).then(onDone).catch(onDone);
  } else {
    onDone();
  }
};

window.downloadUpiQr = function() {
  const meta = window._currentUpiOrderMeta || {};
  const orderId = meta.orderId || 'Nuraan';
  trackEvent('upi_download_qr', { transaction_id: orderId });
  const fileName = `Nuraan-UPI-QR-${orderId}.png`;
  const qrCanvas = document.querySelector('#upi-qr-box canvas');
  const qrImg = document.querySelector('#upi-qr-box img');
  const fallbackImg = document.getElementById('upi-qr-fallback-img');

  const triggerBlobDownload = (blob, fallbackUrl) => {
    // 1. Try Web Share API with file on mobile (works inside Instagram/mobile browsers)
    try {
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({
          files: [file],
          title: `Nuraan Perfumes UPI QR (${orderId})`
        }).then(() => {
          if (window.SocialCheckout) window.SocialCheckout.showToast('✓ QR ready! Select Save Image or PhonePe/GPay.', 'success');
        }).catch(() => {
          // User cancelled share or share failed -> fall through to anchor download
          doAnchorDownload(blob, fallbackUrl);
        });
        return;
      }
    } catch (e) {}

    doAnchorDownload(blob, fallbackUrl);
  };

  const doAnchorDownload = (blob, fallbackDataUrl) => {
    const url = blob ? URL.createObjectURL(blob) : fallbackDataUrl;
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (blob) setTimeout(() => URL.revokeObjectURL(url), 5000);

    // Always reveal the long-press-to-save QR image as backup for Instagram/in-app WebViews
    const saveWrap = document.getElementById('upi-qr-save-fallback');
    const saveImg = document.getElementById('upi-qr-save-img');
    if (saveWrap && saveImg && fallbackDataUrl) {
      saveImg.src = fallbackDataUrl;
      saveWrap.style.display = 'block';
    }

    if (window.SocialCheckout && window.SocialCheckout.showToast) {
      window.SocialCheckout.showToast('✓ QR ready! Check Downloads or long-press QR to save to Gallery.', 'success');
    }
  };

  const exportFromImage = (imgEl) => {
    try {
      const pad = 24;
      const w = imgEl.naturalWidth || imgEl.width || 190;
      const h = imgEl.naturalHeight || imgEl.height || 190;
      const out = document.createElement('canvas');
      out.width = w + pad * 2;
      out.height = h + pad * 2;
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(imgEl, pad, pad, w, h);
      out.toBlob((blob) => {
        if (blob) triggerBlobDownload(blob, out.toDataURL('image/png'));
        else doAnchorDownload(null, imgEl.src);
      }, 'image/png');
    } catch (e) {
      doAnchorDownload(null, imgEl.src);
    }
  };

  if (qrCanvas && qrCanvas.width > 0) {
    const pad = 24;
    const out = document.createElement('canvas');
    out.width = qrCanvas.width + pad * 2;
    out.height = qrCanvas.height + pad * 2;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(qrCanvas, pad, pad);
    out.toBlob((blob) => {
      if (blob) triggerBlobDownload(blob, out.toDataURL('image/png'));
      else doAnchorDownload(null, out.toDataURL('image/png'));
    }, 'image/png');
  } else if (qrImg && qrImg.src) {
    exportFromImage(qrImg);
  } else if (fallbackImg && fallbackImg.src) {
    exportFromImage(fallbackImg);
  } else if (window.SocialCheckout) {
    window.SocialCheckout.showToast('QR is still loading, please try again.', 'info');
  }
};

window.confirmUpiOrderOnWhatsApp = function() {
  const meta = window._currentUpiOrderMeta || {};
  const currentItems = Array.isArray(window.selectionList) ? [...window.selectionList] : [];
  const summary = (window.SocialCheckout && window.SocialCheckout.calculateCartSummary)
    ? window.SocialCheckout.calculateCartSummary(currentItems)
    : { finalPayable: meta.amount || 0 };
  const orderId = meta.orderId || ('NP-' + Date.now());
  const purchaseValue = Number(summary.finalPayable || meta.amount || 0);

  window._ga4TrackedOrders = window._ga4TrackedOrders || new Set();
  if (!window._ga4TrackedOrders.has(orderId)) {
    window._ga4TrackedOrders.add(orderId);
    trackEvent('purchase', {
      transaction_id: orderId,
      value: purchaseValue,
      currency: 'INR',
      payment_type: 'UPI',
      items: buildGa4Items(currentItems)
    });
  }

  if (typeof window.logOrderToGoogleSheet === 'function' && meta.shipping) {
    window.logOrderToGoogleSheet('Website UPI', summary, meta.shipping, orderId);
  }
  window.SocialCheckout.orderSelectionListOnWhatsApp(currentItems, meta.amount || 0, meta);

  // Populate and reveal the in-page Order Confirmed receipt, then clear cart
  window._lastConfirmedOrderId = orderId;
  const confIdEl = document.getElementById('upi-confirmed-order-id');
  const confAmtEl = document.getElementById('upi-confirmed-amount');
  const confItemsEl = document.getElementById('upi-confirmed-items');
  const confShipEl = document.getElementById('upi-confirmed-ship');
  if (confIdEl) confIdEl.textContent = orderId;
  if (confAmtEl) confAmtEl.textContent = `₹${purchaseValue.toLocaleString('en-IN')}`;
  if (confItemsEl) {
    confItemsEl.textContent = currentItems.map(i => `${i.qty || 1} × ${i.name} (${i.size || '12ml'})`).join(', ');
  }
  if (confShipEl && meta.shipping) {
    confShipEl.textContent = `Delivering to: ${meta.shipping.name} • ${meta.shipping.city}, ${meta.shipping.state} (${meta.shipping.pincode})`;
  }

  const payStep = document.getElementById('upi-payment-step');
  const confirmedStep = document.getElementById('upi-confirmed-step');
  if (payStep) payStep.style.display = 'none';
  if (confirmedStep) confirmedStep.style.display = 'block';

  window.selectionList = [];
  try { localStorage.removeItem('nuraan_pending_upi_order'); } catch (e) {}
  const restoreBar = document.getElementById('pending-upi-restore-banner');
  if (restoreBar) restoreBar.remove();
  if (typeof updateSelectionUI === 'function') updateSelectionUI();
};

window.restorePendingUpiModal = function() {
  try {
    const raw = localStorage.getItem('nuraan_pending_upi_order');
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || !saved.orderId) return;
    if ((!window.selectionList || window.selectionList.length === 0) && Array.isArray(saved.items) && saved.items.length > 0) {
      window.selectionList = saved.items;
      if (typeof updateSelectionUI === 'function') updateSelectionUI();
    }
    window._currentUpiOrderMeta = {
      orderId: saved.orderId,
      upiId: saved.upiId,
      payeeName: saved.payeeName,
      amount: saved.amount,
      shipping: saved.shipping
    };
    const modal = document.getElementById('upi-payment-modal');
    const amtEl = document.getElementById('upi-modal-amount');
    const orderEl = document.getElementById('upi-modal-order-id');
    const sumEl = document.getElementById('upi-ship-summary');
    const payStep = document.getElementById('upi-payment-step');
    const confirmedStep = document.getElementById('upi-confirmed-step');
    if (amtEl) amtEl.textContent = `₹${Number(saved.amount || 0).toLocaleString('en-IN')}`;
    if (orderEl) orderEl.textContent = saved.orderId;
    if (sumEl && saved.shipping) {
      sumEl.textContent = `${saved.shipping.name} • ${saved.shipping.phone} • ${saved.shipping.city}, ${saved.shipping.state} (${saved.shipping.pincode})`;
    }
    if (payStep) payStep.style.display = 'block';
    if (confirmedStep) confirmedStep.style.display = 'none';
    if (typeof window.toggleUpiQrSection === 'function') window.toggleUpiQrSection(false);
    if (modal) modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  } catch (e) {}
};

window.checkPendingUpiRestore = function() {
  try {
    const raw = localStorage.getItem('nuraan_pending_upi_order');
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || !saved.orderId || !saved.ts) return;
    const ageMs = Date.now() - Number(saved.ts);
    if (ageMs > 2 * 60 * 60 * 1000) {
      localStorage.removeItem('nuraan_pending_upi_order');
      return;
    }
    // Show floating restore banner so buyer can always return to confirm payment
    let bar = document.getElementById('pending-upi-restore-banner');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'pending-upi-restore-banner';
      bar.style.cssText = 'position:fixed;bottom:76px;left:50%;transform:translateX(-50%);z-index:9995;width:min(94vw,440px);background:#163028;color:#FAF7F2;border:1px solid #C5A059;border-radius:12px;padding:10px 14px;box-shadow:0 12px 32px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:0.78rem;';
      bar.innerHTML = `
        <div style="line-height:1.35;">
          <strong style="color:#F7E7C4;">Pending UPI (${saved.orderId} • ₹${Number(saved.amount || 0).toLocaleString('en-IN')})</strong><br>
          <span>Paid already? Tap to confirm on WhatsApp.</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
          <button type="button" onclick="window.restorePendingUpiModal()" style="background:#15803D;color:#fff;border:none;border-radius:7px;padding:7px 11px;font-size:0.74rem;font-weight:700;cursor:pointer;">✓ Confirm</button>
          <button type="button" onclick="try{localStorage.removeItem('nuraan_pending_upi_order');}catch(e){} this.closest('#pending-upi-restore-banner').remove();" aria-label="Dismiss" style="background:transparent;border:none;color:#CBD5E1;font-size:0.95rem;cursor:pointer;padding:2px 4px;">✕</button>
        </div>
      `;
      document.body.appendChild(bar);
    }
    // If buyer just switched back from UPI app within 20 minutes, auto-reopen modal too
    if (ageMs < 20 * 60 * 1000) {
      setTimeout(() => { window.restorePendingUpiModal(); }, 350);
    }
  } catch (e) {}
};
// ==============================================================================
window.toggleMobileMenu = function() {
  const overlay = document.getElementById('mobile-nav-overlay');
  if (!overlay) return;

  const isOpen = overlay.classList.contains('active');
  if (isOpen) {
    window.closeMobileMenu();
  } else {
    window.openMobileMenu();
  }
};

window.openMobileMenu = function() {
  const overlay = document.getElementById('mobile-nav-overlay');
  const toggleBtn = document.getElementById('mobile-menu-toggle-btn');
  if (!overlay) return;

  overlay.classList.add('active');
  overlay.setAttribute('aria-hidden', 'false');
  if (toggleBtn) {
    toggleBtn.classList.add('is-active');
    toggleBtn.setAttribute('aria-expanded', 'true');
  }
  document.body.style.overflow = 'hidden';
};

window.closeMobileMenu = function() {
  const overlay = document.getElementById('mobile-nav-overlay');
  const toggleBtn = document.getElementById('mobile-menu-toggle-btn');
  if (!overlay) return;

  overlay.classList.remove('active');
  overlay.setAttribute('aria-hidden', 'true');
  if (toggleBtn) {
    toggleBtn.classList.remove('is-active');
    toggleBtn.setAttribute('aria-expanded', 'false');
  }
  document.body.style.overflow = '';
};

window.handleMobileNavClick = function(targetSelector) {
  window.closeMobileMenu();
  if (!targetSelector) return;
  setTimeout(() => {
    const el = document.querySelector(targetSelector);
    if (el) {
      const header = document.querySelector('.site-header');
      const headerOffset = header ? header.offsetHeight : 60;
      const elementPosition = el.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = Math.max(0, elementPosition - headerOffset);
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  }, 180);
};

// Global escape key & resize listeners for mobile drawer
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const overlay = document.getElementById('mobile-nav-overlay');
    if (overlay && overlay.classList.contains('active')) {
      window.closeMobileMenu();
    }
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 768) {
    const overlay = document.getElementById('mobile-nav-overlay');
    if (overlay && overlay.classList.contains('active')) {
      window.closeMobileMenu();
    }
  }
}, { passive: true });

// ==============================================================================
// RAZORPAY ONLINE CHECKOUT + TAX INVOICE INTEGRATION
// ==============================================================================
document.addEventListener('DOMContentLoaded', () => {
  const rzpCfg = (window.NURAAN_CONFIG && window.NURAAN_CONFIG.razorpay) || {};
  const btn = document.getElementById('drawer-razorpay-btn');
  const upiBtn = document.getElementById('drawer-upi-btn');
  if (btn && rzpCfg.enabled && rzpCfg.apiBaseUrl) {
    btn.style.display = 'flex';
    if (upiBtn) upiBtn.style.display = 'none';
  }
  if (rzpCfg.enabled && rzpCfg.apiBaseUrl) {
    checkPendingRazorpayOrder();
    window.addEventListener('focus', checkPendingRazorpayOrder);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkPendingRazorpayOrder();
    });
  }
});

function showRazorpaySuccessConfirmation(orderRef, invoiceNo, invoiceUrl, totalAmount, shipping, items) {
  if (typeof window.closeSelectionDrawer === 'function') window.closeSelectionDrawer();
  const cfg = window.NURAAN_CONFIG || {};
  const refEl = document.getElementById('rzp-success-order-ref');
  const invEl = document.getElementById('rzp-success-invoice-no');
  const detailsEl = document.getElementById('rzp-success-order-details');
  const invLink = document.getElementById('rzp-invoice-link');
  const waBtn = document.getElementById('rzp-wa-share-btn');

  if (refEl) refEl.textContent = orderRef || '';
  if (invEl) invEl.textContent = invoiceNo || '';
  if (invLink && invoiceUrl) invLink.href = invoiceUrl;

  const itemList = Array.isArray(items) ? items : [];
  if (detailsEl) {
    const itemsHtml = itemList.length
      ? itemList.map(i => `<div>• <strong>${i.qty || 1}× ${i.name}</strong> (${i.size || ''})${i.customNotes ? `<br><span style="color:#64748B;font-size:0.72rem;">Scents: ${i.customNotes}</span>` : ''}</div>`).join('')
      : '<div>• Order items confirmed</div>';
    const addrText = shipping
      ? [shipping.address || shipping.shippingAddress, shipping.city, shipping.state, shipping.pincode].filter(Boolean).join(', ')
      : '';
    detailsEl.innerHTML = `
      <div style="margin-bottom:6px;"><strong>Amount Paid:</strong> ₹${Number(totalAmount || 0).toLocaleString('en-IN')} <span style="color:#059669;font-weight:700;">(Paid via Razorpay)</span></div>
      <div style="margin-bottom:6px;"><strong>Items:</strong>${itemsHtml}</div>
      ${addrText ? `<div><strong>Deliver To:</strong> ${shipping.name || ''} — ${addrText}</div>` : ''}
    `;
  }

  if (waBtn && shipping) {
    const waPhone = cfg.whatsappNumber || '918591059608';
    const itemLines = itemList.map(i => `• ${i.qty || 1}× ${i.name} (${i.size || ''})${i.customNotes ? ' [' + i.customNotes + ']' : ''}`).join('\n');
    const waMsg = `✦ *ORDER PAID — ${(cfg.brandName || 'Nuraan Perfumes').toUpperCase()}* ✦\n\n• *Order Ref:* ${orderRef}\n• *Invoice No:* ${invoiceNo}\n• *Amount Paid:* ₹${Number(totalAmount || 0).toLocaleString('en-IN')}\n${itemLines ? `\n*Items:*\n${itemLines}\n` : ''}\n• *Name:* ${shipping.name || ''}\n• *City:* ${shipping.city || ''}, ${shipping.state || ''} (${shipping.pincode || ''})\n\n📄 *Tax Invoice Link:*\n${invoiceUrl || ''}`;
    waBtn.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(waMsg)}`;
  }

  const successModal = document.getElementById('razorpay-success-modal');
  if (successModal) {
    successModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

let _checkingPendingRzp = false;
async function checkPendingRazorpayOrder() {
  if (_checkingPendingRzp) return;
  let pending = null;
  try {
    const raw = localStorage.getItem('nuraan_pending_rzp_order');
    if (!raw) return;
    pending = JSON.parse(raw);
  } catch (e) { return; }
  if (!pending || !pending.orderRef) return;
  if (Date.now() - (pending.createdAt || 0) > 6 * 60 * 60 * 1000) {
    try { localStorage.removeItem('nuraan_pending_rzp_order'); } catch (e) {}
    return;
  }

  const cfg = window.NURAAN_CONFIG || {};
  const apiBase = ((cfg.razorpay && cfg.razorpay.apiBaseUrl) || '').replace(/\/$/, '');
  if (!apiBase) return;

  _checkingPendingRzp = true;
  try {
    const res = await fetch(`${apiBase}/api/order-status?ref=${encodeURIComponent(pending.orderRef)}`);
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.status === 'paid') {
      try { localStorage.removeItem('nuraan_pending_rzp_order'); } catch (e) {}
      if (!pending.logged && typeof window.logOrderToGoogleSheet === 'function') {
        window.logOrderToGoogleSheet('Website Razorpay', pending.summary, { ...(pending.shipping || {}), paymentMethod: 'prepaid' }, data.orderRef);
      }
      if (typeof window.clearSelection === 'function') {
        window.clearSelection();
      }
      showRazorpaySuccessConfirmation(
        data.orderRef,
        data.invoiceNo,
        data.invoiceUrl,
        data.totalAmount || pending.totalAmount,
        pending.shipping || { name: data.customerName, address: data.shippingAddress, city: data.city, state: data.state, pincode: data.pincode },
        data.items && data.items.length ? data.items : pending.items
      );
    }
  } catch (_) {
  } finally {
    _checkingPendingRzp = false;
  }
}
window.checkPendingRazorpayOrder = checkPendingRazorpayOrder;

window.closeRazorpaySuccessModal = function() {
  const modal = document.getElementById('razorpay-success-modal');
  if (modal) modal.classList.remove('active');
  document.body.style.overflow = '';
};

window.startRazorpayCheckout = async function() {
  if (window._rzpCheckoutActive) return;
  if (!window.selectionList || window.selectionList.length === 0) {
    if (window.SocialCheckout) window.SocialCheckout.showToast('Your Cart is empty! Add scents first.', 'error');
    return;
  }

  const shipping = window.getValidatedInlineShipping(true);
  if (!shipping) return;

  const cfg = window.NURAAN_CONFIG || {};
  const rzpCfg = cfg.razorpay || {};
  const apiBase = (rzpCfg.apiBaseUrl || '').replace(/\/$/, '');
  if (!rzpCfg.enabled || !apiBase) {
    if (window.SocialCheckout) window.SocialCheckout.showToast('Online payment is not enabled yet.', 'error');
    return;
  }

  const summary = window.SocialCheckout.calculateCartSummary(window.selectionList);
  const totalAmount = Number(summary.finalPayable || 0);
  if (totalAmount <= 0) return;

  const btn = document.getElementById('drawer-razorpay-btn');
  const origHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span>Opening Secure Checkout...</span>';
  }

  try {
    const enrichedItems = (window.selectionList || []).map(it => {
      let attars = it.attars || it.customNotes || '';
      if (!attars && Array.isArray(it.itemsIncluded)) {
        attars = it.itemsIncluded.join(', ');
      }
      if (!attars && Array.isArray(window.NURAAN_COMBOS)) {
        const combo = window.NURAAN_COMBOS.find(c => c.id === it.id || c.name === it.name);
        if (combo && Array.isArray(combo.itemsIncluded)) {
          attars = combo.itemsIncluded.join(', ');
        }
      }
      return { ...it, attars };
    });

    const createRes = await fetch(`${apiBase}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: enrichedItems,
        shipping,
        subtotal: summary.grossSubtotal || totalAmount,
        discount: summary.discountAmount || 0,
        totalAmount
      })
    });

    const orderData = await createRes.json();
    if (!createRes.ok || !orderData.razorpayOrderId) {
      throw new Error(orderData.error || 'Could not initialize payment.');
    }

    try {
      localStorage.setItem('nuraan_pending_rzp_order', JSON.stringify({
        orderRef: orderData.orderRef,
        razorpayOrderId: orderData.razorpayOrderId,
        totalAmount,
        shipping,
        items: enrichedItems,
        summary,
        logged: false,
        createdAt: Date.now()
      }));
    } catch (e) {}

    if (typeof window.Razorpay !== 'function') {
      throw new Error('Razorpay checkout failed to load. Please refresh and try again.');
    }

    window._rzpCheckoutActive = true;
    const options = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency || 'INR',
      name: cfg.brandName || 'Nuraan Perfumes',
      description: `Order ${orderData.orderRef}`,
      order_id: orderData.razorpayOrderId,
      prefill: {
        name: shipping.name,
        contact: shipping.phone
      },
      notes: {
        order_ref: orderData.orderRef,
        city: shipping.city,
        state: shipping.state
      },
      theme: { color: '#163028' },
      handler: async function(rzpResponse) {
        try {
          const verifyRes = await fetch(`${apiBase}/api/verify-payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: rzpResponse.razorpay_order_id,
              razorpay_payment_id: rzpResponse.razorpay_payment_id,
              razorpay_signature: rzpResponse.razorpay_signature
            })
          });
          const verified = await verifyRes.json();
          if (!verifyRes.ok || !verified.ok) {
            throw new Error(verified.error || 'Payment verification failed.');
          }

          window._rzpCheckoutActive = false;
          try { localStorage.removeItem('nuraan_pending_rzp_order'); } catch (e) {}

          if (typeof window.logOrderToGoogleSheet === 'function') {
            window.logOrderToGoogleSheet('Website Razorpay', summary, { ...shipping, paymentMethod: 'prepaid' }, verified.orderRef);
          }

          if (typeof window.clearSelection === 'function') {
            window.clearSelection();
          }

          showRazorpaySuccessConfirmation(verified.orderRef, verified.invoiceNo, verified.invoiceUrl, totalAmount, shipping, enrichedItems);
        } catch (verifyErr) {
          if (window.SocialCheckout) {
            window.SocialCheckout.showToast(verifyErr.message || 'Verification error. Contact support.', 'error');
          }
        }
      },
      modal: {
        ondismiss: function() {
          window._rzpCheckoutActive = false;
          checkPendingRazorpayOrder();
        }
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function(failRes) {
      window._rzpCheckoutActive = false;
      const msg = (failRes && failRes.error && failRes.error.description) || 'Payment failed or cancelled.';
      if (window.SocialCheckout) window.SocialCheckout.showToast(msg, 'error');
    });
    rzp.open();
  } catch (err) {
    window._rzpCheckoutActive = false;
    if (window.SocialCheckout) {
      window.SocialCheckout.showToast(err.message || 'Payment error. Please try again.', 'error');
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  }
};
