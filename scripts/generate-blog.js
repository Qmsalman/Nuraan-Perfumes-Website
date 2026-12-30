/**
 * ==============================================================================
 * NURAAN PERFUMES — BLOG GENERATOR & CLOUDFLARE D1 PUSH CLI
 * Zero-dependency Node script:
 *  1. Reads content/blog/*.md (YAML-style frontmatter + Markdown)
 *  2. Enriches featuredProducts from scripts/catalog-data.js
 *  3. Generates static /blog/index.html and /blog/<slug>/index.html
 *  4. Updates sitemap.xml and llms.txt cleanly
 *  5. With --push: publishes all posts to Cloudflare Worker /api/admin/blog/publish
 * ==============================================================================
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content', 'blog');
const SOCIAL_DIR = path.join(ROOT, 'content', 'social-hooks');
const BLOG_OUT_DIR = path.join(ROOT, 'blog');
const SITEMAP_PATH = path.join(ROOT, 'sitemap.xml');
const LLMS_PATH = path.join(ROOT, 'llms.txt');
const BLOG_CSS_PATH = path.join(ROOT, 'styles', 'blog.css');
const BASE_URL = 'https://nuraanperfumes.in';
const DEFAULT_COVER = '/assets/brand/nuraan-boxes-luxury-shoot.jpg';
const INLINE_BLOG_CSS = fs.existsSync(BLOG_CSS_PATH) ? fs.readFileSync(BLOG_CSS_PATH, 'utf8') : '';

// Load catalog data
global.window = {};
eval(fs.readFileSync(path.join(__dirname, 'catalog-data.js'), 'utf8'));
const catalog = window.NURAAN_CATALOG || [];
const combos = window.NURAAN_COMBOS || [];

const catalogById = new Map();
for (const item of catalog) catalogById.set(item.id, item);
for (const combo of combos) {
  catalogById.set(combo.id, {
    id: combo.id,
    name: combo.name,
    collection: combo.collection || 'Gift Set',
    price12ml: combo.price || 999,
    image: combo.image || '/assets/brand/nuraan-boxes-luxury-shoot.jpg',
    tagline: combo.tagline || combo.description || '6 × 3ml Luxury Discovery Coffret',
    isCombo: true
  });
}

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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

/**
 * Parse simple YAML-like frontmatter (strings, arrays, JSON lines)
 */
function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    throw new Error('Missing YAML frontmatter delimited by ---');
  }
  const fmBlock = match[1];
  const body = match[2].trim();
  const meta = {};

  for (const line of fmBlock.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;
    const key = trimmed.slice(0, colonIdx).trim();
    let val = trimmed.slice(colonIdx + 1).trim();

    if ((val.startsWith('[') && val.endsWith(']')) || (val.startsWith('{') && val.endsWith('}'))) {
      try {
        meta[key] = JSON.parse(val);
        continue;
      } catch (_) {}
    }
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    meta[key] = val;
  }

  return { meta, body };
}

function formatInline(text) {
  let out = esc(text);
  // Markdown links [label](url)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const isExternal = /^https?:\/\//i.test(url) && !url.includes('nuraanperfumes.in');
    const attrs = isExternal ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${esc(url)}"${attrs}>${label}</a>`;
  });
  // Bold **text**
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic *text*
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  // Inline code `text`
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  return out;
}

/**
 * Lightweight, reliable Markdown-to-HTML converter supporting headings,
 * paragraphs, lists, blockquotes, and GFM tables.
 */
