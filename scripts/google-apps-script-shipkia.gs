/**
 * ==============================================================================
 * NURAAN PERFUMES — FULL GOOGLE APPS SCRIPT (ORDERS + REVIEWS + SHIPKIA)
 * ==============================================================================
 * SETUP:
 * 1. Paste this entire file into Extensions -> Apps Script -> Code.gs and Save.
 * 2. In Project Settings -> Script Properties, ensure you have:
 *      - SHIPKIA_BASE_URL  : https://api.shipkia.com
 *      - SHIPKIA_API_KEY   : Your Shipkia x-api-key
 *      - SHIPKIA_PICKUP_ID : Your Shipkia pickup_address ID
 * 3. Add an Installable Trigger (Triggers -> + Add Trigger):
 *      - Function: onSheetEdit | Event source: From spreadsheet | Event type: On edit
 * 4. If you get a UrlFetchApp permission error, run `authorizeShipkia` once.
 * 5. Run `testFirstOrder` to verify 1st order creation + vendor quotes.
 * 6. Deploy -> Manage deployments -> Edit -> New version.
 * ==============================================================================
 */

const SPREADSHEET_ID = '1tYv3NN8dPWUWO0zTDuxyvogjDai9C2kVcr_44MfHssY';
const ORDERS_SHEET = 'Orders & Sales Tracker';
const PENDING_UPI_SHEET = 'Pending UPI Attempts';
const REVIEWS_SHEET = 'Customer Reviews';
const SHIPMENTS_TAB_NAME = 'Order Shipments';
const SHIP_PREFIX = 'Ship with this vendor: ';

// Notification settings:
const OWNER_ALERT_EMAIL = ''; // Blank = Google Sheet owner email
const CALLMEBOT_PHONE = '';   // Optional free WhatsApp alert phone (e.g. '918591059608')
const CALLMEBOT_APIKEY = '';  // Optional CallMeBot API key

function sendOwnerAlerts(subject, message) {
  try {
    const email = OWNER_ALERT_EMAIL || Session.getEffectiveUser().getEmail();
    if (email) MailApp.sendEmail(email, subject, message);
  } catch (e) {}
  try {
    if (CALLMEBOT_PHONE && CALLMEBOT_APIKEY) {
      const url = 'https://api.callmebot.com/whatsapp.php?phone=' +
        encodeURIComponent(CALLMEBOT_PHONE) + '&text=' + encodeURIComponent(message) +
        '&apikey=' + encodeURIComponent(CALLMEBOT_APIKEY);
      UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    }
  } catch (e) {}
}

// Vendor columns K..Q (1-based column indices 11..17) in "Order Shipments"
const VENDOR_COLUMNS = [
  { col: 11, key: 'delhivery',   label: 'Delhivery' },
  { col: 12, key: 'bluedart',    label: 'BlueDart' },
  { col: 13, key: 'ekart',       label: 'Ekart' },
  { col: 14, key: 'xpressbees',  label: 'Xpressbees' },
  { col: 15, key: 'shreemaruti', label: 'Shree Maruti' },
  { col: 16, key: 'shadowfax',   label: 'Shadowfax' },
  { col: 17, key: 'amazon',      label: 'Amazon' }
];

const COL_ORDER_ID         = 1;  // A
const COL_SHIPKIA_ORDER_ID = 2;  // B
const COL_DATE             = 3;  // C
const COL_CUSTOMER         = 4;  // D
const COL_CITY             = 5;  // E
const COL_PINCODE          = 6;  // F
const COL_PAYMENT          = 7;  // G
const COL_ORDER_VALUE      = 8;  // H
const COL_DIMENSIONS       = 9;  // I
const COL_WEIGHT           = 10; // J
const COL_SELECTED_VENDOR  = 18; // R
const COL_AWB              = 19; // S
const COL_FINAL_SHIPPING   = 20; // T
const COL_STATUS           = 21; // U
const COL_QUOTES_JSON      = 22; // V (hidden)
const COL_LABEL_PDF        = 23; // W
const INVOICE_FOLDER_NAME  = 'Nuraan Perfumes Invoices';
const LABEL_FOLDER_NAME    = 'Nuraan Perfumes Labels';

// "Orders & Sales Tracker" extra columns
const TRACKER_COL_INVOICE_PDF   = 36; // AJ
const TRACKER_COL_PINCODE       = 37; // AK
const TRACKER_COL_SHIPKIA_ID    = 38; // AL

/**
 * Custom Sheet Menu
 */
/**
 * Find a sheet by name ignoring accidental leading/trailing spaces or case
 */
function findSheet(ss, name) {
  const exact = ss.getSheetByName(name);
  if (exact) return exact;
  const target = String(name || '').trim().toLowerCase();
  return ss.getSheets().find(s => s.getName().trim().toLowerCase() === target) || null;
}

function isSameSheetName(actual, expected) {
  return String(actual || '').trim().toLowerCase() === String(expected || '').trim().toLowerCase();
}
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Shipkia')
    .addItem('Book Selected Row (from chosen vendor)', 'bookSelectedRowFromMenu')
    .addItem('Create Past Order & Invoice Only (Tracker Row)', 'createPastOrderAndInvoiceFromTracker')
    .addItem('Create Order & Get Quotes (Tracker Row)', 'createOrderAndGetQuotesFromTracker')
    .addItem('Generate Invoice Only (Selected Row)', 'generateInvoiceForSelectedRow')
    .addItem('Refresh Quotes for Selected Row', 'refreshSelectedRowQuotes')
    .addItem('Setup "Order Shipments" Tab', 'ensureShipmentsSheet')
    .addToUi();
}

