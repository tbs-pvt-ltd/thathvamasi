/** Client for the FastAPI backend. Failures are reported, never faked as success. */

function resolveApiBase() {
  const value = String(import.meta.env?.VITE_API_ENDPOINT || '').trim().replace(/\/+$/, '');
  if (!value) return '/api';
  return value.startsWith('http') && !value.endsWith('/api') ? `${value}/api` : value;
}

const API_BASE = resolveApiBase();
const TOKEN = 'thc_admin_token';
const USER = 'thc_admin_user';

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {};
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body && !isFormData) headers['Content-Type'] = 'application/json';
  const token = localStorage.getItem(TOKEN) || sessionStorage.getItem(TOKEN);
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined
    });
    const data = await res.json().catch(() => null);
    // A static host can answer /api with an HTML page and status 200, so require JSON.
    return { ok: res.ok && data !== null, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

export const Api = {
  submitEnquiry: (enquiry) => request('/contact/enquiry', { method: 'POST', body: enquiry }),

  submitCareerApplication: (formData) => request('/contact/career-apply', { method: 'POST', body: formData }),

  convertPdfToExcel: (formData) => request('/tools/pdf-to-excel', { method: 'POST', body: formData }),

  async fetchResumeResult(resumeRef, filename = 'resume.pdf') {
    const isExternal = resumeRef.startsWith('http');
    const path = resumeRef.startsWith('/api/') ? resumeRef.slice(4) : resumeRef;
    const url = isExternal ? resumeRef : `${API_BASE}${path}`;
    const token = localStorage.getItem(TOKEN) || sessionStorage.getItem(TOKEN);
    try {
      const res = await fetch(url, { headers: !isExternal && token ? { Authorization: `Bearer ${token}` } : {} });
      if (!res.ok) return { ok: false, status: res.status, blob: null };
      const raw = await res.blob();
      const isPdf = filename.toLowerCase().endsWith('.pdf') || resumeRef.toLowerCase().split('?')[0].endsWith('.pdf');
      const blob = (isPdf && (!raw.type || raw.type === 'application/octet-stream'))
        ? new Blob([raw], { type: 'application/pdf' })
        : raw;
      return { ok: true, status: res.status, blob };
    } catch {
      return { ok: false, status: 0, blob: null };
    }
  },

  async fetchResumeBlob(resumeRef, filename = 'resume.pdf') {
    const res = await this.fetchResumeResult(resumeRef, filename);
    return res.blob;
  },

  async downloadResume(resumeRef, filename = 'resume.pdf', cachedBlob = null) {
    if (cachedBlob) {
      const href = URL.createObjectURL(cachedBlob);
      const a = Object.assign(document.createElement('a'), { href, download: filename });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
      return { ok: true, status: 200 };
    }
    const res = await this.fetchResumeResult(resumeRef, filename);
    if (!res.blob) return { ok: false, status: res.status };
    const href = URL.createObjectURL(res.blob);
    const a = Object.assign(document.createElement('a'), { href, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    return { ok: true, status: res.status };
  },

  async getEnquiries() {
    const res = await request('/contact/enquiries', { auth: true });
    return res.ok && Array.isArray(res.data.data) ? res.data.data : null;
  },

  async getPdfConversions() {
    const res = await request('/tools/pdf-conversions', { auth: true });
    return res.ok && Array.isArray(res.data.data) ? res.data.data : null;
  },

  async getInsights() {
    const res = await request('/blogs/');
    return res.ok && Array.isArray(res.data.data) ? res.data.data : [];
  },

  publishInsight: (post) => request('/blogs/', { method: 'POST', body: post, auth: true }),

  async login(email, password, remember) {
    const res = await request('/auth/login', { method: 'POST', body: { email: email.trim().toLowerCase(), password: password.trim() } });
    if (res.ok && res.data.access_token) {
      this.clearSession();
      const store = remember ? localStorage : sessionStorage;
      store.setItem(TOKEN, res.data.access_token);
      store.setItem(USER, JSON.stringify(res.data.user || { email }));
      return { ok: true, user: res.data.user || { email } };
    }
    const error = res.status === 0 || res.status >= 500
      ? 'Unable to reach the server. Please try again shortly.'
      : (typeof res.data?.detail === 'string' ? res.data.detail : 'Invalid email or password.');
    return { ok: false, error };
  },

  async currentUser() {
    if (!(localStorage.getItem(TOKEN) || sessionStorage.getItem(TOKEN))) return null;
    const res = await request('/auth/me', { auth: true });
    if (res.ok) return res.data;
    if (res.status === 401 || res.status === 403) this.clearSession();
    return null;
  },

  async logout() {
    await request('/auth/logout', { method: 'POST', auth: true });
    this.clearSession();
  },

  clearSession() {
    for (const store of [localStorage, sessionStorage]) {
      store.removeItem(TOKEN);
      store.removeItem(USER);
    }
  }
};
