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
        <a href="/careers.html">Careers</a>
        <a href="/industries/">Industries</a>
        <a href="/privacy-policy.html">Privacy</a>
        <a href="/terms-conditions.html">Terms</a>
        <a href="/terms-conditions.html#s5">Refunds &amp; cancellation</a>
        <a href="/admin/">Admin</a>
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

export function layout({ path, title, description, active = '', body, noindex = false }) {
  const url = `${COMPANY.url}${path.replace(/index\.html$/, '')}`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'ProfessionalService', name: COMPANY.legalName, url: COMPANY.url,
    telephone: COMPANY.phone, ...(COMPANY.emails[0] ? { email: COMPANY.emails[0] } : {}), address: COMPANY.address
  };
  return `<!DOCTYPE html>
<!-- Generated by site/generate.js. Do not edit: change files in frontend/site instead. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#ffffff">
  ${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${COMPANY.url}/images/stock/studio.webp">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="icon" type="image/x-icon" href="/favicon.ico">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/src/styles/site.css">
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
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