/**
 * Webhook entry point:
 * 1. Handles Customer Reviews (type === 'review')
 * 2. Logs order rows to "Orders & Sales Tracker" (original behavior)
 * 3. Creates order in Shipkia, logs to "Order Shipments", and fetches vendor quotes
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

    // 1. Handle Customer Review submission if type === 'review'
    if (data.type === 'review') {
      const revSheet = findSheet(ss, REVIEWS_SHEET);
      if (revSheet) {
        revSheet.appendRow([
          new Date().toISOString().slice(0, 10),
          data.orderId || '',
          data.customerName || '',
          data.attar || '',
          data.rating || 5,
          data.reviewText || '',
          'Pending Approval',
          data.city || '',
          data.source || 'Website'
        ]);
      }
      return jsonResponse({ status: 'ok' });
    }

    // 2. Handle UPI Checkout Initiation (Logged separately in "Pending UPI Attempts")
    if (data.type === 'upi_attempt') {
      const pendingSheet = findSheet(ss, PENDING_UPI_SHEET);
      if (pendingSheet) {
        const pColA = pendingSheet.getRange('A2:A').getValues();
        let pRow = 2 + pColA.length;
        for (let i = 0; i < pColA.length; i++) {
          if (String(pColA[i][0]).trim() === '') {
            pRow = 2 + i;
            break;
          }
        }
        const itemsSummary = Array.isArray(data.items)
          ? data.items.map(it => `${it.qty || 1}x ${it.name}${it.customNotes ? ' [' + it.customNotes + ']' : ''}`).join(' | ')
          : '';
        const discText = (Number(data.discountAmount) || 0) > 0
          ? `₹${data.discountAmount} (${data.discountType || 'Discount'})`
          : 'None';

        pendingSheet.getRange(pRow, 1, 1, 11).setValues([[
          data.orderId || '',
          new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
          data.customerName || '',
          data.phone || '',
          data.city || '',
          data.shippingAddress || '',
          itemsSummary,
          Number(data.totalQty) || 1,
          discText,
          Number(data.sellingPrice) || 0,
          'Initiated'
        ]]);
      }
      return jsonResponse({ status: 'ok', type: 'upi_attempt' });
    }

    // 3. Log 1 SINGLE ROW PER ORDER to "Orders & Sales Tracker"
    const sheet = findSheet(ss, ORDERS_SHEET);
    if (!sheet) throw new Error('Sheet not found');

    const colA = sheet.getRange('A7:A').getValues();
    let targetRow = 7 + colA.length;
    let foundEmpty = false;
    let maxNum = 1000;
    const existingIds = {};

    for (let i = 0; i < colA.length; i++) {
      const val = String(colA[i][0]).trim();
      if (val === '' && !foundEmpty) {
        targetRow = 7 + i;
        foundEmpty = true;
      }
      if (val !== '') {
        existingIds[val.toUpperCase()] = true;
        const m = val.match(/^NP-(\d+)$/i);
        if (m) {
          const n = parseInt(m[1], 10);
          if (!isNaN(n) && n > maxNum) maxNum = n;
        }
      }
    }

    let orderId = String(data.orderId || '').trim();
    if (orderId && existingIds[orderId.toUpperCase()]) {
      // Idempotent deduplication: if both Cloudflare Worker & browser send the same paid orderId, skip duplicate row
      return jsonResponse({ status: 'ok', duplicate: true, orderId: orderId });
    }
    if (!orderId) {
      orderId = 'NP-' + (maxNum + 1);
    }
    data.orderId = orderId;

    const items = Array.isArray(data.items) && data.items.length > 0
      ? data.items
      : [{ name: 'Attar Order', size: '12ml', qty: Number(data.totalQty) || 1, unit_price: 499, isGiftSet: false, customNotes: '' }];

    const totalDiscount = Number(data.discountAmount) || 0;
    const discountType = data.discountType || 'None';
    const totalQtySum = items.reduce((s, it) => s + (Number(it.qty) || 1), 0) || 1;

    // Combine all items into 1 clean row
    const types = [];
    const variantParts = [];
    items.forEach(item => {
      const qty = Number(item.qty) || 1;
      const itemName = String(item.name || '').trim();
      const itemSize = String(item.size || '').trim();

      let pType = 'Single 12ml';
      let varText = itemName;

      if (/custom/i.test(itemName) && /1ml/i.test(itemSize + ' ' + itemName)) {
        pType = 'Custom (1ml Box)';
        varText = item.customNotes ? `Custom 6x1ml Box: ${item.customNotes}` : 'Custom 6x1ml Box';
      } else if (/custom/i.test(itemName)) {
        pType = 'Custom (3ml Box)';
        varText = item.customNotes ? `Custom 6x3ml Box: ${item.customNotes}` : 'Custom 6x3ml Box';
      } else if (/1ml discovery pack/i.test(itemName)) {
        pType = 'Combo (1ml Set)';
        varText = itemName;
      } else if (item.isGiftSet || /gift set/i.test(itemName) || /discovery/i.test(itemName)) {
        pType = 'Combo (3ml Set)';
        varText = itemName;
      } else if (/sample kit/i.test(itemName)) {
        pType = 'B2B Sample Kit (1ml)';
        varText = '24-Scent 1ml Kit';
      }

      if (!types.includes(pType)) types.push(pType);
      variantParts.push(qty > 1 && items.length > 1 ? `${qty}x ${varText}` : varText);
    });

    const combinedProductType = types.length === 1 ? types[0] : types.join(' + ');
    const combinedVariant = variantParts.join(', ');

    // Ensure formula columns (J, L:V, AA, AG:AH) exist on targetRow
    if (targetRow > 7 && String(sheet.getRange(targetRow, 13).getFormula()).trim() === '') {
      const tmplRow = Math.max(7, targetRow - 1);
      [10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 33, 34].forEach(col => {
        const srcFormula = sheet.getRange(tmplRow, col).getFormula();
        if (srcFormula) {
          sheet.getRange(tmplRow, col).copyTo(sheet.getRange(targetRow, col), SpreadsheetApp.CopyPasteType.PASTE_FORMULA, false);
        }
      });
    }

    // Cols A–I: 1 single row per order
    sheet.getRange(targetRow, 1, 1, 9).setValues([[
      orderId,
      data.source || 'Website UPI',
      data.date || new Date().toISOString().slice(0, 10),
      data.customerName || '',
      data.city || '',
      data.shippingAddress || '',
      combinedProductType,
      combinedVariant,
      totalQtySum
    ]]);

    // Col M: If multi-item order (e.g. Classic + Reserve 12ml), set exact grossSubtotal so totals stay 100% accurate
    if (items.length > 1 && Number(data.grossSubtotal) > 0) {
      sheet.getRange(targetRow, 13).setValue(Number(data.grossSubtotal));
    }

    // Cols N & O: Explicit Discount Amount & Type from website
    if (totalDiscount > 0) {
      sheet.getRange(targetRow, 14).setValue(totalDiscount);
      sheet.getRange(targetRow, 15).setValue(discountType);
    }

    // Cols W–Y: Payment Status, Payment Mode, Fulfillment Status
    const isPaidOnline = data.paymentStatus === 'Paid' || /razorpay/i.test(String(data.source || ''));
    const payStatus = isPaidOnline ? 'Paid' : 'Pending';
    const payMode = data.paymentMode || (isPaidOnline ? 'Razorpay' : 'UPI');
    sheet.getRange(targetRow, 23, 1, 3).setValues([[payStatus, payMode, 'Processing']]);

    // Col AB (28): Customer WhatsApp (normalize 10-digit Indian mobile to 91XXXXXXXXXX so Col AG wa.me/ link always opens)
    const rawPhoneDigits = String(data.phone || '').replace(/\D/g, '');
    const waPhone = rawPhoneDigits.length === 10 ? ('91' + rawPhoneDigits) : (rawPhoneDigits || data.phone || '');
    sheet.getRange(targetRow, 28).setValue(waPhone);

    // Col AJ (36): Tax Invoice URL (if provided by Razorpay Worker)
    if (data.invoiceUrl) {
      sheet.getRange(targetRow, TRACKER_COL_INVOICE_PDF).setValue(String(data.invoiceUrl));
    }

    // Col AK (37): Pincode
    if (data.pincode) {
      sheet.getRange(targetRow, TRACKER_COL_PINCODE).setValue(String(data.pincode));
    }

    // Mark matching Pending UPI Attempt as Confirmed
    try {
      const pendingSheet = findSheet(ss, PENDING_UPI_SHEET);
      if (pendingSheet && orderId) {
        const pColA = pendingSheet.getRange('A2:A').getValues();
        for (let i = 0; i < pColA.length; i++) {
          if (String(pColA[i][0]).trim().toUpperCase() === orderId.toUpperCase()) {
            pendingSheet.getRange(2 + i, 11).setValue('Confirmed');
          }
        }
      }
    } catch (pErr) {}

    // 4. Push 1 combined order to Shipkia & populate "Order Shipments" tab
    let shipkiaOrderId = '';
    let shipkiaError = '';
    try {
      shipkiaOrderId = processShipkiaForOrder(ss, data);
      if (shipkiaOrderId) {
        sheet.getRange(targetRow, TRACKER_COL_SHIPKIA_ID).setValue(shipkiaOrderId);
      }
    } catch (skErr) {
      shipkiaError = skErr.message;
    }

    // 5. Send instant Email (+ optional CallMeBot WhatsApp) alert
    sendOwnerAlerts(
      `Nuraan Order ${orderId} — ₹${data.sellingPrice || 0} (${data.customerName || 'Customer'})`,
      `New Nuraan Perfumes Order Confirmed!\n\n` +
      `Order ID: ${orderId}\n` +
      `Customer: ${data.customerName || ''} (${data.phone || ''})\n` +
      `Address: ${data.shippingAddress || ''}\n` +
      `Items (${totalQtySum}): ${combinedVariant}\n` +
      `Discount: ₹${totalDiscount} (${discountType})\n` +
      `Payable: ₹${data.sellingPrice || 0}\n` +
      `Shipkia ID: ${shipkiaOrderId || shipkiaError || 'Pending'}\n`
    );

    return jsonResponse({
      status: 'ok',
      row: targetRow,
      orderId: orderId,
      shipkiaOrderId: shipkiaOrderId,
      shipkiaError: shipkiaError || undefined
    });
  } catch (err) {
    return jsonResponse({ status: 'error', message: err.message });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Original doGet endpoint for website Order Lookup (?id=NP-1003)
 */
