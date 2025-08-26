// src/api/authService.js
import api from './axios';

export async function login(email, password) {
  const res = await api.post('/api/auth/login', { email, password });
  return res.data; // { email, roles }
}

export async function logout() {
  // call API logout (server will invalidate session and remove cookie)
  await api.post('/api/auth/logout');
}

export async function checkAuth() {
  // returns Authentication info or throws 401
  const res = await api.get('/api/auth/check');
  return res.data;
}
