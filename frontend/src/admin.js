/** Admin console: sign-in, enquiry inbox and insight publishing. */
import { Api } from './lib/api.js';
import { toast } from './lib/toast.js';
import { exportToCSV } from './lib/csvExporter.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

let enquiries = [];
let pdfConversions = [];
let activePreviewToken = 0;
let activePreviewUrl = null;
let activePreviewBlob = null;

/** Builds an element. Visitor-supplied strings only ever become text nodes. */
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

function clearPreview() {
  activePreviewToken += 1;
  if (activePreviewUrl) {
    URL.revokeObjectURL(activePreviewUrl);
    activePreviewUrl = null;
  }
  activePreviewBlob = null;
  $('#docStage').replaceChildren();
  const openTab = $('#docOpenTab');
  openTab.hidden = true;
  openTab.removeAttribute('href');
}

async function extractDocxParagraphs(buffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  let eocd = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd === -1) throw new Error('Invalid DOCX archive');

  const totalEntries = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  const decoder = new TextDecoder();
  let xmlText = null;

  for (let i = 0; i < totalEntries && offset + 46 <= bytes.length; i += 1) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const method = view.getUint16(offset + 10, true);
    const compSize = view.getUint32(offset + 20, true);
    const nameLen = view.getUint16(offset + 28, true);
    const extraLen = view.getUint16(offset + 30, true);
    const commentLen = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLen));
    offset += 46 + nameLen + extraLen + commentLen;

    if (name === 'word/document.xml') {
      if (view.getUint32(localOffset, true) !== 0x04034b50) break;
      const lNameLen = view.getUint16(localOffset + 26, true);
      const lExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + lNameLen + lExtraLen;
      const payload = bytes.subarray(dataStart, dataStart + compSize);
      if (method === 0) {
        xmlText = decoder.decode(payload);
      } else if (method === 8 && typeof DecompressionStream !== 'undefined') {
        const stream = new Blob([payload]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        xmlText = await new Response(stream).text();
      }
      break;
    }
  }

  if (!xmlText) throw new Error('Missing document content');
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  const paragraphs = [...doc.getElementsByTagNameNS('*', 'p')];
  return paragraphs.map((p) => {
    const pStyleEl = p.getElementsByTagNameNS('*', 'pStyle')[0];
    const pStyle = pStyleEl?.getAttributeNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'val') || pStyleEl?.getAttribute('w:val') || '';
    const parts = [];
    const walk = (node) => {
      const local = node.localName;
      if (local === 't') parts.push(node.textContent || '');
      else if (local === 'tab') parts.push('\t');
      else if (local === 'br' || local === 'cr') parts.push('\n');
      for (const child of node.children || []) walk(child);
    };
    walk(p);
    return { heading: /heading|title/i.test(pStyle), text: parts.join('').trim() };
  }).filter((item) => item.text);
}

function resumeErrorMessage(status) {
  if (status === 404) return 'Resume file was not found on the server (404). Older local uploads are cleared if the backend container restarts without a persistent volume.';
  if (status === 401 || status === 403) return `Session expired or unauthorized (${status}). Sign out and sign back in to view resumes.`;
  if (status >= 500) return `Server error (${status}) while fetching this resume.`;
  return 'Could not load document preview (network or CORS error).';
}

