// Üye, ders kaydı ve aidat isteklerinin adreslerini ve gönderilen veriyi tanımlar.
import { request } from '../api.js';

// Üye listesi bu adresten alınır. Network'te getMembers olarak görünür.
export function getMembers(options) {
  return request('/api/members/getMembers', options);
}

export function getMemberById(memberId, options) {
  return request(`/api/members/getMemberById/${memberId}`, options);
}

// Yeni üyenin adı, POST isteğinin gövdesine yazılır.
export function createMember(name) {
  return request('/api/members/createMember', { method: 'POST', body: { name: name.trim() } });
}

export function updateMember(memberId, name) {
  return request(`/api/members/updateMember/${memberId}`, {
    method: 'PUT',
    body: { name: name.trim() },
  });
}

export function getMemberLessons(memberId, options) {
  return request(`/api/members/getMemberLessons/${memberId}`, options);
}

export function updateMemberLessons(memberId, lessonTypeIds) {
  return request(`/api/members/updateMemberLessons/${memberId}`, {
    method: 'PUT',
    body: { lessonTypeIds },
  });
}

export function getMemberMonthlyFee(memberId, options) {
  return request(`/api/members/getMemberMonthlyFee/${memberId}`, options);
}

export function updateMemberMonthlyFee(memberId, monthlyFee) {
  return request(`/api/members/updateMemberMonthlyFee/${memberId}`, {
    method: 'PUT',
    body: { monthlyFee: Number(monthlyFee) },
  });
}

export function getMemberDue(memberId, period, options) {
  return request(`/api/members/getMemberDue/${memberId}/${period}`, options);
}

export function updateMemberDue(memberId, period, { amount, isPaid }) {
  return request(`/api/members/updateMemberDue/${memberId}/${period}`, {
    method: 'PUT',
    body: { amount: Number(amount), isPaid },
  });
}

// API'de toplu liste adresi yok. Üyeleri alıp her birinin kaydını aynı anda isteriz.
async function forEachMember(load, options) {
  const members = await getMembers(options);
  return Promise.all(members.map(async (member) => ({ member, ...(await load(member.id)) })));
}

export function getDuesForPeriod(period, options) {
  return forEachMember(async (id) => ({ due: await getMemberDue(id, period, options) }), options);
}

// Rapor satırları: seçilen her ay için her üyenin aidatı. Üye listesi yalnızca bir kez istenir.
export async function getDuesReport(periods, options) {
  const members = await getMembers(options);
  return Promise.all(
    periods.flatMap((period) =>
      members.map(async (member) => ({
        member,
        period,
        due: await getMemberDue(member.id, period, options),
      })),
    ),
  );
}

export function getLessonsForMembers(options) {
  return forEachMember(async (id) => ({ lessons: (await getMemberLessons(id, options)).lessons }), options);
}
