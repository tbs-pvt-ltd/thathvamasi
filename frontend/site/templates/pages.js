import { COMPANY, wa } from '../data/company.js';
import { PILLARS, itemHref, pillarHref } from '../data/catalog.js';
import { INDUSTRIES, INSIGHTS } from '../data/content.js';
import { LOCATIONS } from '../data/locations.js';
import { COIMBATORE_SERVICES } from '../data/coimbatore.js';
import { GRANULAR_SERVICES } from '../data/granular_services.js';
import { REFERENCE_PAGES } from '../data/reference_pages.js';
import { TN_CITY_HUBS, TN_MATRIX_PAGES } from '../data/tn_matrix.js';
import { CLIENTS } from '../data/clients.js';
import { DETAILS, BUILD_STAGES } from '../data/details.js';
import { ITEM_SEO } from '../data/seo_enrich.js';
import { CAREERS_INTRO, WHY_JOIN, CAREER_ROLES } from '../data/careers.js';
import { icon } from './icons.js';
import { esc } from './layout.js';
import { img, sectionHead, ticks, card, photoCard, breadcrumbs, faqs, processSteps, contactForm, related } from './components.js';
import { flow, ecosystem } from './visuals.js';

const [SOFTWARE, MARKETING, ACCOUNTING, PRODUCTS] = PILLARS;
const TOTAL = PILLARS.reduce((n, p) => n + p.items.length, 0);

const CATEGORY_TONE = { Transformation: '#7c3aed', Finance: '#059669', Accounting: '#059669', Compliance: '#059669', Marketing: '#db2777', Software: '#2563eb', Technology: '#2563eb' };
const insightCard = (a) => `
  <a class="post" href="/insights/${a.slug}.html" data-cat="${esc(a.category)}" style="--c:${CATEGORY_TONE[a.category] || '#2563eb'}" data-reveal>
    <div class="post-img">${img(a.image, a.title)}<span class="post-cat">${esc(a.category)}</span></div>
    <div class="post-body">
      <small class="post-meta">${icon('clock', 14)} ${a.read}</small>
      <h3>${esc(a.title)}</h3>
      <p>${esc(a.excerpt)}</p>
      <span class="post-go">Read article ${icon('arrow', 16)}</span>
    </div>
  </a>`;

const clientLogo = (c, i) => {
  const inner = `<img src="${c.logo}" alt="${esc(c.name)}" width="${c.w}" height="${c.h}" loading="lazy"><span>${esc(c.name)}</span>`;
  return `<li style="--i:${i}">${c.url
    ? `<a href="${c.url}" target="_blank" rel="noopener" title="${esc(c.name)}">${inner}</a>`
    : `<div class="client" title="${esc(c.name)}">${inner}</div>`}</li>`;
};

const clientsSection = () => `
  <section class="section clients-sec">
    <div class="wrap">
      <h2 class="clients-title" data-reveal>Our clients</h2>
      <p class="clients-sub" data-reveal>Businesses that trust us with their growth.</p>
      <ul class="clients" data-reveal>${CLIENTS.map(clientLogo).join('')}</ul>
    </div>
  </section>`;

const industryCard = (i) => card({ href: `/industries/${i.slug}.html`, iconName: i.icon, title: i.name, text: i.summary, cta: 'See how we help' });

const heroActions = (subjectKey, primary = 'Talk to us') => `
  <div class="actions">
    <a class="btn btn-primary" href="/contact.html${subjectKey ? `?service=${subjectKey}` : ''}">${primary} ${icon('arrow', 17)}</a>
    <a class="btn btn-outline" href="${wa('Hello Thathvamasi, I would like to know more.')}" target="_blank" rel="noopener">${icon('chat', 17)} WhatsApp</a>
  </div>`;

const pageHero = ({ crumbs, eyebrow, title, text, photo = '', media = '', actions = '' }) => `
  <section class="page-hero${photo ? ' has-photo' : ''}">
    ${photo ? img(photo, '', { eager: true, cls: 'page-hero-bg' }) : ''}
    <div class="wrap page-hero-grid${media ? '' : ' solo'}">
      <div>
        ${breadcrumbs(crumbs)}
        <span class="eyebrow">${esc(eyebrow)}</span>
        <h1>${esc(title)}</h1>
        <p class="lead">${esc(text)}</p>
        ${actions}
      </div>
      ${media ? `<div class="hero-visual">${media}</div>` : ''}
    </div>
  </section>`;

/* ------------------------------------------------------ Shared pictorials */
const buildLifecycle = (tint = '') => `
  <section class="section ${tint}">
    <div class="wrap" data-tabs>
      ${sectionHead('How we build software', 'Six stages, and you can <em>see</em> every one', 'Pick a stage to look inside.', 'center')}
      <div class="stage-tabs" role="tablist" aria-label="Software delivery stages">
        ${BUILD_STAGES.map(([id, i, name], n) => `<button type="button" role="tab" id="stage-tab-${id}" aria-controls="stage-${id}" aria-selected="${n === 0}"><span>${icon(i, 20)}</span>${name}</button>`).join('')}
      </div>
      ${BUILD_STAGES.map(([id, , name, title, text, outputs, screen], n) => `
      <div class="showcase" role="tabpanel" id="stage-${id}" aria-labelledby="stage-tab-${id}"${n ? ' hidden' : ''}>
        <div>
          <span class="eyebrow">Stage ${n + 1} · ${name}</span>
          <h3>${title}</h3>
          <p>${text}</p>
          <h4>What you receive</h4>
          ${ticks(outputs)}
        </div>
        ${img(['studio', 'item-branding-design', 'item-custom-software', 'item-performance-marketing', 'item-cloud-devops', 'advisors'][n], `${name} — ${title}`, { cls: 'shot' })}
      </div>`).join('')}
    </div>
  </section>`;

const growthLoop = () => `
  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('How growth works', 'From a stranger to a repeat customer', 'Each stage has its own job, channel and number to watch.', 'center')}
      ${flow([['search', 'Discover', 'SEO, ads and social make you visible'], ['globe', 'Visit', 'A fast page answers the question'], ['chat', 'Enquire', 'Form, call or WhatsApp'], ['funnel', 'Convert', 'CRM keeps the follow-up on time'], ['users', 'Return', 'Content and offers bring them back']])}
    </div>
  </section>`;

const complianceYear = () => `
  <section class="section section-tint">
    <div class="wrap split">
      <div data-reveal>
        <span class="eyebrow">Compliance, on a calendar</span>
        <h2>No filing should be a surprise</h2>
        <p>We keep one calendar for your business, remind you before each date and show what is still pending from your side.</p>
        ${ticks(['Monthly: TDS, GST, PF and ESI', 'Quarterly: TDS returns and advance tax', 'Yearly: ROC filings, income tax and audit', 'Event-based: director, address and capital changes'])}
      </div>
      <div data-reveal>${img('item-mca-compliance', 'MCA, GST, TDS and ROC compliance calendar workflow', { cls: 'shot' })}</div>
    </div>
  </section>`;

const productTabs = () => `
  <section class="section">
    <div class="wrap" data-tabs>
      ${sectionHead('Our products', 'Software we configure, you <em>run on</em>', 'Payroll, ERP and CRM, adapted to your process and supported by the team that sets it up.', 'center')}
      <div class="tabs" role="tablist" aria-label="Products">
        ${PRODUCTS.items.map((p, n) => `<button type="button" role="tab" id="prod-tab-${p.slug}" aria-controls="prod-${p.slug}" aria-selected="${n === 0}">${icon(p.icon, 18)} ${p.name}</button>`).join('')}
      </div>
      ${PRODUCTS.items.map((p, n) => `
      <div class="showcase" role="tabpanel" id="prod-${p.slug}" aria-labelledby="prod-tab-${p.slug}"${n ? ' hidden' : ''}>
        <div>
          <h3>${esc(p.h1)}</h3>
          <p>${esc(p.intro)}</p>
          ${ticks(p.highlights)}
          <div class="actions">
            <a class="btn btn-primary" href="/contact.html?service=products/${p.slug}">Request a demo</a>
            <a class="btn btn-outline" href="${itemHref(PRODUCTS, p)}">See features</a>
          </div>
        </div>
        ${img(`item-${p.slug}`, `${p.name} — ${p.h1}`, { cls: 'shot' })}
      </div>`).join('')}
    </div>
  </section>`;

/* -------------------------------------------------------------------- Home */
const go = (href, label, cls = '') => `<a class="go ${cls}" href="${href}">${label}<span>${icon('arrow', 18)}</span></a>`;

