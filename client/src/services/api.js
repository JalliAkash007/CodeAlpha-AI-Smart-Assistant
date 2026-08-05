const BASE_URL = '/api';

/**
 * Utility to make HTTP requests with automatic Authorization token inject.
 * @param {string} endpoint - API route (e.g. '/auth/login')
 * @param {object} options - Fetch options (method, headers, body)
 */
const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    // If token has expired or is invalid, trigger logout
    if (response.status === 401 && endpoint !== '/auth/login') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth-logout'));
    }
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

export const api = {
  auth: {
    register: (userData) => request('/auth/register', { method: 'POST', body: userData }),
    login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
    getProfile: () => request('/auth/profile', { method: 'GET' }),
    updateProfile: (profileData) => request('/auth/profile', { method: 'PUT', body: profileData }),
    changePassword: (passwordData) => request('/auth/change-password', { method: 'PUT', body: passwordData }),
  },
  chat: {
    getHistory: () => request('/chat/history', { method: 'GET' }),
    getChat: (id) => request(`/chat/${id}`, { method: 'GET' }),
    sendMessage: (message, chatId = null) => request('/chat', { method: 'POST', body: { message, chatId } }),
    renameChat: (id, title) => request(`/chat/${id}`, { method: 'PUT', body: { title } }),
    deleteChat: (id) => request(`/chat/${id}`, { method: 'DELETE' }),
    clearHistory: () => request('/chat/history', { method: 'DELETE' }),
    getDashboard: () => request('/chat/dashboard', { method: 'GET' }),
  },
};
