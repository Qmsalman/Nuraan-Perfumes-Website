/**
 * Nuraan Perfumes — Cloudflare Worker Edge SSR Blog & Content API
 * Serves SEO/AEO-optimized /blog and /blog/:slug pages from D1 SQLite,
 * plus authenticated /api/admin/blog/publish for the Content Factory.
 */

const BASE_URL = 'https://nuraanperfumes.in';

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function htmlResponse(html, status = 200) {
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=UTF-8',
      'Cache-Control': 'public, max-age=300, s-maxage=900'
    }
  });
}

function jsonResponse(data, status = 200, cors = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors }
  });
}

function pillarLabel(pillar) {
  const map = {
    comparison: 'Scent DNA & Comparisons',
    longevity: 'Longevity & Climate',
    gifting: 'Gifting & Discovery',
    education: 'Attar Craft & Layering'
  };
  return map[pillar] || 'Fragrance Journal';
}

function renderSharedHead({ title, description, canonical, image, schemaJson }) {
  const ogImg = image || `${BASE_URL}/assets/brand/nuraan-bottles-real.jpg`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonical)}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(ogImg)}">
  <meta property="og:site_name" content="Nuraan Perfumes">
  <link rel="icon" href="/assets/brand/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles/blog.css">
  <script type="application/ld+json">${JSON.stringify(schemaJson)}</script>
</head>`;
}

function renderHeader() {
  return `
<div class="blog-announcement">✦ 100% Pure Alcohol-Free Attars • Precision Roll-On Bottles • Free Pan-India Dispatch ✦</div>
<header class="blog-header">
  <div class="blog-container blog-header-inner">
    <a href="/" class="blog-brand">
      <img src="/assets/brand/favicon.svg" alt="Nuraan Perfumes" class="blog-brand-emblem">
      <div class="blog-brand-text">
        <span class="blog-brand-title">NURAAN</span>
        <span class="blog-brand-sub">PERFUMES</span>
      </div>
    </a>
    <nav class="blog-nav" aria-label="Blog Navigation">
      <a href="/" class="blog-back-pill">← Back to Storefront</a>
      <a href="/#combos">Gift Sets (₹999)</a>
      <a href="/#custom-builder">Build Your Box</a>
      <a href="/blog/" class="is-active">Journal</a>
    </nav>
  </div>
</header>`;
}

function renderFooter() {
  return `
<footer class="blog-footer">
  <div class="blog-container">
    <div class="blog-footer-inner">
      <div>
        <strong>Nuraan Perfumes</strong> • 100% Alcohol-Free Artisanal Perfume Oils • Mumbai, India
      </div>
      <div class="blog-footer-links">
        <a href="/">Shop All 24 Scents</a>
        <a href="/blog/">Journal</a>
        <a href="https://wa.me/918591059608" target="_blank" rel="noopener">WhatsApp Concierge</a>
        <a href="https://www.instagram.com/nuraan_perfumes" target="_blank" rel="noopener">@nuraan_perfumes</a>
      </div>
    </div>
    <p class="blog-legal-disclaimer">
      *Legal &amp; Olfactory Notice: Scent profile references (such as BR 540, Aventus, Icon, Black Opium, etc.) are used solely to describe olfactory families and comparative scent profiles under nominative fair-use principles. Nuraan Perfumes is an independent Indian artisanal perfumery house with no commercial affiliation, endorsement, or sponsorship from original trademark holders. Stated longevity (e.g., up to 14–24 hours) varies with skin chemistry, weather, humidity, and application. 100% alcohol-free; for external use only — patch test recommended for sensitive skin.
    </p>
  </div>