export function home() {
  const tones = {
    software: ['#2f6bff', '#8a3dff'], marketing: ['#ff4b2b', '#ff418c'],
    accounting: ['#0e9f7e', '#36b9c6'], products: ['#f0781f', '#f5ad3b']
  };
  const floats = {
    software: ['apps', 'item-web-development', 'roadmap'], marketing: ['marketing', 'item-seo', 'studio'],
    accounting: ['finance-desk', 'cfo', 'audit'], products: ['item-payroll', 'item-erp', 'advisors']
  };
  const reasons = [
    ['Software that removes the bottleneck', 'We map how work moves through your business, then build the websites, apps and systems that take the manual effort out of it.'],
    ['Marketing that brings buyers, not just clicks', 'Search, paid media, social and brand, reported against enquiries and sales so you know what each rupee returns.'],
    ['Accounts that keep you in control', 'Registration, GST, books, audit support and Virtual CFO reporting, so growth never outruns compliance or cash.']
  ];
  const products = PRODUCTS.items.map((p, n) => ({
    p, photos: [[`item-${p.slug}`, 'finance-desk'], [`item-${p.slug}`, 'cfo'], [`item-${p.slug}`, 'advisors']][n],
    tone: [['#cfdcff', '#eef3ff', '#2563eb'], ['#e0d4fd', '#f5f1ff', '#7c3aed'], ['#fbd0e2', '#fff1f7', '#db2777']][n]
  }));

  return `
  <section class="open">
    <div class="wrap open-grid">
      <div class="open-copy">
        <span class="live"><i></i> Business development partner · Coimbatore</span>
        <h1>Software, Digital Marketing &amp; <em>Accounting in Coimbatore</em></h1>
        <p>Software development, digital marketing and accounting from one team that owns the result with you.</p>
        <div class="actions">
          ${go('/contact.html', 'Start your transformation')}
          <a class="go-plain" href="#solutions">What we do</a>
        </div>
      </div>
      <div class="collage" data-parallax>
        <figure class="c1" data-depth="14">${img('apps', 'Business dashboard on a laptop and phone', { eager: true })}</figure>
        <figure class="c2" data-depth="26">${img('marketing', 'Marketing analytics on a laptop', { eager: true })}</figure>
        <figure class="c3" data-depth="40">${img('studio', 'A team working together', { eager: true })}</figure>
        <div class="badge" data-depth="60"><b>03</b><span>growth engines,<br>one partner</span></div>
      </div>
    </div>
  </section>

  <section class="section wwd-sec" id="solutions">
    <div class="wrap" data-tabs>
      <h2 class="mega-title-2" data-reveal>What we do?</h2>
      <div class="wwd" data-reveal>
        <div class="wwd-list" role="tablist" aria-label="Practices" aria-orientation="vertical">
          ${PILLARS.map((p, n) => `<button type="button" role="tab" id="wwd-tab-${p.key}" aria-controls="wwd-${p.key}" aria-selected="${n === 0}">${esc(p.name)}</button>`).join('')}
        </div>
        ${PILLARS.map((p, n) => `
        <div class="wwd-panel" role="tabpanel" id="wwd-${p.key}" aria-labelledby="wwd-tab-${p.key}" style="--g1:${tones[p.key][0]};--g2:${tones[p.key][1]}"${n ? ' hidden' : ''}>
          <div class="wwd-copy">
            <h3>${esc(p.tagline)}</h3>
            <p>${esc(p.summary)}</p>
            <ul>${p.items.map((i) => `<li><a href="${itemHref(p, i)}">${esc(i.name)}</a></li>`).join('')}</ul>
            <a class="pill pill-white" href="${pillarHref(p)}">Explore ${esc(p.name)}</a>
          </div>
          <div class="wwd-art" aria-hidden="true">${floats[p.key].map((f, k) => `<figure class="fl fl${k + 1}">${img(f, '')}</figure>`).join('')}</div>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="why" id="why">
    <div class="wrap why-grid">
      <div data-reveal>
        <span class="dash">Why Thathvamasi</span>
        <h2>One partner to build, grow and govern your business</h2>
        <p>Most businesses juggle a developer, an agency and an accountant who never speak to each other. Each does a part, and nobody owns the outcome.</p>
        <p>We start from your business goal, decide what has to change, and run all three together, with one roadmap and one monthly review.</p>
      </div>
      <ol class="rows">
        ${reasons.map(([t, d], n) => `<li data-reveal><a href="${pillarHref(PILLARS[n])}"><em>0${n + 1}</em><div><h3>${t}</h3><p>${d}</p></div>${icon('arrow', 22)}</a></li>`).join('')}
      </ol>
    </div>
  </section>

  <section class="proj" data-slider data-scroll aria-roledescription="carousel" aria-label="Our products">
    <div class="proj-stage">
    ${products.map(({ p, photos, tone }, n) => `
    <div class="slide${n ? '' : ' on'}" style="--a:${tone[0]};--b:${tone[1]};--btn:${tone[2]}"${n ? ' inert' : ''}>
      <div class="wrap proj-grid">
        <div class="proj-copy">
          <span class="proj-tag">Our products</span>
          <h2>${esc(p.name)}</h2>
          <p>${esc(p.intro)}</p>
          <a class="pill" style="background:var(--btn)" href="${itemHref(PRODUCTS, p)}">Explore ${esc(p.name)}</a>
        </div>
        <div class="proj-card">
          <div class="proj-shots">${photos.map((f, k) => `<figure class="ps${k + 1}">${img(f, `${p.name} module preview ${k + 1}`)}</figure>`).join('')}</div>
          <div class="proj-note">
            <h3>${esc(p.h1)}</h3>
            <ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
          </div>
          <b class="proj-no">0${n + 1}<small>/ 0${products.length}</small></b>
        </div>
      </div>
    </div>`).join('')}
    <div class="wrap slider-nav">
      <span class="sr-only" data-current>01</span>
      <button type="button" data-prev aria-label="Previous product">${icon('arrow', 18)}</button>
      <button type="button" data-next aria-label="Next product">${icon('arrow', 18)}</button>
    </div>
    <span class="proj-bar" aria-hidden="true"><i></i></span>
    </div>
  </section>

  <section class="stats">
    <div class="wrap">
      <div><b>4</b><span>Practices under one roof</span></div>
      <div><b>${PILLARS.reduce((n, p) => n + p.items.length, 0)}</b><span>Services and products</span></div>
      <div><b>${INDUSTRIES.length}</b><span>Industries we plan for</span></div>
      <div><b>1</b><span>Team accountable for results</span></div>
    </div>
  </section>
${clientsSection()}

  <section class="section blog-sec">
    <div class="wrap">
      <div class="blog-head" data-reveal>
        <div><span class="blog-kicker">Insights</span><h2 class="blog-title">Ideas to grow your business</h2></div>
        <a class="blog-all" href="/insights.html">View all ${INSIGHTS.length} guides ${icon('arrow', 16)}</a>
      </div>
      <div class="grid grid-3">${INSIGHTS.slice(0, 3).map(insightCard).join('')}</div>
    </div>
  </section>

  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('Coimbatore headquarters', 'Dedicated services in <em>Coimbatore &amp; Tamil Nadu</em>', 'Walk into our Gandipuram, Coimbatore office or schedule an on-site consultation across Peelamedu, Saravanampatti, Kurichi SIDCO, and Tiruppur.')}
      <div class="chips chips-lg" data-reveal style="margin-bottom:22px">
        ${COIMBATORE_SERVICES.map((c) => `<a class="chip" href="/coimbatore/${c.slug}.html">${esc(c.serviceName)}</a>`).join('')}
        <a class="chip" href="/coimbatore/">All Coimbatore services &rarr;</a>
      </div>
      <div class="chips" data-reveal>
        ${LOCATIONS.slice(0, 18).map((l) => `<a class="chip" href="/locations/${l.slug}.html">${esc(l.city)}</a>`).join('')}
        <a class="chip" href="/locations/">All ${LOCATIONS.length} Tamil Nadu &amp; India hubs &rarr;</a>
        <a class="chip" href="/tamil-nadu/">Browse ${TN_MATRIX_PAGES.length} local service pages &rarr;</a>
      </div>
    </div>
  </section>

  ${faqs([
    { q: 'What services does Thathvamasi Business Solutions provide?', a: 'We combine custom software, websites, mobile apps, Cloud/DevOps, and AI automation; digital marketing (SEO, Google/Meta ads, social media, branding); accounting, GST, TDS, MCA/ROC, EPF/ESI, trademark, and Virtual CFO advisory; plus Payroll, ERP, and CRM software products.' },
    { q: 'Do you work with businesses outside Coimbatore?', a: 'Yes. While our headquarters is in Gandipuram, Coimbatore, we serve startups, MSMEs, and enterprises across Chennai, Tiruppur, Erode, Salem, Madurai, Hosur, Trichy, Bengaluru, Hyderabad, Mumbai, and Delhi NCR.' },
    { q: 'Can we start with one service like GST filing, company registration, or SEO?', a: 'Yes. Most clients start with one urgent need—such as Private Limited/LLP registration, monthly GST returns, ERP setup, or SEO—and expand into connected practices over time.' },
    { q: 'How quickly can we get a proposal or product demo?', a: 'Send an enquiry or call +91 70101 43762. We discuss your requirement and share a clear written scope, timeline, and pricing before work begins.' }
  ], 'Common questions about working with us')}

  ${talk()}`;
}

const talk = () => `
  <section class="talk" id="contact">
    <div class="wrap talk-grid">
      <div class="talk-head" data-reveal>
        <p class="talk-big"><small>Let's<br>talk<br>about</small><span>your<br>business</span></p>
        <p>Share a few lines. We will come back with a practical first step.</p>
        ${contactList()}
      </div>
      <div class="talk-form" data-reveal>${contactForm()}</div>
    </div>
  </section>`;

function contactList() {
  const primaryEmail = COMPANY.emails[0];
  return `
  <div class="reach">
    <div class="reach-btns">
      <a class="reach-btn" href="${COMPANY.phoneHref}">${icon('call', 17)} Call now</a>
      ${primaryEmail ? `<a class="reach-btn" href="mailto:${primaryEmail}">${icon('mail', 17)} Mail us</a>` : ''}
      <a class="reach-btn" href="${wa('Hello Thathvamasi, I would like to discuss my business.')}" target="_blank" rel="noopener">${icon('chat', 17)} WhatsApp</a>
    </div>
    <p class="reach-main"><a href="${COMPANY.phoneHref}">${COMPANY.phone}</a>${primaryEmail ? `<span>/</span><a href="mailto:${primaryEmail}">${primaryEmail}</a>` : ''}</p>
    <p class="reach-meta">${COMPANY.address}<br>${COMPANY.hours}</p>
  </div>`;
}

/* ------------------------------------------------------------- Pillar hubs */
export function pillarPage(p) {
  const isProducts = p.key === 'products';
  const story = {
    software: buildLifecycle('section-tint'),
    marketing: growthLoop(),
    accounting: complianceYear(),
    products: `<section class="section section-tint"><div class="wrap">${sectionHead('Works together', 'One record across <em>every</em> product', 'Sales, operations, accounts and payroll share the same data.', 'center')}${ecosystem()}</div></section>`
  }[p.key];

  return `
  ${pageHero({
    crumbs: [['Home', '/'], [p.name]],
    eyebrow: p.name, title: p.tagline, text: p.summary, photo: `pillar-${p.key}`,
    actions: heroActions('', isProducts ? 'Request a demo' : 'Talk to us')
  })}
  <section class="section">
    <div class="wrap">
      ${sectionHead(p.menu, isProducts ? 'Choose your platform' : 'Pick where you need us')}
      <div class="grid grid-3">${p.items.map((i) => photoCard({ href: itemHref(p, i), photo: `item-${i.slug}`, title: i.name, text: i.short })).join('')}</div>
    </div>
  </section>
  ${story}
  <section class="section">
    <div class="wrap split">
      <div data-reveal>
        <span class="eyebrow">What to expect</span>
        <h2>How an engagement with us feels</h2>
        ${ticks(['A written scope and price before work starts', 'One named point of contact', 'Progress you can see, not just hear about', 'A monthly review against the goals we agreed', 'Your data and accounts remain yours'])}
      </div>
      <div class="split-media" data-reveal>${img(isProducts ? 'advisors' : 'studio', isProducts ? `${p.name} demonstration with Thathvamasi team` : `${p.name} consultation in Coimbatore`)}</div>
    </div>
  </section>
  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('Works better together', 'Connect it with our other practices')}
      <div class="grid grid-3">${PILLARS.filter((x) => x !== p).map((x) => card({ href: pillarHref(x), iconName: x.icon, title: x.name, text: x.summary })).join('')}</div>
    </div>
  </section>
  ${talk()}`;
}

/* ----------------------------------------------------- Service / product */
export function itemPage(p, item) {
  const isProduct = p.key === 'products';
  const key = `${p.key}/${item.slug}`;
  const info = DETAILS[item.slug];
  const seo = ITEM_SEO[item.slug];
  const seoBlock = seo ? `
  <section class="section section-tint">
    <div class="wrap split">
      <div data-reveal>
        <span class="eyebrow">${esc(p.name)} · Overview</span>
        <h2>${esc(seo.overviewHeading)}</h2>
        ${seo.overviewParagraphs.map((para) => `<p>${esc(para)}</p>`).join('')}
        ${seo.timeline ? `<p><strong>Typical turnaround:</strong> ${esc(seo.timeline)}</p>` : ''}
        ${seo.relatedInsights?.length ? `
        <div class="tools" style="margin-top:22px">
          <h3>Helpful guides &amp; checklists</h3>
          <div class="chips">${seo.relatedInsights.map(([label, href]) => `<a class="chip" href="${href}">${esc(label)}</a>`).join('')}</div>
        </div>` : ''}
      </div>
      <div class="panel" data-reveal>
        <span class="eyebrow">Checklist</span>
        <h3>${esc(seo.checklistHeading)}</h3>
        ${ticks(seo.checklist)}
        <div class="actions">
          <a class="btn btn-primary" href="/contact.html?service=${key}">${isProduct ? 'Book a product demo' : 'Discuss your requirement'} ${icon('arrow', 17)}</a>
        </div>
      </div>
    </div>
    ${seo.comparison ? `
    <div class="wrap career-table-wrap" data-reveal>
      <div class="sec-head">
        <span class="eyebrow">Comparison</span>
        <h3>${esc(seo.comparison.heading)}</h3>
      </div>
      <div class="career-scroll">
        <table class="career-table">
          <thead><tr>${seo.comparison.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${seo.comparison.rows.map((row) => `<tr>${row.map((cell, idx) => idx === 0 ? `<td><strong>${esc(cell)}</strong></td>` : `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
    </div>` : ''}
  </section>` : '';

  return `
  ${pageHero({
    crumbs: [['Home', '/'], [p.name, pillarHref(p)], [item.name]],
    eyebrow: item.name, title: item.h1, text: item.intro,
    photo: `item-${item.slug}`,
    actions: heroActions(key, isProduct ? 'Request a demo' : 'Get a proposal')
  })}
  <div class="highlight-strip"><div class="wrap">${item.highlights.map((h) => `<span>${icon('tick', 18)} ${esc(h)}</span>`).join('')}</div></div>
  ${seoBlock}

  <section class="section">
    <div class="wrap">
      ${sectionHead('How it works', esc(info.flowTitle), '', 'center')}
      ${flow(info.flow)}
    </div>
  </section>

  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead(isProduct ? 'Features' : 'What is included', isProduct ? `What ${esc(item.name)} does for you` : 'Scope of work')}
      <div class="grid grid-3">
        ${item.offerings.map((o, n) => `
        <article class="card card-static" data-reveal>
          <span class="card-no">0${n + 1}</span>
          <h3>${esc(o.title)}</h3>
          <p>${esc(o.text)}</p>
          ${ticks(o.points)}
        </article>`).join('')}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap split">
      <div class="split-media" data-reveal>${img(`pillar-${p.key}`, `${item.name} — ${p.name}`)}</div>
      <div data-reveal>
        <span class="eyebrow">Is this for you?</span>
        <h2>Signs it is time to act</h2>
        <ul class="signs">${info.signs.map((s) => `<li>${icon('target', 18)}<span>${esc(s)}</span></li>`).join('')}</ul>
      </div>
    </div>
  </section>

  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('What you receive', 'Deliverables you can hold us to', '', 'center')}
      <ul class="deliverables">${info.deliverables.map((x) => `<li data-reveal>${icon('check', 20)} ${esc(x)}</li>`).join('')}</ul>
      <div class="tools" data-reveal>
        <h3>Tools and platforms we work with</h3>
        <div class="chips">${info.tools.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
      </div>
    </div>
  </section>

  ${faqs([...item.faqs, { q: 'How do we get started?', a: 'Send an enquiry or call us. We learn about your business, then share a written scope, timeline and price before any work begins.' }])}
  ${related(p, item.slug)}
  ${talk()}`;
}

/* -------------------------------------------------------------- Industries */
export function industriesPage() {
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Industries']], eyebrow: 'Industries',
    title: 'Transformation shaped to your sector',
    text: 'Different industries leak time and money in different places. Here is where we would look first in yours.',
    photo: 'hero'
  })}
  <section class="section"><div class="wrap"><h2 class="sr-only">Industries we serve</h2><div class="grid grid-4">${INDUSTRIES.map(industryCard).join('')}</div></div></section>
  ${processSteps()}
  ${talk()}`;
}