function doGet(e) {
  try {
    const orderId = (e && e.parameter && e.parameter.id) ? String(e.parameter.id).trim() : '';
    if (!orderId) {
      return jsonResponse({ status: 'ready' });
    }
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = findSheet(ss, ORDERS_SHEET);
    const rows = sheet.getRange('A7:AF').getDisplayValues();
    const matches = rows.filter(r => r[0].trim().toLowerCase() === orderId.toLowerCase());
    if (matches.length === 0) {
      return jsonResponse({ found: false });
    }
    const first = matches[0];
    return jsonResponse({
      found: true,
      orderId: first[0],
      date: first[2],
      customerName: first[3],
      city: first[4],
      paymentStatus: first[22],
      fulfillmentStatus: first[24],
      courierPartner: first[28],
      awb: first[29],
      trackingLink: first[30],
      estimatedDelivery: first[31]
    });
  } catch (err) {
    return jsonResponse({ error: err.message });
  }
}

/**
 * Create order in Shipkia, add row to "Order Shipments", and populate vendor dropdowns
 */
function processShipkiaForOrder(ss, payload) {
  const shipSheet = ensureShipmentsSheet(ss);
  const parcel = computeParcelSpecs(payload.items || []);

  const shipkiaOrder = createShipkiaOrder(payload, parcel);
  const shipkiaOrderId = shipkiaOrder.id || '';

  const rowIdx = shipSheet.getLastRow() + 1;
  const rowData = new Array(COL_QUOTES_JSON).fill('');
  rowData[COL_ORDER_ID - 1]         = payload.orderId || '';
  rowData[COL_SHIPKIA_ORDER_ID - 1] = shipkiaOrderId;
  rowData[COL_DATE - 1]             = payload.date || new Date().toISOString().slice(0, 10);
  rowData[COL_CUSTOMER - 1]         = payload.customerName || '';
  rowData[COL_CITY - 1]             = payload.city || '';
  rowData[COL_PINCODE - 1]          = payload.pincode || '';
  rowData[COL_PAYMENT - 1]          = payload.paymentMethod || 'prepaid';
  rowData[COL_ORDER_VALUE - 1]      = Number(payload.sellingPrice || 0);
  rowData[COL_DIMENSIONS - 1]       = `${parcel.length}x${parcel.breadth}x${parcel.height}`;
  rowData[COL_WEIGHT - 1]           = parcel.deadWeight;
  rowData[COL_STATUS - 1]           = shipkiaOrderId ? 'Quotes Pending' : 'Order Create Failed';

  shipSheet.getRange(rowIdx, 1, 1, rowData.length).setValues([rowData]);

  if (shipkiaOrderId) {
    populateVendorQuotes(shipSheet, rowIdx, shipkiaOrderId);
  }
  return shipkiaOrderId;
}

/**
 * Installable On-Edit Trigger:
 * Fires when you pick "Ship with this vendor: ..." in any vendor column (K..Q).
 * Books the shipment via Shipkia and updates both "Order Shipments" and "Orders & Sales Tracker".
 */
function onSheetEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  if (!isSameSheetName(sheet.getName(), SHIPMENTS_TAB_NAME)) return;

  const row = e.range.getRow();
  const col = e.range.getColumn();
  if (row <= 1) return;

  const vendorDef = VENDOR_COLUMNS.find(v => v.col === col);
  if (!vendorDef) return;

  const value = String(e.value || e.range.getValue() || '');
  if (!value.startsWith(SHIP_PREFIX)) return;

  bookVendorCell(sheet, row, vendorDef, value);
}

/**
 * Menu fallback: select any vendor cell with "Ship with this vendor: ..." and click
 * Shipkia -> Book Selected Row
 */
