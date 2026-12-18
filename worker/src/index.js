/**
 * Nuraan Perfumes — Cloudflare Worker Checkout & GST Tax Invoice API
 * Zero-dependency Web Crypto implementation for Razorpay + D1 SQLite.
 */

import {
  handleBlogIndex,
  handleBlogPost,
  handleBlogApiList,
  handleAdminBlogPublish
} from './blog.js';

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

      if (url.pathname === '/api/blog/posts' && request.method === 'GET') {
        return await handleBlogApiList(env, cors);
      }

      if (url.pathname === '/api/admin/blog/publish' && request.method === 'POST') {
        return await handleAdminBlogPublish(request, env, cors, timingSafeEqual);
      }

      if ((url.pathname === '/blog' || url.pathname === '/blog/') && request.method === 'GET') {
        return await handleBlogIndex(env);
      }

      if (url.pathname.startsWith('/blog/') && request.method === 'GET') {
        const slug = url.pathname.replace(/^\/blog\//, '').replace(/\/$/, '');
        if (slug) return await handleBlogPost(slug, env);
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
  const halfRate = round2(gstRate / 2);
  const hsn = escapeHtml(env.HSN_CODE || '3303');
  const isIntra = Number(order.igst_amount || 0) === 0;
  const invoiceDate = new Date(order.paid_at || order.created_at).toLocaleDateString('en-IN', {
    day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Kolkata'
  });
  const pan = escapeHtml(env.SELLER_PAN || (env.SELLER_GSTIN ? env.SELLER_GSTIN.slice(2, 12) : ''));

  const rawSum = items.reduce((s, it) => s + (Number(it.price || 0) * Number(it.qty || 1)), 0) || order.total_amount;
  let totalQty = 0;
  let sumTaxable = 0;

  const itemRows = items.map((it, idx) => {
    const qty = Number(it.qty || 1);
    totalQty += qty;
    const lineGross = Number(it.price || 0) * qty;
    const share = lineGross / rawSum;
    const lineTotal = round2(order.total_amount * share);
    const lineTaxable = round2(lineTotal / (1 + gstRate / 100));
    sumTaxable = round2(sumTaxable + lineTaxable);
    const unitTaxableRate = round2(lineTaxable / qty);
    const attarsText = it.attars || it.customNotes || (Array.isArray(it.itemsIncluded) ? it.itemsIncluded.join(', ') : '');
    return `
      <tr>
        <td class="c">${idx + 1}</td>
        <td>
          <strong>${escapeHtml(it.name || 'Artisanal Attar')}</strong>${it.size ? ` <span class="muted">(${escapeHtml(it.size)})</span>` : ''}
          ${attarsText ? `<div class="muted" style="margin-top:2px;">Attars: ${escapeHtml(attarsText)}</div>` : ''}
        </td>
        <td class="c">${hsn}</td>
        <td class="r">${qty} PCS</td>
        <td class="r">${unitTaxableRate.toFixed(2)}</td>
        <td class="r">${lineTaxable.toFixed(2)}</td>
      </tr>
    `;
  }).join('');

  const cgst = Number(order.cgst_amount || 0);
  const sgst = Number(order.sgst_amount || 0);
  const igst = Number(order.igst_amount || 0);
  const totalTax = round2(cgst + sgst + igst);
  const calcTotal = round2(sumTaxable + totalTax);
  const roundOff = round2(Number(order.total_amount) - calcTotal);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Tax Invoice ${escapeHtml(order.invoice_no)} — ${escapeHtml(env.SELLER_NAME)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; background: #f1f5f9; margin: 0; padding: 20px; font-size: 12px; }
    .toolbar { max-width: 820px; margin: 0 auto 12px; display: flex; justify-content: space-between; align-items: center; }
    .btn { background: #163028; color: #fff; border: none; padding: 9px 16px; border-radius: 5px; font-weight: 700; cursor: pointer; font-size: 13px; }
    .sheet { max-width: 820px; margin: 0 auto; background: #fff; padding: 22px; }
    .top-bar { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
    .top-bar strong { font-size: 13px; letter-spacing: 0.04em; }
    .orig-badge { border: 1px solid #9ca3af; color: #4b5563; font-size: 10px; padding: 2px 7px; border-radius: 3px; font-weight: 600; letter-spacing: 0.03em; }
    .inv-frame { border: 1.5px solid #111827; }
    .row-2 { display: grid; grid-template-columns: 1.15fr 0.85fr; border-bottom: 1.5px solid #111827; }
    .row-2-eq { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1.5px solid #111827; }
    .cell { padding: 10px 12px; }
    .cell-r { border-left: 1.5px solid #111827; }
    .seller-wrap { display: flex; gap: 12px; align-items: flex-start; }
    .logo-box { width: 52px; height: 52px; border: 1px solid #d1d5db; border-radius: 6px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; background: #163028; color: #C5A059; font-weight: 800; font-size: 18px; letter-spacing: 0.05em; overflow: hidden; }
    .logo-box img { width: 100%; height: 100%; object-fit: cover; }
    .seller-name { font-size: 16px; font-weight: 800; margin: 0 0 3px; color: #111827; }
    .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; height: 100%; align-items: center; text-align: center; }
    .meta-lbl { font-size: 11px; font-weight: 700; color: #111827; margin-bottom: 3px; }
    .meta-val { font-size: 12px; color: #111827; }
    .sec-lbl { font-size: 11px; font-weight: 700; color: #374151; text-transform: uppercase; margin-bottom: 4px; }
    .party-name { font-size: 12px; font-weight: 800; margin-bottom: 3px; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; }
    .items-tbl th, .items-tbl td { border-right: 1.5px solid #111827; padding: 6px 8px; font-size: 12px; }
    .items-tbl th:last-child, .items-tbl td:last-child { border-right: none; }
    .items-tbl th { border-bottom: 1.5px solid #111827; background: #f8fafc; font-weight: 700; text-align: center; }
    .items-tbl td { border-bottom: 1px solid #e5e7eb; vertical-align: top; }
    .items-tbl tr.tax-row td { border-bottom: none; font-style: italic; font-weight: 700; padding-top: 4px; padding-bottom: 4px; }
    .items-tbl tr.spacer td { height: 42px; border-bottom: none; }
    .items-tbl tr.total-row td { border-top: 1.5px solid #111827; border-bottom: 1.5px solid #111827; font-weight: 800; background: #f8fafc; padding: 7px 8px; }
    .hsn-tbl { margin-top: 8px; border-top: 1.5px solid #111827; border-bottom: 1.5px solid #111827; }
    .hsn-tbl th, .hsn-tbl td { border: 1px solid #111827; padding: 5px 7px; font-size: 11.5px; }
    .hsn-tbl th { background: #f8fafc; font-weight: 700; text-align: center; }
    .hsn-tbl tr.hsn-total td { font-weight: 800; background: #f8fafc; }
    .words-box { padding: 8px 12px; border-bottom: 1.5px solid #111827; line-height: 1.45; }
    .row-3 { display: grid; grid-template-columns: 1fr 1.25fr 0.95fr; }
    .row-3 .cell { min-height: 120px; font-size: 11px; line-height: 1.45; }
    .row-3 .cell + .cell { border-left: 1.5px solid #111827; }
    .sig-box { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; text-align: center; }
    .sig-stamp { border: 1px solid #cbd5e1; background: #f8fafc; padding: 8px 14px; border-radius: 4px; margin-bottom: 8px; font-size: 10.5px; color: #163028; font-weight: 700; }
    .c { text-align: center; }
    .r { text-align: right; white-space: nowrap; }
    .muted { color: #4b5563; font-size: 11px; }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none; }
      .sheet { padding: 8px; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span class="muted">GST Tax Invoice • ${escapeHtml(order.invoice_no)}</span>
    <button class="btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
  </div>

  <div class="sheet">
    <div class="top-bar">
      <strong>TAX INVOICE</strong>
      <span class="orig-badge">ORIGINAL FOR RECIPIENT</span>
    </div>

    <div class="inv-frame">
      <!-- Header -->
      <div class="row-2">
        <div class="cell seller-wrap">
          <div class="logo-box">
            <img src="https://nuraanperfumes.in/assets/brand/favicon.svg" alt="NP" onerror="this.style.display='none'; this.parentNode.textContent='NP';" />
          </div>
          <div style="line-height:1.45;">
            <div class="seller-name">${escapeHtml(env.SELLER_NAME)}</div>
            <div>${escapeHtml(env.SELLER_ADDRESS)}</div>
            <div><strong>GSTIN:</strong> ${escapeHtml(env.SELLER_GSTIN)} &nbsp;&nbsp; <strong>Mobile:</strong> ${escapeHtml(env.SELLER_PHONE)}</div>
            ${pan ? `<div><strong>PAN Number:</strong> ${pan}</div>` : ''}
            <div><strong>Email:</strong> ${escapeHtml(env.SELLER_EMAIL)}</div>
          </div>
        </div>
        <div class="cell cell-r">
          <div class="meta-grid">
            <div>
              <div class="meta-lbl">Invoice No.</div>
              <div class="meta-val">${escapeHtml(order.invoice_no)}</div>
            </div>
            <div>
              <div class="meta-lbl">Invoice Date</div>
              <div class="meta-val">${invoiceDate}</div>
            </div>
            <div>
              <div class="meta-lbl">Order Ref</div>
              <div class="meta-val">${escapeHtml(order.order_ref)}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bill To / Ship To -->
      <div class="row-2-eq">
        <div class="cell" style="line-height:1.45;">
          <div class="sec-lbl">BILL TO</div>
          <div class="party-name">${escapeHtml(order.customer_name)}</div>
          <div><strong>Address:</strong> ${escapeHtml(order.shipping_address)}, ${escapeHtml(order.city)}, ${escapeHtml(order.state)}, ${escapeHtml(order.pincode)}</div>
          <div><strong>Phone:</strong> ${escapeHtml(order.customer_phone)} &nbsp; <strong>Place of Supply:</strong> ${escapeHtml(order.state)}</div>
        </div>
        <div class="cell cell-r" style="line-height:1.45;">
          <div class="sec-lbl">SHIP TO</div>
          <div class="party-name">${escapeHtml(order.customer_name)}</div>
          <div><strong>Address:</strong> ${escapeHtml(order.shipping_address)}, ${escapeHtml(order.city)}, ${escapeHtml(order.state)}, ${escapeHtml(order.pincode)}</div>
          <div><strong>Shipping:</strong> Free Express India Dispatch</div>
        </div>
      </div>

      <!-- Items Table -->
      <table class="items-tbl">
        <thead>
          <tr>
            <th style="width:46px;">S.NO.</th>
            <th>ITEMS</th>
            <th style="width:74px;">HSN</th>
            <th style="width:78px;">QTY.</th>
            <th style="width:90px;">RATE</th>
            <th style="width:105px;">AMOUNT</th>
          </tr>
        </thead>
        <tbody>
          ${itemRows}
          <tr class="spacer"><td></td><td></td><td></td><td></td><td></td><td></td></tr>
          ${isIntra
            ? `<tr class="tax-row">
                <td></td><td class="r">CGST @${halfRate}%</td><td class="c">-</td><td class="c">-</td><td class="c">-</td><td class="r">₹ ${cgst.toFixed(2)}</td>
               </tr>
               <tr class="tax-row">
                <td></td><td class="r">SGST @${halfRate}%</td><td class="c">-</td><td class="c">-</td><td class="c">-</td><td class="r">₹ ${sgst.toFixed(2)}</td>
               </tr>`
            : `<tr class="tax-row">
                <td></td><td class="r">IGST @${gstRate}%</td><td class="c">-</td><td class="c">-</td><td class="c">-</td><td class="r">₹ ${igst.toFixed(2)}</td>
               </tr>`}
          ${Math.abs(roundOff) >= 0.01 ? `
          <tr class="tax-row">
            <td></td><td class="r">Round Off</td><td class="c">-</td><td class="c">-</td><td class="c">-</td><td class="r">₹ ${roundOff.toFixed(2)}</td>
          </tr>` : ''}
          <tr class="total-row">
            <td></td>
            <td>TOTAL</td>
            <td></td>
            <td class="r">${totalQty}</td>
            <td></td>
            <td class="r">₹ ${Number(order.total_amount).toFixed(2)}</td>
          </tr>
        </tbody>
      </table>

      <!-- HSN Tax Summary Table -->
      <table class="hsn-tbl">
        <thead>
          <tr>
            <th rowspan="2">HSN/SAC</th>
            <th rowspan="2">Taxable Value</th>
            ${isIntra
              ? `<th colspan="2">CGST</th><th colspan="2">SGST</th>`
              : `<th colspan="2">IGST</th>`}
            <th rowspan="2">Total Tax Amount</th>
          </tr>
          <tr>
            ${isIntra
              ? `<th>Rate</th><th>Amount</th><th>Rate</th><th>Amount</th>`
              : `<th>Rate</th><th>Amount</th>`}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="c">${hsn}</td>
            <td class="r">${sumTaxable.toFixed(2)}</td>
            ${isIntra
              ? `<td class="c">${halfRate}%</td><td class="r">${cgst.toFixed(2)}</td><td class="c">${halfRate}%</td><td class="r">${sgst.toFixed(2)}</td>`
              : `<td class="c">${gstRate}%</td><td class="r">${igst.toFixed(2)}</td>`}
            <td class="r">₹ ${totalTax.toFixed(2)}</td>
          </tr>
          <tr class="hsn-total">
            <td class="c">Total</td>
            <td class="r">${sumTaxable.toFixed(2)}</td>
            ${isIntra
              ? `<td></td><td class="r">${cgst.toFixed(2)}</td><td></td><td class="r">${sgst.toFixed(2)}</td>`
              : `<td></td><td class="r">${igst.toFixed(2)}</td>`}
            <td class="r">₹ ${totalTax.toFixed(2)}</td>
          </tr>
        </tbody>
      </table>

      <!-- Amount in Words -->
      <div class="words-box">
        <strong>Total Amount (in words)</strong><br />
        ${escapeHtml(numberToIndianWords(order.total_amount))}
      </div>

      <!-- Footer 3-Column Box -->
      <div class="row-3">
        <div class="cell">
          <div class="sec-lbl" style="color:#111827;">Payment Details</div>
          <div><strong>Mode:</strong> Prepaid (Razorpay)</div>
          <div><strong>Payment ID:</strong> ${escapeHtml(order.razorpay_payment_id || 'Online')}</div>
          <div><strong>Order Ref:</strong> ${escapeHtml(order.order_ref)}</div>
          <div><strong>Status:</strong> Paid in Full</div>
        </div>
        <div class="cell">
          <div class="sec-lbl" style="color:#111827;">Terms and Conditions</div>
          <div>1. 100% alcohol-free concentrated perfume oils for external use only.</div>
          <div>2. Unsealed/used fragrances cannot be returned for hygiene reasons.</div>
          <div>3. Transit damage/leakage must be reported within 48 hrs with unboxing video.</div>
          <div>4. All disputes are subject to Navi Mumbai, Maharashtra jurisdiction.</div>
        </div>
        <div class="cell sig-box">
          <div class="sig-stamp">For ${escapeHtml(env.SELLER_NAME).toUpperCase()}<br />Digital Tax Invoice</div>
          <div>Authorised Signatory For<br /><strong>${escapeHtml(env.SELLER_NAME)}</strong></div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}
