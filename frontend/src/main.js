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

const RESUME_EXTS = new Set(['pdf', 'doc', 'docx']);
const MAX_RESUME_BYTES = 5 * 1024 * 1024;

function isFieldInvalid(f) {
  if (f.type === 'file') {
    const file = f.files?.[0];
    if (f.required && !file) return true;
    if (!file) return false;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    return !RESUME_EXTS.has(ext) || file.size > MAX_RESUME_BYTES;
  }
  return !f.checkValidity() || (f.required && f.type !== 'checkbox' && f.value.trim().length < (f.minLength > 0 ? f.minLength : 1));
}

/** Shared validation, backend submission, and WhatsApp fallback for public forms. */
function bindEnquiryForm(form, { invalidMessage, successMessage, toastLabel, buildPayload, submit = (p) => Api.submitEnquiry(p), fallbackSummary }) {
  const status = $('.form-status', form);
  const button = $('button[type="submit"]', form);
  const fileHint = $('[data-file-hint]', form);
  const fileInput = $('input[type="file"]', form);
  const defaultHint = fileHint?.textContent || '';

  if (fileInput && fileHint) {
    fileInput.addEventListener('change', () => {
      const f = fileInput.files?.[0];
      if (!f) { fileHint.textContent = defaultHint; return; }
      const kb = Math.max(1, Math.round(f.size / 1024));
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      if (!RESUME_EXTS.has(ext)) {
        fileHint.textContent = `Unsupported file (${f.name}). Please upload PDF, DOC, or DOCX.`;
      } else if (f.size > MAX_RESUME_BYTES) {
        fileHint.textContent = `${f.name} (${(f.size / (1024 * 1024)).toFixed(1)} MB) exceeds the 5 MB limit.`;
      } else {
        fileHint.textContent = `Selected: ${f.name} (${kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`})`;
      }
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.className = 'form-status';
    status.textContent = '';

    const fields = $$('[required], [type="email"], [type="url"], [type="file"]', form);
    fields.forEach((f) => f.setAttribute('aria-invalid', String(isFieldInvalid(f))));
    const bad = fields.find((f) => f.getAttribute('aria-invalid') === 'true');
    if (bad) {
      status.classList.add('error');
      status.textContent = invalidMessage;
      bad.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    const payload = buildPayload(data, form);
    button.disabled = true;
    const result = await submit(payload);
    button.disabled = false;

    if (result.ok) {
      form.reset();
      if (fileHint) fileHint.textContent = defaultHint;
      status.classList.add('ok');
      status.textContent = successMessage;
      toast(toastLabel, 'ok');
    } else if (result.status >= 400 && result.status < 500 && typeof result.data?.detail === 'string') {
      status.classList.add('error');
      status.textContent = result.data.detail;
    } else {
      // Keep what they typed and give another way to reach us.
      status.classList.add('error');
      const summary = fallbackSummary ? fallbackSummary(data) : `${payload.subject}\n${payload.name}\n${payload.message}`;
      const text = encodeURIComponent(summary);
      status.innerHTML = `We could not send that just now. Please <a href="https://wa.me/${COMPANY.whatsapp}?text=${text}" target="_blank" rel="noopener">send it on WhatsApp</a> or call ${COMPANY.phone}.`;
    }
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

    bindEnquiryForm(form, {
      invalidMessage: 'Please complete your name, a valid email and a short message, and accept the terms.',
      successMessage: 'Thank you. Your enquiry has reached us and we will be in touch.',
      toastLabel: 'Enquiry sent',
      buildPayload: (data) => ({
        name: data.name.trim(),
        email: data.email.trim(),
        mobile: data.mobile.trim(),
        subject: data.detail || data.area,
        message: data.company.trim() ? `Company: ${data.company.trim()}\n\n${data.message.trim()}` : data.message.trim()
      })
    });
  });
}

function careerForms() {
  $$('[data-career-form]').forEach((form) => {
    const roleRef = form.dataset.roleRef || 'TBS-ENG-JFS-2026';
    const roleTitle = form.dataset.roleTitle || 'Software Development Engineer (Junior Full-Stack Developer)';
    bindEnquiryForm(form, {
      invalidMessage: 'Please complete all required fields, attach a valid resume (PDF/DOC/DOCX up to 5 MB), and accept both confirmations.',
      successMessage: `Application submitted for ${roleRef}. Thank you — our hiring team will review your application.`,
      toastLabel: 'Application submitted',
      submit: (fd) => Api.submitCareerApplication(fd),
      buildPayload: (_, formEl) => {
        const fd = new FormData(formEl);
        fd.set('role_ref', roleRef);
        fd.set('role_title', roleTitle);
        return fd;
      },
      fallbackSummary: (data) => [
        `Application (${roleRef}): ${data.name}`,
        data.college && `College: ${data.college}`,
        data.stream && `${data.stream}${data.year ? ` (${data.year})` : ''}`,
        data.current_location && `Location: ${data.current_location}`,
        data.experience && `Experience: ${data.experience}`,
        data.current_company && `Company: ${data.current_company}`,
        data.notice_period && `Notice Period: ${data.notice_period}`,
        data.github && `GitHub: ${data.github}`,
        data.portfolio && `LinkedIn: ${data.portfolio}`
      ].filter(Boolean).join('\n')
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
  if (calm || window.matchMedia('(pointer: coarse)').matches) return;
  window.lenis = new Lenis({ autoRaf: true, anchors: { offset: -70 }, prevent: (node) => node.classList?.contains('drawer') });
}

function insightFilters() {
  const bar = $('[data-insight-filters]');
  const grid = $('[data-post-grid]');
  if (!bar || !grid) return;
  const buttons = $$('button[data-filter]', bar);
  const cards = () => $$('[data-cat]', grid);
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      cards().forEach((card) => {
        card.hidden = cat !== 'All' && card.dataset.cat !== cat;
      });
    });
  });
}

function pdfToExcelTool() {
  const form = $('#pdf2xlForm');
  if (!form) return;
  const fileInput = $('#pdf2xlFile');
  const drop = $('#pdf2xlDrop');
  const fileLabel = $('#pdf2xlFileLabel');
  const pwInput = $('#pdf2xlPassword');
  const submitBtn = $('#pdf2xlSubmit');
  const resetBtn = $('#pdf2xlReset');
  const errEl = $('#pdf2xlError');
  const resultBox = $('#pdf2xlResult');
  const downloadBtn = $('#pdf2xlDownload');
  const metaEl = $('#pdf2xlMeta');
  const outTitle = $('#pdf2xlOutTitle');
  const badgeEl = $('#pdf2xlBadge');
  const kpisEl = $('#pdf2xlKpis');
  const rowsEl = $('#pdf2xlRows');
  const footEl = $('#pdf2xlFoot');

  let selectedFile = null;
  let lastPayload = null;

  const fmt = (n) => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const showError = (msg) => {
    errEl.textContent = msg;
    errEl.hidden = !msg;
  };

  const setFile = (f) => {
    showError('');
    if (!f) {
      selectedFile = null;
      fileLabel.textContent = 'Click to choose a PDF file or drop it here';
      resetBtn.hidden = true;
      return;
    }
    if (!f.name.toLowerCase().endsWith('.pdf')) {
      selectedFile = null;
      fileLabel.textContent = 'Click to choose a PDF file or drop it here';
      resetBtn.hidden = true;
      showError('Only PDF files (.pdf) are supported.');
      return;
    }
    selectedFile = f;
    fileLabel.textContent = `${f.name} (${(f.size / 1024).toFixed(0)} KB)`;
    resetBtn.hidden = false;
  };

  fileInput.addEventListener('change', () => setFile(fileInput.files?.[0] || null));

  ['dragenter', 'dragover'].forEach((ev) => {
    drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); });
  });
  ['dragleave', 'drop'].forEach((ev) => {
    drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); });
  });
  drop.addEventListener('drop', (e) => {
    const f = e.dataTransfer?.files?.[0] || null;
    setFile(f);
  });

  resetBtn.addEventListener('click', () => {
    fileInput.value = '';
    pwInput.value = '';
    setFile(null);
    lastPayload = null;
    resultBox.hidden = true;
  });

  downloadBtn.addEventListener('click', () => {
    if (!lastPayload?.xlsx_base64) return;
    const bin = atob(lastPayload.xlsx_base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const href = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href, download: lastPayload.filename || 'Output_statement.xlsx' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1500);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    showError('');
    if (!selectedFile) {
      showError('Please select a PDF bank statement first.');
      return;
    }
    const fd = new FormData();
    fd.append('file', selectedFile);
    if (pwInput.value.trim()) fd.append('password', pwInput.value.trim());

    const origText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Converting…';
    resultBox.hidden = true;

    const res = await Api.convertPdfToExcel(fd);
    submitBtn.disabled = false;
    submitBtn.textContent = origText;

    if (!res.ok || !res.data?.success) {
      const msg = typeof res.data?.detail === 'string'
        ? res.data.detail
        : 'Could not convert this PDF right now. Please try again.';
      showError(msg);
      toast(msg, 'error');
      return;
    }

    lastPayload = res.data;
    const rec = res.data.reconciliation;
    const txns = res.data.transactions || [];
    metaEl.textContent = `Worksheet: ${res.data.sheet_name} · Parser: ${res.data.strategy} · ${rec.num_transactions} rows`;
    outTitle.textContent = res.data.filename;

    const verified = res.data.verified !== false && rec.is_balanced;
    const problems = res.data.verification_problems || [];
    if (verified) {
      badgeEl.textContent = 'VERIFIED ✓';
      badgeEl.style.background = '#e3f9ec';
      badgeEl.style.color = '#14684d';
    } else {
      badgeEl.textContent = rec.is_balanced ? 'UNVERIFIED — CHECK PDF' : `MISMATCH (${fmt(rec.balance_variance)})`;
      badgeEl.style.background = '#fdeaea';
      badgeEl.style.color = '#a32f2b';
    }
    if (problems.length) {
      showError(`Please double-check with the original PDF: ${problems.join('; ')}`);
    }

    const kpis = [
      ['Opening Balance', fmt(rec.opening_balance)],
      ['Total Debits', fmt(rec.sum_debits)],
      ['Total Credits', fmt(rec.sum_credits)],
      ['Closing Balance', fmt(rec.closing_balance)],
      ['Variance', fmt(rec.balance_variance)]
    ];
    kpisEl.replaceChildren(...kpis.map(([label, val]) => {
      const card = document.createElement('div');
      const s = document.createElement('small');
      s.textContent = label;
      const b = document.createElement('b');
      b.textContent = val;
      card.append(s, b);
      return card;
    }));

    rowsEl.replaceChildren(...txns.map((t) => {
      const tr = document.createElement('tr');
      const mk = (text, cls = '') => {
        const td = document.createElement('td');
        if (cls) td.className = cls;
        td.textContent = text;
        return td;
      };
      tr.append(
        mk(t.date || '', 'date'),
        mk(t.details || ''),
        mk(t.debit ? fmt(t.debit) : '', 'num'),
        mk(t.credit ? fmt(t.credit) : '', 'num'),
        mk(t.balance ? fmt(t.balance) : '', 'num')
      );
      return tr;
    }));

    const tfr = document.createElement('tr');
    const lbl = document.createElement('td');
    lbl.colSpan = 2;
    lbl.textContent = `TOTAL (${rec.num_transactions} transactions — Debit: ${rec.num_debits}, Credit: ${rec.num_credits})`;
    const tdD = document.createElement('td');
    tdD.className = 'num';
    tdD.textContent = fmt(rec.sum_debits);
    const tdC = document.createElement('td');
    tdC.className = 'num';
    tdC.textContent = fmt(rec.sum_credits);
    const tdB = document.createElement('td');
    tdB.className = 'num';
    tdB.textContent = fmt(rec.closing_balance);
    tfr.append(lbl, tdD, tdC, tdB);
    footEl.replaceChildren(tfr);

    resultBox.hidden = false;
    toast(rec.is_balanced ? 'Converted & balanced!' : 'Converted — review balance variance.', rec.is_balanced ? 'ok' : '');
    resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

navigation();
reveal();
tabs();
motion();
slider();
contactForms();
careerForms();
insightFilters();
liveInsights();
pdfToExcelTool();
smoothScroll();
