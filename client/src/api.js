const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');
const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

export function mediaUrl(value) {
  return value?.startsWith('/uploads/') ? `${API_ORIGIN}${value}` : value;
}

export async function api(path, options = {}) {
  const token = localStorage.getItem('blogify-token');
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return data;
}