function bookSelectedRowFromMenu() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getActiveSheet();
  if (!isSameSheetName(sheet.getName(), SHIPMENTS_TAB_NAME)) {
    SpreadsheetApp.getUi().alert(`Please select a row in "${SHIPMENTS_TAB_NAME}".`);
    return;
  }
  const range = sheet.getActiveRange();
  const row = range.getRow();
  const col = range.getColumn();
  if (row <= 1) return;

  let vendorDef = VENDOR_COLUMNS.find(v => v.col === col);
  let value = String(range.getValue() || '');

  // If user clicked anywhere else on the row, scan K..Q for a "Ship with this vendor: ..." cell
  if (!vendorDef || !value.startsWith(SHIP_PREFIX)) {
    for (let i = 0; i < VENDOR_COLUMNS.length; i++) {
      const v = VENDOR_COLUMNS[i];
      const cellVal = String(sheet.getRange(row, v.col).getValue() || '');
      if (cellVal.startsWith(SHIP_PREFIX)) {
        vendorDef = v;
        value = cellVal;
        break;
      }
    }
  }

  if (!vendorDef || !value.startsWith(SHIP_PREFIX)) {
    sheet.getRange(row, COL_STATUS).setValue('Select "Ship with this vendor: ..." first');
    return;
  }

  bookVendorCell(sheet, row, vendorDef, value);
}

function bookVendorCell(sheet, row, vendorDef, value) {
  const shipkiaOrderId = String(sheet.getRange(row, COL_SHIPKIA_ORDER_ID).getValue() || '').trim();
  if (!shipkiaOrderId) {
    sheet.getRange(row, COL_STATUS).setValue('Missing Shipkia Order ID');
    return;
  }

  const afterPrefix = value.slice(SHIP_PREFIX.length);
  const modeMatch = afterPrefix.match(/^(.*?)\s*\(₹/);
  const selectedMode = modeMatch ? modeMatch[1].trim() : afterPrefix.trim();

  const quotesJson = String(sheet.getRange(row, COL_QUOTES_JSON).getValue() || '{}');
  let quoteMap = {};
  try { quoteMap = JSON.parse(quotesJson); } catch (_) {}

  const lookupKey = `${vendorDef.key}|${selectedMode.toLowerCase()}`;
  const quoteEntry = quoteMap[lookupKey];
  const quoteId = typeof quoteEntry === 'string' ? quoteEntry : (quoteEntry && quoteEntry.quoteId);

  if (!quoteId) {
    sheet.getRange(row, COL_STATUS).setValue('Quote ID not found — refresh quotes');
    return;
  }

  sheet.getRange(row, COL_STATUS).setValue(`Booking ${vendorDef.label}...`);
  SpreadsheetApp.flush();

  try {
    const booking = bookShipkiaShipment(shipkiaOrderId, quoteId);
    const totalShippingRupees =
      (Number(booking.freight_charges || 0) + Number(booking.cod_charges || 0)) / 100;

    const courierPartner = booking.courier_partner || vendorDef.label;
    const selectedVendorText = `${courierPartner} (${booking.courier_mode || selectedMode})`;
    const awb = booking.awb || '';
    const trackingUrl = buildTrackingUrl(courierPartner, awb);
    const etaText = (quoteEntry && quoteEntry.expectedDate)
      ? String(quoteEntry.expectedDate).slice(0, 10)
      : (quoteEntry && quoteEntry.tatDays != null ? `Estimated ${quoteEntry.tatDays} Business Days` : 'Estimated 2-3 Business Days');

    sheet.getRange(row, COL_SELECTED_VENDOR).setValue(selectedVendorText);
    sheet.getRange(row, COL_AWB).setValue(awb);
    sheet.getRange(row, COL_FINAL_SHIPPING).setValue(totalShippingRupees);
    sheet.getRange(row, COL_STATUS).setValue('Booked');

    const orderId = String(sheet.getRange(row, COL_ORDER_ID).getValue() || '').trim();

    // Fetch Shipkia Shipping Label PDF & save to Google Drive (Col W in Order Shipments)
    try {
      const labelUrl = fetchAndSaveLabelPdf(orderId || shipkiaOrderId, shipkiaOrderId);
      if (labelUrl) {
        sheet.getRange(row, COL_LABEL_PDF).setValue(labelUrl);
      }
    } catch (lblErr) {
      Logger.log('Label fetch error: ' + lblErr.message);
    }

    // Fetch Shipkia Invoice PDF & save to Google Drive
    let invoiceUrl = '';
    try {
      invoiceUrl = fetchAndSaveInvoicePdf(orderId || shipkiaOrderId, shipkiaOrderId);
    } catch (invErr) {
      Logger.log('Invoice fetch error: ' + invErr.message);
    }

    // Sync Status, Tracking, and Invoice PDF (AJ) to "Orders & Sales Tracker"
    // (Col AG "1-Click WhatsApp Dispatch" formula automatically picks up AJ)
    if (orderId) {
      syncBookingToOrdersTracker(orderId, selectedVendorText, awb, trackingUrl, etaText, invoiceUrl);
    }
  } catch (err) {
    sheet.getRange(row, COL_STATUS).setValue(`Booking Error: ${err.message}`);
  }
}

/**
 * Menu helper to re-fetch quotes for the currently selected row
 */
function refreshSelectedRowQuotes() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getActiveSheet();
  if (!isSameSheetName(sheet.getName(), SHIPMENTS_TAB_NAME)) {
    SpreadsheetApp.getUi().alert(`Please select a row in "${SHIPMENTS_TAB_NAME}".`);
    return;
  }
  const row = sheet.getActiveRange().getRow();
  if (row <= 1) return;
  const shipkiaOrderId = String(sheet.getRange(row, COL_SHIPKIA_ORDER_ID).getValue() || '').trim();
  if (!shipkiaOrderId) return;
  populateVendorQuotes(sheet, row, shipkiaOrderId);
}

/**
 * Compute outer parcel dimensions (cm, integer) and dead_weight (grams)
 * Single 12ml: 9 x 7 x 4 cm, 92g
 * Gift set:    16.5 x 15 x 3.5 cm (17 x 15 x 4 cm), 294g
 */