export function industryPage(ind) {
  const plays = [[SOFTWARE, ind.build], [MARKETING, ind.grow], [ACCOUNTING, ind.govern]];
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Industries', '/industries/'], [ind.name]], eyebrow: ind.name,
    title: `Business solutions for ${ind.name}`, text: ind.summary, photo: `ind-${ind.slug}`,
    media: `<div class="challenge-card"><span class="eyebrow">Common pressure points</span><ol>${ind.challenges.map((c) => `<li>${esc(c)}</li>`).join('')}</ol></div>`,
    actions: heroActions('', 'Discuss your business')
  })}
  <section class="section">
    <div class="wrap">
      ${sectionHead('From problem to fix', 'What we would do about each', '', 'center')}
      <div class="fixes">
        ${ind.challenges.map((c, n) => `
        <div data-reveal>
          <p class="fix-from"><small>Today</small>${esc(c)}</p>
          <span class="fix-arrow">${icon('arrow', 20)}</span>
          <p class="fix-to"><small>With us</small>${esc([ind.build, ind.grow, ind.govern][n])}</p>
        </div>`).join('')}
      </div>
    </div>
  </section>
  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('Our approach', `Where we help ${esc(ind.name)} teams`)}
      <div class="grid grid-3">
        ${plays.map(([p, text]) => `
        <a class="card" href="${pillarHref(p)}" data-reveal>
          <span class="tile">${icon(p.icon, 22)}</span>
          <h3>${p.menu}</h3>
          <p>${esc(text)}</p>
          ${ticks(p.items.slice(0, 3).map((i) => i.name))}
          <span class="card-cta">${p.name} ${icon('arrow', 16)}</span>
        </a>`).join('')}
      </div>
    </div>
  </section>
  <section class="section">
    <div class="wrap">
      ${sectionHead('Connected operations', 'How the pieces work together', '', 'center')}
      ${ecosystem()}
    </div>
  </section>
  ${processSteps()}
  <section class="section">
    <div class="wrap">
      ${sectionHead('Other industries', 'Explore more sectors')}
      <div class="chips chips-lg" style="margin-bottom:18px">${INDUSTRIES.filter((i) => i.slug !== ind.slug).map((i) => `<a class="chip" href="/industries/${i.slug}.html">${esc(i.name)}</a>`).join('')}</div>
      <div class="chips">
        <a class="chip" href="/services-guide/">All 37 Specialised Services</a>
        <a class="chip" href="/coimbatore/">Coimbatore Business Hub</a>
        <a class="chip" href="/reference/">NIC-2008, GST &amp; ROC Reference</a>
        <a class="chip" href="/insights.html">Insights &amp; Compliance Guides</a>
      </div>
    </div>
  </section>
  ${talk()}`;
}

/* ------------------------------------------------------------------- About */
export function aboutPage() {
  const values = [
    ['target', 'Outcomes over activity', 'We agree what success looks like first, then report against it.'],
    ['chat', 'Plain language', 'Technology, tax and marketing explained so you can decide with confidence.'],
    ['shield', 'Trust by default', 'Your data and financial records are handled with access control and confidentiality.'],
    ['layers', 'Joined-up thinking', 'A change in one area is checked for its effect on the others.']
  ];
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['About']], eyebrow: 'About us',
    title: 'We take a business and transform it, end to end',
    text: `${COMPANY.legalName} is a business solution provider based in Coimbatore. We bring software, digital marketing, accounting and our own products together, so improvement happens across the whole business.`,
    photo: 'studio',
    actions: heroActions('', 'Meet with us')
  })}
  <section class="section">
    <div class="wrap split">
      <div data-reveal>
        <span class="eyebrow">Tat Tvam Asi</span>
        <h2>"That thou art"</h2>
        <p>Our name comes from an old Sanskrit teaching that you and what you seek are not separate. We take it as a working principle: your business is our work, and we treat its problems as our own.</p>
        ${ticks(PILLARS.map((p) => `${p.name}: ${p.tagline}`))}
      </div>
      <div class="split-media" data-reveal>${img('advisors', 'Advisors in a working session')}</div>
    </div>
  </section>
  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('What we are capable of', 'One connected set of capabilities', '', 'center')}
      ${ecosystem()}
    </div>
  </section>
  <section class="section">
    <div class="wrap">
      ${sectionHead('Principles', 'How we behave when it matters', '', 'center')}
      <div class="grid grid-4">${values.map(([i, t, d]) => `<article class="card card-static" data-reveal><span class="tile">${icon(i, 22)}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div>
    </div>
  </section>
  ${processSteps()}