</footer>`;
}

export async function handleBlogIndex(env) {
  const { results } = await env.DB.prepare(
    `SELECT slug, title, meta_description, pillar, buyer_stage, target_keyword, cover_image, answer_block, reading_time_mins, published_at
     FROM blog_posts
     WHERE status = 'published'
     ORDER BY published_at DESC`
  ).all();

  const posts = results || [];
  const canonical = `${BASE_URL}/blog/`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Nuraan Perfumes Fragrance Journal',
    url: canonical,
    description: 'Guides on 100% alcohol-free attars, designer scent oil comparisons, Indian heat longevity, and luxury fragrance gifting.',
    publisher: {
      '@type': 'Organization',
      name: 'Nuraan Perfumes',
      url: BASE_URL
    },
    blogPost: posts.map(p => ({
      '@type': 'BlogPosting',
      headline: p.title,
      url: `${BASE_URL}/blog/${p.slug}/`,
      datePublished: p.published_at,
      description: p.meta_description
    }))
  };

  const featured = posts[0];
  const restPosts = posts.slice(1);
  const featuredCover = (featured && featured.cover_image) || '/assets/brand/nuraan-bottles-real.jpg';

  const featuredHtml = featured ? `
    <article class="blog-featured" data-pillar="${esc(featured.pillar)}">
      <a href="/blog/${esc(featured.slug)}/" class="blog-featured-media">
        <img src="${esc(featuredCover)}" alt="${esc(featured.title)}" loading="eager">
      </a>
      <div class="blog-featured-body">
        <div class="blog-card-meta">
          <span class="blog-pill">Featured • ${esc(pillarLabel(featured.pillar))}</span>
          <span>${featured.reading_time_mins || 5} min read</span>
        </div>
        <h2><a href="/blog/${esc(featured.slug)}/">${esc(featured.title)}</a></h2>
        <p>${esc(featured.meta_description)}</p>
        <div>
          <a class="btn-primary" href="/blog/${esc(featured.slug)}/">Read Feature →</a>
        </div>
      </div>
    </article>` : '';

  const cardsHtml = restPosts.map(p => {
    const cover = p.cover_image || '/assets/brand/nuraan-bottles-real.jpg';
    return `
    <article class="blog-card" data-pillar="${esc(p.pillar)}">
      <a href="/blog/${esc(p.slug)}/" class="blog-card-cover-wrap"><img class="blog-card-cover" src="${esc(cover)}" alt="${esc(p.title)}" loading="lazy"></a>
      <div class="blog-card-body">
        <div class="blog-card-meta">
          <span class="blog-pill">${esc(pillarLabel(p.pillar))}</span>
          <span>${esc(p.published_at.slice(0, 10))} • ${p.reading_time_mins || 5} min read</span>
        </div>
        <h3><a href="/blog/${esc(p.slug)}/">${esc(p.title)}</a></h3>
        <p>${esc(p.meta_description)}</p>
        <a class="blog-card-link" href="/blog/${esc(p.slug)}/">Read Guide →</a>
      </div>
    </article>`;
  }).join('');

  const html = `${renderSharedHead({
    title: 'Fragrance Journal & Attar Guides | Nuraan Perfumes',
    description: 'Expert guides on 100% alcohol-free perfume oils, designer scent alternatives in India, 16-hour heat longevity, and luxury coffret gifting.',
    canonical,
    schemaJson: schema
  })}
<body class="blog-body">
  ${renderHeader()}
  <section class="blog-hero-band">
    <div class="blog-hero-inner">
      <span class="blog-kicker">Nuraan Fragrance Journal</span>
      <h1>The Art &amp; Science of Pure Perfume Oils</h1>
      <p>Olfactory DNA comparisons, Indian-climate longevity research, and layering guides for 100% alcohol-free artisanal attars.</p>
    </div>
  </section>
  <main class="blog-container blog-main">
    <div class="blog-section-head">
      <h2>Featured &amp; Latest Guides</h2>
      <span>100% Alcohol-Free Editorial</span>
    </div>
    ${featuredHtml}
    <section class="blog-grid">
      ${cardsHtml || '<p>New fragrance guides are being published shortly.</p>'}
    </section>
  </main>
  ${renderFooter()}