function computeParcelSpecs(items) {
  let qty12ml = 0;
  let qtyGiftSet = 0;
  let qty1mlPack = 0;
  let otherQty = 0;

  items.forEach(item => {
    const qty = Number(item.qty) || 1;
    const size = String(item.size || '').toLowerCase();
    const name = String(item.name || '').toLowerCase();
    const is1ml = size.includes('1ml') || name.includes('1ml');
    const isSet = !is1ml && (Boolean(item.isGiftSet) || size.includes('set') || size.includes('box') || size.includes('coffret'));
    if (is1ml) {
      qty1mlPack += qty;
    } else if (isSet) {
      qtyGiftSet += qty;
    } else if (size.includes('12ml') || !size) {
      qty12ml += qty;
    } else {
      otherQty += qty;
    }
  });

  const deadWeight = (qty12ml * 92) + (qtyGiftSet * 294) + (qty1mlPack * 120) + (otherQty * 92);

  if (qtyGiftSet === 0 && qty1mlPack === 0 && qty12ml <= 1 && otherQty === 0) {
    return { length: 9, breadth: 7, height: 4, deadWeight: Math.max(deadWeight, 92) };
  }
  if (qty1mlPack >= 1 && qtyGiftSet === 0 && qty12ml === 0 && otherQty === 0) {
    return { length: 12, breadth: 10, height: Math.max(3, qty1mlPack * 3), deadWeight: Math.max(deadWeight, 120) };
  }
  if (qtyGiftSet === 1 && qty1mlPack === 0 && qty12ml === 0 && otherQty === 0) {
    return { length: 17, breadth: 15, height: 4, deadWeight: 294 };
  }

  const baseL = qtyGiftSet > 0 ? 17 : (qty1mlPack > 0 ? 12 : 9);
  const baseB = qtyGiftSet > 0 ? 15 : (qty1mlPack > 0 ? 10 : Math.min(15, 7 * Math.max(1, Math.min(2, qty12ml + otherQty))));
  const totalHeight = Math.ceil((qtyGiftSet * 3.5) + (qty1mlPack * 3) + (Math.ceil((qty12ml + otherQty) / 2) * 4));

  return {
    length: baseL,
    breadth: baseB,
    height: Math.max(4, totalHeight),
    deadWeight: Math.max(deadWeight, 92)
  };
}

/**
 * Call Shipkia POST /oms/orders
 */
function createShipkiaOrder(payload, parcel) {
  const props = PropertiesService.getScriptProperties();
  const baseUrl = props.getProperty('SHIPKIA_BASE_URL') || 'https://api.shipkia.com';
  const apiKey  = props.getProperty('SHIPKIA_API_KEY');
  const pickup  = props.getProperty('SHIPKIA_PICKUP_ID');

  const scentParts = [];
  const items = (payload.items || []).map(i => {
    const nameStr = String(i.name || '').trim();
    const sizeStr = String(i.size || '').trim();
    const comboStr = (sizeStr + ' ' + nameStr).toLowerCase();
    const unitPrice = Math.round(Number(i.unit_price) || 0);

    let productName = unitPrice >= 600 ? 'Single 12ml (Reserve)' : 'Single 12ml (Classic)';
    let weight = 92;

    if (/sample kit|24-scent|24x1ml/i.test(comboStr)) {
      productName = 'B2B Sample Kit (24x1ml)';
      weight = 250;
    } else if (/1ml/i.test(comboStr) && /pack|set|box|custom|combo/i.test(comboStr)) {
      productName = 'Discovery Pack (6x1ml)';
      weight = 120;
    } else if (Boolean(i.isGiftSet) || /gift set|coffret|3ml set|3ml box|custom/i.test(comboStr)) {
      productName = 'Gift Set (6x3ml)';
      weight = 294;
    }

    const customStr = String(i.customNotes || '').trim();
    if (customStr && !nameStr.toLowerCase().includes(customStr.toLowerCase())) {
      scentParts.push(`${nameStr} (${customStr})`);
    } else if (nameStr) {
      scentParts.push(nameStr);
    }

    return {
      product_name: productName,
      quantity: Number(i.qty) || 1,
      unit_price: unitPrice,
      hsn_code: '33030050',
      tax_rate: 18,
      tax_preference: 'Inclusive',
      weight: weight
    };
  });

  const phoneDigits = String(payload.phone || '').replace(/\D/g, '');
  let formattedPhone = '';
  if (phoneDigits.length === 10) {
    formattedPhone = `+91-${phoneDigits}`;
  } else if (phoneDigits.length === 12 && phoneDigits.startsWith('91')) {
    formattedPhone = `+91-${phoneDigits.slice(2)}`;
  } else if (phoneDigits.length > 0) {
    formattedPhone = `+${phoneDigits}`;
  } else {
    throw new Error(`Missing phone number for ${payload.orderId || 'order'}`);
  }

  const postalCode = String(payload.pincode || '').replace(/\D/g, '');
  if (postalCode.length !== 6) {
    throw new Error(`Missing/invalid 6-digit pincode for ${payload.orderId || 'order'}`);
  }

  const noteParts = [];
  if (payload.source) noteParts.push(`Source: ${payload.source}`);
  if (scentParts.length > 0) noteParts.push(`Scents: ${scentParts.join('; ')}`);

  const body = {
    pickup_address: pickup,
    delivery_phone: formattedPhone,
    delivery_full_name: payload.customerName || 'Customer',
    delivery_address: payload.streetAddress || payload.shippingAddress || payload.city || 'India',
    delivery_postal_code: postalCode,
    delivery_landmark: payload.landmark || 'Near Main Road',
    is_billing_same: true,
    payment_method: payload.paymentMethod === 'cod' ? 'cod' : 'prepaid',
    order_channel: 'Website',
    additional_discount: Math.round(Number(payload.discountAmount || 0)),
    length: parcel.length,
    breadth: parcel.breadth,
    height: parcel.height,
    dead_weight: parcel.deadWeight,
    order_tag: payload.orderId || '',
    notes: noteParts.join(' | '),
    product_details: items
  };

  const res = UrlFetchApp.fetch(`${baseUrl}/oms/orders`, {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-api-key': apiKey },
    payload: JSON.stringify(body),
    muteHttpExceptions: true
  });

  const data = JSON.parse(res.getContentText() || '{}');
  if (!data.success || !data.result) {
    throw new Error(data.message || `HTTP ${res.getResponseCode()}`);
  }
  return data.result;
}

/**
 * Call Shipkia POST /oms/shipping/estimated-cost and build per-vendor dropdowns
 */
