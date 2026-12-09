import Lenis from 'lenis';
import { Api } from './lib/api.js';
import { toast } from './lib/toast.js';
import { COMPANY } from '../site/data/company.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function navigation() {
  const nav = $('[data-nav]');
  const progress = $('[data-progress]');
  const top = $('[data-top]');
  const timeline = $('[data-timeline]');

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle('is-stuck', y > 24);
    progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    top.classList.toggle('is-visible', y > 600);
    if (timeline) {
      const { top: t } = timeline.getBoundingClientRect();
      const p = (window.innerHeight * 0.85 - t) / (window.innerHeight * 0.55);
      timeline.style.setProperty('--p', Math.max(0, Math.min(p, 1)));
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));

  // Solutions mega menu: hover on desktop, click and keyboard everywhere.
  const mega = $('[data-mega]');
  const megaBtn = $('button', mega);
  let timer;
  const setMega = (open) => {
    clearTimeout(timer);
    mega.classList.toggle('is-open', open);
    nav.classList.toggle('is-open', open);
    megaBtn.setAttribute('aria-expanded', String(open));
  };
  mega.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setMega(true); });
  mega.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') timer = setTimeout(() => setMega(false), 160); });
  megaBtn.addEventListener('click', (e) => setMega(e.pointerType === 'mouse' ? true : !mega.classList.contains('is-open')));
  mega.addEventListener('focusout', (e) => { if (!mega.contains(e.relatedTarget)) setMega(false); });
  document.addEventListener('click', (e) => { if (!mega.contains(e.target)) setMega(false); });

  $$('[role="tab"]', mega).forEach((tab) => tab.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') tab.click(); }));

  // Mobile drawer
  const drawer = $('[data-drawer]');
  const opener = $('[data-drawer-open]');
  const setDrawer = (open) => {
    document.body.classList.toggle('drawer-open', open);
    drawer.inert = !open;
    opener.setAttribute('aria-expanded', String(open));
  };
  opener.addEventListener('click', () => setDrawer(true));
  $$('[data-drawer-close]').forEach((el) => el.addEventListener('click', () => setDrawer(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { setDrawer(false); setMega(false); }
  });
}

function reveal() {
  const items = $$('[data-reveal]');
  if (calm || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, n) => {
      e.target.style.transitionDelay = `${Math.min(n, 5) * 70}ms`;
      e.target.classList.add('in');
      // Clear the stagger so it does not delay later hover effects.
      setTimeout(() => { e.target.style.transitionDelay = ''; }, 900);
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => io.observe(el));
}

/** Photo collage drifts with the pointer; service cards tip towards it. */
function motion() {
  if (calm || !window.matchMedia('(hover: hover)').matches) return;
  const area = (el) => {
    const r = el.getBoundingClientRect();
    return (e) => [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5];
  };
  $$('[data-parallax]').forEach((el) => {
    const layers = $$('[data-depth]', el);
    window.addEventListener('pointermove', (e) => {
      const [x, y] = [e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5];
      layers.forEach((l) => { l.style.transform = `translate3d(${x * l.dataset.depth}px, ${y * l.dataset.depth}px, 0)`; });
    }, { passive: true });
  });
  $$('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const [x, y] = area(el)(e);
      el.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${y * -9}deg) scale(1.03)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

function slider() {
  $$('[data-slider]').forEach((root) => {
    const slides = $$('.slide', root);
    const current = $('[data-current]', root);
    let i = 0;
    let timer;
    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle('on', k === i); s.inert = k !== i; });
      current.textContent = String(i + 1).padStart(2, '0');
    };
    // Pinned version: the section stays on screen while scrolling steps through 1, 2, 3 (and back).
    const n = slides.length;
    if (root.hasAttribute('data-scroll') && !calm && window.matchMedia('(min-width: 1041px) and (min-height: 640px)').matches) {
      root.classList.add('scrolly');
      root.style.setProperty('--n', n);
      const range = () => Math.max(1, root.offsetHeight - window.innerHeight);
      const update = () => {
        const p = Math.min(1, Math.max(0, -root.getBoundingClientRect().top / range()));
        root.style.setProperty('--p', p.toFixed(4));
        const k = Math.min(n - 1, Math.floor(p * n));
        if (k !== i) show(k);
      };
      const go = (k) => {
        k = Math.max(0, Math.min(n - 1, k));
        const top = root.getBoundingClientRect().top + window.scrollY + range() * (k + 0.5) / n;
        if (window.lenis) window.lenis.scrollTo(top); else window.scrollTo({ top, behavior: 'smooth' });
      };
      $('[data-prev]', root).addEventListener('click', () => go(i - 1));
      $('[data-next]', root).addEventListener('click', () => go(i + 1));
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      update();
      return;
    }
    const stop = () => clearInterval(timer);
    const play = () => { stop(); if (!calm) timer = setInterval(() => show(i + 1), 6000); };
    $('[data-prev]', root).addEventListener('click', () => show(i - 1));
    $('[data-next]', root).addEventListener('click', () => show(i + 1));
    root.addEventListener('pointerenter', stop);
    root.addEventListener('pointerleave', play);
    root.addEventListener('focusin', stop);
    play();
  });
}

