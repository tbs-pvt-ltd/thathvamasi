import { COMPANY, wa } from '../data/company.js';
import { PILLARS, itemHref, pillarHref } from '../data/catalog.js';
import { icon } from './icons.js';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const NAV_LINKS = [
  { key: 'industries', label: 'Industries', href: '/industries/' },
  { key: 'insights', label: 'Insights', href: '/insights.html' },
  { key: 'about', label: 'About', href: '/about.html' },
  { key: 'contact', label: 'Contact', href: '/contact.html' }
];

const logo = () => `<a class="logo" href="/" aria-label="${COMPANY.name} home">
  <img src="/images/web/mark.webp" alt="" width="38" height="46">
  <span><b>Thathvamasi</b><small>Business Solutions</small></span>
</a>`;

function header(active) {
  const tone = { software: ['#2563eb', '#eef3ff'], marketing: ['#db2777', '#fdeef5'], accounting: ['#059669', '#e9f8f1'], products: ['#7c3aed', '#f3eefe'] };
  const side = PILLARS.map((p, n) => `
    <button type="button" role="tab" id="mt-${p.key}" aria-controls="mp-${p.key}" aria-selected="${n === 0}" style="--c:${tone[p.key][0]};--soft:${tone[p.key][1]}">
      <span class="mz-ico">${icon(p.icon, 20)}</span><span><b>${esc(p.name)}</b><small>${esc(p.tagline)}</small></span>
    </button>`).join('');
  const panels = PILLARS.map((p, n) => `
    <div class="mz-panel" role="tabpanel" id="mp-${p.key}" aria-labelledby="mt-${p.key}"${n ? ' hidden' : ''} style="--c:${tone[p.key][0]};--soft:${tone[p.key][1]}">
      <div class="mz-head"><p>${esc(p.name)}</p><a href="${pillarHref(p)}">View all ${icon('arrow', 14)}</a></div>
      <ul>${p.items.map((i) => `<li><a href="${itemHref(p, i)}"><span class="mz-dot">${icon(i.icon, 17)}</span><span><b>${esc(i.name)}</b><small>${esc(i.short)}</small></span></a></li>`).join('')}</ul>
    </div>`).join('');

  const drawer = PILLARS.map((p) => `
    <details class="drawer-group">
      <summary>${esc(p.name)} ${icon('chevron', 18)}</summary>
      <a href="${pillarHref(p)}">Overview</a>
      ${p.items.map((i) => `<a href="${itemHref(p, i)}">${esc(i.name)}</a>`).join('')}
    </details>`).join('');

  const isSolution = PILLARS.some((p) => p.key === active && p.key !== 'products');

  return `
<a class="skip" href="#main">Skip to content</a>
<header class="nav" data-nav>
  <div class="wrap nav-row">
    ${logo()}
    <nav class="nav-links" aria-label="Primary">
      <div class="has-mega" data-mega>
        <button type="button" class="nav-link${isSolution ? ' is-active' : ''}" aria-expanded="false">Solutions ${icon('chevron', 15)}</button>
        <div class="mega" data-tabs>
          <div class="mz">
            <div class="mz-side" role="tablist" aria-orientation="vertical" aria-label="Solution areas">${side}</div>
            <div class="mz-panels">${panels}</div>
          </div>
          <div class="mega-foot"><span>Not sure where to start?</span><a href="/contact.html">Talk to us about your business ${icon('arrow', 15)}</a></div>
        </div>
      </div>
      <a class="nav-link${active === 'products' ? ' is-active' : ''}" href="/products/">Products</a>
      ${NAV_LINKS.map((l) => `<a class="nav-link${active === l.key ? ' is-active' : ''}" href="${l.href}">${l.label}</a>`).join('')}
    </nav>
    <div class="nav-actions">
      <a class="nav-phone" href="${COMPANY.phoneHref}">${icon('call', 17)}<span>${COMPANY.phone}</span></a>
      <a class="btn btn-primary btn-sm" href="/contact.html">Start a project</a>
      <button type="button" class="nav-burger" aria-label="Open menu" aria-expanded="false" data-drawer-open>${icon('menu', 22)}</button>
    </div>
  </div>
  <div class="progress" data-progress></div>
</header>
<div class="scrim" data-drawer-close></div>
<aside class="drawer" data-drawer aria-label="Menu" inert>
  <div class="drawer-head">${logo()}<button type="button" aria-label="Close menu" data-drawer-close>${icon('close', 22)}</button></div>
  <div class="drawer-body">
    ${drawer}
    ${NAV_LINKS.map((l) => `<a class="drawer-link" href="${l.href}">${l.label}</a>`).join('')}
  </div>
  <div class="drawer-foot">
    <a class="btn btn-primary" href="/contact.html">Start a project</a>
    <a class="btn btn-outline" href="${COMPANY.phoneHref}">${icon('call', 17)} ${COMPANY.phone}</a>
  </div>
</aside>`;
}