function markdownToHtml(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      html.push(`<h3>${formatInline(trimmed.slice(4))}</h3>`);
      i++;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      html.push(`<h2>${formatInline(trimmed.slice(3))}</h2>`);
      i++;
      continue;
    }

    // GFM Table
    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|\s*[-:]+/.test(lines[i + 1].trim())) {
      const headers = trimmed.split('|').slice(1, -1).map(c => c.trim());
      i += 2; // skip header + separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(lines[i].trim().split('|').slice(1, -1).map(c => c.trim()));
        i++;
      }
      html.push(
        `<table><thead><tr>${headers.map(h => `<th>${formatInline(h)}</th>`).join('')}</tr></thead>` +
        `<tbody>${rows.map(r => `<tr>${r.map(c => `<td>${formatInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
      );
      continue;
    }

    // Unordered list
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items = [];
      while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))) {
        items.push(`<li>${formatInline(lines[i].trim().slice(2))}</li>`);
        i++;
      }
      html.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${formatInline(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
        i++;
      }
      html.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // Paragraph (collect contiguous non-block lines)
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('- ') &&
      !lines[i].trim().startsWith('* ') &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('|')
    ) {
      para.push(lines[i].trim());
      i++;
    }
    html.push(`<p>${formatInline(para.join(' '))}</p>`);
  }

  return html.join('\n');
}

function renderSharedHead({ title, description, canonical, image, schemaJson }) {
  const ogImg = image || `${BASE_URL}/assets/brand/nuraan-boxes-luxury-shoot.jpg`;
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
  <style>${INLINE_BLOG_CSS}</style>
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

function renderPostPage(post) {
  const canonical = `${BASE_URL}/blog/${post.slug}/`;
  const coverImage = post.cover_image || (post.featured_products[0] && post.featured_products[0].image) || DEFAULT_COVER;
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

  if (post.faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: post.faqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a }
      }))
    });
  }

  const productCardsHtml = post.featured_products.length ? `
    <section class="scent-cards-section">
      <h3>Featured Nuraan Oils Mentioned in This Guide</h3>
      <div class="scent-cards-grid">
        ${post.featured_products.map(prod => {
          const href = prod.isCombo ? `/combos/${esc(prod.id)}/` : `/perfumes/${esc(prod.id)}/`;
          return `
          <div class="scent-embed-card">
            ${prod.image ? `<img class="scent-embed-img" src="${esc(prod.image)}" alt="${esc(prod.name)} 100% alcohol-free perfume oil" loading="lazy">` : ''}
            <div class="scent-embed-top">
              <span class="blog-pill">${esc(prod.collection || 'Pure Oil')}</span>
              <strong>₹${esc(prod.price12ml || 799)} <small>${prod.isCombo ? '/ 6×3ml' : '/ 12ml'}</small></strong>
            </div>
            <h4>${esc(prod.name)}</h4>
            ${prod.inspiration ? `<p class="scent-dna">Inspired by ${esc(prod.inspiration)}</p>` : ''}
            <p class="scent-tagline">${esc(prod.tagline || '')}</p>
            <div class="scent-embed-actions">
              <a href="${href}" class="btn-outline">View Notes</a>
              <a href="https://wa.me/918591059608?text=${encodeURIComponent(`Hi Nuraan! I read "${post.title}" and want to order ${prod.name}.`)}" target="_blank" rel="noopener" class="btn-whatsapp">Order on WhatsApp</a>
            </div>
          </div>`;
        }).join('')}
      </div>
    </section>` : '';

  const faqHtml = post.faqs.length ? `
    <section class="blog-faq-section">
      <h2>Frequently Asked Questions</h2>
      <div class="blog-faq-list">
        ${post.faqs.map(f => `
          <details class="blog-faq-item" open>
            <summary>${esc(f.q)}</summary>
            <p>${esc(f.a)}</p>
          </details>
        `).join('')}
      </div>
    </section>` : '';

  return `${renderSharedHead({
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
        <p class="blog-article-meta">By Nuraan Perfumes Editorial • Published ${esc(post.published_at.slice(0, 10))} • ${post.reading_time_mins} min read</p>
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
}

function renderIndexPage(posts) {
  const canonical = `${BASE_URL}/blog/`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Nuraan Perfumes Fragrance Journal',
    url: canonical,
    description: 'Guides on 100% alcohol-free attars, designer scent oil comparisons, Indian heat longevity, and luxury fragrance gifting.',
    publisher: { '@type': 'Organization', name: 'Nuraan Perfumes', url: BASE_URL },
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
  const featuredCover = featured
    ? (featured.cover_image || (featured.featured_products[0] && featured.featured_products[0].image) || DEFAULT_COVER)
    : DEFAULT_COVER;

  const featuredHtml = featured ? `
    <article class="blog-featured" data-pillar="${esc(featured.pillar)}">
      <a href="/blog/${esc(featured.slug)}/" class="blog-featured-media">
        <img src="${esc(featuredCover)}" alt="${esc(featured.title)}" loading="eager">
      </a>
      <div class="blog-featured-body">
        <div class="blog-card-meta">
          <span class="blog-pill">Featured • ${esc(pillarLabel(featured.pillar))}</span>
          <span>${featured.reading_time_mins} min read</span>
        </div>
        <h2><a href="/blog/${esc(featured.slug)}/">${esc(featured.title)}</a></h2>
        <p>${esc(featured.meta_description)}</p>
        <div>
          <a class="btn-primary" href="/blog/${esc(featured.slug)}/">Read Feature →</a>
        </div>
      </div>
    </article>` : '';

  const cardsHtml = restPosts.map(p => {
    const cover = p.cover_image || (p.featured_products[0] && p.featured_products[0].image) || DEFAULT_COVER;
    return `
    <article class="blog-card" data-pillar="${esc(p.pillar)}">
      <a href="/blog/${esc(p.slug)}/" class="blog-card-cover-wrap"><img class="blog-card-cover" src="${esc(cover)}" alt="${esc(p.title)}" loading="lazy"></a>
      <div class="blog-card-body">
        <div class="blog-card-meta">
          <span class="blog-pill">${esc(pillarLabel(p.pillar))}</span>
          <span>${esc(p.published_at.slice(0, 10))} • ${p.reading_time_mins} min read</span>
        </div>
        <h3><a href="/blog/${esc(p.slug)}/">${esc(p.title)}</a></h3>
        <p>${esc(p.meta_description)}</p>
        <a class="blog-card-link" href="/blog/${esc(p.slug)}/">Read Guide →</a>
      </div>
    </article>`;
  }).join('');

  return `${renderSharedHead({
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
      <div class="blog-filters" role="group" aria-label="Filter articles by topic">
        <button type="button" class="blog-filter-btn is-active" data-filter="all">All Guides</button>
        <button type="button" class="blog-filter-btn" data-filter="comparison">Scent DNA &amp; Comparisons</button>
        <button type="button" class="blog-filter-btn" data-filter="longevity">Longevity &amp; Climate</button>
        <button type="button" class="blog-filter-btn" data-filter="gifting">Gifting &amp; Discovery</button>
        <button type="button" class="blog-filter-btn" data-filter="education">Attar Craft &amp; Layering</button>
      </div>
    </div>
  </section>
  <main class="blog-container blog-main">
    <div class="blog-section-head">
      <h2>Featured &amp; Latest Guides</h2>
      <span>100% Alcohol-Free Editorial</span>
    </div>
    ${featuredHtml}
    <section class="blog-grid">
      ${cardsHtml}
    </section>
    <aside class="discovery-cta-box" style="margin-top: 48px;">
      <div>
        <span class="blog-kicker">Experience Nuraan</span>
        <h3>Build Your 6 × 3ml Luxury Discovery Box for ₹999</h3>
        <p>Test 6 pure alcohol-free perfume oils (MRP ₹2,499) with free India delivery and a ₹150 cashback voucher toward your next 12ml bottle.</p>
      </div>
      <div class="discovery-cta-actions">
        <a href="/#custom-builder" class="btn-primary">Build Your Box (₹999)</a>
        <a href="https://wa.me/918591059608?text=${encodeURIComponent('Hi Nuraan! Help me pick 6 scents for my Discovery Box.')}" target="_blank" rel="noopener" class="btn-whatsapp">Ask WhatsApp Concierge</a>
      </div>
    </aside>
  </main>
  ${renderFooter()}
  <script>
    document.querySelectorAll('.blog-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.blog-filter-btn').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const filter = btn.dataset.filter;
        document.querySelectorAll('.blog-card, .blog-featured').forEach(card => {
          const show = (filter === 'all' || card.dataset.pillar === filter);
          card.style.display = show ? (card.classList.contains('blog-featured') ? 'grid' : 'flex') : 'none';
        });
      });
    });
  </script>
</body>
</html>`;
}

function updateSitemap(posts) {
  if (!fs.existsSync(SITEMAP_PATH)) return;
  let xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  // Remove any previously injected blog URLs cleanly
  xml = xml.replace(/\s*<url>\s*<loc>https:\/\/nuraanperfumes\.in\/blog\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');

  const today = new Date().toISOString().slice(0, 10);
  const blogEntries = [
    `  <url>\n    <loc>${BASE_URL}/blog/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>`,
    ...posts.map(p =>
      `  <url>\n    <loc>${BASE_URL}/blog/${p.slug}/</loc>\n    <lastmod>${p.published_at.slice(0, 10)}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`
    )
  ].join('\n');

  xml = xml.replace('</urlset>', `${blogEntries}\n</urlset>`);
  fs.writeFileSync(SITEMAP_PATH, xml, 'utf8');
}

function updateLlmsTxt(posts) {
  if (!fs.existsSync(LLMS_PATH)) return;
  let txt = fs.readFileSync(LLMS_PATH, 'utf8');
  const marker = '\n---\n\n## Fragrance Journal & Guides';
  const idx = txt.indexOf(marker);
  if (idx !== -1) txt = txt.slice(0, idx);

  const lines = [
    marker,
    '',
    'In-depth editorial guides on alcohol-free perfume oils, designer scent DNA comparisons, and Indian climate longevity:',
    ...posts.map(p => `- **${p.title}** (${BASE_URL}/blog/${p.slug}/): ${p.answer_block}`)
  ];

  fs.writeFileSync(LLMS_PATH, txt.trimEnd() + '\n' + lines.join('\n') + '\n', 'utf8');
}

async function pushToWorker(posts) {
  const workerUrl = (process.env.NURAAN_WORKER_URL || '').replace(/\/$/, '');
  const adminPassword = process.env.NURAAN_ADMIN_PASSWORD || '';
  if (!workerUrl || !adminPassword) {
    console.error('Missing NURAAN_WORKER_URL or NURAAN_ADMIN_PASSWORD env vars for --push.');
    process.exit(1);
  }

  for (const post of posts) {
    const res = await fetch(`${workerUrl}/api/admin/blog/publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminPassword}`
      },
      body: JSON.stringify(post)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Failed pushing ${post.slug}: ${JSON.stringify(data)}`);
    }
    console.log(`  [D1 PUSHED] ${data.url}`);
  }
}

async function main() {
  if (!fs.existsSync(CONTENT_DIR)) {
    console.error('No content/blog directory found.');
    process.exit(1);
  }

  const files = fs.readdirSync(CONTENT_DIR).filter(f => f.endsWith('.md'));
  const posts = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(CONTENT_DIR, file), 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    const slug = meta.slug || file.replace(/\.md$/, '');
    const productIds = Array.isArray(meta.featuredProducts) ? meta.featuredProducts : [];
    const featuredProducts = productIds.map(id => catalogById.get(id)).filter(Boolean);

    let socialHooks = {};
    const socialPath = path.join(SOCIAL_DIR, `${slug}.json`);
    if (fs.existsSync(socialPath)) {
      try { socialHooks = JSON.parse(fs.readFileSync(socialPath, 'utf8')); } catch (_) {}
    }

    const wordCount = body.split(/\s+/).length;
    posts.push({
      slug,
      title: meta.title,
      meta_description: meta.metaDescription,
      pillar: meta.pillar || 'education',
      buyer_stage: meta.buyerStage || 'consideration',
      target_keyword: meta.targetKeyword || slug.replace(/-/g, ' '),
      cover_image: meta.coverImage || (featuredProducts[0] && featuredProducts[0].image) || DEFAULT_COVER,
      answer_block: meta.answerBlock,
      body_html: markdownToHtml(body),
      faqs: Array.isArray(meta.faqs) ? meta.faqs : [],
      featured_products: featuredProducts,
      social_hooks: socialHooks,
      reading_time_mins: Math.max(3, Math.ceil(wordCount / 200)),
      published_at: meta.publishedAt || new Date().toISOString(),
      updated_at: meta.updatedAt || meta.publishedAt || new Date().toISOString(),
      status: meta.status || 'published'
    });
  }

  posts.sort((a, b) => (b.published_at || '').localeCompare(a.published_at || ''));

  fs.mkdirSync(BLOG_OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(BLOG_OUT_DIR, 'index.html'), renderIndexPage(posts), 'utf8');

  for (const post of posts) {
    const postDir = path.join(BLOG_OUT_DIR, post.slug);
    fs.mkdirSync(postDir, { recursive: true });
    fs.writeFileSync(path.join(postDir, 'index.html'), renderPostPage(post), 'utf8');
    console.log(`  [BUILT] /blog/${post.slug}/index.html`);
  }

  updateSitemap(posts);
  updateLlmsTxt(posts);
  console.log(`\nGenerated ${posts.length} blog post(s), updated sitemap.xml & llms.txt.`);

  if (process.argv.includes('--push')) {
    console.log('\nPushing posts to Cloudflare Worker D1...');
    await pushToWorker(posts);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