${clientsSection()}
  ${talk()}`;
}

/* ----------------------------------------------------------------- Careers */
export function careersPage() {
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Careers']],
    eyebrow: CAREERS_INTRO.eyebrow,
    title: CAREERS_INTRO.title,
    text: CAREERS_INTRO.text,
    photo: 'studio',
    actions: `
      <div class="actions">
        <a class="btn btn-primary" href="#openings">View Open Positions ${icon('arrow', 17)}</a>
      </div>`
  })}

  <section class="section" id="openings">
    <div class="wrap">
      ${sectionHead('Open positions', 'Current openings in <em>Coimbatore</em>', 'Select a role below to inspect the full job description, required skills and submit your application.')}
      <div class="job-list">
        ${CAREER_ROLES.map((r) => `
        <a class="job-card" href="/careers/${esc(r.slug)}.html" data-reveal>
          <div class="job-card-top">
            <span class="eyebrow">${esc(r.department)} · Ref: ${esc(r.ref)}</span>
            <span class="job-badge">${esc(r.badge || 'Full-Time')}</span>
          </div>
          <h3>${esc(r.title)}</h3>
          <p class="job-card-sub">${esc(r.subtitle)}</p>
          <p class="job-card-desc">${esc(r.summary)}</p>
          <div class="job-card-tags">
            ${r.cardTags.map((tag) => `<span class="chip">${esc(tag)}</span>`).join('')}
          </div>
          <div class="job-card-foot">
            <span class="btn btn-primary btn-sm">Apply Now &amp; View Role ${icon('arrow', 16)}</span>
          </div>
        </a>`).join('')}
      </div>
    </div>
  </section>

  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('Why start your career here', 'Five reasons to work at <em>Thathvamasi</em>', '', 'center')}
      <div class="grid grid-3">
        ${WHY_JOIN.map(([ico, t, d]) => `
        <article class="card card-static" data-reveal>
          <span class="tile">${icon(ico, 22)}</span>
          <h3>${esc(t)}</h3>
          <p>${esc(d)}</p>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}