function populateVendorQuotes(sheet, rowIdx, shipkiaOrderId) {
  const props = PropertiesService.getScriptProperties();
  const baseUrl = props.getProperty('SHIPKIA_BASE_URL') || 'https://api.shipkia.com';
  const apiKey  = props.getProperty('SHIPKIA_API_KEY');

  const url = `${baseUrl}/oms/shipping/estimated-cost?order_id=${encodeURIComponent(shipkiaOrderId)}&forward=true`;
  const res = UrlFetchApp.fetch(url, {
    method: 'post',
    headers: { 'x-api-key': apiKey, 'Accept': 'application/json' },
    muteHttpExceptions: true
  });

  const data = JSON.parse(res.getContentText() || '{}');
  if (!data.success || !data.result) {
    sheet.getRange(rowIdx, COL_STATUS).setValue(`Quote Error: ${data.message || res.getResponseCode()}`);
    return;
  }

  const quoteMap = {};
  const byVendor = {};
  VENDOR_COLUMNS.forEach(v => { byVendor[v.key] = []; });

  Object.keys(data.result).forEach(key => {
    const q = data.result[key];
    if (!q || !q.quote_id) return;
    const courierKey = String(q.courier || '').toLowerCase().replace(/[^a-z]/g, '');
    const mode = String(q.mode || key).trim();
    const priceRs = Math.round((Number(q.total_charges || 0)) / 100);
    const tat = q.tat_days != null ? `${q.tat_days}d` : '?d';

    const matchedVendor = VENDOR_COLUMNS.find(v => courierKey.includes(v.key));
    if (!matchedVendor) return;

    quoteMap[`${matchedVendor.key}|${mode.toLowerCase()}`] = {
      quoteId: q.quote_id,
      tatDays: q.tat_days != null ? q.tat_days : null,
      expectedDate: q.expected_delivery_date || ''
    };
    byVendor[matchedVendor.key].push({ mode, priceRs, tat });
  });

  VENDOR_COLUMNS.forEach(v => {
    const options = byVendor[v.key].sort((a, b) => a.priceRs - b.priceRs);
    const cell = sheet.getRange(rowIdx, v.col);
    if (options.length === 0) {
      cell.clearDataValidations();
      cell.setValue('N/A');
      return;
    }

    const dropdownValues = options.map(o => `${SHIP_PREFIX}${o.mode} (₹${o.priceRs}, ${o.tat})`);
    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(dropdownValues, true)
      .setAllowInvalid(true)
      .build();

    cell.setDataValidation(rule);
    cell.setValue(`₹${options[0].priceRs} (${options[0].tat}) — ${options[0].mode}`);
  });

  sheet.getRange(rowIdx, COL_QUOTES_JSON).setValue(JSON.stringify(quoteMap));
  sheet.getRange(rowIdx, COL_STATUS).setValue('Quotes Ready — Pick Vendor');
}

/**
 * Call Shipkia POST /oms/shipping/order to book selected quote
 */
function bookShipkiaShipment(shipkiaOrderId, quoteId) {
  const props = PropertiesService.getScriptProperties();
  const baseUrl = props.getProperty('SHIPKIA_BASE_URL') || 'https://api.shipkia.com';
  const apiKey  = props.getProperty('SHIPKIA_API_KEY');

  const res = UrlFetchApp.fetch(`${baseUrl}/oms/shipping/order`, {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-api-key': apiKey },
    payload: JSON.stringify({ order_id: shipkiaOrderId, quote_id: quoteId }),
    muteHttpExceptions: true
  });

  const data = JSON.parse(res.getContentText() || '{}');
  if (!data.success || !data.result) {
    throw new Error(data.message || `HTTP ${res.getResponseCode()}`);
  }
  return data.result;
}

/**
 * Update all matching rows for Order ID in "Orders & Sales Tracker":
 * - Col Y  (25): "In Transit"
 * - Col AC (29): Courier
 * - Col AD (30): AWB
 * - Col AE (31): Tracking URL
 * - Col AF (32): ETA
 */
/**
 * Update all matching rows for Order ID in "Orders & Sales Tracker":
 * - Col Y  (25): "In Transit"
 * - Col AC (29): Courier
 * - Col AD (30): AWB
 * - Col AE (31): Tracking URL
 * - Col AF (32): ETA
 * - Col AJ (36): Invoice PDF
 * - Col AK (37): WhatsApp Link
 */
function syncBookingToOrdersTracker(orderId, courier, awb, trackingUrl, eta, invoiceUrl) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const tracker = findSheet(ss, ORDERS_SHEET);
  if (!tracker) return '';

  const lastRow = tracker.getLastRow();
  if (lastRow < 7) return '';

  const ids = tracker.getRange(7, 1, lastRow - 6, 1).getValues();
  const target = String(orderId).trim().toUpperCase();
  let customerPhone = '';

  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim().toUpperCase() === target) {
      const r = 7 + i;
      if (!customerPhone) {
        customerPhone = String(tracker.getRange(r, 28).getValue() || '').trim(); // Col AB
      }
      tracker.getRange(r, 25).setValue('In Transit');       // Column Y
      tracker.getRange(r, 29, 1, 4).setValues([[            // Columns AC–AF
        courier,
        awb,
        trackingUrl || '',
        eta || ''
      ]]);
      tracker.getRange(r, TRACKER_COL_INVOICE_PDF).setValue(invoiceUrl || ''); // Column AJ
    }
  }
  return customerPhone;
}

/**
 * Menu helper: Generate Invoice PDF for any selected row WITHOUT booking a shipment.
 * Works from "Order Shipments" (uses Shipkia Order ID) or "Orders & Sales Tracker" (looks up by Order ID).
 */
function generateInvoiceForSelectedRow() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const activeSheet = ss.getActiveSheet();
  const row = activeSheet.getActiveRange().getRow();
  if (row <= 1) return;

  let orderId = '';
  let shipkiaOrderId = '';

  if (isSameSheetName(activeSheet.getName(), SHIPMENTS_TAB_NAME)) {
    orderId = String(activeSheet.getRange(row, COL_ORDER_ID).getValue() || '').trim();
    shipkiaOrderId = String(activeSheet.getRange(row, COL_SHIPKIA_ORDER_ID).getValue() || '').trim();
  } else if (isSameSheetName(activeSheet.getName(), ORDERS_SHEET)) {
    orderId = String(activeSheet.getRange(row, 1).getValue() || '').trim();
    shipkiaOrderId = String(activeSheet.getRange(row, TRACKER_COL_SHIPKIA_ID).getValue() || '').trim();
    if (!shipkiaOrderId) {
      const shipSheet = findSheet(ss, SHIPMENTS_TAB_NAME);
      if (shipSheet && shipSheet.getLastRow() >= 2) {
        const shipRows = shipSheet.getRange(2, 1, shipSheet.getLastRow() - 1, 2).getValues();
        const match = shipRows.find(r => String(r[0] || '').trim().toUpperCase() === orderId.toUpperCase());
        if (match) shipkiaOrderId = String(match[1] || '').trim();
      }
    }
  }

  if (!shipkiaOrderId) {
    SpreadsheetApp.getUi().alert('No Shipkia Order ID found for this row.');
    return;
  }

  const invoiceUrl = fetchAndSaveInvoicePdf(orderId || shipkiaOrderId, shipkiaOrderId);
  const tracker = findSheet(ss, ORDERS_SHEET);
  if (!tracker) return;

  const lastRow = tracker.getLastRow();
  if (lastRow < 7) return;
  const ids = tracker.getRange(7, 1, lastRow - 6, 1).getValues();
  const target = String(orderId).trim().toUpperCase();

  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim().toUpperCase() === target) {
      tracker.getRange(7 + i, TRACKER_COL_INVOICE_PDF).setValue(invoiceUrl);
    }
  }
}