async function loadResumePreview(resumeRef, filename) {
  const token = ++activePreviewToken;
  const stage = $('#docStage');
  const openTab = $('#docOpenTab');
  const ext = (filename.split('.').pop() || '').toLowerCase();

  $('#docKind').textContent = (ext || 'FILE').toUpperCase();
  $('#docFileName').textContent = filename;
  $('#docFileName').title = filename;

  if (ext === 'doc') {
    stage.replaceChildren(el('p', { className: 'doc-state', textContent: 'Inline preview is available for PDF and DOCX files. Click "Download resume" to view this .doc file.' }));
    return;
  }

  stage.replaceChildren(el('p', { className: 'doc-state', textContent: 'Loading document preview...' }));
  const { blob, status } = await Api.fetchResumeResult(resumeRef, filename);
  if (token !== activePreviewToken) return;

  if (!blob) {
    stage.replaceChildren(el('p', { className: 'doc-state', textContent: resumeErrorMessage(status) }));
    return;
  }
  activePreviewBlob = blob;

  if (ext === 'pdf' || blob.type === 'application/pdf') {
    activePreviewUrl = URL.createObjectURL(blob);
    openTab.href = activePreviewUrl;
    openTab.hidden = false;
    stage.replaceChildren(el('iframe', { className: 'doc-frame', src: activePreviewUrl, title: `Preview of ${filename}` }));
    return;
  }

  if (['png', 'jpg', 'jpeg', 'webp'].includes(ext) || blob.type.startsWith('image/')) {
    activePreviewUrl = URL.createObjectURL(blob);
    openTab.href = activePreviewUrl;
    openTab.hidden = false;
    stage.replaceChildren(el('img', { className: 'doc-img', src: activePreviewUrl, alt: filename }));
    return;
  }

  if (ext === 'docx') {
    try {
      const blocks = await extractDocxParagraphs(await blob.arrayBuffer());
      if (token !== activePreviewToken) return;
      const nodes = blocks.length
        ? blocks.map((b) => el(b.heading ? 'h3' : 'p', { textContent: b.text }))
        : [el('p', { textContent: 'This DOCX file has no readable text paragraphs.' })];
      stage.replaceChildren(el('article', { className: 'doc-paper' }, ...nodes));
    } catch {
      if (token !== activePreviewToken) return;
      stage.replaceChildren(el('p', { className: 'doc-state', textContent: 'Could not render DOCX preview inline. Click "Download resume" to open the file.' }));
    }
    return;
  }

  stage.replaceChildren(el('p', { className: 'doc-state', textContent: 'Inline preview is unavailable for this file type. Click "Download resume" to open it.' }));
}

const areaOf = (e) => (e.subject || 'Other').split(':')[0].trim();