export function careerDetailPage(r) {
  const isCampus = r.mode === 'campus';
  const panel = r.applyPanel || {
    eyebrow: 'Application Details',
    title: 'Coimbatore On-Site Hiring',
    note: r.applyNote
  };
  const roleFields = isCampus ? `
          <div class="field-row">
            <label class="field"><span>Phone / WhatsApp *</span><input type="tel" name="mobile" autocomplete="tel" required minlength="8" maxlength="40" placeholder="+91 98765 43210"></label>
            <label class="field"><span>College &amp; placement cell *</span><input name="college" required minlength="2" maxlength="180" placeholder="College &amp; TPO name"></label>
          </div>
          <div class="field-row">
            <label class="field"><span>Computer Science stream *</span>
              <select name="stream" required>
                <option value="">Select stream</option>
                <option value="B.Sc. Computer Science">B.Sc. Computer Science</option>
                <option value="B.Sc. Information Technology">B.Sc. Information Technology</option>
                <option value="BCA (Computer Applications)">BCA (Computer Applications)</option>
                <option value="B.E. / B.Tech (CSE / IT)">B.E. / B.Tech (CSE / IT)</option>
                <option value="M.Sc. CS / MCA">M.Sc. CS / MCA</option>
                <option value="Other Computer Science Stream">Other Computer Science Stream</option>
              </select>
            </label>
            <label class="field"><span>Current year of study *</span>
              <select name="year" required>
                <option value="">Select year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="Final Year / Graduate">Final Year / Graduate</option>
              </select>
            </label>
          </div>
          <div class="field-row">
            <label class="field"><span>GitHub profile URL *</span><input type="url" name="github" required placeholder="https://github.com/username"></label>
            <label class="field"><span>Key technical skills</span><input name="skills" maxlength="300" placeholder="HTML, CSS, JS, React, Python, SQL, Git"></label>
          </div>` : `
          <div class="field-row">
            <label class="field"><span>Phone / WhatsApp *</span><input type="tel" name="mobile" autocomplete="tel" required minlength="8" maxlength="40" placeholder="+91 98765 43210"></label>
            <label class="field"><span>Current city / location *</span><input name="current_location" required minlength="2" maxlength="180" placeholder="Coimbatore, Tamil Nadu"></label>
          </div>
          <div class="field-row">
            <label class="field"><span>Total experience *</span>
              <select name="experience" required>
                <option value="">Select experience</option>
                <option value="Fresher (0–1 Year)">Fresher (0–1 Year)</option>
                <option value="1 Year">1 Year</option>
                <option value="2 Years">2 Years</option>
                <option value="3–5 Years">3–5 Years</option>
                <option value="5+ Years">5+ Years</option>
              </select>
            </label>
            <label class="field"><span>Notice period / availability *</span>
              <select name="notice_period" required>
                <option value="">Select availability</option>
                <option value="Immediate">Immediate</option>
                <option value="Within 15 days">Within 15 days</option>
                <option value="30 days">30 days</option>
                <option value="More than 30 days">More than 30 days</option>
              </select>
            </label>
          </div>
          <div class="field-row">
            <label class="field"><span>Current / previous company</span><input name="current_company" maxlength="200" placeholder="Organization name (or Fresher)"></label>
            <label class="field"><span>LinkedIn profile URL</span><input type="url" name="portfolio" maxlength="400" placeholder="https://linkedin.com/in/username"></label>
          </div>
          <label class="field"><span>Key skills &amp; relevant experience</span><input name="skills" maxlength="300" placeholder="${esc(r.skillsPlaceholder || 'Relevant skills and experience')}"></label>`;

  const consentText = isCampus
    ? 'I agree to the <a href="/terms-conditions.html" target="_blank">Terms and Conditions</a> and <a href="/privacy-policy.html" target="_blank">Privacy Policy</a>, and confirm this submission is routed via my college placement cell.'
    : 'I agree to the <a href="/terms-conditions.html" target="_blank">Terms and Conditions</a> and <a href="/privacy-policy.html" target="_blank">Privacy Policy</a>.';

  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Careers', '/careers.html'], [r.title]],
    eyebrow: `Job Description · ${r.ref}`,
    title: r.title.includes('Coimbatore') ? r.title : `${r.title} in Coimbatore`,
    text: `${r.subtitle} — ${r.pullquote}`,
    photo: 'studio',
    actions: `
      <div class="actions">
        <a class="btn btn-primary" href="#apply">Apply Now ${icon('arrow', 17)}</a>
        <a class="btn btn-outline" href="#role-details">View Role Details</a>
      </div>`
  })}

  <section class="section" id="role-details">
    <div class="wrap">
      <div class="career-head" data-reveal>
        <div>
          <span class="eyebrow">Job Description · ${esc(r.badge || 'Full-Time')}</span>
          <h2>${esc(r.title)}</h2>
          <p class="career-sub">${esc(r.subtitle)}</p>
        </div>
        <div class="career-ref">
          <small>Reference</small>
          <b>${esc(r.ref)}</b>
        </div>
      </div>

      <dl class="career-meta" data-reveal>
        ${r.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
      </dl>

      <blockquote class="career-quote" data-reveal>${esc(r.pullquote)}</blockquote>

      <div class="split career-about">
        <div data-reveal>
          <span class="eyebrow">About Thathvamasi</span>
          <h3>${esc(r.aboutTitle || 'Technology, consulting and compliance under one roof')}</h3>
          <p>${esc(r.about)}</p>
        </div>
        <div data-reveal>
          <span class="eyebrow">Position Overview</span>
          <h3>${esc(r.overviewTitle || 'Role overview')}</h3>
          <p>${esc(r.overview)}</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('Key responsibilities', esc(r.responsibilitiesTitle || 'What you will handle in this role'))}
      <div class="grid grid-3">
        ${r.responsibilities.map((group, n) => `
        <article class="card card-static" data-reveal>
          <span class="card-no">0${n + 1}</span>
          <h3>${esc(group.title)}</h3>
          ${ticks(group.points)}
        </article>`).join('')}
      </div>

      <div class="career-table-wrap" data-reveal>
        <div class="sec-head">
          <span class="eyebrow">Skills</span>
          <h3>${esc(r.skillsTitle || 'Required foundation & preferred strengths')}</h3>
        </div>
        <div class="career-scroll">
          <table class="career-table">
            <thead>
              <tr>
                <th>Area</th>
                <th>Required</th>
                <th>Good to Have</th>
              </tr>
            </thead>
            <tbody>
              ${r.skills.map(([area, req, good]) => good
                ? `<tr><td><strong>${esc(area)}</strong></td><td>${esc(req)}</td><td>${esc(good)}</td></tr>`
                : `<tr><td><strong>${esc(area)}</strong></td><td colspan="2">${esc(req)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="split career-elig" data-reveal>
        <div>
          <span class="eyebrow">Eligibility</span>
          <h2>Who should apply</h2>
          ${ticks(r.eligibility)}
        </div>
        <div class="panel">
          <span class="eyebrow">${esc(panel.eyebrow)}</span>
          <h3>${esc(panel.title)}</h3>
          <p>${esc(panel.note)}</p>
          <p class="career-cell-meta">
            <strong>Office:</strong> ${esc(COMPANY.address)}
          </p>
          <div class="actions">
            <a class="btn btn-primary" href="#apply">Apply Now ${icon('arrow', 17)}</a>
          </div>
        </div>
      </div>

      <div class="career-selection">
        ${sectionHead('Selection process', esc(r.selectionTitle || 'Four clear steps from application to onboarding'), '', 'center')}
        ${flow(r.selection)}
      </div>
    </div>
  </section>

  <section class="talk" id="apply">
    <div class="wrap talk-grid">
      <div class="talk-head" data-reveal>
        <p class="talk-big"><small>Apply<br>Now</small><span>join<br>the team</span></p>
        <p>${esc(r.applyNote)} Complete the application form and attach your updated resume (PDF, DOC, or DOCX).</p>
      </div>

      <div class="talk-form" data-reveal>
        <form class="form" data-career-form data-role-ref="${esc(r.ref)}" data-role-title="${esc(r.title)}" enctype="multipart/form-data" novalidate>
          <div class="form-head">
            <h3>Application Form · ${esc(r.ref)}</h3>
            <p>${icon('check', 16)} ${esc(r.formIntro || 'Complete your details and attach your latest resume.')}</p>
          </div>
          <div class="field-row">
            <label class="field"><span>Full name *</span><input name="name" autocomplete="name" required minlength="2" maxlength="200" placeholder="Your full name"></label>
            <label class="field"><span>Email *</span><input type="email" name="email" autocomplete="email" required placeholder="${isCampus ? 'student@college.edu' : 'you@example.com'}"></label>
          </div>${roleFields}
          <label class="field">
            <span>Upload resume (PDF, DOC, DOCX · Max 5 MB) *</span>
            <div class="file-drop">
              <input type="file" name="resume" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required>
              <small class="file-hint" data-file-hint>Choose a PDF, DOC, or DOCX file (up to 5 MB).</small>
            </div>
          </label>
          <label class="consent"><input type="checkbox" name="onsite_confirmed" value="Yes" required> <span>${esc(r.confirmText || 'I confirm my availability for full-time, on-site employment at our Coimbatore office (Monday to Saturday).')}</span></label>
          <div class="form-foot">
            <label class="consent"><input type="checkbox" name="consent" required> <span>${consentText}</span></label>
            <button class="btn btn-primary" type="submit">Submit application ${icon('arrow', 17)}</button>
          </div>
          <p class="form-status" role="status"></p>
        </form>
      </div>
    </div>
  </section>`;
}

/* ----------------------------------------------------------------- Contact */
export function contactPage() {
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Contact']], eyebrow: 'Contact',
    title: 'Let us hear about your business',
    text: 'Send an enquiry, call, or drop in at our Coimbatore office.'
  })}
  ${talk()}
  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('What happens next', 'After you press send', '', 'center')}
      ${flow([['mail', 'We receive it', 'Your enquiry reaches our team'], ['call', 'We call or write', 'To understand your need'], ['receipt', 'You get a proposal', 'Scope, timeline and price'], ['check', 'We begin', 'Once you approve']])}
    </div>
  </section>`;
}

/* ---------------------------------------------------------------- Insights */
export function insightsPage() {
  const categories = ['All', ...new Set(INSIGHTS.map((a) => a.category))];
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Insights']], eyebrow: 'Insights',
    title: 'Notes on running a better business',
    text: `${INSIGHTS.length} practical guides on GST, company registration, ROC compliance, audits, software, ERP, and growth.`
  })}
  <section class="section">
    <div class="wrap">
      <h2 class="sr-only">All articles</h2>
      <div class="chips" style="margin-bottom:28px" data-insight-filters role="group" aria-label="Filter insights by category">
        ${categories.map((c, idx) => `<button type="button" class="chip" data-filter="${esc(c)}" aria-pressed="${idx === 0}">${esc(c)}</button>`).join('')}
      </div>
      <div class="grid grid-3" data-post-grid>${INSIGHTS.map(insightCard).join('')}</div>
      <article class="article live-article" data-live-article hidden></article>
    </div>
  </section>
  ${talk()}`;
}