/**
 * Fetch Shipkia Invoice PDF (GET /drms/orders/invoice?ids=...) and save to Google Drive
 */
function fetchAndSaveInvoicePdf(orderId, shipkiaOrderId) {
  return fetchAndSaveShipkiaPdf(
    '/drms/orders/invoice',
    INVOICE_FOLDER_NAME,
    `Invoice-${orderId}.pdf`,
    shipkiaOrderId,
    true
  );
}

/**
 * Fetch Shipkia Shipping Label PDF (GET /drms/orders/label?ids=...) and save to Google Drive
 */
function fetchAndSaveLabelPdf(orderId, shipkiaOrderId) {
  return fetchAndSaveShipkiaPdf(
    '/drms/orders/label',
    LABEL_FOLDER_NAME,
    `Label-${orderId}.pdf`,
    shipkiaOrderId,
    false
  );
}

function fetchAndSaveShipkiaPdf(endpointPath, folderName, fileName, shipkiaOrderId, sharePublicly) {
  const props = PropertiesService.getScriptProperties();
  const baseUrl = props.getProperty('SHIPKIA_BASE_URL') || 'https://api.shipkia.com';
  const apiKey  = props.getProperty('SHIPKIA_API_KEY');

  const url = `${baseUrl}${endpointPath}?ids=${encodeURIComponent(shipkiaOrderId)}`;
  const res = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: { 'x-api-key': apiKey },
    muteHttpExceptions: true
  });

  if (res.getResponseCode() !== 200) {
    throw new Error(`PDF HTTP ${res.getResponseCode()}`);
  }

  const blob = res.getBlob().setName(fileName);
  const folders = DriveApp.getFoldersByName(folderName);
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
  const file = folder.createFile(blob);
  if (sharePublicly) {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  }
  return file.getUrl();
}

/**
 * Build an order payload by reading all matching rows for an Order ID from "Orders & Sales Tracker"
 */
function buildPayloadFromTrackerRow(tracker, row) {
  const orderId = String(tracker.getRange(row, 1).getValue() || '').trim();
  if (!orderId) throw new Error('Selected row has no Order ID in Column A.');

  const lastRow = tracker.getLastRow();
  const data = tracker.getRange(7, 1, Math.max(1, lastRow - 6), TRACKER_COL_SHIPKIA_ID).getValues();
  const target = orderId.toUpperCase();

  const items = [];
  let source = 'Website';
  let dateVal = '';
  let customerName = '';
  let city = '';
  let shippingAddress = '';
  let phone = '';
  let pincode = '';
  let existingShipkiaId = '';
  let paymentMode = 'prepaid';
  let totalDiscount = 0;
  let totalSellingPrice = 0;

  data.forEach(r => {
    if (String(r[0] || '').trim().toUpperCase() !== target) return;
    if (!customerName) {
      source = String(r[1] || 'Website').trim();
      dateVal = r[2] ? String(r[2]).slice(0, 10) : new Date().toISOString().slice(0, 10);
      customerName = String(r[3] || '').trim();
      city = String(r[4] || '').trim();
      shippingAddress = String(r[5] || '').trim();
      paymentMode = String(r[23] || '').toLowerCase().includes('cod') ? 'cod' : 'prepaid';
      phone = String(r[27] || '').trim();
      pincode = String(r[TRACKER_COL_PINCODE - 1] || '').replace(/\D/g, '');
      existingShipkiaId = String(r[TRACKER_COL_SHIPKIA_ID - 1] || '').trim();
    }
    const productType = String(r[6] || '').trim();
    const variant = String(r[7] || 'Attar Order').trim();
    const qty = Number(r[8]) || 1;
    const lineDisc = Number(String(r[13] || '0').replace(/[^0-9.]/g, '')) || 0;
    const lineSellingAmt = Number(String(r[15] || '0').replace(/[^0-9.]/g, '')) || 0;
    const lineGrossAmt = Number(String(r[12] || '0').replace(/[^0-9.]/g, '')) || (lineSellingAmt + lineDisc);

    totalDiscount += lineDisc;
    totalSellingPrice += lineSellingAmt;

    const is1mlSet = /1ml/i.test(productType + ' ' + variant) && /combo|custom|set|box/i.test(productType + ' ' + variant);
    const isSampleKit = /sample kit/i.test(productType + ' ' + variant);
    const isGiftSet = !is1mlSet && !isSampleKit && /combo|custom|set|box|kit/i.test(productType + ' ' + variant);
    const size = isSampleKit ? '24x1ml Sample Kit' : (is1mlSet ? '6x1ml Discovery Pack' : (isGiftSet ? 'Gift Set' : '12ml'));
    const customNotes = String(r[34] || '').trim(); // Col AI

    items.push({
      name: variant,
      size: size,
      qty: qty,
      unit_price: qty > 0 ? Math.round(lineGrossAmt / qty) : 0,
      isGiftSet: isGiftSet || is1mlSet,
      customNotes: customNotes
    });
  });

  if (items.length === 0) throw new Error(`Order ${orderId} not found in ${ORDERS_SHEET}.`);

  if (pincode.length !== 6) {
    const compactAddr = shippingAddress.replace(/(\d{3})\s+(\d{3})/g, '$1$2');
    const pinMatch = compactAddr.match(/\b(\d{6})\b/);
    pincode = pinMatch ? pinMatch[1] : '';
  }

  return {
    orderId: orderId,
    existingShipkiaId: existingShipkiaId,
    source: source,
    date: dateVal || new Date().toISOString().slice(0, 10),
    customerName: customerName,
    city: city,
    pincode: pincode,
    streetAddress: shippingAddress,
    shippingAddress: shippingAddress,
    phone: phone,
    paymentMethod: paymentMode,
    discountAmount: totalDiscount,
    sellingPrice: totalSellingPrice,
    items: items
  };
}

/**
 * Menu: Create Shipkia order + save Invoice PDF (AJ) & WhatsApp Link (AK) ONLY.
 * Does NOT fetch quotes or book any shipment (ideal for already-shipped or hand-delivered orders).
 */