function showView(name) {
  $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== name; });
  $$('[data-view]').forEach((b) => {
    if (b.dataset.view === name) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
}

function openDetail(e) {
  $('#replyEmail').hidden = false;
  $('#detailName').textContent = e.name;
  $('#detailList').replaceChildren(
    ...[['Email', e.email], ['Phone', e.mobile], ['Interested in', e.subject], ['Received', e.date]]
      .flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v || '—' })])
  );
  $('#detailMessage').textContent = e.message;
  $('#replyEmail').href = `mailto:${encodeURIComponent(e.email).replace('%40', '@')}?subject=${encodeURIComponent(`Re: ${e.subject}`)}`;
  const digits = String(e.mobile || '').replace(/\D/g, '');
  const wa = $('#replyWhatsApp');
  wa.hidden = digits.length < 10;
  wa.href = `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;

  clearPreview();
  const resumeMatch = String(e.message || '').match(/^Resume Download:\s*(\S+)/m);
  const fileMatch = String(e.message || '').match(/^Resume File:\s*(.+)$/m);
  const dlBtn = $('#downloadResume');
  const previewBox = $('#docPreview');
  const dialog = $('#detail');

  if (resumeMatch) {
    const filename = (fileMatch?.[1] || resumeMatch[1].split('/').pop() || 'resume.pdf').trim();
    dlBtn.hidden = false;
    dlBtn.textContent = 'Download resume';
    dlBtn.onclick = async () => {
      dlBtn.disabled = true;
      const res = await Api.downloadResume(resumeMatch[1], filename, activePreviewBlob);
      dlBtn.disabled = false;
      if (!res.ok) toast(resumeErrorMessage(res.status), 'error');
    };
    previewBox.hidden = false;
    dialog.classList.add('has-doc');
    loadResumePreview(resumeMatch[1], filename);
  } else {
    dlBtn.hidden = true;
    dlBtn.onclick = null;
    previewBox.hidden = true;
    dialog.classList.remove('has-doc');
  }

  dialog.showModal();
  dialog.focus({ preventScroll: true });
  dialog.scrollTop = 0;
}

function filtered() {
  const term = $('#search').value.trim().toLowerCase();
  const area = $('#areaFilter').value;
  return enquiries.filter((e) =>
    (!area || areaOf(e) === area) &&
    (!term || [e.name, e.email, e.mobile, e.subject, e.message].join(' ').toLowerCase().includes(term)));
}

function renderTable() {
  const list = filtered();
  const rows = list.map((e) => {
    const open = el('button', { type: 'button', className: 'button small', textContent: 'Open' });
    open.addEventListener('click', () => openDetail(e));
    return el('tr', {},
      el('td', {}, el('strong', { textContent: e.name }), el('small', { textContent: e.email })),
      el('td', {}, el('span', { className: 'tag', textContent: e.subject })),
      el('td', {}, el('div', { className: 'clamp', textContent: e.message })),
      el('td', { textContent: e.date }),
      el('td', {}, open));
  });
  $('#rows').replaceChildren(...(rows.length ? rows : [el('tr', {}, el('td', { colSpan: 5, className: 'empty', textContent: 'No enquiries to show.' }))]));
}

function renderOverview() {
  const weekAgo = Date.now() - 7 * 864e5;
  const counts = new Map();
  enquiries.forEach((e) => counts.set(areaOf(e), (counts.get(areaOf(e)) || 0) + 1));
  const areas = [...counts].sort((a, b) => b[1] - a[1]);
  const max = areas[0]?.[1] || 1;

  $('#kpiTotal').textContent = enquiries.length;
  $('#kpiWeek').textContent = enquiries.filter((e) => new Date(e.date).getTime() >= weekAgo).length;
  $('#kpiPhone').textContent = enquiries.filter((e) => /\d{6}/.test(String(e.mobile).replace(/\D/g, ''))).length;
  $('#kpiTop').textContent = areas[0]?.[0] || '—';
  $('#enquiryBadge').textContent = enquiries.length;

  $('#areaChart').replaceChildren(...(areas.length ? areas.map(([name, n]) => {
    const fill = el('i');
    fill.style.width = `${(n / max) * 100}%`;
    return el('div', {}, el('span', { textContent: name }), el('b', { textContent: n }), el('div', { className: 'track' }, fill));
  }) : [el('p', { textContent: 'No data yet.' })]));

  $('#latestList').replaceChildren(...(enquiries.length ? enquiries.slice(0, 5).map((e) => {
    const btn = el('button', { type: 'button' }, el('strong', { textContent: e.name }), el('small', { textContent: `${e.subject} · ${e.date}` }));
    btn.addEventListener('click', () => openDetail(e));
    return el('li', {}, btn);
  }) : [el('li', { textContent: 'Nothing yet.' })]));

  const select = $('#areaFilter');
  const current = select.value;
  select.replaceChildren(el('option', { value: '', textContent: 'All areas' }), ...areas.map(([name]) => el('option', { value: name, textContent: name })));
  select.value = counts.has(current) ? current : '';
}

function renderPdfTable() {
  $('#pdfConvBadge').textContent = pdfConversions.length;
  $('#kpiPdfTotal').textContent = pdfConversions.length;
  $('#kpiPdfBalanced').textContent = pdfConversions.filter((p) => p.status === 'balanced').length;
  $('#kpiPdfIssues').textContent = pdfConversions.filter((p) => p.status !== 'balanced').length;

  const fmt = (n) => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const rows = pdfConversions.map((p) => {
    const pdfBtn = el('button', { type: 'button', className: 'button small', textContent: 'View PDF' });
    pdfBtn.addEventListener('click', () => openPdfConversion(p));
    const actions = [pdfBtn];
    if (p.has_xlsx) {
      const xlBtn = el('button', { type: 'button', className: 'button small', textContent: 'Excel' });
      xlBtn.addEventListener('click', async () => {
        xlBtn.disabled = true;
        const res = await Api.downloadResume(`/api/tools/pdf-conversions/${p.id}/xlsx`, p.output_filename);
        xlBtn.disabled = false;
        if (!res.ok) toast(resumeErrorMessage(res.status), 'error');
      });
      actions.push(xlBtn);
    }
    const statusTag = el('span', { className: 'tag', textContent: p.status.toUpperCase() });
    if (p.status === 'balanced') { statusTag.style.background = '#e3f9ec'; statusTag.style.color = '#14684d'; }
    else { statusTag.style.background = '#fdeaea'; statusTag.style.color = '#a32f2b'; }
    return el('tr', {},
      el('td', {}, el('strong', { textContent: p.original_filename }), el('small', { textContent: `${Math.max(1, Math.round((p.file_size || 0) / 1024))} KB` })),
      el('td', { textContent: p.strategy }),
      el('td', { textContent: String(p.num_transactions) }),
      el('td', {}, statusTag),
      el('td', { textContent: p.status === 'failed' ? '—' : fmt(p.balance_variance) }),
      el('td', { textContent: p.date }),
      el('td', {}, el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' }, ...actions)));
  });
  $('#pdfRows').replaceChildren(...(rows.length ? rows : [el('tr', {}, el('td', { colSpan: 7, className: 'empty', textContent: 'No PDF conversions recorded yet.' }))]));
}

function openPdfConversion(p) {
  const fmt = (n) => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  $('#detailName').textContent = p.original_filename;
  $('#detailList').replaceChildren(
    ...[
      ['Status', p.status.toUpperCase()],
      ['Parser', p.strategy],
      ['Transactions', String(p.num_transactions)],
      ['Opening Bal.', fmt(p.opening_balance)],
      ['Total Debits', fmt(p.sum_debits)],
      ['Total Credits', fmt(p.sum_credits)],
      ['Closing Bal.', fmt(p.closing_balance)],
      ['Variance', fmt(p.balance_variance)],
      ['Received', p.date]
    ].flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v || '—' })])
  );
  $('#detailMessage').textContent = p.error_message || `Output file: ${p.output_filename} (Worksheet: Bank Details)`;
  $('#replyEmail').hidden = true;
  $('#replyWhatsApp').hidden = true;

  clearPreview();
  const pdfRef = `/api/tools/pdf-conversions/${p.id}/pdf`;
  const dlBtn = $('#downloadResume');
  dlBtn.hidden = false;
  dlBtn.textContent = 'Download PDF';
  dlBtn.onclick = async () => {
    dlBtn.disabled = true;
    const res = await Api.downloadResume(pdfRef, p.original_filename, activePreviewBlob);
    dlBtn.disabled = false;
    if (!res.ok) toast(resumeErrorMessage(res.status), 'error');
  };
  $('#docPreview').hidden = false;
  const dialog = $('#detail');
  dialog.classList.add('has-doc');
  loadResumePreview(pdfRef, p.original_filename);
  dialog.showModal();
  dialog.focus({ preventScroll: true });
  dialog.scrollTop = 0;
}

async function load() {
  const [data, pdfs] = await Promise.all([Api.getEnquiries(), Api.getPdfConversions()]);
  $('#loadError').hidden = data !== null;
  if (data !== null) {
    enquiries = data;
    renderOverview();
    renderTable();
  }
  if (pdfs !== null) {
    pdfConversions = pdfs;
    renderPdfTable();
  }
}

function showApp(user) {
  $('#loginView').hidden = true;
  $('#appView').hidden = false;
  $('#userEmail').textContent = user.email || '';
  load();
}

function showLogin() {
  $('#appView').hidden = true;
  $('#loginView').hidden = false;
}

$$('[data-view]').forEach((b) => b.addEventListener('click', () => showView(b.dataset.view)));
$('#search').addEventListener('input', renderTable);
$('#areaFilter').addEventListener('change', renderTable);
$('#refreshBtn').addEventListener('click', load);
$('#refreshPdfsBtn').addEventListener('click', load);
$('#retryBtn').addEventListener('click', load);
$('#closeDetail').addEventListener('click', () => $('#detail').close());
$('#detail').addEventListener('close', clearPreview);
$('#showPassword').addEventListener('change', (e) => {
  $('#loginForm').elements.password.type = e.target.checked ? 'text' : 'password';
});

$('#exportBtn').addEventListener('click', () => {
  const ok = exportToCSV('thathvamasi_enquiries',
    ['Name', 'Email', 'Phone', 'Interested in', 'Message', 'Status', 'Date'],
    filtered().map((e) => [e.name, e.email, e.mobile, e.subject, e.message, e.status, e.date]));
  if (!ok) toast('Nothing to export', 'error');
});

$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  $('#loginError').hidden = true;
  const res = await Api.login(form.elements.email.value, form.elements.password.value, form.elements.remember.checked);
  button.disabled = false;
  if (res.ok) {
    form.reset();
    showApp(res.user);
  } else {
    $('#loginError').textContent = res.error;
    $('#loginError').hidden = false;
  }
});

$('#logoutBtn').addEventListener('click', async () => {
  await Api.logout();
  enquiries = [];
  pdfConversions = [];
  showView('overview');
  showLogin();
});

$('#publishForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form));
  const res = await Api.publishInsight({
    ...data,
    author: 'Thathvamasi',
    image: '/images/web/studio.webp'
  });
  if (res.ok) {
    form.reset();
    toast('Insight published', 'ok');
  } else {
    toast('Could not publish. Please try again.', 'error');
  }
});

const user = await Api.currentUser();
if (user) showApp(user);
else showLogin();
