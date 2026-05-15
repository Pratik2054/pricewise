import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pw_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Products
export async function searchProducts(query) {
  const { data } = await api.get('/products/search', { params: { q: query } });
  return data;
}

export async function getPopularSearches() {
  const { data } = await api.get('/products/popular');
  return data;
}

export async function checkHealth() {
  const { data } = await api.get('/health');
  return data;
}

// Price alerts
export async function createPriceAlert(payload) {
  const { data } = await api.post('/alerts', payload);
  return data;
}

export async function getAlertsByEmail(email) {
  const { data } = await api.get(`/alerts/email/${encodeURIComponent(email)}`);
  return data;
}

export async function deleteAlert(id, email) {
  const { data } = await api.delete(`/alerts/${id}`, { data: { email } });
  return data;
}

export async function getPriceHistory(productId, store) {
  const { data } = await api.get(`/alerts/history/${productId}`, {
    params: store ? { store } : {},
  });
  return data;
}

// Flights
export async function searchFlights(params) {
  const { data } = await api.get('/flights/search', { params, timeout: 30000 });
  return data;
}

// Buses
export async function searchBuses(params) {
  const { data } = await api.get('/buses/search', { params });
  return data;
}

// Trains
export async function searchTrains(params) {
  const { data } = await api.get('/trains/search', { params });
  return data;
}

// Reviews
export function makeProductKey(name) {
  return (name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 150);
}

export async function getReviews(productKey) {
  const { data } = await api.get(`/reviews/${encodeURIComponent(productKey)}`);
  return data;
}

export async function addReview(payload) {
  const { data } = await api.post('/reviews', payload);
  return data;
}

// Auth
export async function signup(name, email, password) {
  const { data } = await api.post('/auth/signup', { name, email, password });
  return data;
}
export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

// Hotels
export async function searchHotels(params) {
  const { data } = await api.get('/hotels/search', { params });
  return data;
}

// Cabs
export async function searchCabs(params) {
  const { data } = await api.get('/cabs/search', { params });
  return data;
}

// Profile
export async function getProfile() {
  const { data } = await api.get('/profile');
  return data;
}
export async function updateName(name) {
  const { data } = await api.put('/profile/name', { name });
  return data;
}
export async function updatePassword(currentPassword, newPassword) {
  const { data } = await api.put('/profile/password', { currentPassword, newPassword });
  return data;
}

// OTP auth
export async function sendOtp(email) {
  const { data } = await api.post('/auth/otp/send', { email });
  return data;
}
export async function verifyOtp(email, code) {
  const { data } = await api.post('/auth/otp/verify', { email, code });
  return data;
}

// AI
export async function aiChat(message, context) {
  const { data } = await api.post('/ai/chat', { message, context });
  return data;
}

// Search history
export async function getHistory() {
  const { data } = await api.get('/history');
  return data;
}
export async function saveHistory(type, query) {
  const { data } = await api.post('/history', { type, query });
  return data;
}
export async function deleteHistoryItem(id) {
  const { data } = await api.delete(`/history/${id}`);
  return data;
}
export async function clearHistory() {
  const { data } = await api.delete('/history');
  return data;
}

// Wishlist
export async function getWishlist() {
  const { data } = await api.get('/wishlist');
  return data;
}
export async function addToWishlist(type, item_key, item_data) {
  const { data } = await api.post('/wishlist', { type, item_key, item_data });
  return data;
}
export async function removeFromWishlist(item_key) {
  const { data } = await api.delete(`/wishlist/${encodeURIComponent(item_key)}`);
  return data;
}
