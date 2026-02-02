// API service for making requests to the backend
const API_BASE = 'http://localhost:5000/api';

export const getToken = () => {
  return localStorage.getItem('token');
};

export const setToken = (token) => {
  localStorage.setItem('token', token);
};

export const removeToken = () => {
  localStorage.removeItem('token');
};

// Generic API call function
export const apiCall = async (endpoint, options = {}) => {
  const token = getToken();
  
  const headers = {
    ...options.headers,
  };

  // Add token to headers if it's not a form data request
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    throw error;
  }
};

// Auth API calls
export const authAPI = {
  register: (name, email, password, confirmPassword) =>
    apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, confirmPassword }),
    }),

  login: (email, password) =>
    apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getProfile: () =>
    apiCall('/auth/profile', {
      method: 'GET',
    }),
};

// Blog API calls
export const blogAPI = {
  getAll: (category = '', status = '') => {
    let url = '/blogs';
    const params = new URLSearchParams();
    if (category && category !== 'All') params.append('category', category);
    if (status) params.append('status', status);
    if (params.toString()) url += `?${params.toString()}`;
    return apiCall(url, { method: 'GET' });
  },

  getById: (id) =>
    apiCall(`/blogs/${id}`, { method: 'GET' }),

  create: (formData) =>
    apiCall('/blogs', {
      method: 'POST',
      body: formData,
    }),

  update: (id, data) =>
    apiCall(`/blogs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id) =>
    apiCall(`/blogs/${id}`, {
      method: 'DELETE',
    }),

  publish: (id) =>
    apiCall(`/blogs/${id}/publish`, {
      method: 'PATCH',
    }),

  unpublish: (id) =>
    apiCall(`/blogs/${id}/unpublish`, {
      method: 'PATCH',
    }),
};

// Comment API calls
export const commentAPI = {
  create: (data) =>
    apiCall(`/comments/${data.blog}`, {
      method: 'POST',
      body: JSON.stringify({
        text: data.text,
        author: data.author,
        email: data.email
      }),
    }),

  getByBlog: (blogId, approved = null) => {
    let url = `/comments/blog/${blogId}`;
    if (approved !== null) {
      url += `?approved=${approved}`;
    }
    return apiCall(url, { method: 'GET' });
  },

  getAll: (approved = null) => {
    let url = '/comments';
    if (approved !== null) {
      url += `?approved=${approved}`;
    }
    return apiCall(url, { method: 'GET' });
  },

  approve: (id) =>
    apiCall(`/comments/${id}/approve`, {
      method: 'PATCH',
    }),

  unapprove: (id) =>
    apiCall(`/comments/${id}/unapprove`, {
      method: 'PATCH',
    }),

  delete: (id) =>
    apiCall(`/comments/${id}`, {
      method: 'DELETE',
    }),
};

// Dashboard API calls
export const dashboardAPI = {
  getStats: () =>
    apiCall('/dashboard/stats', { method: 'GET' }),

  getDrafts: () =>
    apiCall('/dashboard/drafts', { method: 'GET' }),

  getPublished: () =>
    apiCall('/dashboard/published', { method: 'GET' }),
};
