/** TableDine follow-up log (/qr): mobile notepad for client visits and who acts next. */

const $ = (sel) => document.querySelector(sel);

const base = String(import.meta.env?.VITE_API_ENDPOINT || '').trim().replace(/\/+$/, '');
const API = `${!base ? '/api' : base.startsWith('http') && !base.endsWith('/api') ? `${base}/api` : base}/tabledine`;
const TOKEN_KEY = 'thc_qr_token';
const ACTIONS = { follow_up: 'Follow up', schedule_meeting: 'Schedule meeting', technical_team: 'Technical team' };
const TYPES = { theatre: 'Theatre', pub_bar: 'Pub / Bar', canteen: 'Canteen', food_court: 'Food court', restaurant: 'Restaurant' };
const ROLES = { owner: 'Owner', manager: 'Manager', staff: 'Staff', other: 'Other' };

let me = null;
let team = [];
let logs = [];
let tab = ''; // picked on sign-in: the most urgent list that has clients
let openId = null;

/** Builds an element; all server text goes in as text nodes. */
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};

// Remembered sign-ins live in localStorage; others end when the browser closes.
const token = () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
function saveToken(value, remember) {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  if (value) (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, value);
}

async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token()) headers.Authorization = `Bearer ${token()}`;
  try {
    const res = await fetch(`${API}${path}`, { method, headers, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => null);
    if (res.status === 401 && path !== '/login') { signOut(); }
    return { ok: res.ok && data !== null, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

function errorText(res, fallback) {
  if (res.status === 0) return 'No internet right now. Please check and try again.';
  const d = res.data?.detail;
  if (typeof d === 'string') return d;
  if (Array.isArray(d) && d[0]?.msg) return d[0].msg.replace(/^Value error, /, '');
  return fallback;
}

// ---- dates (local time, so "today" matches the phone)
const pad = (n) => String(n).padStart(2, '0');
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => toISO(new Date());
const fmt = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};
const daysAway = (iso) => Math.round((new Date(`${iso}T00:00`) - new Date(`${today()}T00:00`)) / 864e5);

/** Short date for the list: "4 days late", "Today", "Tomorrow", "18 Dec". */
function whenText(l) {
  if (l.status === 'converted') return l.setup_date ? `Setup ${fmt(l.setup_date).replace(` ${new Date().getFullYear()}`, '')}` : 'No setup date';
  if (!l.next_followup_date) return '';
  const n = daysAway(l.next_followup_date);
  if (n < 0) return n === -1 ? '1 day late' : `${-n} days late`;
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  return fmt(l.next_followup_date).replace(` ${new Date().getFullYear()}`, '');
}

const ICONS = {
  theatre: 'M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2ZM14 5v2M14 11v2M14 17v2',
  pub_bar: 'M5 7h12v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2ZM17 10h1.5a2.5 2.5 0 0 1 2.5 2.5v2a2.5 2.5 0 0 1-2.5 2.5H17M9 11v6M13 11v6M5 7a2.5 2.5 0 0 1 2.5-4A4 4 0 0 1 14 3a2.3 2.3 0 0 1 3 4',
  canteen: 'M4 9h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4ZM17 10h1a3 3 0 0 1 0 6h-1M8 3v3M12 3v3',
  food_court: 'M4 4h16l1 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM5 12v8h14v-8M10 20v-5h4v5',
  restaurant: 'M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 14V3a5 5 0 0 0-4 5v6ZM19 14v7',
  none: 'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'
};
function icon(type) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.append(document.createElementNS(ns, 'path'));
  svg.firstChild.setAttribute('d', ICONS[type] || ICONS.none);
  return svg;
}

/** Splits stored notes into entries. Updates are appended as "[date · name] text". */
function entries(l) {
  const out = [];
  for (const part of (l.notes || '').split(/\n\n(?=\[\d{2} \w{3} \d{4} · )/)) {
    const m = part.trim().match(/^\[(\d{2} \w{3} \d{4}) · ([^\]]+)\] ([\s\S]*)$/);
    if (m) out.push({ date: m[1].replace(/^0/, ''), by: m[2], text: m[3] });
    else if (part.trim()) out.push({ date: fmt(l.log_date), by: l.created_by_name, text: part.trim() });
  }
  return out;
}

// ---- small helpers
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return toISO(d); };
document.querySelectorAll('.dates').forEach((box) => {
  for (const [label, days] of [['Tomorrow', 1], ['3 days', 3], ['1 week', 7], ['No date', null]]) {
    box.append(el('button', { type: 'button', textContent: label, onclick: () => { $(box.dataset.for).value = days ? addDays(days) : ''; } }));
  }
});