export function articlePage(a) {
  const sections = a.sections || [];
  const renderSection = (s, n) => `
      <h2 id="s${n + 1}">${esc(s.heading)}</h2>
      ${(s.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}
      ${s.bullets ? `<ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
      ${s.table ? `
      <div class="career-scroll">
        <table class="career-table">
          <thead><tr>${s.table.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${s.table.rows.map((row) => `<tr>${row.map((cell, idx) => idx === 0 ? `<td><strong>${esc(cell)}</strong></td>` : `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>` : ''}`;

  const bodyHtml = sections.length
    ? `
  <section class="section">
    <div class="wrap legal">
      <nav class="toc" aria-label="On this page">
        <b>On this page</b>
        <ol>${sections.map((s, n) => `<li><a href="#s${n + 1}">${esc(s.heading)}</a></li>`).join('')}</ol>
        ${a.relatedServices ? `<div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)"><b>Related services</b><div class="chips" style="margin-top:8px">${a.relatedServices.map(([label, href]) => `<a class="chip" href="${href}">${esc(label)}</a>`).join('')}</div></div>` : ''}
      </nav>
      <article class="article">
        ${img(a.image, a.title, { cls: 'article-img', eager: true })}
        <p style="color:var(--muted);font-size:.92rem;border-bottom:1px solid var(--line);padding-bottom:12px;margin-bottom:20px"><strong>Reviewed by:</strong> Thathvamasi Advisory &amp; Engineering Team · Gandipuram, Coimbatore${a.date ? ` · Updated ${esc(a.date)}` : ''}</p>
        ${sections.map(renderSection).join('')}
      </article>
    </div>
  </section>`
    : `
  <section class="section">
    <article class="wrap article">
      ${img(a.image, a.title, { cls: 'article-img', eager: true })}
      <p style="color:var(--muted);font-size:.92rem;border-bottom:1px solid var(--line);padding-bottom:12px;margin-bottom:20px"><strong>Reviewed by:</strong> Thathvamasi Advisory &amp; Engineering Team · Gandipuram, Coimbatore${a.date ? ` · Updated ${esc(a.date)}` : ''}</p>
      ${(a.body || []).map((p) => `<p>${esc(p)}</p>`).join('')}
    </article>
  </section>`;

  const relatedPosts = [
    ...INSIGHTS.filter((x) => x !== a && x.category === a.category),
    ...INSIGHTS.filter((x) => x !== a && x.category !== a.category)
  ].slice(0, 3);

  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Insights', '/insights.html'], [a.category]],
    eyebrow: `${a.category} · ${a.read}${a.date ? ` · ${a.date}` : ''}`,
    title: a.title, text: a.excerpt
  })}
  ${bodyHtml}
  ${a.faqs?.length ? faqs(a.faqs, 'Frequently asked questions') : ''}
  <section class="section section-tint"><div class="wrap">${sectionHead('Read next', 'More insights')}<div class="grid grid-3">${relatedPosts.map(insightCard).join('')}</div></div></section>
  ${talk()}`;
}

export function notFoundPage() {
  return `
  <section class="page-hero not-found">
    <div class="wrap">
      <span class="code404">404</span>
      <h1>That page has moved on</h1>
      <p class="lead">We have reorganised the site. Try one of these instead.</p>
      <h2 class="sr-only">Explore our solutions</h2>
      <div class="actions">
        <a class="btn btn-primary" href="/">Go home</a>
        ${PILLARS.map((p) => `<a class="btn btn-outline" href="${pillarHref(p)}">${p.name}</a>`).join('')}
      </div>
    </div>
  </section>`;
}

/* --------------------------------------------------------------- Locations */
export function locationsPage() {
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Locations']], eyebrow: 'Locations · Tamil Nadu & India',
    title: 'Local presence in Coimbatore, service across India',
    text: 'Explore how we support startups, manufacturers, and service enterprises across Tamil Nadu and India’s major commercial hubs.',
    photo: 'studio',
    actions: heroActions('', 'Talk to our team')
  })}
  <section class="section">
    <div class="wrap">
      ${sectionHead('Cities we serve', 'Select your city or industrial corridor')}
      <div class="grid grid-3">
        ${LOCATIONS.map((l) => card({
          href: `/locations/${l.slug}.html`,
          iconName: 'pin',
          title: l.city,
          text: `${l.region}. ${l.metaDescription}`,
          cta: `Explore ${l.city}`
        })).join('')}
      </div>
    </div>
  </section>
  ${processSteps()}
  ${talk()}`;
}

export function locationPage(loc) {
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Locations', '/locations/'], [loc.city]],
    eyebrow: `${loc.city} · ${loc.region}`,
    title: loc.headline,
    text: loc.intro,
    photo: 'studio',
    actions: heroActions('', `Talk to our ${loc.city} desk`)
  })}
  <section class="section">
    <div class="wrap split">
      <div data-reveal>
        <span class="eyebrow">Why businesses in ${esc(loc.city)} work with us</span>
        <h2>Built for ${esc(loc.city)}’s operating realities</h2>
        <p>${esc(loc.localContext)}</p>
        <p><strong>Headquarters:</strong> ${esc(COMPANY.address)}<br><strong>Consultation:</strong> ${esc(COMPANY.phone)} (${esc(COMPANY.hours)})</p>
      </div>
      <div class="panel" data-reveal>
        <span class="eyebrow">Key sectors</span>
        <h3>Industries we support in ${esc(loc.city)}</h3>
        ${ticks(loc.sectors)}
      </div>
    </div>
  </section>
  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead(`Services in ${esc(loc.city)}`, 'Most requested solutions')}
      <div class="grid grid-4">
        ${loc.focusServices.map(([title, href, text]) => card({ href, iconName: 'check', title, text, cta: 'View service' })).join('')}
      </div>
    </div>
  </section>
  ${faqs(loc.faqs, `Questions from ${esc(loc.city)} clients`)}
  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('Other locations', 'More cities we serve')}
      <div class="chips chips-lg">${LOCATIONS.filter((x) => x.slug !== loc.slug).map((x) => `<a class="chip" href="/locations/${x.slug}.html">${esc(x.city)}</a>`).join('')}</div>
    </div>
  </section>
  ${talk()}`;
}

/* ----------------------------------------------------- Coimbatore Services */
export function coimbatoreHubPage() {
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Coimbatore']],
    eyebrow: 'Gandipuram · Coimbatore · Tamil Nadu',
    title: 'Software, GST, Audits, Marketing & ERP in Coimbatore',
    text: `Headquartered at ${COMPANY.addressShort}, Thathvamasi serves startups, foundries, textile mills, clinics, and SMEs across every Coimbatore industrial corridor.`,
    photo: 'studio',
    actions: heroActions('', 'Meet at our Coimbatore office')
  })}
  <section class="section">
    <div class="wrap">
      ${sectionHead('Coimbatore service desks', 'Choose what you need in Coimbatore')}
      <div class="grid grid-3">
        ${COIMBATORE_SERVICES.map((c) => card({
          href: `/coimbatore/${c.slug}.html`,
          iconName: 'pin',
          title: c.serviceName,
          text: c.metaDescription,
          cta: 'View Coimbatore guide'
        })).join('')}
      </div>
    </div>
  </section>
  ${processSteps()}
  ${talk()}`;
}

export function coimbatoreServicePage(cs) {
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Coimbatore', '/coimbatore/'], [cs.serviceName]],
    eyebrow: 'Gandipuram, Coimbatore · Tamil Nadu',
    title: cs.headline,
    text: cs.intro,
    photo: 'studio',
    actions: heroActions('', 'Book Coimbatore consultation')
  })}
  <section class="section">
    <div class="wrap split">
      <div data-reveal>
        <span class="eyebrow">Local coverage</span>
        <h2>Supporting businesses across Coimbatore</h2>
        <p>Whether you operate in <strong>Gandipuram, Peelamedu, Saravanampatti, RS Puram, Kurichi SIDCO, Ganapathy, or Avinashi Road</strong>, our in-house team handles filings, software delivery, and monthly reviews directly from Coimbatore.</p>
        <p><strong>Office:</strong> ${esc(COMPANY.address)}<br><strong>Phone / WhatsApp:</strong> ${esc(COMPANY.phone)} (${esc(COMPANY.hours)})</p>
        <div class="tools" style="margin-top:20px">
          <h3>Coimbatore clusters we serve</h3>
          <div class="chips">${cs.targetAreas.map((a) => `<span class="chip">${esc(a)}</span>`).join('')}</div>
        </div>
      </div>
      <div class="panel" data-reveal>
        <span class="eyebrow">Checklist</span>
        <h3>Documents &amp; inputs required</h3>
        ${ticks(cs.documents)}
        <div class="actions">
          <a class="btn btn-primary" href="/contact.html">Schedule Coimbatore call ${icon('arrow', 17)}</a>
        </div>
      </div>
    </div>
  </section>
  <section class="section section-tint">
    <div class="wrap split">
      <div data-reveal>
        <span class="eyebrow">Deliverables</span>
        <h2>What our Coimbatore team handles for you</h2>
        ${ticks(cs.deliverables)}
      </div>
      <div class="panel" data-reveal>
        <span class="eyebrow">Related resources</span>
        <h3>Service details &amp; local guides</h3>
        <div class="chips" style="margin-top:14px">
          ${cs.relatedLinks.map(([label, href]) => `<a class="chip" href="${href}">${esc(label)}</a>`).join('')}
        </div>
      </div>
    </div>
  </section>
  ${faqs(cs.faqs, `${cs.serviceName} — FAQs`)}
  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('More in Coimbatore', 'Explore all Coimbatore services')}
      <div class="chips chips-lg">${COIMBATORE_SERVICES.filter((x) => x.slug !== cs.slug).map((x) => `<a class="chip" href="/coimbatore/${x.slug}.html">${esc(x.serviceName)}</a>`).join('')}</div>
    </div>
  </section>
  ${talk()}`;
}