function createPastOrderAndInvoiceFromTracker() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getActiveSheet();
  if (!isSameSheetName(sheet.getName(), ORDERS_SHEET)) {
    SpreadsheetApp.getUi().alert(`Please select a row in "${ORDERS_SHEET}". (Active: "${sheet.getName()}")`);
    return;
  }
  const range = sheet.getActiveRange();
  const startRow = Math.max(7, range.getRow());
  const endRow = range.getLastRow();
  if (endRow < 7) {
    SpreadsheetApp.getUi().alert('Please select one or more order rows (row 7 or below).');
    return;
  }

  const processedOrderIds = {};
  const errors = [];
  const lastRow = sheet.getLastRow();
  const allIds = sheet.getRange(7, 1, lastRow - 6, 1).getValues();

  for (let row = startRow; row <= endRow; row++) {
    const rawOrderId = String(sheet.getRange(row, 1).getValue() || '').trim();
    if (!rawOrderId) continue;
    const upperOrderId = rawOrderId.toUpperCase();
    if (processedOrderIds[upperOrderId]) continue;
    processedOrderIds[upperOrderId] = true;

    try {
      const payload = buildPayloadFromTrackerRow(sheet, row);
      let shipkiaOrderId = payload.existingShipkiaId;
      if (!shipkiaOrderId) {
        const parcel = computeParcelSpecs(payload.items);
        const shipkiaOrder = createShipkiaOrder(payload, parcel);
        shipkiaOrderId = shipkiaOrder.id || '';
      }
      if (!shipkiaOrderId) throw new Error('Shipkia did not return an Order ID.');

      const invoiceUrl = fetchAndSaveInvoicePdf(payload.orderId, shipkiaOrderId);

      for (let i = 0; i < allIds.length; i++) {
        if (String(allIds[i][0] || '').trim().toUpperCase() === upperOrderId) {
          const r = 7 + i;
          sheet.getRange(r, TRACKER_COL_INVOICE_PDF).setValue(invoiceUrl);
          sheet.getRange(r, TRACKER_COL_SHIPKIA_ID).setValue(shipkiaOrderId);
          if (payload.pincode) {
            sheet.getRange(r, TRACKER_COL_PINCODE).setValue(payload.pincode);
          }
        }
      }
    } catch (err) {
      errors.push(`${rawOrderId}: ${err.message}`);
    }
  }

  if (errors.length > 0) {
    SpreadsheetApp.getUi().alert(`Completed with ${errors.length} error(s):\n` + errors.join('\n'));
  }
}

/**
 * Menu: Create Shipkia order from selected "Orders & Sales Tracker" row and
 * populate courier quotes in "Order Shipments" WITHOUT booking a shipment.
 */
function createOrderAndGetQuotesFromTracker() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getActiveSheet();
  if (!isSameSheetName(sheet.getName(), ORDERS_SHEET)) {
    SpreadsheetApp.getUi().alert(`Please select a row in "${ORDERS_SHEET}". (Active: "${sheet.getName()}")`);
    return;
  }
  const row = sheet.getActiveRange().getRow();
  if (row < 7) {
    SpreadsheetApp.getUi().alert('Please select an order row (row 7 or below).');
    return;
  }

  const payload = buildPayloadFromTrackerRow(sheet, row);
  const shipkiaOrderId = processShipkiaForOrder(ss, payload);
  if (shipkiaOrderId) {
    const lastRow = sheet.getLastRow();
    const ids = sheet.getRange(7, 1, lastRow - 6, 1).getValues();
    const target = payload.orderId.toUpperCase();
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i][0] || '').trim().toUpperCase() === target) {
        sheet.getRange(7 + i, TRACKER_COL_SHIPKIA_ID).setValue(shipkiaOrderId);
      }
    }
  }
}

/**
 * Build courier tracking URL from courier partner + AWB
 */
function buildTrackingUrl(courierPartner, awb) {
  if (!awb) return '';
  const c = String(courierPartner || '').toLowerCase().replace(/[^a-z]/g, '');
  const code = encodeURIComponent(awb);
  if (c.includes('delhivery'))   return `https://www.delhivery.com/track/package/${code}`;
  if (c.includes('bluedart'))    return `https://www.bluedart.com/tracking?trackFor=0&trackNo=${code}`;
  if (c.includes('ekart'))       return `https://ekartlogistics.com/track/${code}`;
  if (c.includes('xpressbees'))  return `https://www.xpressbees.com/shipment/tracking?awbNo=${code}`;
  if (c.includes('shadowfax'))   return `https://tracker.shadowfax.in/?waybill=${code}`;
  if (c.includes('shreemaruti')) return `https://www.shreemaruticourier.com/track-shipment/?awb=${code}`;
  return `https://app.shipkia.com/tracking/${code}`;
}

/**
 * Create "Order Shipments" tab with headers if it doesn't exist yet
 */
function ensureShipmentsSheet(ssArg) {
  const ss = ssArg || SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = findSheet(ss, SHIPMENTS_TAB_NAME);
  if (sheet) return sheet;

  sheet = ss.insertSheet(SHIPMENTS_TAB_NAME);
  const headers = [
    'Order ID', 'Shipkia Order ID', 'Date', 'Customer Name', 'City',
    'Pincode', 'Payment', 'Order Value (₹)', 'Box (cm)', 'Weight (g)',
    'Delhivery', 'BlueDart', 'Ekart', 'Xpressbees', 'Shree Maruti', 'Shadowfax', 'Amazon',
    'Selected Vendor', 'AWB', 'Final Shipping (₹)', 'Booking Status', 'Quotes JSON',
    'Shipping Label PDF'
  ];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  sheet.hideColumns(COL_QUOTES_JSON);
  return sheet;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Run this once if you need to grant UrlFetchApp external_request permission
 */
function authorizeShipkia() {
  UrlFetchApp.fetch('https://api.shipkia.com', { muteHttpExceptions: true });
  DriveApp.getRootFolder().getName();
}

/**
 * Run this once from the Apps Script editor to test your 1st order end-to-end
 */
function testFirstOrder() {
  const sampleEvent = {
    postData: {
      contents: JSON.stringify({
        orderId: 'NP-TEST-001',
        source: 'Website',
        date: new Date().toISOString().slice(0, 10),
        customerName: 'Test Customer',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        streetAddress: '101 Marine Drive, Churchgate',
        landmark: 'Near Station',
        shippingAddress: '101 Marine Drive, Churchgate, Mumbai, Maharashtra, 400001',
        phone: '+91-9876543210',
        paymentMethod: 'prepaid',
        sellingPrice: 499,
        items: [
          {
            name: 'Garnet 540',
            size: '12ml',
            qty: 1,
            unit_price: 499,
            isGiftSet: false
          }
        ]
      })
    }
  };
  const result = doPost(sampleEvent);
  Logger.log(result.getContent());
}
