const API_BASE = '/api';

export function getStoredToken() {
  return localStorage.getItem('labpulse_token') || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('labpulse_token', token);
  } else {
    localStorage.removeItem('labpulse_token');
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export const authApi = {
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  demoLogin: (role) =>
    request('/auth/demo', { method: 'POST', body: JSON.stringify({ role }) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
};

export const departmentsApi = {
  list: () => request('/departments'),
  create: (payload) =>
    request('/departments', { method: 'POST', body: JSON.stringify(payload) }),
};

export const equipmentApi = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'All') {
      query.set('category', params.category);
    }
    if (params.department && params.department !== 'All') {
      query.set('department', params.department);
    }
    if (params.status && params.status !== 'All') {
      query.set('status', params.status);
    }
    if (params.search) {
      query.set('search', params.search);
    }
    const qs = query.toString();
    return request(`/equipment${qs ? `?${qs}` : ''}`);
  },
  create: (payload) =>
    request('/equipment', { method: 'POST', body: JSON.stringify(payload) }),
  updateStatus: (id, payload) =>
    request(`/equipment/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  remove: (id) => request(`/equipment/${id}`, { method: 'DELETE' }),
};

export const bookingApi = {
  list: () => request('/bookings'),
  create: (payload) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  updateStatus: (id, status) =>
    request(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  remove: (id) => request(`/bookings/${id}`, { method: 'DELETE' }),
};

export const damageApi = {
  list: () => request('/damage-logs'),
  create: (payload) =>
    request('/damage-logs', { method: 'POST', body: JSON.stringify(payload) }),
  updateStatus: (id, actionStatus) =>
    request(`/damage-logs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ actionStatus }),
    }),
};

export const usersApi = {
  list: () => request('/users'),
  remove: (id) => request(`/users/${id}`, { method: 'DELETE' }),
};