function footer() {
  return `
<footer class="footer">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-brand">
        ${logo()}
        <p>${COMPANY.legalName}. Software, marketing, accounting and business products from one accountable team.</p>
        <address>
          <span>${icon('pin', 16)} ${COMPANY.address}</span>
          <a href="${COMPANY.phoneHref}">${icon('call', 16)} ${COMPANY.phone}</a>
          ${COMPANY.emails.map((e) => `<a href="mailto:${e}">${icon('mail', 16)} ${e}</a>`).join('')}
        </address>
      </div>
      ${PILLARS.map((p) => `
      <div class="footer-col">
        <h3><a href="${pillarHref(p)}">${esc(p.name)}</a></h3>
        <ul>${p.items.map((i) => `<li><a href="${itemHref(p, i)}">${esc(i.name)}</a></li>`).join('')}</ul>
      </div>`).join('')}
    </div>
    <div class="footer-bottom">
      <span>&copy; ${COMPANY.year} ${COMPANY.legalName}. All rights reserved.</span>
      <nav aria-label="Legal">
        <a href="/coimbatore/">Coimbatore</a>
        <a href="/tamil-nadu/">Tamil Nadu</a>
        <a href="/services-guide/">Services Guide</a>
        <a href="/reference/">NIC &amp; Tax Codes</a>
        <a href="/tools/pdf-to-excel.html">PDF to Excel</a>
        <a href="/locations/">Locations</a>
        <a href="/careers.html">Careers</a>
        <a href="/industries/">Industries</a>
        <a href="/privacy-policy.html">Privacy</a>
        <a href="/terms-conditions.html">Terms</a>
        <a href="/terms-conditions.html#s5">Refunds &amp; cancellation</a>
      </nav>
    </div>
  </div>
</footer>
<div class="fab">
  <button type="button" class="fab-top" aria-label="Back to top" data-top>${icon('up', 20)}</button>
  <a class="fab-call" href="${COMPANY.phoneHref}" aria-label="Call us">${icon('call', 22)}</a>
  <a class="fab-wa" href="${wa(`Hello ${COMPANY.name}, I would like to discuss my business requirements.`)}" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">${icon('chat', 26)}</a>
</div>
<div class="toasts" id="toasts" aria-live="polite"></div>`;
}

export function layout({ path, title, description, keywords = '', active = '', body, noindex = false, image = '/images/stock/studio.webp', preloadImage = '', breadcrumbs = null, extraSchema = [] }) {
  const url = `${COMPANY.url}${path.replace(/index\.html$/, '')}`;
  const ogImage = image.startsWith('http') ? image : `${COMPANY.url}${image}`;
  const lcpImage = preloadImage || (path === '/index.html' ? '/images/stock/apps.webp' : image);
  const org = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${COMPANY.url}/#organization`,
    name: COMPANY.legalName,
    url: COMPANY.url,
    logo: `${COMPANY.url}/images/web/mark.webp`,
    image: `${COMPANY.url}/images/stock/studio.webp`,
    telephone: COMPANY.phone,
    priceRange: '₹₹',
    ...(COMPANY.emails[0] ? { email: COMPANY.emails[0] } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'D.No. 145, 2nd Floor, 5th Street, Gandipuram, Coimbatore South',
      addressLocality: 'Coimbatore',
      addressRegion: 'Tamil Nadu',
      postalCode: '641012',
      addressCountry: 'IN'
    },
    areaServed: ['Coimbatore', 'Tamil Nadu', 'India'],
    openingHoursSpecification: [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '09:00',
      closes: '18:30'
    }]
  };
  const schemas = [org];
  if (!noindex) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: title,
      description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': `${COMPANY.url}/#website` },
      about: { '@id': `${COMPANY.url}/#organization` }
    });
  }
  if (breadcrumbs && breadcrumbs.length > 1) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map(([name, href], idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name,
        item: href ? `${COMPANY.url}${href}` : url
      }))
    });
  }
  for (const s of extraSchema) {
    if (s) schemas.push(s);
  }
  return `<!DOCTYPE html>
<!-- Generated by site/generate.js. Do not edit: change files in frontend/site instead. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${keywords ? `<meta name="keywords" content="${esc(keywords)}">\n  ` : ''}<meta name="author" content="${esc(COMPANY.legalName)}">
  <meta name="geo.region" content="IN-TN">
  <meta name="geo.placename" content="Coimbatore, Tamil Nadu">
  <meta name="theme-color" content="#ffffff">
  ${noindex ? '<meta name="robots" content="noindex">' : `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">\n  <link rel="canonical" href="${url}">\n  <link rel="alternate" hreflang="en-in" href="${url}">\n  <link rel="alternate" hreflang="x-default" href="${url}">`}
  <meta property="og:locale" content="en_IN">
  <meta property="og:type" content="${active === 'insights' && path !== '/insights.html' ? 'article' : 'website'}">
  <meta property="og:site_name" content="${esc(COMPANY.name)}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${ogImage}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${ogImage}">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="icon" type="image/x-icon" href="/favicon.ico">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  ${lcpImage ? `<link rel="preload" as="image" href="${lcpImage}" fetchpriority="high">` : ''}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
  <noscript><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet"></noscript>
  <link rel="stylesheet" href="/src/styles/site.css">
  ${schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n  ')}
</head>
<body class="area-${active || 'home'}">
${header(active)}
<main id="main">
${body}
</main>
${footer()}
<script type="module" src="/src/main.js"></script>
</body>
</html>
`;
}