// ---- dropdowns: the <select> holds the value, this draws it inside the form
let closePick = () => {};
const syncPicks = () => document.querySelectorAll('.field select').forEach((s) => s.draw());

document.querySelectorAll('.field select').forEach((select, i) => {
  const label = select.parentElement.querySelector('span');
  label.id = `pickLabel${i}`;
  const btn = el('button', { type: 'button', className: 'pick', id: `pick${i}` });
  const list = el('ul', { className: 'options', id: `pickList${i}`, hidden: true });
  btn.setAttribute('role', 'combobox');
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-controls', list.id);
  btn.setAttribute('aria-labelledby', `${label.id} ${btn.id}`);
  btn.setAttribute('aria-expanded', 'false');
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-labelledby', label.id);
  select.after(btn, list);
  let active = 0;

  select.draw = () => {
    btn.textContent = select.selectedOptions[0]?.textContent || 'Choose';
    btn.classList.toggle('blank', !select.value);
  };
  const close = () => {
    list.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    btn.removeAttribute('aria-activedescendant');
    closePick = () => {};
  };
  const mark = (n) => {
    active = Math.max(0, Math.min(n, list.children.length - 1));
    [...list.children].forEach((li, k) => li.classList.toggle('active', k === active));
    list.children[active].scrollIntoView({ block: 'nearest' });
    btn.setAttribute('aria-activedescendant', list.children[active].id);
  };
  const choose = (n) => { select.selectedIndex = n; select.draw(); close(); btn.focus(); select.dispatchEvent(new Event('change')); };
  /** Fits the list below the sheet's title, on whichever side has more room. */
  const place = () => {
    const sheet = select.closest('.sheet');
    const room = () => {
      const r = btn.getBoundingClientRect();
      const floor = sheet ? sheet.getBoundingClientRect().bottom : $('.dock').getBoundingClientRect().top;
      const ceiling = sheet ? sheet.querySelector('header').getBoundingClientRect().bottom : 0;
      return { below: floor - r.bottom - 10, above: r.top - ceiling - 10 };
    };
    list.style.maxHeight = '';
    const full = list.offsetHeight;
    let { below, above } = room();
    if (Math.max(below, above) < Math.min(full, 240)) {
      (sheet || document.scrollingElement).scrollTop += above; // short screen: move the field up to make room
      ({ below, above } = room());
    }
    const up = below < full && above > below;
    list.classList.toggle('up', up);
    list.style.maxHeight = `${Math.max(96, Math.min(full, up ? above : below))}px`;
  };
  // The keyboard closing (or the phone turning) changes the space available.
  window.addEventListener('resize', () => { if (!list.hidden) place(); });
  const open = () => {
    closePick();
    list.replaceChildren(...[...select.options].map((o, k) => {
      const li = el('li', { id: `${list.id}-${k}`, textContent: o.textContent, onclick: () => choose(k) });
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(k === select.selectedIndex));
      return li;
    }));
    list.hidden = false;
    place();
    btn.setAttribute('aria-expanded', 'true');
    closePick = close;
    mark(select.selectedIndex);
  };
  btn.addEventListener('click', () => (list.hidden ? open() : close()));
  btn.addEventListener('keydown', (e) => {
    if (list.hidden) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); mark(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); mark(active - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') close();
  });
});
document.addEventListener('click', (e) => { if (!e.target.closest('.field')) closePick(); });