</body>
</html>`;

  return htmlResponse(html);
}

export async function handleBlogPost(slug, env) {
  const post = await env.DB.prepare(
    `SELECT * FROM blog_posts WHERE slug = ? AND status = 'published' LIMIT 1`
  ).bind(slug).first();

  if (!post) {
    return htmlResponse('<h1>Article not found</h1><p><a href="/blog/">Back to Journal</a></p>', 404);
  }

  let faqs = [];
  let products = [];
  try { faqs = JSON.parse(post.faqs_json || '[]'); } catch (_) {}
  try { products = JSON.parse(post.featured_products_json || '[]'); } catch (_) {}

  const canonical = `${BASE_URL}/blog/${post.slug}/`;
  const coverImage = post.cover_image || '/assets/brand/nuraan-bottles-real.jpg';
  const absoluteCover = coverImage.startsWith('http') ? coverImage : `${BASE_URL}${coverImage}`;
  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.meta_description,
      image: absoluteCover,
      datePublished: post.published_at,
      dateModified: post.updated_at || post.published_at,
      author: { '@type': 'Organization', name: 'Nuraan Perfumes' },
      publisher: { '@type': 'Organization', name: 'Nuraan Perfumes', url: BASE_URL },
      mainEntityOfPage: canonical
    }
  ];

  if (faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a }
      }))
    });
  }

  const productCardsHtml = products.length ? `
    <section class="scent-cards-section">
      <h3>Featured Nuraan Oils Mentioned in This Guide</h3>
      <div class="scent-cards-grid">
        ${products.map(prod => `
          <div class="scent-embed-card">
            ${prod.image ? `<img class="scent-embed-img" src="${esc(prod.image)}" alt="${esc(prod.name)} 100% alcohol-free perfume oil" loading="lazy">` : ''}
            <div class="scent-embed-top">
              <span class="blog-pill">${esc(prod.collection || 'Pure Oil')}</span>
              <strong>₹${esc(prod.price12ml || 799)} <small>/ 12ml</small></strong>
            </div>
            <h4>${esc(prod.name)}</h4>
            ${prod.inspiration ? `<p class="scent-dna">Inspired by ${esc(prod.inspiration)}</p>` : ''}
            <p class="scent-tagline">${esc(prod.tagline || '')}</p>
            <div class="scent-embed-actions">
              <a href="/perfumes/${esc(prod.id)}/" class="btn-outline">View Notes</a>
              <a href="https://wa.me/918591059608?text=${encodeURIComponent(`Hi Nuraan! I read your journal guide and want to order ${prod.name} (12ml Roll-On).`)}" target="_blank" rel="noopener" class="btn-whatsapp">Order on WhatsApp</a>
            </div>
          </div>
        `).join('')}
      </div>
    </section>` : '';

  const faqHtml = faqs.length ? `
    <section class="blog-faq-section">
      <h2>Frequently Asked Questions</h2>
      <div class="blog-faq-list">
        ${faqs.map(f => `
          <details class="blog-faq-item" open>
            <summary>${esc(f.q)}</summary>
            <p>${esc(f.a)}</p>
          </details>
        `).join('')}
      </div>
    </section>` : '';

  const html = `${renderSharedHead({
    title: `${post.title} | Nuraan Perfumes`,
    description: post.meta_description,
    canonical,
    image: absoluteCover,
    schemaJson: schemas
  })}
