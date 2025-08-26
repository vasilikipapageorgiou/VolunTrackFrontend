// src/api/volunteerService.js
import api from './axios';

export async function createProfile(payload) {
  const res = await api.post('/api/volunteer/profile', payload);
  return res.data;
}

export async function getMyProfile() {
  const res = await api.get('/api/volunteer/profile');
  return res.data;
}

export async function updateProfile(payload) {
  const res = await api.put('/api/volunteer/profile', payload);
  return res.data;
}
export async function getEvents(params = {}) {
  const res = await api.get('/api/volunteer/events', { params });
  return res.data;
}
export async function registerForEvent(eventId) {
  const res = await api.post(`/api/volunteer/events/${eventId}/register`);
  return res.data;
}

export async function listMyParticipations() {
  const res = await api.get('/api/volunteer/my/participations');
  return res.data;
}

export async function checkInParticipation(participationId) {
  await api.post(`/api/volunteer/participations/${participationId}/checkin`);
}
