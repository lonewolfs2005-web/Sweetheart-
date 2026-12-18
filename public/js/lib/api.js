// Thin fetch wrapper for the optional backend. The app works fully offline;
// every caller must handle failures.
async function request(method, url, body, headers = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 60000);
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `HTTP ${res.status}`);
      err.status = res.status;
      err.code = data.code;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(t);
  }
}

export const api = {
  get: (url, headers) => request('GET', url, null, headers),
  post: (url, body, headers) => request('POST', url, body, headers),
  put: (url, body, headers) => request('PUT', url, body, headers),
  del: (url, headers) => request('DELETE', url, null, headers),
};

// Is the CommissionPrep server reachable from here? (The Android app and the
// web preview have no server yet; a static host answers with HTML, not JSON.)
let metaCache = null;
export async function serverMeta() {
  if (!metaCache) metaCache = request('GET', '/api/meta').then((m) => (m && m.version ? m : null)).catch(() => null);
  return metaCache;
}
