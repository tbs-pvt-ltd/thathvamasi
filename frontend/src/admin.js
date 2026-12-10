/** Admin console: sign-in, enquiry inbox and insight publishing. */
import { Api } from './lib/api.js';
import { toast } from './lib/toast.js';
import { exportToCSV } from './lib/csvExporter.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

let enquiries = [];

/** Builds an element. Visitor-supplied strings only ever become text nodes. */
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

const areaOf = (e) => (e.subject || 'Other').split(':')[0].trim();

function showView(name) {
  $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== name; });
  $$('[data-view]').forEach((b) => {
    if (b.dataset.view === name) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
}

function openDetail(e) {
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

  const resumeMatch = String(e.message || '').match(/^Resume Download:\s*(\S+)/m);
  const fileMatch = String(e.message || '').match(/^Resume File:\s*(.+)$/m);
  const dlBtn = $('#downloadResume');
  if (resumeMatch) {
    dlBtn.hidden = false;
    dlBtn.onclick = async () => {
      dlBtn.disabled = true;
      const ok = await Api.downloadResume(resumeMatch[1], (fileMatch?.[1] || 'resume.pdf').trim());
      dlBtn.disabled = false;
      if (!ok) toast('Could not download resume', 'error');
    };
  } else {
    dlBtn.hidden = true;
    dlBtn.onclick = null;
  }

  $('#detail').showModal();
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

async function load() {
  const data = await Api.getEnquiries();
  $('#loadError').hidden = data !== null;
  if (data === null) return;
  enquiries = data;
  renderOverview();
  renderTable();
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
$('#retryBtn').addEventListener('click', load);
$('#closeDetail').addEventListener('click', () => $('#detail').close());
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
