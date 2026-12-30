/**
 * ==============================================================================
 * NURAAN PERFUMES — SOCIAL CHECKOUT ENGINE
 * Direct WhatsApp Business (+91 8591059608) & Instagram (@Nuraanperfumes)
 * Zero Payment Gateway Friction • Deep-link messaging with Auto-Copy
 * ==============================================================================
 */

const SocialCheckout = {
  /**
   * Order a single fragrance on WhatsApp
   */
  orderOnWhatsApp: function(product, sizeType = '12ml') {
    const config = window.NURAAN_CONFIG || {};
    const phone = config.whatsappNumber || "918591059608";
    const brandName = config.brandName || "Nuraan Perfumes";
    
    const is12ml = sizeType === '12ml';
    const sizeLabel = is12ml ? "12ml Single Roll-On Bottle (Luxury Box)" : "3ml Discovery Option";
    const price = is12ml ? product.price12ml : product.price3mlOption;
    const currency = config.currencySymbol || "₹";

    const message = 
`✦ *NEW ORDER INQUIRY — ${brandName.toUpperCase()}* ✦

Hello Nuraan Perfumes,
I would like to place an order for:

• *Fragrance:* ${product.name}
• *Collection:* ${product.collection} Collection
• *Format:* ${sizeLabel}
• *Price:* ${currency}${price.toLocaleString('en-IN')}
• *Product Code:* #${product.id.toUpperCase()}

Please share your UPI / GPay / Bank details and estimated dispatch timeline.

*My Shipping Details:*
Name: 
Delivery Address: 
Pincode & City: 
Phone: 

Thank you!`;

    const encoded = encodeURIComponent(message);
    const waUrl = `https://wa.me/${phone}?text=${encoded}`;
    window.open(waUrl, '_blank');
  },

  /**
   * Helper to launch Instagram DM reliably on both mobile and desktop without popup blocking
   */
  openInstagramDM: function(igHandle, summaryText, successMessage) {
    const handle = (igHandle || "nuraan_perfumes").replace(/^@/, '').trim();
    // Meta official direct link for Instagram DM (ig.me/m/{username})
    const dmUrl = `https://ig.me/m/${handle}`;
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '');
    
    function navigateToInstagram() {
      if (isMobile) {
        window.location.href = dmUrl;
      } else {
        try {
          const opened = window.open(dmUrl, '_blank', 'noopener,noreferrer');
          if (!opened || opened.closed || typeof opened.closed === 'undefined') {
            window.location.href = dmUrl;
          }
        } catch (e) {
          window.location.href = dmUrl;
        }
      }
    }

    // Copy pre-formatted order summary to clipboard, then launch Instagram DM
    SocialCheckout.copyToClipboard(summaryText, function() {
      SocialCheckout.showToast(successMessage || `✓ Copied inquiry to clipboard! Opening Instagram DM with @${handle}... (Paste into chat)`, "success");
      setTimeout(navigateToInstagram, 180);
    });
  },

  /**
   * Inquire about a fragrance on Instagram DM with auto-copied summary
   */
  inquireOnInstagram: function(product, sizeType = '12ml') {
    const config = window.NURAAN_CONFIG || {};
    const igHandle = config.instagramHandle || "nuraan_perfumes";
    const is12ml = sizeType === '12ml';
    const sizeLabel = is12ml ? "12ml Single Roll-on" : "3ml Discovery Option";
    const price = is12ml ? product.price12ml : product.price3mlOption;
    const currency = config.currencySymbol || "₹";

    const summary = `Nuraan Perfumes Inquiry: ${product.name} [Code: #${product.id}] - ${sizeLabel} (${currency}${price})`;
    SocialCheckout.openInstagramDM(igHandle, summary, `✓ Copied "${product.name}" summary! Opening Instagram DM...`);
  },

  /**
   * Order a Curated Gift Set on WhatsApp with Multi-Box Volume Tier Support
   */
  orderComboOnWhatsApp: function(combo, bundleQty = 1) {
    const config = window.NURAAN_CONFIG || {};
    const phone = config.whatsappNumber || "918591059608";
    const brandName = config.brandName || "Nuraan Perfumes";
    const currency = config.currencySymbol || "₹";

    const qty = Number(bundleQty) || 1;
    let activePrice = 999;
    let activeMRP = 2499;
    let tierNote = "Standard Luxury Gift Coffret Offer";

    let mixMatchNote = "";
    if (qty === 2) {
      activePrice = 1699;
      activeMRP = 4998;
      tierNote = "✦ Special Bundle: 30% Off 2nd Box (Save ₹3,299)";
      mixMatchNote = `• *Mix & Match:* 2 Boxes (Please confirm if you want 2 × ${combo.name} or want to Mix & Match with Arabic, Oud, or Women's sets)\n`;
    } else if (qty === 4) {
      activePrice = 2999;
      activeMRP = 9996;
      tierNote = "VIP Offer: Buy 3, Get 1 FREE (Save ₹6,997)";
      mixMatchNote = `• *Mix & Match:* Complete 4-Coffret Library (1 × French, 1 × Arabic, 1 × Women's, 1 × Oud — or specify your preferred 4 sets)\n`;
    } else if (qty > 1) {
      activePrice = qty * 999;
      activeMRP = qty * 2499;
    }

    const formatName = `${qty} × (6 × 3ml Precision Roll-on Luxury Gift Coffret)`;
    const itemsList = combo.itemsIncluded ? combo.itemsIncluded.join(", ") : "";

    const message = 
`✦ *GIFT SET ORDER — ${brandName.toUpperCase()}* ✦

Hello Nuraan Perfumes,
I would like to order this curated Gift Set offer:

• *Set Selected:* ${combo.name}
• *Quantity:* ${qty} Gift Set${qty > 1 ? 's' : ''}
• *Format:* ${formatName}
• *Offer Applied:* ${tierNote}
${mixMatchNote}• *Attars in Set:* ${itemsList}
• *Total Payable:* ${currency}${activePrice.toLocaleString('en-IN')} (MRP: ${currency}${activeMRP.toLocaleString('en-IN')})
• *Shipping:* Free Express All-India Dispatch

Please share your UPI / GPay details and estimated dispatch schedule.

*Shipping Information:*
Name: 
Delivery Address: 
City & Pincode: 
Contact Phone: 

Thank you!`;

    const encoded = encodeURIComponent(message);
    const waUrl = `https://wa.me/${phone}?text=${encoded}`;
    window.open(waUrl, '_blank');
  },

  /**
   * Inquire about a Curated Gift Set on Instagram DM
   */
  inquireComboOnInstagram: function(combo, bundleQty = 1) {
    const config = window.NURAAN_CONFIG || {};
    const igHandle = config.instagramHandle || "nuraan_perfumes";
    const currency = config.currencySymbol || "₹";

    const qty = Number(bundleQty) || 1;
    let activePrice = 999;
    if (qty === 2) activePrice = 1699;
    else if (qty === 4) activePrice = 2999;
    else if (qty > 1) activePrice = qty * 999;

    const formatLabel = `${qty} × 6 × 3ml Luxury Gift Set${qty > 1 ? 's' : ''}`;
    const summary = `Nuraan Perfumes Order: ${combo.name} (${formatLabel}) - ${currency}${activePrice.toLocaleString('en-IN')}`;

    SocialCheckout.openInstagramDM(igHandle, summary, `✓ Copied "${combo.name}" details! Opening Instagram DM...`);
  },

  /**
   * Order a Custom "Build Your Own" Gift Set on WhatsApp
   */
  orderCustomBoxOnWhatsApp: function(size, selectedAttars, price) {
    const config = window.NURAAN_CONFIG || {};
    const phone = config.whatsappNumber || "918591059608";
    const brandName = config.brandName || "Nuraan Perfumes";
    const currency = config.currencySymbol || "₹";

    if (!selectedAttars || selectedAttars.length === 0) {
      SocialCheckout.showToast("Please choose at least 1 attar for your custom box!", "error");
      return;
    }

    let itemsFormatted = "";
    selectedAttars.forEach((attarName, idx) => {
      itemsFormatted += `  ${idx + 1}. *${attarName}*\n`;
    });

    const activePrice = price || config.customBox3mlPrice || 999;

    const message = 
`✦ *BESPOKE CUSTOM GIFT SET — ${brandName.toUpperCase()}* ✦

Hello Nuraan Perfumes,
I have customized my own Attar Gift Set with the following ${selectedAttars.length} attars:

• *Box Format:* Custom 6 × 3ml Precision Roll-on Gift Coffret
• *Special Price:* ${currency}${activePrice.toLocaleString('en-IN')} (MRP: ₹2,499)

*My Selected Attars:*
${itemsFormatted}
Please share payment details (UPI/GPay/Bank) and shipping timeline.

*My Shipping Address:*
Name: 
Address: 
Pincode & City: 
Phone: 

Thank you!`;

    const encoded = encodeURIComponent(message);
    const waUrl = `https://wa.me/${phone}?text=${encoded}`;
    window.open(waUrl, '_blank');
  },

  /**
   * Inquire about Custom Gift Set on Instagram DM
   */
  inquireCustomBoxOnInstagram: function(size, selectedAttars, price) {
    const config = window.NURAAN_CONFIG || {};
    const igHandle = config.instagramHandle || "nuraan_perfumes";
    const currency = config.currencySymbol || "₹";

    if (!selectedAttars || selectedAttars.length === 0) {
      SocialCheckout.showToast("Please choose at least 1 attar for your custom box!", "error");
      return;
    }

    const activePrice = price || config.customBox3mlPrice || 999;
    const summary = `Nuraan Perfumes Inquiry: Custom 6 × 3ml Gift Set [${selectedAttars.join(', ')}] - ${currency}${activePrice}`;

    SocialCheckout.openInstagramDM(igHandle, summary, `✓ Copied custom gift set details! Opening Instagram DM...`);
  },

  /**
   * Unified Cart Volume Discounts & Bundle Calculation Engine
   * • 12ml Wardrobe Gamification:
   *   1-2 bottles: 0% discount
   *   3 bottles: 10% discount
   *   4 bottles: 15% discount
   *   5 bottles: 20% discount
   *   6+ bottles: 25% discount (Maximum 12ml Wardrobe Savings)
   * • Universal Gift Set Cross-Set Bundling:
   *   1 set: ₹999
   *   2 sets: ₹1,699 (30% off 2nd box — saves ₹299)
   *   3 sets: ₹2,698 (nudge to add 4th)
   *   4 sets: ₹2,999 (Buy 3, Get 1 FREE — saves ₹997)
   *   5+ sets: ₹2,999 + (n - 4) * ₹750
   */
  calculateCartSummary: function(items) {
    const list = items || [];
    const bottles12ml = [];
    const giftSets = [];
    const packs1ml = [];
    const otherItems = [];

    list.forEach(item => {
      const is1ml = Boolean(
        item.is1mlPack ||
        (item.size && /1ml/i.test(item.size)) ||
        (item.name && /1ml\s*(discovery|box|pack)/i.test(item.name))
      );
      const isSet = !is1ml && Boolean(
        item.isGiftSet || 
        item.isCombo || 
        (item.size && (item.size.toLowerCase().includes('set') || item.size.toLowerCase().includes('coffret') || item.size.toLowerCase().includes('box'))) ||
        (item.name && item.name.toLowerCase().includes('gift set'))
      );

      if (is1ml) {
        packs1ml.push(item);
      } else if (isSet) {
        giftSets.push(item);
      } else if (item.size === '12ml') {
        bottles12ml.push(item);
      } else {
        otherItems.push(item);
      }
    });

    // 1. 12ml bottles calculations (sum of item quantities)
    const n12 = bottles12ml.reduce((sum, b) => sum + (Number(b.qty) || 1), 0);
    const subtotal12ml = bottles12ml.reduce((sum, b) => sum + ((Number(b.price) || 0) * (Number(b.qty) || 1)), 0);
    let disc12Pct = 0;
    let disc12Label = '';

    if (n12 >= 6) {
      disc12Pct = 0.25;
      disc12Label = '25% Off (6+ Bottle Wardrobe Tier)';
    } else if (n12 === 5) {
      disc12Pct = 0.20;
      disc12Label = '20% Off (5-Bottle Wardrobe Tier)';
    } else if (n12 === 4) {
      disc12Pct = 0.15;
      disc12Label = '15% Off (4-Bottle Wardrobe Tier)';
    } else if (n12 === 3) {
      disc12Pct = 0.10;
      disc12Label = '10% Off (3-Bottle Wardrobe Tier)';
    }

    const disc12Amount = Math.round(subtotal12ml * disc12Pct);
    const payable12ml = subtotal12ml - disc12Amount;

    // 2. Gift sets calculations (Universal pooling across all variants, sum of quantities)
    const nSets = giftSets.reduce((sum, s) => sum + (Number(s.qty) || 1), 0);
    const subtotalSets = nSets * 999;
    let payableSets = 0;
    let discSetsLabel = '';

    if (nSets === 0) {
      payableSets = 0;
    } else if (nSets === 1) {
      payableSets = 999;
      discSetsLabel = 'Standard Gift Set Offer';
    } else if (nSets === 2) {
      payableSets = 1699;
      discSetsLabel = '30% Off 2nd Box (2-Set Bundle Offer)';
    } else if (nSets === 3) {
      payableSets = 2698;
      discSetsLabel = '2-Set Bundle + 1 Box';
    } else if (nSets === 4) {
      payableSets = 2999;
      discSetsLabel = 'Buy 3, Get 1 FREE (Complete 4-Set Collection)';
    } else {
      payableSets = 2999 + ((nSets - 4) * 750);
      discSetsLabel = `Complete 4-Set Collection + ${nSets - 4} Extra @ ₹750/ea`;
    }

    const discSetsAmount = subtotalSets - payableSets;

    // 2B. 1ml Discovery Packs calculations (₹299/pack • Buy 3, Get 1 FREE @ ₹897)
    const n1ml = packs1ml.reduce((sum, p) => sum + (Number(p.qty) || 1), 0);
    const subtotal1ml = n1ml * 299;
    const free1mlCount = Math.floor(n1ml / 4);
    const disc1mlAmount = free1mlCount * 299;
    const payable1ml = subtotal1ml - disc1mlAmount;
    const disc1mlLabel = free1mlCount > 0
      ? `Buy 3, Get 1 FREE (${free1mlCount} Free 1ml Pack${free1mlCount > 1 ? 's' : ''})`
      : '';

    // 3. Other items
    const subtotalOther = otherItems.reduce((sum, o) => sum + ((Number(o.price) || 0) * (Number(o.qty) || 1)), 0);

    // 4. Repeat Patron / Order ID Discount Engine
    let repeatDiscountAmount = 0;
    let repeatDiscountPct = 0;
    let repeatOrderId = '';
    const basePayable = payable12ml + payableSets + payable1ml + subtotalOther;
    if (window.appliedRepeatDiscount && window.appliedRepeatDiscount.pct) {
      repeatDiscountPct = window.appliedRepeatDiscount.pct;
      repeatOrderId = window.appliedRepeatDiscount.orderId;
      repeatDiscountAmount = Math.round(basePayable * (repeatDiscountPct / 100));
    }

    // 4B. First-Time Visitor WELCOME100 Discount (Non-stackable with bundle tiers or Repeat Patron)
    const config = window.NURAAN_CONFIG || {};
    const welcomeEnabled = config.welcome100Enabled !== false;
    const welcomeMin = Number(config.welcome100MinOrder) || 799;
    const welcomeDisc = Number(config.welcome100Discount) || 100;
    let welcome100Amount = 0;
    if (
      welcomeEnabled &&
      window.appliedWelcome100 === true &&
      repeatDiscountAmount === 0 &&
      disc12Amount === 0 &&
      discSetsAmount === 0 &&
      disc1mlAmount === 0 &&
      basePayable >= welcomeMin
    ) {
      welcome100Amount = welcomeDisc;
    }

    const grossSubtotal = subtotal12ml + subtotalSets + subtotal1ml + subtotalOther;
    const totalDiscount = disc12Amount + discSetsAmount + disc1mlAmount + repeatDiscountAmount + welcome100Amount;
    const finalPayable = Math.max(0, basePayable - repeatDiscountAmount - welcome100Amount);

    // 5. Free 1ml Tester Vials (Disabled: 1ml vials currently out of stock)
    const freeVials12ml = 0;
    const freeVialsSets = 0;
    const totalFreeVials = 0;
    const totalItemsQty = list.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);

    return {
      bottles12ml,
      giftSets,
      packs1ml,
      otherItems,
      n12,
      nSets,
      n1ml,
      totalItemsQty,
      freeVials12ml,
      freeVialsSets,
      totalFreeVials,
      subtotal12ml,
      disc12Pct,
      disc12Label,
      disc12Amount,
      payable12ml,
      subtotalSets,
      discSetsAmount,
      discSetsLabel,
      payableSets,
      subtotal1ml,
      disc1mlAmount,
      disc1mlLabel,
      payable1ml,
      repeatDiscountAmount,
      repeatDiscountPct,
      repeatOrderId,
      welcome100Amount,
      grossSubtotal,
      totalDiscount,
      finalPayable
    };
  },

  /**
   * Order a Multi-Item Scent Selection List on WhatsApp
   */
  orderSelectionListOnWhatsApp: function(items, totalAmount, upiOrderMeta) {
    const config = window.NURAAN_CONFIG || {};
    const phone = config.whatsappNumber || "918591059608";
    const brandName = config.brandName || "Nuraan Perfumes";
    const currency = config.currencySymbol || "₹";

    if (!items || items.length === 0) {
      SocialCheckout.showToast("Your Cart is empty! Add items to your cart first.", "error");
      return;
    }

    const summary = SocialCheckout.calculateCartSummary(items);
    if (summary.welcome100Amount > 0 && typeof window.markWelcome100Redeemed === 'function') {
      window.markWelcome100Redeemed();
    }

    let itemsFormatted = "";
    items.forEach((item, idx) => {
      const isSet = Boolean(
        item.isGiftSet || 
        item.isCombo || 
        (item.size && (item.size.toLowerCase().includes('set') || item.size.toLowerCase().includes('coffret') || item.size.toLowerCase().includes('box'))) ||
        (item.name && item.name.toLowerCase().includes('gift set'))
      );
      const qty = Number(item.qty) || 1;
      const sizeTag = isSet ? '6 × 3ml Precision Coffret' : (item.size === '12ml' ? '12ml Precision Roll-on' : '3ml Discovery Option');
      const unitP = item.price || (isSet ? 999 : 499);
      const lineTotal = unitP * qty;
      const skuTag = item.sku ? ` [${item.sku}]` : '';
      const qtyTag = qty > 1 ? `${qty} × ` : '';
      itemsFormatted += `  ${idx + 1}. ${qtyTag}*${item.name}*${skuTag} (${sizeTag}) — ${currency}${lineTotal.toLocaleString('en-IN')}\n`;
      if (item.customNotes) {
        itemsFormatted += `     └ *Custom Scents:* ${item.customNotes}\n`;
      }
    });

    let discountBreakdown = "";
    if (summary.totalDiscount > 0) {
      discountBreakdown += `\n• *Gross Subtotal:* ${currency}${summary.grossSubtotal.toLocaleString('en-IN')}\n`;
      if (summary.disc12Amount > 0) {
        discountBreakdown += `• *12ml Wardrobe Discount (${summary.disc12Label}):* -${currency}${summary.disc12Amount.toLocaleString('en-IN')}\n`;
      }
      if (summary.discSetsAmount > 0) {
        discountBreakdown += `• *Gift Set Bundle Savings (${summary.discSetsLabel}):* -${currency}${summary.discSetsAmount.toLocaleString('en-IN')}\n`;
      }
      if (summary.repeatDiscountAmount > 0) {
        discountBreakdown += `• *Repeat Patron Reward (${summary.repeatDiscountPct}% OFF via #${summary.repeatOrderId}):* -${currency}${summary.repeatDiscountAmount.toLocaleString('en-IN')}\n`;
      }
      if (summary.welcome100Amount > 0) {
        discountBreakdown += `• *First-Time Welcome Offer (${config.welcome100Code || 'WELCOME100'}):* -${currency}${summary.welcome100Amount.toLocaleString('en-IN')}\n`;
      }
    }

    const countDetails = [];
    if (summary.n12 > 0) countDetails.push(`${summary.n12} × 12ml Bottle${summary.n12 > 1 ? 's' : ''}`);
    if (summary.nSets > 0) countDetails.push(`${summary.nSets} × Gift Set${summary.nSets > 1 ? 's' : ''}`);
    if (summary.otherItems.length > 0) {
      const nOther = summary.otherItems.reduce((s, o) => s + (Number(o.qty) || 1), 0);
      countDetails.push(`${nOther} × Other Item${nOther > 1 ? 's' : ''}`);
    }
    const freeVialLine = '';
    const paymentLine = upiOrderMeta && upiOrderMeta.orderId
      ? `\n• *UPI Payment Reference:* Order #${upiOrderMeta.orderId} (Paid via UPI to ${upiOrderMeta.upiId || config.upiId || ''})`
      : '';
    const nextStepLine = upiOrderMeta && upiOrderMeta.orderId
      ? `I have completed the UPI payment of ${currency}${summary.finalPayable.toLocaleString('en-IN')} with Order Ref #${upiOrderMeta.orderId}. Please confirm dispatch.`
      : `Please share your UPI / GPay / Bank details and confirm estimated delivery timeline.`;

    const shippingBlock = (upiOrderMeta && upiOrderMeta.shipping)
      ? `*My Shipping Information:*
Name: ${upiOrderMeta.shipping.name}
Delivery Address: ${upiOrderMeta.shipping.address}
City & State: ${upiOrderMeta.shipping.city}${upiOrderMeta.shipping.state ? ', ' + upiOrderMeta.shipping.state : ''} - ${upiOrderMeta.shipping.pincode}
Contact Phone: ${upiOrderMeta.shipping.phone}`
      : `*My Shipping Information:*
Name: 
Delivery Address: 
City & Pincode: 
Contact Phone: `;

    const message = 
`✦ *NEW MULTI-ITEM ORDER — ${brandName.toUpperCase()}* ✦

Hello Nuraan Perfumes,
I would like to place an order for the following items:

${itemsFormatted}
• *Total Items:* ${summary.totalItemsQty} Piece${summary.totalItemsQty > 1 ? 's' : ''} (${countDetails.join(', ')})${freeVialLine}${discountBreakdown}
• *Total Payable:* ${currency}${summary.finalPayable.toLocaleString('en-IN')}
• *Shipping:* Free Express All-India Dispatch${paymentLine}

${nextStepLine}

${shippingBlock}

Thank you!`;

    const encoded = encodeURIComponent(message);
    const waUrl = `https://wa.me/${phone}?text=${encoded}`;
    window.open(waUrl, '_blank');
  },

  /**
   * Inquire about a Multi-Item Scent Selection List on Instagram DM
   */
  inquireSelectionListOnInstagram: function(items, totalAmount) {
    const config = window.NURAAN_CONFIG || {};
    const igHandle = config.instagramHandle || "nuraan_perfumes";
    const currency = config.currencySymbol || "₹";

    if (!items || items.length === 0) {
      SocialCheckout.showToast("Your Cart is empty! Add items to your cart first.", "error");
      return;
    }

    const summary = SocialCheckout.calculateCartSummary(items);
    const itemSummaries = items.map(item => {
      const qty = Number(item.qty) || 1;
      const qtyPrefix = qty > 1 ? `${qty} × ` : '';
      let desc = `${qtyPrefix}${item.name}${item.sku ? ' [' + item.sku + ']' : ''} (${item.size || '12ml'})`;
      if (item.customNotes) desc += ` [Scents: ${item.customNotes}]`;
      return desc;
    }).join(", ");
    const vialNote = summary.totalFreeVials > 0 ? ` + ${summary.totalFreeVials} Free 1ml Vials` : '';
    const summaryText = `Nuraan Perfumes Cart Inquiry (${summary.totalItemsQty} pcs${vialNote} • ${currency}${summary.finalPayable.toLocaleString('en-IN')}): ${itemSummaries}`;

    SocialCheckout.openInstagramDM(igHandle, summaryText, `✓ Copied cart summary! Opening Instagram DM...`);
  },

  /**
   * General Concierge WhatsApp Assistance
   */
  openConciergeWhatsApp: function(customQuery = '') {
    const config = window.NURAAN_CONFIG || {};
    const phone = config.whatsappNumber || "918591059608";
    const defaultText = customQuery || 
`Hello Nuraan Perfumes,

I need some personalized fragrance guidance. Could you please recommend an attar based on my preferences?

Thank you!`;

    const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(defaultText)}`;
    window.open(waUrl, '_blank');
  },

  copyToClipboard: function(text, callback) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text)
        .then(function() {
          if (callback) callback();
        })
        .catch(function() {
          SocialCheckout.fallbackCopy(text, callback);
        });
    } else {
      SocialCheckout.fallbackCopy(text, callback);
    }
  },

  fallbackCopy: function(text, callback) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      if (callback) callback();
    } catch (err) {
      console.error('Fallback clipboard error', err);
      if (callback) callback();
    }
    document.body.removeChild(textArea);
  },

  showToast: function(message, type = "info") {
    let container = document.getElementById("nuraan-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "nuraan-toast-container";
      container.className = "nuraan-toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `nuraan-toast nuraan-toast-${type}`;
    toast.innerHTML = `
      <div class="toast-content">
        <span class="toast-icon">✦</span>
        <span class="toast-message">${message}</span>
      </div>
    `;

    container.appendChild(toast);
    setTimeout(() => toast.classList.add("show"), 10);
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  }
};

// Aliases for standard API invocations
SocialCheckout.checkoutViaWhatsApp = SocialCheckout.orderSelectionListOnWhatsApp;
SocialCheckout.checkoutViaInstagram = SocialCheckout.inquireSelectionListOnInstagram;

window.SocialCheckout = SocialCheckout;
