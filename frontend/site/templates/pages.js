import { COMPANY, wa } from '../data/company.js';
import { PILLARS, itemHref, pillarHref } from '../data/catalog.js';
import { INDUSTRIES, INSIGHTS } from '../data/content.js';
import { CLIENTS } from '../data/clients.js';
import { DETAILS, BUILD_STAGES } from '../data/details.js';
import { CAREERS_INTRO, WHY_JOIN, CAREER_ROLES } from '../data/careers.js';
import { icon } from './icons.js';
import { esc } from './layout.js';
import { img, sectionHead, ticks, card, photoCard, breadcrumbs, faqs, processSteps, contactForm, related } from './components.js';
import { flow, ecosystem } from './visuals.js';

const [SOFTWARE, MARKETING, ACCOUNTING, PRODUCTS] = PILLARS;
const TOTAL = PILLARS.reduce((n, p) => n + p.items.length, 0);

const CATEGORY_TONE = { Transformation: '#7c3aed', Finance: '#059669', Accounting: '#059669', Compliance: '#059669', Marketing: '#db2777', Software: '#2563eb', Technology: '#2563eb' };
const insightCard = (a) => `
  <a class="post" href="/insights/${a.slug}.html" style="--c:${CATEGORY_TONE[a.category] || '#2563eb'}" data-reveal>
    <div class="post-img">${img(a.image, '')}<span class="post-cat">${esc(a.category)}</span></div>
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
        ${img(['studio', 'item-branding-design', 'item-custom-software', 'item-performance-marketing', 'item-cloud-devops', 'advisors'][n], '', { cls: 'shot' })}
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
      <div data-reveal>${img('item-mca-compliance', '', { cls: 'shot' })}</div>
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
        ${img(`item-${p.slug}`, '', { cls: 'shot' })}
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
        <h1>We take your business <em>to the next level</em></h1>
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
          <a class="pill" style="background:var(--btn)" href="${itemHref(PRODUCTS, p)}">Learn more</a>
        </div>
        <div class="proj-card">
          <div class="proj-shots">${photos.map((f, k) => `<figure class="ps${k + 1}">${img(f, '')}</figure>`).join('')}</div>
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
        <a class="blog-all" href="/insights.html">View all articles ${icon('arrow', 16)}</a>
      </div>
      <div class="grid grid-3">${INSIGHTS.map(insightCard).join('')}</div>
    </div>
  </section>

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
      <div class="split-media" data-reveal>${img(isProducts ? 'advisors' : 'studio', '')}</div>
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

  return `
  ${pageHero({
    crumbs: [['Home', '/'], [p.name, pillarHref(p)], [item.name]],
    eyebrow: item.name, title: item.h1, text: item.intro,
    photo: `item-${item.slug}`,
    actions: heroActions(key, isProduct ? 'Request a demo' : 'Get a proposal')
  })}
  <div class="highlight-strip"><div class="wrap">${item.highlights.map((h) => `<span>${icon('tick', 18)} ${esc(h)}</span>`).join('')}</div></div>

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
      <div class="split-media" data-reveal>${img(`pillar-${p.key}`, '')}</div>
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
  <section class="section"><div class="wrap"><div class="grid grid-4">${INDUSTRIES.map(industryCard).join('')}</div></div></section>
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
      <div class="chips chips-lg">${INDUSTRIES.filter((i) => i.slug !== ind.slug).map((i) => `<a class="chip" href="/industries/${i.slug}.html">${esc(i.name)}</a>`).join('')}</div>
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
    title: r.title,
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
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Insights']], eyebrow: 'Insights',
    title: 'Notes on running a better business',
    text: 'Short, practical writing on transformation, finance and growth.'
  })}
  <section class="section">
    <div class="wrap">
      <div class="grid grid-3" data-post-grid>${INSIGHTS.map(insightCard).join('')}</div>
      <article class="article live-article" data-live-article hidden></article>
    </div>
  </section>
  ${talk()}`;
}

export function articlePage(a) {
  return `
  ${pageHero({
    crumbs: [['Home', '/'], ['Insights', '/insights.html'], [a.category]], eyebrow: `${a.category} · ${a.read}`,
    title: a.title, text: a.excerpt
  })}
  <section class="section">
    <article class="wrap article">
      ${img(a.image, '', { cls: 'article-img' })}
      ${a.body.map((p) => `<p>${esc(p)}</p>`).join('')}
    </article>
  </section>
  <section class="section section-tint"><div class="wrap">${sectionHead('Read next', 'More insights')}<div class="grid grid-3">${INSIGHTS.filter((x) => x !== a).map(insightCard).join('')}</div></div></section>
  ${talk()}`;
}

export function notFoundPage() {
  return `
  <section class="page-hero not-found">
    <div class="wrap">
      <span class="code404">404</span>
      <h1>That page has moved on</h1>
      <p class="lead">We have reorganised the site. Try one of these instead.</p>
      <div class="actions">
        <a class="btn btn-primary" href="/">Go home</a>
        ${PILLARS.map((p) => `<a class="btn btn-outline" href="${pillarHref(p)}">${p.name}</a>`).join('')}
      </div>
    </div>
  </section>`;
}
