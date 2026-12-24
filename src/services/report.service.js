// Aidat raporunu API'den alır. Toplamlar API'de gerçek kayıtlardan hesaplanır.
import { request } from '../api.js';

// Örnek istek: GET /api/reports/getDueReport?months=3&weeks=4&to=2026-12
export function getDueReport({ months = 1, weeks = 4, to } = {}, options) {
  const query = new URLSearchParams({ months, weeks });
  if (to) query.set('to', to);
  return request(`/api/reports/getDueReport?${query}`, options);
}
