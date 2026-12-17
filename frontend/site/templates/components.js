import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPANY } from '../data/company.js';
import { PILLARS, itemHref } from '../data/catalog.js';
import { icon } from './icons.js';
import { esc } from './layout.js';

const stockDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../public/images/stock');
const dimCache = new Map();

function stockDims(name) {
  if (dimCache.has(name)) return dimCache.get(name);
  let dims = null;
  try {
    const buf = readFileSync(resolve(stockDir, `${name}.webp`));
    if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
      const chunk = buf.subarray(12, 16).toString('ascii');
      if (chunk === 'VP8 ') {
        dims = [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
      } else if (chunk === 'VP8L') {
        const b0 = buf[21], b1 = buf[22], b2 = buf[23], b3 = buf[24];
        dims = [1 + (((b1 & 0x3f) << 8) | b0), 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6))];
      } else if (chunk === 'VP8X') {
        dims = [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
      }
    }
  } catch {
    dims = null;
  }
  dimCache.set(name, dims);
  return dims;
}

export const img = (name, alt, { eager = false, cls = '' } = {}) => {
  const dims = stockDims(name);
  const size = dims ? ` width="${dims[0]}" height="${dims[1]}"` : '';
  return `<img${cls ? ` class="${cls}"` : ''} src="/images/stock/${name}.webp" alt="${esc(alt)}"${size} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};

export const sectionHead = (eyebrow, title, text = '', align = '') => `
  <div class="sec-head ${align}" data-reveal>
    <span class="eyebrow">${esc(eyebrow)}</span>
    <h2>${title}</h2>
    ${text ? `<p>${text}</p>` : ''}
  </div>`;

export const ticks = (list) => `<ul class="ticks">${list.map((t) => `<li>${icon('tick', 16)}<span>${esc(t)}</span></li>`).join('')}</ul>`;

export const card = ({ href, iconName, title, text, cta = 'Explore' }) => `
  <a class="card" href="${href}" data-reveal>
    <span class="tile">${icon(iconName, 22)}</span>
    <h3>${esc(title)}</h3>
    <p>${esc(text)}</p>
    <span class="card-cta">${cta} ${icon('arrow', 16)}</span>
  </a>`;

export const breadcrumbs = (trail) => `
  <nav class="crumbs" aria-label="Breadcrumb">
    ${trail.map(([label, href]) => (href ? `<a href="${href}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`)).join('<i>/</i>')}
  </nav>`;

export const faqs = (list, title = 'Questions we hear often') => `
  <section class="section">
    <div class="wrap faq-layout">
      <div class="sec-head" data-reveal>
        <span class="eyebrow">FAQ</span>
        <h2>${title}</h2>
        <p>Something else on your mind? <a href="/contact.html">Ask us directly</a>.</p>
      </div>
      <div class="faq" data-reveal>
        ${list.map((f, i) => `<details name="faq"${i === 0 ? ' open' : ''}><summary>${esc(f.q)}<span>${icon('chevron', 18)}</span></summary><p>${esc(f.a)}</p></details>`).join('')}
      </div>
    </div>
  </section>`;

export const processSteps = () => {
  const steps = [
    ['Discover', 'We sit with your team, trace how work and money move, and find what is slowing you down.'],
    ['Design', 'You get a written roadmap: what to fix first, what it costs and how success is measured.'],
    ['Deliver', 'Software, campaigns and finance workstreams ship in short, visible milestones.'],
    ['Evolve', 'We run, support and improve, reviewing the numbers with you every month.']
  ];
  return `
  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('How we work', 'A clear path from <em>today</em> to transformed', 'No big-bang projects. Each stage proves its value before the next begins.', 'center')}
      <ol class="timeline" data-timeline>
        <span class="timeline-line"><span></span></span>
        ${steps.map(([t, d], i) => `<li data-reveal><span class="step-no">0${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}
      </ol>
    </div>
  </section>`;
};

export const cta = (title = 'Ready to transform how your business runs?', text = 'Tell us where it hurts. We will reply with a practical first step.') => `
  <section class="section">
    <div class="wrap">
      <div class="cta" data-reveal>
        <div>
          <h2>${esc(title)}</h2>
          <p>${esc(text)}</p>
        </div>
        <div class="cta-actions">
          <a class="btn btn-primary" href="/contact.html">Book a discovery call ${icon('arrow', 17)}</a>
          <a class="btn btn-outline" href="${COMPANY.phoneHref}">${icon('call', 17)} ${COMPANY.phone}</a>
        </div>
      </div>
    </div>
  </section>`;

export const serviceOptions = () => PILLARS.map((p) => `
  <optgroup label="${esc(p.name)}">
    ${p.items.map((i) => `<option value="${esc(`${p.name}: ${i.name}`)}" data-key="${p.key}/${i.slug}">${esc(i.name)}</option>`).join('')}
  </optgroup>`).join('');

const AREA_TONE = { software: '#2563eb', marketing: '#db2777', accounting: '#059669', products: '#7c3aed' };
const ctrl = (ico, input) => input;
const chip = (value, key, ico, color, checked = false) =>
  `<label class="chip" style="--c:${color}"><input type="radio" name="area" value="${esc(value)}" data-key="${key}"${checked ? ' checked' : ''}><span>${esc(value)}</span></label>`;
const SERVICE_MAP = () => esc(JSON.stringify(Object.fromEntries(
  PILLARS.flatMap((p) => p.items.map((i) => [`${p.key}/${i.slug}`, `${p.name}: ${i.name}`])))));

export const contactForm = () => `
  <form class="form" data-contact-form novalidate data-services="${SERVICE_MAP()}">
    <fieldset class="chips">
      <legend>What do you need help with?</legend>
      ${chip('Not sure yet', 'all', '', '#101828', true)}
      ${PILLARS.map((p) => chip(p.name, p.key, '', '#101828')).join('')}
    </fieldset>
    <input type="hidden" name="detail" value="">
    <div class="field-row">
      <label class="field"><span>Your name *</span>${ctrl('users', '<input name="name" autocomplete="name" required minlength="2" maxlength="200" >')}</label>
      <label class="field"><span>Company</span>${ctrl('building', '<input name="company" autocomplete="organization" maxlength="150" >')}</label>
    </div>
    <div class="field-row">
      <label class="field"><span>Work email *</span>${ctrl('mail', '<input type="email" name="email" autocomplete="email" required >')}</label>
      <label class="field"><span>Phone / WhatsApp</span>${ctrl('call', '<input type="tel" name="mobile" autocomplete="tel" maxlength="40" >')}</label>
    </div>
    <label class="field"><span>Tell us about it *</span><textarea name="message" rows="4" required minlength="5" maxlength="4000" placeholder="What is working, what is not, and what you want a year from now."></textarea></label>
    <div class="form-foot">
      <label class="consent"><input type="checkbox" name="consent" required> <span>I agree to the <a href="/terms-conditions.html" target="_blank">Terms and Conditions</a> and <a href="/privacy-policy.html" target="_blank">Privacy Policy</a>.</span></label>
      <button class="btn btn-primary" type="submit">Send enquiry ${icon('arrow', 17)}</button>
    </div>
    <p class="form-status" role="status"></p>
  </form>`;

export const related = (pillar, current) => `
  <section class="section section-tint">
    <div class="wrap">
      ${sectionHead('Keep exploring', `More in ${esc(pillar.name)}`)}
      <div class="grid grid-3">
        ${pillar.items.filter((i) => i.slug !== current).slice(0, 3)
          .map((i) => photoCard({ href: itemHref(pillar, i), photo: `item-${i.slug}`, title: i.name, text: i.short })).join('')}
      </div>
    </div>
  </section>`;

/** Photo card: the picture zooms and an arrow turns on hover. */
export const photoCard = ({ href, photo, title, text = '' }) => `
  <a class="pcard" href="${href}" data-reveal>
    ${img(photo, title)}
    <span class="pcard-body">
      <b>${esc(title)}</b>
      ${text ? `<small>${esc(text)}</small>` : ''}
    </span>
    <span class="pcard-go">${icon('arrow', 18)}</span>
  </a>`;