/* --------------------------------------------- Granular Standalone Services */
export function granularHubPage() {
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Services Guide']],
    eyebrow: `${GRANULAR_SERVICES.length} Specialised Services`,
    title: 'Complete Directory of Compliance, Software & Growth Services',
    text: 'Dedicated guides, document checklists, timelines, and FAQs for every filing, amendment, audit, software build, ERP module, and marketing service.',
    photo: 'studio',
    actions: heroActions('', 'Talk to a specialist')
  })}
  <section class="section">
    <div class="wrap">
      ${sectionHead('Browse by service', 'All specialised offerings')}
      <div class="grid grid-3">
        ${GRANULAR_SERVICES.map((gs) => card({
          href: `/services-guide/${gs.slug}.html`,
          iconName: 'check',
          title: gs.name,
          text: gs.desc,
          cta: 'View checklist'
        })).join('')}
      </div>
    </div>
  </section>
  ${talk()}`;
}

export function granularServicePage(gs) {
  const siblings = GRANULAR_SERVICES.filter((x) => x.slug !== gs.slug && x.parentHref === gs.parentHref).slice(0, 6);
  return `
  ${pageHero({
    crumbs: [['Home', '/'], [gs.parentName, gs.parentHref], [gs.name]],
    eyebrow: `${gs.parentName} · Coimbatore & Tamil Nadu`,
    title: gs.name,
    text: gs.desc,
    photo: 'studio',
    actions: heroActions('', `Enquire for ${gs.name}`)
  })}
  <section class="section">
    <div class="wrap split">
      <div data-reveal>
        <span class="eyebrow">Overview</span>
        <h2>How ${esc(gs.name)} works with Thathvamasi</h2>
        <p>${esc(gs.overview)}</p>
        <p><strong>Typical turnaround:</strong> ${esc(gs.timeline)}</p>
        <p><strong>Coimbatore Desk:</strong> ${esc(COMPANY.addressShort)} · ${esc(COMPANY.phone)}</p>
      </div>
      <div class="panel" data-reveal>
        <span class="eyebrow">Required inputs</span>
        <h3>Documents &amp; details needed</h3>
        ${ticks(gs.docs)}
      </div>
    </div>
  </section>
  <section class="section section-tint">
    <div class="wrap split">
      <div data-reveal>
        <span class="eyebrow">Deliverables</span>
        <h2>What you receive</h2>
        ${ticks(gs.deliverables)}
      </div>
      <div class="panel" data-reveal>
        <span class="eyebrow">Parent practice</span>
        <h3>Explore ${esc(gs.parentName)} &amp; related services</h3>
        <div class="chips" style="margin-top:14px">
          <a class="chip" href="${gs.parentHref}">${esc(gs.parentName)}</a>
          <a class="chip" href="/services-guide/">All ${GRANULAR_SERVICES.length} specialised services</a>
          ${siblings.map((s) => `<a class="chip" href="/services-guide/${s.slug}.html">${esc(s.name)}</a>`).join('')}
        </div>
      </div>
    </div>
  </section>
  ${faqs([...gs.faqs, { q: 'Can our Coimbatore team handle this remotely across Tamil Nadu?', a: 'Yes. We coordinate document collection, digital filings, and review calls seamlessly across Coimbatore and all Tamil Nadu districts.' }], `${gs.name} — FAQs`)}
  ${talk()}`;
}

/* ------------------------------------------- Statutory Reference Directory */
export function referenceHubPage() {
  const groups = ['All', ...new Set(REFERENCE_PAGES.map((r) => r.group))];
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Reference Directory']],
    eyebrow: `${REFERENCE_PAGES.length} Statutory Codes & Forms`,
    title: 'NIC-2008 Codes, GST Forms/HSN/SAC, MCA ROC & TDS Reference',
    text: 'Quick-reference directory of MCA NIC codes, GST returns & HSN/SAC headings, ROC forms, and Income Tax/TDS compliance sections.',
    photo: 'studio',
    actions: heroActions('', 'Get compliance help')
  })}
  <section class="section">
    <div class="wrap">
      <h2 class="sr-only">All statutory reference pages</h2>
      <div class="chips" style="margin-bottom:28px" data-insight-filters role="group" aria-label="Filter reference codes">
        ${groups.map((grp, idx) => `<button type="button" class="chip" data-filter="${esc(grp)}" aria-pressed="${idx === 0}">${esc(grp)}</button>`).join('')}
      </div>
      <div class="grid grid-3" data-post-grid>
        ${REFERENCE_PAGES.map((r) => `
        <a class="card" href="/reference/${r.slug}.html" data-cat="${esc(r.group)}" data-reveal>
          <span class="eyebrow">${esc(r.group)}</span>
          <h3>${esc(r.code)}</h3>
          <p>${esc(r.summary)}</p>
          <span class="card-cta">View guide ${icon('arrow', 16)}</span>
        </a>`).join('')}
      </div>
    </div>
  </section>
  ${talk()}`;
}

export function referenceDetailPage(ref) {
  const sameGroup = REFERENCE_PAGES.filter((x) => x.group === ref.group && x.slug !== ref.slug).slice(0, 8);
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Reference', '/reference/'], [ref.code]],
    eyebrow: `${ref.group} · Reference Guide`,
    title: ref.h1,
    text: ref.summary,
    photo: 'studio',
    actions: heroActions('', 'Ask our compliance team')
  })}
  <section class="section">
    <div class="wrap split">
      <div data-reveal>
        <span class="eyebrow">Key details</span>
        <h2>Filing &amp; compliance guidance</h2>
        ${ref.guidance.map((p) => `<p>${esc(p)}</p>`).join('')}
      </div>
      <div class="panel" data-reveal>
        <span class="eyebrow">Summary</span>
        <h3>Quick specification</h3>
        <dl class="career-meta" style="margin-top:12px">
          ${ref.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
        </dl>
      </div>
    </div>
  </section>
  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('Related services & codes', 'Take the next step')}
      <div class="chips chips-lg" style="margin-bottom:22px">
        ${ref.links.map(([label, href]) => `<a class="chip" href="${href}">${esc(label)}</a>`).join('')}
        <a class="chip" href="/reference/">All ${REFERENCE_PAGES.length} codes &amp; forms</a>
      </div>
      <div class="chips">
        ${sameGroup.map((x) => `<a class="chip" href="/reference/${x.slug}.html">${esc(x.code)}</a>`).join('')}
      </div>
    </div>
  </section>
  ${talk()}`;
}

/* ------------------------------------------- Tamil Nadu Service x City Hub */
export function tnHubPage() {
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Tamil Nadu Directory']],
    eyebrow: `${TN_MATRIX_PAGES.length} Local Service Pages · ${TN_CITY_HUBS.length} Hubs`,
    title: 'Software, GST, ROC, Audit & Marketing Across Tamil Nadu',
    text: 'Select your city or Coimbatore industrial corridor to view all 42 dedicated compliance, software, ERP, and marketing service pages.',
    photo: 'studio',
    actions: heroActions('', 'Talk to our Tamil Nadu team')
  })}
  <section class="section">
    <div class="wrap">
      ${sectionHead('Tamil Nadu & regional hubs', 'Select a city or Coimbatore corridor')}
      <div class="grid grid-3">
        ${TN_CITY_HUBS.map((c) => card({
          href: `/tamil-nadu/${c.citySlug}/`,
          iconName: 'pin',
          title: c.cityName,
          text: `${c.region} — ${c.items.length} dedicated local services for businesses in ${c.cityName}.`,
          cta: `Explore ${c.cityName}`
        })).join('')}
      </div>
    </div>
  </section>
  ${talk()}`;
}