function tabs() {
  $$('[data-tabs]').forEach((group) => {
    const list = $('[role="tablist"]', group);
    const buttons = $$('[role="tab"]', list);
    const select = (btn) => {
      buttons.forEach((b) => {
        const on = b === btn;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
      });
    };
    select(buttons.find((b) => b.getAttribute('aria-selected') === 'true') || buttons[0]);
    buttons.forEach((b) => b.addEventListener('click', () => select(b)));
    list.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = buttons[(buttons.indexOf(document.activeElement) + step + buttons.length) % buttons.length];
      next.focus();
      select(next);
    });
  });
}

function contactForms() {
  const params = new URLSearchParams(window.location.search);

  $$('[data-contact-form]').forEach((form) => {
    const { detail, message } = form.elements;
    const services = JSON.parse(form.dataset.services || '{}');
    const wanted = params.get('service');
    if (wanted && services[wanted]) {
      const chip = $(`input[name="area"][data-key="${wanted.split('/')[0]}"]`, form);
      if (chip) chip.checked = true;
      detail.value = services[wanted];
    }
    $$('input[name="area"]', form).forEach((r) => r.addEventListener('change', () => { detail.value = ''; }));
    if (params.get('goal')) message.value = `Our goal: ${params.get('goal')}.\n`;

    const status = $('.form-status', form);
    const button = $('button[type="submit"]', form);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'form-status';
      status.textContent = '';

      const fields = $$('[required], [type="email"]', form);
      fields.forEach((f) => f.setAttribute('aria-invalid', String(!f.checkValidity() || (f.required && f.type !== 'checkbox' && f.value.trim().length < (f.minLength > 0 ? f.minLength : 1)))));
      const bad = fields.find((f) => f.getAttribute('aria-invalid') === 'true');
      if (bad) {
        status.classList.add('error');
        status.textContent = 'Please complete your name, a valid email and a short message, and accept the terms.';
        bad.focus();
        return;
      }

      const data = Object.fromEntries(new FormData(form));
      button.disabled = true;
      const result = await Api.submitEnquiry({
        name: data.name.trim(),
        email: data.email.trim(),
        mobile: data.mobile.trim(),
        subject: data.detail || data.area,
        message: data.company.trim() ? `Company: ${data.company.trim()}\n\n${data.message.trim()}` : data.message.trim()
      });
      button.disabled = false;

      if (result.ok) {
        form.reset();
        status.classList.add('ok');
        status.textContent = 'Thank you. Your enquiry has reached us and we will be in touch.';
        toast('Enquiry sent', 'ok');
      } else {
        // Keep what they typed and give another way to reach us.
        status.classList.add('error');
        const text = encodeURIComponent(`${data.detail || data.area}\n${data.name}\n${data.message}`);
        status.innerHTML = `We could not send that just now. Please <a href="https://wa.me/${COMPANY.whatsapp}?text=${text}" target="_blank" rel="noopener">send it on WhatsApp</a> or call ${COMPANY.phone}.`;
      }
    });
  });
}

/** Adds articles published from the admin console to the insights page. */
async function liveInsights() {
  const grid = $('[data-post-grid]');
  if (!grid) return;
  const posts = await Api.getInsights();
  const view = $('[data-live-article]');

  posts.forEach((post) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'post';
    el.innerHTML = '<div class="post-body"><small class="post-meta"></small><h3></h3><p></p><span class="post-go">Read article</span></div>';
    $('.post-meta', el).textContent = [post.categories?.[0] || 'Update', post.date].filter(Boolean).join(' · ');
    $('h3', el).textContent = post.title;
    $('p', el).textContent = post.excerpt;
    el.addEventListener('click', () => {
      view.innerHTML = '<h2></h2>';
      $('h2', view).textContent = post.title;
      // Published content is rendered as plain paragraphs, never as markup.
      const doc = new DOMParser().parseFromString(String(post.content).replace(/<\/(p|h\d|li|div)>|<br\s*\/?>/gi, '$&\n'), 'text/html');
      doc.body.textContent.split(/\n+/).map((s) => s.trim()).filter(Boolean).forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        view.append(p);
      });
      view.hidden = false;
      view.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
    });
    grid.prepend(el);
  });
}

function smoothScroll() {
  if (calm) return;
  window.lenis = new Lenis({ autoRaf: true, anchors: { offset: -70 }, prevent: (node) => node.classList?.contains('drawer') });
}

navigation();
reveal();
tabs();
motion();
slider();
contactForms();
liveInsights();
smoothScroll();
