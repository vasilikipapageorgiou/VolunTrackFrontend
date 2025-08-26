// src/api/eventService.js
import api from './axios';

export async function getEventById(id) {
  const res = await api.get(`/api/events/${id}`);
  return res.data;
}



export async function updateEvent(id, updateRequest) {
  const res = await api.put(`/api/organization/events/${id}`, updateRequest);
  return res.data;
}

export async function deleteEvent(id) {
  await api.delete(`/api/organization/events/${id}`);
}