export function tnCityHubPage(hub) {
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Tamil Nadu', '/tamil-nadu/'], [hub.cityName]],
    eyebrow: `${hub.cityName} · ${hub.region}`,
    title: `All Business Services in ${hub.cityName}`,
    text: hub.metaDescription,
    photo: 'studio',
    actions: heroActions('', `Talk to our ${hub.cityName} desk`)
  })}
  <section class="section">
    <div class="wrap">
      ${sectionHead(`${hub.items.length} local guides`, `Compliance, Software & Growth in ${esc(hub.cityName)}`)}
      <div class="grid grid-3">
        ${hub.items.map((it) => card({
          href: `/tamil-nadu/${it.slug}.html`,
          iconName: 'check',
          title: `${it.serviceName} in ${hub.cityName}`,
          text: `Documents, timelines, and local delivery details for ${it.serviceName} in ${hub.cityName}.`,
          cta: 'View guide'
        })).join('')}
      </div>
    </div>
  </section>
  ${talk()}`;
}

export function tnMatrixPage(item) {
  const sameCity = TN_MATRIX_PAGES.filter((x) => x.citySlug === item.citySlug && x.slug !== item.slug).slice(0, 8);
  const sameService = TN_MATRIX_PAGES.filter((x) => x.serviceSlug === item.serviceSlug && x.slug !== item.slug).slice(0, 8);
  const localFaqs = [
    { q: `How does Thathvamasi deliver ${item.serviceName} in ${item.cityName}?`, a: `Our Gandipuram, Coimbatore team coordinates onboarding, document checks, filings, or software delivery for ${item.cityName} clients with dedicated phone, WhatsApp, and scheduled review calls.` },
    { q: `Can ${item.industries.split(',')[0]} units in ${item.cityName} bundle multiple services?`, a: `Yes. Many ${item.cityName} clients combine GST, TDS, accounting, ROC compliance, and ERP/Payroll software under one monthly retainer.` }
  ];
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Tamil Nadu', '/tamil-nadu/'], [item.cityName, `/tamil-nadu/${item.citySlug}/`], [item.serviceName]],
    eyebrow: `${item.cityName} · ${item.cityTag}`,
    title: item.h1,
    text: item.intro,
    photo: 'studio',
    actions: heroActions('', `Get ${item.serviceName} in ${item.cityName}`)
  })}
  <section class="section">
    <div class="wrap split">
      <div data-reveal>
        <span class="eyebrow">${esc(item.cityTag || 'Local delivery')}</span>
        <h2>${esc(item.serviceName)} tailored for ${esc(item.cityName)}</h2>
        <p>${esc(item.overview)}</p>
        <p><strong>Key sectors served:</strong> ${esc(item.industries)}.</p>
        ${item.timeline ? `<p><strong>Typical turnaround:</strong> ${esc(item.timeline)}.</p>` : ''}
        <p><strong>Headquarters:</strong> ${esc(COMPANY.address)} · ${esc(COMPANY.phone)}</p>
        <div class="actions">
          <a class="btn btn-primary" href="${item.serviceHref}">View full ${esc(item.serviceName)} scope ${icon('arrow', 17)}</a>
          ${item.parentHref ? `<a class="btn btn-outline" href="${item.parentHref}">Core practice area</a>` : ''}
        </div>
      </div>
      <div class="panel" data-reveal>
        <span class="eyebrow">Scope &amp; checklist</span>
        <h3>${esc(item.serviceName)} in ${esc(item.cityName)}</h3>
        ${item.docs?.length ? `<p><strong>Documents required:</strong></p>${ticks(item.docs)}` : ''}
        ${item.deliverables?.length ? `<p style="margin-top:14px"><strong>Deliverables included:</strong></p>${ticks(item.deliverables)}` : ''}
      </div>
    </div>
  </section>
  ${faqs(localFaqs, `${item.serviceName} in ${item.cityName} — FAQs`)}
  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('Explore further', `More services in ${esc(item.cityName)} & nearby Tamil Nadu cities`)}
      <div class="chips" style="margin-bottom:18px">
        ${sameCity.map((x) => `<a class="chip" href="/tamil-nadu/${x.slug}.html">${esc(x.serviceName)}</a>`).join('')}
      </div>
      <div class="chips">
        ${sameService.map((x) => `<a class="chip" href="/tamil-nadu/${x.slug}.html">${esc(item.serviceName)} in ${esc(x.cityName)}</a>`).join('')}
        <a class="chip" href="/tamil-nadu/">All ${TN_MATRIX_PAGES.length} Tamil Nadu pages</a>
      </div>
    </div>
  </section>
  ${talk()}`;
}

/* ----------------------------------------------------- Tools: PDF to Excel */
export function pdfToExcelPage() {
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Tools'], ['PDF to Excel']],
    eyebrow: 'Free utility · Bank Statement Parser',
    title: 'Convert bank statement PDF to Excel',
    text: 'Upload a bank statement PDF and download a clean single-worksheet Excel file ("Bank Details") with Date, Transaction Details, Debit, Credit, Balance, live =SUM() totals, and automatic running-balance verification.',
    photo: 'finance-desk'
  })}
  <section class="section">
    <div class="wrap">
      <div class="split" style="align-items:start">
        <div class="panel" data-reveal>
          <span class="eyebrow">Step 1 · Upload PDF</span>
          <h2>Select a bank statement PDF</h2>
          <p style="margin-bottom:18px">Accepts <strong>.pdf files only</strong> (max 15 MB). Multi-strategy extraction handles table, anchored multi-line, word-position, and raw-text statements, then checks the balance chain automatically.</p>
          <form class="form" id="pdf2xlForm" novalidate>
            <label class="p2x-drop" for="pdf2xlFile" id="pdf2xlDrop">
              <input type="file" id="pdf2xlFile" name="file" accept="application/pdf,.pdf" required hidden>
              <span class="tile" style="margin:0 auto 10px">${icon('file', 24)}</span>
              <strong id="pdf2xlFileLabel">Click to choose a PDF file or drop it here</strong>
              <small style="color:var(--muted)">Output: single worksheet named &ldquo;Bank Details&rdquo; (.xlsx)</small>
            </label>
            <label class="field">
              <span>PDF password (optional — only if locked)</span>
              <input type="password" id="pdf2xlPassword" name="password" placeholder="Leave blank if your PDF has no password" autocomplete="off">
            </label>
            <div class="actions" style="margin-top:8px">
              <button type="submit" class="btn btn-primary" id="pdf2xlSubmit">Convert to Excel ${icon('arrow', 17)}</button>
              <button type="button" class="btn btn-outline" id="pdf2xlReset" hidden>Clear</button>
            </div>
            <p id="pdf2xlError" role="alert" hidden style="margin-top:12px;padding:12px 14px;border-radius:10px;background:#fdeaea;color:#9c2824;font-weight:600;font-size:.92rem"></p>
          </form>
        </div>

        <div class="panel" data-reveal>
          <span class="eyebrow">What you get</span>
          <h3>Single clean worksheet &mdash; zero clutter</h3>
          ${ticks([
            '1st worksheet only: "Bank Details" (Date, Transaction Details, Debit, Credit, Balance)',
            'Chronological ordering (auto-reverses newest-first bank statements)',
            'Reversal &amp; Dr/Cr column check against running balance',
            'Supports both Standard deposit &amp; Overdraft / CC accounts',
            'Live Excel =SUM() formulas on Debit &amp; Credit TOTAL row',
            'Saved securely for admin review &amp; re-download in the Admin Console'
          ])}
        </div>
      </div>

      <div id="pdf2xlResult" hidden style="margin-top:34px">
        <div class="panel">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;margin-bottom:20px">
            <div>
              <span class="eyebrow" id="pdf2xlMeta">Worksheet: Bank Details</span>
              <h2 id="pdf2xlOutTitle" style="margin-top:4px">Reconciliation Summary</h2>
            </div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">
              <span id="pdf2xlBadge" style="display:inline-flex;align-items:center;padding:6px 14px;border-radius:999px;font-weight:700;font-size:.82rem;letter-spacing:.04em"></span>
              <button type="button" class="btn btn-primary" id="pdf2xlDownload">Download Excel (.xlsx) ${icon('arrow', 17)}</button>
            </div>
          </div>

          <div class="p2x-kpis" id="pdf2xlKpis"></div>

          <div class="p2x-table-wrap">
            <table class="p2x-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Transaction Details</th>
                  <th class="num">Debit</th>
                  <th class="num">Credit</th>
                  <th class="num">Balance</th>
                </tr>
              </thead>
              <tbody id="pdf2xlRows"></tbody>
              <tfoot id="pdf2xlFoot"></tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}
