// Salon ve ders türlerinin listeleme, ekleme, düzenleme ve silme isteklerini tanımlar.
import { request } from '../api.js';

export function getRooms(options) {
  return request('/api/rooms/getRooms', options);
}

export function getLessonTypes(options) {
  return request('/api/lesson-types/getLessonTypes', options);
}

export function createRoom({ name }) {
  return request('/api/rooms/createRoom', { method: 'POST', body: { name: name.trim() } });
}

export function updateRoom(id, { name }) {
  return request(`/api/rooms/updateRoom/${id}`, { method: 'PUT', body: { name: name.trim() } });
}

export function deleteRoom(id) {
  return request(`/api/rooms/deleteRoom/${id}`, { method: 'DELETE' });
}

export function createLessonType({ name }) {
  return request('/api/lesson-types/createLessonType', { method: 'POST', body: { name: name.trim() } });
}

export function updateLessonType(id, { name }) {
  return request(`/api/lesson-types/updateLessonType/${id}`, { method: 'PUT', body: { name: name.trim() } });
}

export function deleteLessonType(id) {
  return request(`/api/lesson-types/deleteLessonType/${id}`, { method: 'DELETE' });
}
