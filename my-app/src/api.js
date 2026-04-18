const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

export const api = {
  getDemands: (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    const qs = params.toString();
    return req(`/demands${qs ? '?' + qs : ''}`);
  },
  getDemand: (id) => req(`/demands/${id}`),
  createDemand: (body) => req('/demands', { method: 'POST', body: JSON.stringify(body) }),
  updateDemand: (id, body) => req(`/demands/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteDemand: (id) => req(`/demands/${id}`, { method: 'DELETE' }),
  getSummary: () => req('/analytics/summary'),
};