// ---- views
function show(view) {
  $('#loginView').hidden = view !== 'login';
  $('#appView').hidden = view !== 'app';
}

function signOut() {
  saveToken(null);
  me = null;
  logs = [];
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  show('login');
}

function matches(l, q) {
  return !q || [l.client_name, TYPES[l.client_type], l.address, l.phone, l.notes, l.assigned_to_name, l.created_by_name].some((v) => (v || '').toLowerCase().includes(q));
}

const TABS = ['overdue', 'today', 'upcoming', 'nodate', 'converted'];
function statusOf(l) {
  if (l.status === 'converted') return 'converted';
  if (!l.next_followup_date) return 'nodate';
  const n = daysAway(l.next_followup_date);
  return n < 0 ? 'overdue' : n === 0 ? 'today' : 'upcoming';
}

const EMPTY = {
  overdue: 'Nothing overdue. Nice work.',
  today: 'No follow-ups due today.',
  upcoming: 'No follow-ups planned after today.',
  nodate: 'Every client has a follow-up date.',
  converted: 'Clients you mark as converted will show here.'
};

// Earliest follow-up first, then by outlet type (in dropdown order), then by name.
const typeRank = (l) => { const i = Object.keys(TYPES).indexOf(l.client_type); return i < 0 ? 99 : i; };
const dueOn = (l) => (l.status === 'converted' ? l.setup_date : l.next_followup_date) || '9999';
const byDateTypeName = (a, b) => dueOn(a).localeCompare(dueOn(b))
  || typeRank(a) - typeRank(b) || a.client_name.localeCompare(b.client_name);

function render() {
  const q = $('#search').value.trim().toLowerCase();
  const type = $('#typeFilter').value;
  const owner = $('#ownerFilter').value;
  const pool = logs.filter((l) => (!type || (l.client_type || 'none') === type)
    && (!owner || (l.assigned_to_email || 'none') === owner) && matches(l, q));
  const active = (type ? 1 : 0) + (owner ? 1 : 0);
  $('#filterBtn').textContent = active ? `Filter (${active})` : 'Filter';
  $('#filterBtn').classList.toggle('on', active > 0);
  if (!tab) tab = TABS.find((t) => pool.some((l) => statusOf(l) === t)) || 'today';
  document.querySelectorAll('#tabs button').forEach((b) => {
    b.querySelector('b').textContent = pool.filter((l) => statusOf(l) === b.dataset.tab).length;
    b.setAttribute('aria-pressed', String(!q && b.dataset.tab === tab)); // a search looks through every tab
  });
  const shown = pool.filter((l) => q || statusOf(l) === tab).sort(byDateTypeName);
  $('#list').replaceChildren(...(shown.length ? shown.map(row)
    : [el('li', { className: 'empty', textContent: q ? 'No client matches that search.' : type || owner ? 'No clients match these filters.' : EMPTY[tab] })]));
}

function row(l) {
  const last = entries(l).at(-1);
  const open = el('button', { type: 'button', className: 'open', onclick: () => openDetail(l.id) },
    el('span', { className: 'icon' }, icon(l.client_type)),
    el('span', { className: 'who' },
      el('span', { className: 'name', textContent: l.client_name }),
      el('span', { className: 'place', textContent: [TYPES[l.client_type] || 'Type not set', l.address].filter(Boolean).join(', ') })),
    el('span', { className: 'when', textContent: whenText(l) }));
  if (last) open.append(el('span', { className: 'note', textContent: last.text }));
  open.append(el('span', { className: 'next' },
    el('span', { textContent: ACTIONS[l.next_action] || l.next_action }),
    el('span', { textContent: l.assigned_to_name || 'Unassigned' })));
  const item = el('li', { className: `item ${statusOf(l)}` }, open);
  if (l.phone) item.append(el('a', { className: 'call', href: telHref(l.phone), textContent: 'Call', ariaLabel: `Call ${l.client_name}` }));
  return item;
}

