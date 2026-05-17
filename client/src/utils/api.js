const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(endpoint, options = {}) {
  const token = getToken();

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  // Handle file downloads
  if (response.headers.get('Content-Type')?.includes('octet-stream')) {
    return response.blob();
  }

  return response.json();
}

export const api = {
  get: (endpoint) => request(endpoint),
  post: (endpoint, data) => request(endpoint, { method: 'POST', body: JSON.stringify(data) }),
  put: (endpoint, data) => request(endpoint, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' }),

  // File upload
  upload: async (endpoint, file) => {
    const token = getToken();
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || 'Upload failed');
    }

    return response.json();
  },
};

// Auth API
export const auth = {
  checkSetup: () => api.get('/auth/setup-required'),
  setup: (data) => api.post('/auth/setup', data),
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// QSO API
export const qso = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/qso${query ? `?${query}` : ''}`);
  },
  get: (id) => api.get(`/qso/${id}`),
  create: (data) => api.post('/qso', data),
  update: (id, data) => api.put(`/qso/${id}`, data),
  delete: (id) => api.delete(`/qso/${id}`),
  checkDuplicate: (data) => api.post('/qso/check-duplicate', data),
};

// Stats API
export const stats = {
  overview: () => api.get('/stats/overview'),
  byBand: () => api.get('/stats/by-band'),
  byMode: () => api.get('/stats/by-mode'),
  byDate: (days = 30) => api.get(`/stats/by-date?days=${days}`),
  byHour: () => api.get('/stats/by-hour'),
  countries: () => api.get('/stats/countries'),
  dxcc: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/stats/dxcc${query ? `?${query}` : ''}`);
  },
  was: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/stats/was${query ? `?${query}` : ''}`);
  },
  grids: () => api.get('/stats/grids'),
};

// ADIF API
export const adif = {
  import: (file) => api.upload('/adif/import', file),
  export: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const blob = await api.get(`/adif/export${query ? `?${query}` : ''}`);

    // Trigger download
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hamlog-export-${new Date().toISOString().split('T')[0]}.adi`;
    a.click();
    URL.revokeObjectURL(url);
  },
};

// Settings API
export const settings = {
  getAll: () => api.get('/settings'),
  get: (key) => api.get(`/settings/${key}`),
  set: (key, value) => api.put(`/settings/${key}`, { value }),
  delete: (key) => api.delete(`/settings/${key}`),
  bulkUpdate: (settings) => api.post('/settings/bulk', { settings }),
};

// Admin API
export const admin = {
  listInvites: () => api.get('/admin/invites'),
  createInvite: (expiresInDays) => api.post('/admin/invites', { expiresInDays }),
  deleteInvite: (id) => api.delete(`/admin/invites/${id}`),
  listUsers: () => api.get('/admin/users'),
};
