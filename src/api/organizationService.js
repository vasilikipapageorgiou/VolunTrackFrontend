// src/api/organizationService.js
import api from './axios';

export async function createOrganization(payload) {
  const res = await api.post('/api/organization/profile', payload);
  return res.data;
}

export async function getMyOrganization() {
  const res = await api.get('/api/organization/profile');
  return res.data;
}

export async function updateOrganization(payload) {
  const res = await api.put('/api/organization/profile', payload);
  return res.data;
}

export async function getMyEvents() {
  const res = await api.get('/api/organization/events');
  return res.data;
}

export async function getEvent(eventId) {
  const res = await api.get('/api/organization/events/' + eventId);
  return res.data;
}

export async function cancelEvent(eventId) {
  const res = await api.post(`/api/organization/events/${eventId}/cancel`);
  return res.data;
}

export async function createEvent(createEventRequest) {
  const res = await api.post('/api/organization/events', createEventRequest);
  return res.data;
}

export async function getRegistrations() {
  const res = await api.get(`/api/organization/registrations`);
  return res.data;
}

export async function getEventRegistrations(eventId) {
  const res = await api.get(`/api/organization/events/${eventId}/registrations`);
  return res.data;
}

export async function approveParticipation(eventId, participationId) {
  await api.post(`/api/organization/events/${eventId}/registrations/${participationId}/approve`);
}