<body class="blog-body">
  ${renderHeader()}
  <main class="blog-container blog-article-wrap">
    <nav class="blog-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Home</a> / <a href="/blog/">Journal</a> / <span>${esc(pillarLabel(post.pillar))}</span>
    </nav>
    <article class="blog-article">
      <header class="blog-article-header">
        <span class="blog-pill">${esc(pillarLabel(post.pillar))}</span>
        <h1>${esc(post.title)}</h1>
        <p class="blog-article-meta">By Nuraan Perfumes Editorial • Published ${esc(post.published_at.slice(0, 10))} • ${post.reading_time_mins || 5} min read</p>
      </header>
      <img class="blog-hero-cover" src="${esc(coverImage)}" alt="${esc(post.title)}" loading="eager">
      <aside class="aeo-answer-box" aria-label="Quick Answer">
        <span class="aeo-label">Quick Answer</span>
        <p>${esc(post.answer_block)}</p>
      </aside>
      <div class="blog-prose">
        ${post.body_html}
      </div>
      ${productCardsHtml}
      <aside class="discovery-cta-box">
        <div>
          <span class="blog-kicker">Risk-Free Trial</span>
          <h3>Try 6 Scents Before Committing to a Full Bottle</h3>
          <p>Order our 6 × 3ml Curated Gift Set or Build Your Own Attar Box for <strong>₹999</strong> (MRP ₹2,499) — includes a ₹150 cashback voucher toward your next 12ml bottle.</p>
        </div>
        <div class="discovery-cta-actions">
          <a href="/#custom-builder" class="btn-primary">Build Your 6-Pack (₹999)</a>
          <a href="https://wa.me/918591059608?text=${encodeURIComponent('Hi Nuraan! Help me choose scents for my 6x3ml Discovery Box (₹999).')}" target="_blank" rel="noopener" class="btn-whatsapp">Ask WhatsApp Concierge</a>
        </div>
      </aside>
      ${faqHtml}
      <div class="blog-article-backbar">
        <a href="/blog/" class="btn-outline">← Back to All Guides</a>
        <a href="/" class="btn-primary">← Back to Nuraan Storefront</a>
      </div>
    </article>
  </main>
  ${renderFooter()}
</body>
</html>`;

  return htmlResponse(html);
}

export async function handleBlogApiList(env, cors) {
  const { results } = await env.DB.prepare(
    `SELECT slug, title, meta_description, pillar, buyer_stage, target_keyword, answer_block, reading_time_mins, published_at, updated_at
     FROM blog_posts
     WHERE status = 'published'
     ORDER BY published_at DESC`
  ).all();
  return jsonResponse({ ok: true, posts: results || [] }, 200, cors);
}

export async function handleAdminBlogPublish(request, env, cors, timingSafeEqual) {
  const auth = request.headers.get('Authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (!env.ADMIN_PASSWORD || !timingSafeEqual(token, env.ADMIN_PASSWORD)) {
    return jsonResponse({ error: 'Unauthorized' }, 401, cors);
  }

  const body = await request.json();
  const required = ['slug', 'title', 'meta_description', 'pillar', 'buyer_stage', 'target_keyword', 'answer_block', 'body_html'];
  for (const field of required) {
    if (!body[field] || typeof body[field] !== 'string') {
      return jsonResponse({ error: `Missing or invalid field: ${field}` }, 400, cors);
    }
  }

  const now = new Date().toISOString();
  const publishedAt = body.published_at || now;
  const status = body.status === 'draft' ? 'draft' : 'published';
  const readingMins = Number(body.reading_time_mins) || 5;

  await env.DB.prepare(
    `INSERT INTO blog_posts (
      slug, title, meta_description, pillar, buyer_stage, target_keyword, cover_image,
      answer_block, body_html, faqs_json, featured_products_json, social_hooks_json,
      reading_time_mins, status, published_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title,
      meta_description = excluded.meta_description,
      pillar = excluded.pillar,
      buyer_stage = excluded.buyer_stage,
      target_keyword = excluded.target_keyword,
      cover_image = excluded.cover_image,
      answer_block = excluded.answer_block,
      body_html = excluded.body_html,
      faqs_json = excluded.faqs_json,
      featured_products_json = excluded.featured_products_json,
      social_hooks_json = excluded.social_hooks_json,
      reading_time_mins = excluded.reading_time_mins,
      status = excluded.status,
      updated_at = excluded.updated_at`
  ).bind(
    body.slug.trim(),
    body.title.trim(),
    body.meta_description.trim(),
    body.pillar.trim(),
    body.buyer_stage.trim(),
    body.target_keyword.trim(),
    (body.cover_image || '/assets/brand/nuraan-bottles-real.jpg').trim(),
    body.answer_block.trim(),
    body.body_html,
    JSON.stringify(body.faqs || []),
    JSON.stringify(body.featured_products || []),
    JSON.stringify(body.social_hooks || {}),
    readingMins,
    status,
    publishedAt,
    now
  ).run();

  return jsonResponse({
    ok: true,
    slug: body.slug.trim(),
    url: `${BASE_URL}/blog/${body.slug.trim()}/`,
    status
  }, 200, cors);
}
