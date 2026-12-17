/**
 * Nuraan Perfumes — Cloudflare Worker Checkout & GST Tax Invoice API
 * Zero-dependency Web Crypto implementation for Razorpay + D1 SQLite.
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = getCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    try {
      if (url.pathname === '/api/health' && request.method === 'GET') {
        return json({ ok: true, service: 'nuraan-checkout-api' }, 200, cors);
      }

      if (url.pathname === '/api/create-order' && request.method === 'POST') {
        return await handleCreateOrder(request, env, cors);
      }

      if (url.pathname === '/api/verify-payment' && request.method === 'POST') {
        return await handleVerifyPayment(request, env, cors);
      }

      if (url.pathname === '/api/razorpay-webhook' && request.method === 'POST') {
        return await handleWebhook(request, env, cors);
      }

      if (url.pathname === '/api/invoice' && request.method === 'GET') {
        return await handleInvoiceView(url, env);
      }

      if (url.pathname === '/api/order-status' && request.method === 'GET') {
        return await handleOrderStatus(url, env, cors);
      }

      if (url.pathname === '/api/admin/orders' && request.method === 'GET') {
        return await handleAdminOrders(request, env, cors);
      }

      return json({ error: 'Not found' }, 404, cors);
    } catch (err) {
      return json({ error: err.message || 'Internal server error' }, 500, cors);
    }
  }
};

function getCorsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = [
    env.ALLOWED_ORIGIN || 'https://nuraanperfumes.in',
    'https://www.nuraanperfumes.in',
    'http://localhost:5500',
    'http://127.0.0.1:5500',
    'http://localhost:8080'
  ];
  const allowOrigin = allowed.includes(origin) ? origin : (env.ALLOWED_ORIGIN || '*');
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin'
  };
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers }
  });
}

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function getIndianFY(date = new Date()) {
  const ist = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth() + 1;
  const startYear = month >= 4 ? year : year - 1;
  const endYear = (startYear + 1) % 100;
  return `${String(startYear % 100).padStart(2, '0')}-${String(endYear).padStart(2, '0')}`;
}

function computeGstBreakdown(totalAmount, buyerState, sellerState, gstRatePercent) {
  const rate = Number(gstRatePercent) || 18;
  const total = round2(totalAmount);
  const taxable = round2(total / (1 + rate / 100));
  const totalGst = round2(total - taxable);
  const isIntraState = (buyerState || '').trim().toLowerCase() === (sellerState || 'Maharashtra').trim().toLowerCase();

  if (isIntraState) {
    const cgst = round2(totalGst / 2);
    const sgst = round2(totalGst - cgst);
    return { taxable, cgst, sgst, igst: 0, isIntraState: true, rate };
  }
  return { taxable, cgst: 0, sgst: 0, igst: totalGst, isIntraState: false, rate };
}

async function hmacSha256Hex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function randomToken(bytes = 16) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function assignInvoiceNumber(db, prefix = 'NP') {
  const fy = getIndianFY();
  const row = await db.prepare(
    `INSERT INTO invoice_counters (fy_code, last_seq) VALUES (?, 1)
     ON CONFLICT(fy_code) DO UPDATE SET last_seq = last_seq + 1
     RETURNING last_seq`
  ).bind(fy).first();
  const seq = String(row.last_seq).padStart(4, '0');
  return `${prefix}/${fy}/${seq}`;
}

async function handleCreateOrder(request, env, cors) {
  const body = await request.json();
  const { items, shipping, subtotal, discount, totalAmount } = body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return json({ error: 'Cart is empty' }, 400, cors);
  }
  if (!shipping || !shipping.name || !shipping.phone || !shipping.address || !shipping.city || !shipping.state || !shipping.pincode) {
    return json({ error: 'Complete shipping details are required' }, 400, cors);
  }

  const finalTotal = round2(totalAmount);
  if (finalTotal <= 0) {
    return json({ error: 'Invalid order total' }, 400, cors);
  }

  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    return json({ error: 'Razorpay secrets are not configured on Worker' }, 500, cors);
  }

  const orderRef = `NP-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
  const invoiceToken = randomToken(16);
  const amountPaise = Math.round(finalTotal * 100);

  const authHeader = 'Basic ' + btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
  const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Authorization': authHeader,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt: orderRef,
      notes: {
        customer_name: shipping.name,
        customer_phone: shipping.phone,
        city: shipping.city,
        state: shipping.state
      }
    })
  });

  const rzpOrder = await rzpRes.json();
  if (!rzpRes.ok || !rzpOrder.id) {
    return json({ error: rzpOrder?.error?.description || 'Failed to create Razorpay order' }, 502, cors);
  }

  const gst = computeGstBreakdown(finalTotal, shipping.state, env.SELLER_STATE, env.GST_RATE);
  const now = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO orders (
      order_ref, invoice_token, razorpay_order_id, status,
      customer_name, customer_phone, shipping_address, city, state, pincode,
      items_json, subtotal, discount, taxable_value, cgst_amount, sgst_amount, igst_amount, total_amount, created_at
    ) VALUES (?, ?, ?, 'created', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    orderRef, invoiceToken, rzpOrder.id,
    shipping.name.trim(), shipping.phone.trim(), shipping.address.trim(),
    shipping.city.trim(), shipping.state.trim(), String(shipping.pincode).trim(),
    JSON.stringify(items),
    round2(subtotal || finalTotal), round2(discount || 0),
    gst.taxable, gst.cgst, gst.sgst, gst.igst, finalTotal, now
  ).run();

  return json({
    orderRef,
    razorpayOrderId: rzpOrder.id,
    amount: amountPaise,
    currency: 'INR',
    keyId: env.RAZORPAY_KEY_ID
  }, 200, cors);
}

async function markOrderPaid(env, razorpayOrderId, razorpayPaymentId, originUrl) {
  const existing = await env.DB.prepare(
    `SELECT * FROM orders WHERE razorpay_order_id = ?`
  ).bind(razorpayOrderId).first();

  if (!existing) return null;

  if (existing.status === 'paid' && existing.invoice_no) {
    return {
      orderRef: existing.order_ref,
      invoiceNo: existing.invoice_no,
      invoiceUrl: `${originUrl}/api/invoice?ref=${encodeURIComponent(existing.order_ref)}&token=${encodeURIComponent(existing.invoice_token)}`
    };
  }

  const invoiceNo = await assignInvoiceNumber(env.DB, env.INVOICE_PREFIX || 'NP');
  const paidAt = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE orders
     SET status = 'paid', razorpay_payment_id = ?, invoice_no = ?, paid_at = ?
     WHERE razorpay_order_id = ? AND status != 'paid'`
  ).bind(razorpayPaymentId, invoiceNo, paidAt, razorpayOrderId).run();

  const updated = await env.DB.prepare(
    `SELECT order_ref, invoice_no, invoice_token FROM orders WHERE razorpay_order_id = ?`
  ).bind(razorpayOrderId).first();

  return {
    orderRef: updated.order_ref,
    invoiceNo: updated.invoice_no,
    invoiceUrl: `${originUrl}/api/invoice?ref=${encodeURIComponent(updated.order_ref)}&token=${encodeURIComponent(updated.invoice_token)}`
  };
}

async function handleVerifyPayment(request, env, cors) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json();
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return json({ error: 'Missing payment verification fields' }, 400, cors);
  }

  const expectedSig = await hmacSha256Hex(
    env.RAZORPAY_KEY_SECRET,
    `${razorpay_order_id}|${razorpay_payment_id}`
  );

  if (!timingSafeEqual(expectedSig, razorpay_signature)) {
    return json({ error: 'Invalid payment signature' }, 400, cors);
  }

  const originUrl = new URL(request.url).origin;
  const result = await markOrderPaid(env, razorpay_order_id, razorpay_payment_id, originUrl);
  if (!result) {
    return json({ error: 'Order not found' }, 404, cors);
  }

  return json({ ok: true, ...result }, 200, cors);
}

async function handleWebhook(request, env, cors) {
  const rawBody = await request.text();
  const signature = request.headers.get('X-Razorpay-Signature') || '';

  if (env.RAZORPAY_WEBHOOK_SECRET) {
    const expected = await hmacSha256Hex(env.RAZORPAY_WEBHOOK_SECRET, rawBody);
    if (!timingSafeEqual(expected, signature)) {
      return json({ error: 'Invalid webhook signature' }, 401, cors);
    }
  }

  const payload = JSON.parse(rawBody);
  if (payload.event === 'payment.captured' || payload.event === 'order.paid') {
    const paymentEntity = payload.payload?.payment?.entity;
    const rzpOrderId = paymentEntity?.order_id || payload.payload?.order?.entity?.id;
    const rzpPaymentId = paymentEntity?.id || '';
    if (rzpOrderId) {
      const originUrl = new URL(request.url).origin;
      await markOrderPaid(env, rzpOrderId, rzpPaymentId, originUrl);
    }
  }

  return json({ received: true }, 200, cors);
}

async function handleOrderStatus(url, env, cors) {
  const ref = (url.searchParams.get('ref') || '').trim();
  if (!ref) return json({ error: 'Order reference required' }, 400, cors);

  const row = await env.DB.prepare(
    `SELECT order_ref, invoice_no, invoice_token, status, customer_name, city, state, total_amount, paid_at
     FROM orders WHERE order_ref = ?`
  ).bind(ref).first();

  if (!row) return json({ error: 'Order not found' }, 404, cors);

  const maskedName = row.customer_name.split(' ').map(p => p[0] + '***').join(' ');
  const originUrl = url.origin;
  return json({
    orderRef: row.order_ref,
    status: row.status,
    invoiceNo: row.invoice_no,
    maskedName,
    city: row.city,
    state: row.state,
    totalAmount: row.total_amount,
    paidAt: row.paid_at,
    invoiceUrl: row.status === 'paid' && row.invoice_no
      ? `${originUrl}/api/invoice?ref=${encodeURIComponent(row.order_ref)}&token=${encodeURIComponent(row.invoice_token)}`
      : null
  }, 200, cors);
}

async function handleAdminOrders(request, env, cors) {
  const auth = request.headers.get('Authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (!env.ADMIN_PASSWORD || !timingSafeEqual(token, env.ADMIN_PASSWORD)) {
    return json({ error: 'Unauthorized' }, 401, cors);
  }

  const originUrl = new URL(request.url).origin;
  const { results } = await env.DB.prepare(
    `SELECT order_ref, invoice_no, invoice_token, razorpay_payment_id, status,
            customer_name, customer_phone, shipping_address, city, state, pincode,
            items_json, total_amount, cgst_amount, sgst_amount, igst_amount, created_at, paid_at
     FROM orders ORDER BY id DESC LIMIT 100`
  ).all();

  const orders = (results || []).map(o => ({
    ...o,
    items: JSON.parse(o.items_json || '[]'),
    invoiceUrl: o.invoice_no
      ? `${originUrl}/api/invoice?ref=${encodeURIComponent(o.order_ref)}&token=${encodeURIComponent(o.invoice_token)}`
      : null
  }));

  return json({ orders }, 200, cors);
}

async function handleInvoiceView(url, env) {
  const ref = (url.searchParams.get('ref') || '').trim();
  const token = (url.searchParams.get('token') || '').trim();
  if (!ref || !token) {
    return new Response('Invalid invoice link.', { status: 400 });
  }

  const order = await env.DB.prepare(
    `SELECT * FROM orders WHERE order_ref = ? AND invoice_token = ?`
  ).bind(ref, token).first();

  if (!order || order.status !== 'paid') {
    return new Response('Invoice not found or payment not yet confirmed.', { status: 404 });
  }

  const html = renderTaxInvoiceHtml(order, env);
  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' }
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function numberToIndianWords(num) {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const twoDigits = (n) => {
    if (n < 20) return ones[n];
    return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
  };

  const intPart = Math.floor(num);
  if (intPart === 0) return 'Zero Rupees Only';

  let words = '';
  const crore = Math.floor(intPart / 10000000);
  const lakh = Math.floor((intPart % 10000000) / 100000);
  const thousand = Math.floor((intPart % 100000) / 1000);
  const hundred = Math.floor((intPart % 1000) / 100);
  const rem = intPart % 100;

  if (crore) words += twoDigits(crore) + ' Crore ';
  if (lakh) words += twoDigits(lakh) + ' Lakh ';
  if (thousand) words += twoDigits(thousand) + ' Thousand ';
  if (hundred) words += ones[hundred] + ' Hundred ';
  if (rem) words += (words ? 'and ' : '') + twoDigits(rem) + ' ';

  return words.trim() + ' Rupees Only';
}

function renderTaxInvoiceHtml(order, env) {
  const items = JSON.parse(order.items_json || '[]');
  const gstRate = Number(env.GST_RATE || 18);
  const hsn = escapeHtml(env.HSN_CODE || '3303');
  const isIntra = Number(order.igst_amount || 0) === 0;
  const invoiceDate = new Date(order.paid_at || order.created_at).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata'
  });

  // Allocate taxable value proportionally across line items
  const rawSum = items.reduce((s, it) => s + (Number(it.price || 0) * Number(it.qty || 1)), 0) || order.total_amount;
  const itemRows = items.map((it, idx) => {
    const qty = Number(it.qty || 1);
    const lineGross = Number(it.price || 0) * qty;
    const share = lineGross / rawSum;
    const lineTotal = round2(order.total_amount * share);
    const lineTaxable = round2(lineTotal / (1 + gstRate / 100));
    const lineTax = round2(lineTotal - lineTaxable);
    return `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(it.name || 'Artisanal Attar')}</strong>${it.size ? ` <span class="muted">(${escapeHtml(it.size)})</span>` : ''}</td>
        <td class="num">${hsn}</td>
        <td class="num">${qty}</td>
        <td class="num">₹${lineTaxable.toFixed(2)}</td>
        <td class="num">${gstRate}% (₹${lineTax.toFixed(2)})</td>
        <td class="num"><strong>₹${lineTotal.toFixed(2)}</strong></td>
      </tr>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Tax Invoice ${escapeHtml(order.invoice_no)} — ${escapeHtml(env.SELLER_NAME)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1e293b; background: #f8fafc; margin: 0; padding: 24px; }
    .toolbar { max-width: 820px; margin: 0 auto 14px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .btn { background: #163028; color: #fff; border: none; padding: 10px 18px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 14px; }
    .btn:hover { background: #1f4438; }
    .sheet { max-width: 820px; margin: 0 auto; background: #fff; border: 1px solid #cbd5e1; padding: 32px; border-radius: 8px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; border-bottom: 2px solid #C5A059; padding-bottom: 18px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: 800; letter-spacing: 0.06em; color: #163028; margin: 0 0 4px; }
    .doc-title { text-align: right; flex-shrink: 0; white-space: nowrap; }
    .doc-title h2 { margin: 0; font-size: 18px; color: #8C6A2E; letter-spacing: 0.08em; text-transform: uppercase; }
    .muted { color: #64748b; font-size: 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 22px; font-size: 13px; line-height: 1.5; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 14px; }
    .box h4 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 13px; }
    th { background: #163028; color: #fff; text-align: left; padding: 9px 10px; font-size: 12px; }
    td { padding: 9px 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    .num { text-align: right; white-space: nowrap; }
    .totals { width: 320px; margin-left: auto; font-size: 13px; }
    .totals td { padding: 5px 8px; border-bottom: 1px solid #f1f5f9; }
    .totals tr.grand td { border-top: 2px solid #163028; border-bottom: 2px solid #163028; font-weight: 800; font-size: 15px; color: #163028; padding: 8px; }
    .footer-note { margin-top: 26px; padding-top: 14px; border-top: 1px dashed #cbd5e1; display: flex; justify-content: space-between; font-size: 12px; color: #475569; }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none; }
      .sheet { border: none; border-radius: 0; padding: 12px; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span class="muted">Tax Invoice • ${escapeHtml(order.invoice_no)}</span>
    <button class="btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
  </div>

  <div class="sheet">
    <div class="header">
      <div>
        <h1 class="brand">${escapeHtml(env.SELLER_NAME)}</h1>
        <div style="font-size:13px; line-height:1.5;">
          ${escapeHtml(env.SELLER_ADDRESS)}<br />
          <strong>GSTIN:</strong> ${escapeHtml(env.SELLER_GSTIN)}<br />
          <strong>Email:</strong> ${escapeHtml(env.SELLER_EMAIL)} | <strong>Phone:</strong> ${escapeHtml(env.SELLER_PHONE)}
        </div>
      </div>
      <div class="doc-title">
        <h2>Tax Invoice</h2>
        <div style="font-size:13px; margin-top:6px; line-height:1.5;">
          <strong>Invoice No:</strong> ${escapeHtml(order.invoice_no)}<br />
          <strong>Invoice Date:</strong> ${invoiceDate}<br />
          <strong>Order Ref:</strong> ${escapeHtml(order.order_ref)}<br />
          <strong>Payment ID:</strong> ${escapeHtml(order.razorpay_payment_id || 'Razorpay')}
        </div>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <h4>Billed &amp; Shipped To</h4>
        <strong>${escapeHtml(order.customer_name)}</strong><br />
        ${escapeHtml(order.shipping_address)}<br />
        ${escapeHtml(order.city)}, ${escapeHtml(order.state)} - ${escapeHtml(order.pincode)}<br />
        <strong>Phone:</strong> ${escapeHtml(order.customer_phone)}
      </div>
      <div class="box">
        <h4>Supply &amp; Tax Details</h4>
        <strong>Place of Supply:</strong> ${escapeHtml(order.state)}<br />
        <strong>Tax Type:</strong> ${isIntra ? 'Intra-State (CGST 9% + SGST 9%)' : 'Inter-State (IGST 18%)'}<br />
        <strong>Reverse Charge:</strong> No<br />
        <strong>Shipping:</strong> Free Express India Dispatch
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Description of Goods</th>
          <th class="num">HSN</th>
          <th class="num">Qty</th>
          <th class="num">Taxable</th>
          <th class="num">GST (${gstRate}%)</th>
          <th class="num">Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
      </tbody>
    </table>

    <table class="totals">
      <tr><td>Taxable Value</td><td class="num">₹${Number(order.taxable_value).toFixed(2)}</td></tr>
      ${isIntra
        ? `<tr><td>CGST (9%)</td><td class="num">₹${Number(order.cgst_amount).toFixed(2)}</td></tr>
           <tr><td>SGST (9%)</td><td class="num">₹${Number(order.sgst_amount).toFixed(2)}</td></tr>`
        : `<tr><td>IGST (18%)</td><td class="num">₹${Number(order.igst_amount).toFixed(2)}</td></tr>`}
      <tr><td>Shipping</td><td class="num">FREE</td></tr>
      <tr class="grand"><td>Total Paid</td><td class="num">₹${Number(order.total_amount).toFixed(2)}</td></tr>
    </table>

    <div style="font-size:12px; margin-top:8px;">
      <strong>Amount in Words:</strong> ${escapeHtml(numberToIndianWords(order.total_amount))}
    </div>

    <div class="footer-note">
      <div>
        <strong>Declaration:</strong><br />
        We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.
      </div>
      <div style="text-align:right;">
        For <strong>${escapeHtml(env.SELLER_NAME)}</strong><br /><br />
        <em>Authorised Signatory (Computer Generated)</em>
      </div>
    </div>
  </div>
</body>
</html>`;
}
