/**
 * Static page generator. vite.config.js runs this before dev and build, so every
 * page shares one header, footer and set of components.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPANY } from './data/company.js';
import { PILLARS, itemHref, pillarHref } from './data/catalog.js';
import { INDUSTRIES, INSIGHTS } from './data/content.js';
import { CAREER_ROLES } from './data/careers.js';
import { layout } from './templates/layout.js';
import * as pages from './templates/pages.js';
import { privacyPage, termsPage } from './templates/legal.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const brand = (t) => `${t} | ${COMPANY.name}`;

function routes() {
  const list = [
    {
      path: '/index.html', title: `${COMPANY.name} | Software, Marketing, Accounting & Business Products`,
      description: 'Business transformation partner in Coimbatore: custom software, digital marketing, accounting and compliance, plus Payroll, ERP and CRM products.',
      body: pages.home()
    },
    { path: '/about.html', active: 'about', title: brand('About Us'), description: 'One business solution provider for technology, marketing, finance and products.', body: pages.aboutPage() },
    { path: '/careers.html', active: 'careers', title: brand('Careers & Campus Recruitment'), description: 'Join Thathvamasi Business Solutions in Coimbatore: Full-time Software Development Engineer (Junior Full-Stack Developer) campus recruitment.', body: pages.careersPage() },
    { path: '/contact.html', active: 'contact', title: brand('Contact'), description: `Talk to us: ${COMPANY.phone}, ${COMPANY.addressShort}.`, body: pages.contactPage() },
    { path: '/insights.html', active: 'insights', title: brand('Insights'), description: 'Practical notes on transformation, finance and growth.', body: pages.insightsPage() },
    { path: '/industries/index.html', active: 'industries', title: brand('Industries'), description: 'Business transformation shaped to your sector.', body: pages.industriesPage() },
    { path: '/privacy-policy.html', title: brand('Privacy Policy'), description: 'How we handle your data.', body: privacyPage() },
    { path: '/terms-conditions.html', title: brand('Terms of Service'), description: 'Terms of engagement.', body: termsPage() },
    { path: '/404.html', title: brand('Page not found'), description: 'Page not found.', noindex: true, body: pages.notFoundPage() }
  ];

  for (const p of PILLARS) {
    list.push({ path: `${pillarHref(p)}index.html`, active: p.key, title: brand(p.name), description: p.summary, body: pages.pillarPage(p) });
    for (const i of p.items) {
      list.push({ path: itemHref(p, i), active: p.key, title: brand(i.name), description: i.intro, body: pages.itemPage(p, i) });
    }
  }
  for (const i of INDUSTRIES) {
    list.push({ path: `/industries/${i.slug}.html`, active: 'industries', title: brand(i.name), description: i.summary, body: pages.industryPage(i) });
  }
  for (const a of INSIGHTS) {
    list.push({ path: `/insights/${a.slug}.html`, active: 'insights', title: brand(a.title), description: a.excerpt, body: pages.articlePage(a) });
  }
  for (const r of CAREER_ROLES) {
    list.push({ path: `/careers/${r.slug}.html`, active: 'careers', title: brand(`${r.title} — ${r.subtitle}`), description: r.summary, body: pages.careerDetailPage(r) });
  }
  return list;
}

/** Writes all pages plus the sitemap and returns Vite's input map. */
export function generate() {
  const inputs = {};
  const urls = [];
  for (const route of routes()) {
    const file = resolve(root, `.${route.path}`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, layout(route));
    inputs[route.path.slice(1).replace(/\.html$/, '').replace(/\//g, '-')] = file;
    if (!route.noindex) urls.push(`${COMPANY.url}${route.path.replace(/index\.html$/, '')}`);
  }
  writeFileSync(resolve(root, 'public/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`);
  return inputs;
}