const telHref = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`;

// ---- data
async function loadLogs() {
  const res = await api('/logs');
  $('#loadError').hidden = res.ok;
  if (res.ok) { logs = res.data.data; render(); }
}

function fillAssign(select, selected) {
  select.replaceChildren(el('option', { value: '', textContent: 'Unassigned' }),
    ...team.map((m) => el('option', { value: m.email, textContent: m.full_name })));
  select.value = selected && team.some((m) => m.email.toLowerCase() === selected.toLowerCase()) ? team.find((m) => m.email.toLowerCase() === selected.toLowerCase()).email : '';
}

async function enter() {
  const [meRes, teamRes] = await Promise.all([api('/me'), api('/team')]);
  if (!meRes.ok) {
    if (meRes.status === 401) return; // api() has already signed out
    // Server or network trouble: stay signed in and keep trying.
    $('#offline').hidden = false;
    setTimeout(enter, 4000);
    return;
  }
  $('#offline').hidden = true;
  me = meRes.data;
  if (me.access_token) saveToken(me.access_token, true);
  team = teamRes.ok ? teamRes.data.data : [];
  $('#meName').textContent = me.full_name;
  $('#teamBtn').hidden = me.role !== 'admin';
  tab = '';
  $('#search').value = '';
  $('#typeFilter').value = '';
  $('#ownerFilter').replaceChildren(el('option', { value: '', textContent: 'Everyone' }),
    ...team.map((m) => el('option', { value: m.email, textContent: m.email === me.email ? 'My clients' : m.full_name })),
    el('option', { value: 'none', textContent: 'Unassigned' }));
  syncPicks();
  show('app');
  await loadLogs();
}

// ---- one line of encouragement, a new one each day
const SLOGANS = [
  'New week, new tables to win.',
  'One good visit can start it all.',
  'Today’s follow-up is tomorrow’s customer.',
  'Be the one who calls back.',
  'Keep going. The next yes is close.',
  'Finish the week with one more yes.',
  'Every big client began with a hello.'
];
$('#slogan').textContent = SLOGANS[new Date().getDay()];

// ---- sign in
$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const btn = e.submitter;
  btn.disabled = true;
  const res = await api('/login', { method: 'POST', body: { username: f.get('username'), password: f.get('password'), remember: f.has('remember') } });
  btn.disabled = false;
  const err = $('#loginError');
  if (!res.ok) { err.textContent = errorText(res, 'Could not sign in. Please try again.'); err.hidden = false; return; }
  err.hidden = true;
  saveToken(res.data.access_token, f.has('remember'));
  e.target.reset();
  await enter();
});
$('#showPassword').addEventListener('click', (e) => {
  const input = $('#loginForm').password;
  const reveal = input.type === 'password';
  input.type = reveal ? 'text' : 'password';
  e.currentTarget.textContent = reveal ? 'Hide' : 'Show';
  e.currentTarget.setAttribute('aria-pressed', String(reveal));
});
document.addEventListener('click', (e) => {
  const menu = $('#account');
  if (menu.open && (!menu.contains(e.target) || e.target.closest('.menu'))) menu.open = false;
});
$('#logoutBtn').addEventListener('click', signOut);
$('#retryBtn').addEventListener('click', loadLogs);

// ---- list controls
$('#search').addEventListener('input', render);
$('#typeFilter').addEventListener('change', render);
$('#tabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  tab = b.dataset.tab;
  $('#search').value = '';
  render();
  if (window.scrollY > $('.top').offsetHeight) window.scrollTo(0, $('.top').offsetHeight);
});
$('#ownerFilter').addEventListener('change', render);
$('#filterBtn').addEventListener('click', (e) => {
  const box = $('#filters');
  box.hidden = !box.hidden;
  e.currentTarget.setAttribute('aria-expanded', String(!box.hidden));
});
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

// ---- team logins (administrator only)
$('#teamBtn').addEventListener('click', () => {
  $('#teamForm').reset();
  $('#teamError').hidden = true;
  $('#teamOk').hidden = true;
  $('#teamSheet').showModal();
});

$('#teamForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const err = $('#teamError');
  e.submitter.disabled = true;
  const res = await api('/users', { method: 'POST', body: { full_name: f.get('full_name').trim(), username: f.get('username').trim(), password: f.get('password') } });
  e.submitter.disabled = false;
  if (!res.ok) { err.textContent = errorText(res, 'Could not create the login.'); err.hidden = false; return; }
  err.hidden = true;
  const ok = $('#teamOk');
  ok.textContent = `Created. ${res.data.full_name} signs in with username "${res.data.username}".`;
  ok.hidden = false;
  e.target.reset();
  const t = await api('/team');
  if (t.ok) team = t.data.data;
});

// ---- Enter saves from the note boxes (Shift+Enter on a computer still adds a line).
// beforeinput is used because some phone keyboards do not report the Enter key itself.
document.querySelectorAll('.sheet textarea').forEach((box) => {
  let shift = false;
  box.addEventListener('keydown', (e) => { shift = e.shiftKey; });
  box.addEventListener('beforeinput', (e) => {
    if (shift || (e.inputType !== 'insertLineBreak' && e.inputType !== 'insertParagraph')) return;
    e.preventDefault();
    const save = box.form.querySelector('[type=submit]');
    if (!save.disabled) box.form.requestSubmit(save);
  });
});

document.querySelectorAll('.sheet form').forEach((form) => form.addEventListener('input', () => { form.querySelector('.alert').hidden = true; }));

// Keep the field being typed in visible when the phone keyboard opens.
window.addEventListener('resize', () => {
  const field = document.activeElement;
  if (field?.matches('.sheet input, .sheet textarea')) field.closest('label').scrollIntoView({ block: 'center' });
});

// ---- add log
$('#addBtn').addEventListener('click', () => {
  const f = $('#addForm');
  f.reset();
  f.log_date.value = today();
  fillAssign($('#assignSelect'), me.email);
  $('#addError').hidden = true;
  syncPicks();
  $('#addSheet').showModal();
  f.client_name.focus();
});

$('#addForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = {
    client_name: f.get('client_name').trim(),
    client_type: f.get('client_type') || null,
    address: f.get('address').trim() || null,
    contact_role: f.get('contact_role') || null,
    phone: f.get('phone').trim() || null,
    notes: f.get('notes').trim(),
    log_date: f.get('log_date') || null,
    next_followup_date: f.get('next_followup_date') || null,
    next_action: f.get('next_action'),
    assigned_to_email: f.get('assigned_to_email') || null
  };
  const err = $('#addError');
  if (body.client_name.length < 2 || body.notes.length < 2) { err.textContent = 'Add the client name and what they said.'; err.hidden = false; (body.client_name.length < 2 ? e.target.client_name : e.target.notes).focus(); return; }
  e.submitter.disabled = true;
  const res = await api('/logs', { method: 'POST', body });
  e.submitter.disabled = false;
  if (!res.ok) { err.textContent = errorText(res, 'Could not save the log.'); err.hidden = false; return; }
  $('#addSheet').close();
  toast('Log saved');
  logs.unshift(res.data);
  await loadLogs();
});

// ---- detail / update
const DETAILS = ['client_name', 'client_type', 'phone', 'contact_role', 'address'];

function openDetail(id) {
  const l = logs.find((x) => x.id === id);
  if (!l) return;
  openId = id;
  $('#dName').textContent = l.client_name;
  $('#dSummary').textContent = [l.contact_role && `Met ${ROLES[l.contact_role].toLowerCase()}`, l.phone, TYPES[l.client_type], l.address].filter(Boolean).join(', ');
  const digits = (l.phone || '').replace(/\D/g, '');
  $('#dContact').replaceChildren(...(digits.length < 8 ? [] : [
    el('a', { href: telHref(l.phone), textContent: 'Call' }),
    el('a', { href: `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`, target: '_blank', rel: 'noopener', textContent: 'WhatsApp' })
  ]));
  const history = entries(l);
  if (!history.length) history.push({ date: fmt(l.log_date), by: l.created_by_name, text: 'Added without a note.' });
  $('#dHistory').replaceChildren(...history.reverse().map((h) => el('li', {}, el('p', { textContent: h.text }), el('small', { textContent: `${h.by}, ${h.date}` }))));

  const f = $('#updateForm');
  f.reset();
  const converted = l.status === 'converted';
  $('#dateLabel').textContent = converted ? 'Setup date' : 'Next follow-up';
  f.next_followup_date.value = (converted ? l.setup_date : l.next_followup_date) || '';
  f.next_action.value = l.next_action;
  fillAssign($('#dAssign'), l.assigned_to_email);
  $('#convertBtn').textContent = converted ? 'Not converted' : 'Mark converted';
  $('#dError').hidden = true;
  $('#editBox').open = false;
  for (const k of DETAILS) f[k].value = l[k] || '';
  syncPicks();
  $('#detailSheet').showModal();
  $('#detailSheet').scrollTop = 0;
}

async function patch(body, button, sheet = $('#detailSheet'), err = $('#dError')) {
  button.disabled = true;
  const res = await api(`/logs/${openId}`, { method: 'PATCH', body });
  button.disabled = false;
  if (!res.ok) { err.textContent = errorText(res, 'Could not save changes.'); err.hidden = false; return false; }
  sheet.close();
  toast(body.status === 'converted' ? 'Marked as converted' : body.status === 'open' ? 'Moved back to follow-ups' : 'Changes saved');
  await loadLogs();
  return true;
}

$('#updateForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.client_name.value.trim().length < 2) {
    $('#editBox').open = true;
    $('#dError').textContent = 'Enter the client name.';
    $('#dError').hidden = false;
    f.client_name.focus();
    return;
  }
  const body = { ...Object.fromEntries(DETAILS.map((k) => [k, f[k].value.trim() || null])), next_action: f.next_action.value, add_note: f.add_note.value.trim() || null };
  const converted = logs.find((x) => x.id === openId).status === 'converted';
  const day = f.next_followup_date.value;
  if (day) body[converted ? 'setup_date' : 'next_followup_date'] = day;
  else body[converted ? 'clear_setup_date' : 'clear_followup_date'] = true;
  if (f.assigned_to_email.value) body.assigned_to_email = f.assigned_to_email.value;
  else body.unassign = true;
  patch(body, e.submitter);
});

// ---- converting a client: record the setup work, its date and who does it
$('#convertBtn').addEventListener('click', (e) => {
  const l = logs.find((x) => x.id === openId);
  if (l.status === 'converted') {
    patch({ status: 'open', clear_setup_date: true }, e.currentTarget);
    return;
  }
  const f = $('#convertForm');
  f.reset();
  f.work.value = $('#updateForm').add_note.value; // keep anything already typed
  fillAssign($('#convertAssign'), l.assigned_to_email);
  $('#convertTitle').textContent = `${l.client_name} converted`;
  $('#cError').hidden = true;
  syncPicks();
  $('#detailSheet').close();
  $('#convertSheet').showModal();
  f.work.focus();
});

$('#convertForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const work = f.work.value.trim();
  if (work.length < 2) {
    $('#cError').textContent = 'Write what needs to be done for the setup.';
    $('#cError').hidden = false;
    f.work.focus();
    return;
  }
  const body = { status: 'converted', add_note: `Converted. ${work}`, next_action: 'technical_team' };
  if (f.setup_date.value) body.setup_date = f.setup_date.value;
  if (f.assigned_to_email.value) body.assigned_to_email = f.assigned_to_email.value;
  else body.unassign = true;
  patch(body, e.submitter, $('#convertSheet'), $('#cError'));
});

// ---- start
if (token()) enter(); else show('login');
