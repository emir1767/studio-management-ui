// Gerçek sunucuya bağlanmadan servislerin doğru adres, yöntem ve veriyle istek gönderdiğini sınar.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { API_URL, ApiError } from '../src/api.js';
import { getDashboardSummary } from '../src/services/dashboard.service.js';
import {
  createLessonType, createRoom, deleteLessonType, deleteRoom, getLessonTypes, getRooms, updateLessonType, updateRoom,
} from '../src/services/catalog.service.js';
import { getDueReport } from '../src/services/report.service.js';
import { createSession, deleteSession, getSessionById, getSessions, getTodaySessions, updateSession } from '../src/services/session.service.js';
import {
  createTrainer, deleteTrainer, getTrainerFee, getTrainers, getTrainersWithFees, updateTrainer, updateTrainerFee,
} from '../src/services/trainer.service.js';
import {
  createMember, deleteMember, deleteMemberDue, deleteMemberLesson, getDuesForPeriod, getMemberById, getMemberDue, getMemberLessons, getMemberMonthlyFee, getMembers,
  updateMember, updateMemberDue, updateMemberLessons, updateMemberMonthlyFee, updateMemberStatus,
} from '../src/services/member.service.js';

const sessionValues = { date: '2026-12-17', time: '19:30', lessonTypeId: '2', roomId: '3', trainerId: '4' };
const sessionBody = { date: '2026-12-17', time: '19.30', lessonTypeId: 2, roomId: 3, trainerId: 4 };

const cases = [
  ['room creation', () => createRoom({ name: ' Salon 4 ' }), '/api/rooms/createRoom', 'POST', { name: 'Salon 4' }],
  ['room update', () => updateRoom(4, { name: 'Büyük salon' }), '/api/rooms/updateRoom/4', 'PUT', { name: 'Büyük salon' }],
  ['room delete', () => deleteRoom(4), '/api/rooms/deleteRoom/4', 'DELETE', undefined, 204],
  ['lesson type creation', () => createLessonType({ name: 'Barre' }), '/api/lesson-types/createLessonType', 'POST', { name: 'Barre' }],
  ['lesson type update', () => updateLessonType(4, { name: 'Barre' }), '/api/lesson-types/updateLessonType/4', 'PUT', { name: 'Barre' }],
  ['lesson type delete', () => deleteLessonType(4), '/api/lesson-types/deleteLessonType/4', 'DELETE', undefined, 204],
  ['trainer creation', () => createTrainer({ name: 'Su', hourlyFee: '450' }), '/api/trainers/createTrainer', 'POST', { name: 'Su', hourlyFee: 450 }],
  ['trainer update', () => updateTrainer(5, { name: 'Su', hourlyFee: '480.5' }), '/api/trainers/updateTrainer/5', 'PUT', { name: 'Su', hourlyFee: 480.5 }],
  ['trainer delete', () => deleteTrainer(5), '/api/trainers/deleteTrainer/5', 'DELETE', undefined, 204],
  ['session delete', () => deleteSession(3), '/api/sessions/deleteSession/3', 'DELETE', undefined, 204],
  ['member delete', () => deleteMember(7), '/api/members/deleteMember/7', 'DELETE', undefined, 204],
  ['member status', () => updateMemberStatus(7, false), '/api/members/updateMemberStatus/7', 'PUT', { isActive: false }],
  ['member lesson delete', () => deleteMemberLesson(7, 2), '/api/members/deleteMemberLesson/7/2', 'DELETE', undefined, 204],
  ['member due delete', () => deleteMemberDue(7, '2026-12'), '/api/members/deleteMemberDue/7/2026-12', 'DELETE', undefined, 204],
  ['due report', () => getDueReport({ months: 3, to: '2026-12' }), '/api/reports/getDueReport?months=3&weeks=4&to=2026-12'],
  ['dashboard summary', () => getDashboardSummary(), '/api/dashboard/getDashboardSummary'],
  ['rooms', () => getRooms(), '/api/rooms/getRooms'],
  ['lesson types', () => getLessonTypes(), '/api/lesson-types/getLessonTypes'],
  ['trainers', () => getTrainers(), '/api/trainers/getTrainers'],
  ['trainer fee', () => getTrainerFee(2), '/api/trainers/getTrainerFee/2'],
  ['trainer fee update', () => updateTrainerFee(2, '400.25'), '/api/trainers/updateTrainerFee/2', 'PUT', { hourlyFee: 400.25 }],
  ['today’s sessions', () => getTodaySessions(), '/api/sessions/getTodaySessions'],
  ['all sessions', () => getSessions({ date: '', roomId: '' }), '/api/sessions/getSessions'],
  ['filtered sessions', () => getSessions({ date: '2026-12-17', roomId: 3 }), '/api/sessions/getSessions?date=2026-12-17&roomId=3'],
  ['session detail', () => getSessionById(3), '/api/sessions/getSessionById/3'],
  ['session creation', () => createSession(sessionValues), '/api/sessions/createSession', 'POST', sessionBody],
  ['session update', () => updateSession(3, sessionValues), '/api/sessions/updateSession/3', 'PUT', sessionBody],
  ['members', () => getMembers(), '/api/members/getMembers'],
  ['member detail', () => getMemberById(1), '/api/members/getMemberById/1'],
  ['member creation', () => createMember('  Ada Yılmaz  '), '/api/members/createMember', 'POST', { name: 'Ada Yılmaz' }],
  ['member update', () => updateMember(1, '  Ada Yılmaz  '), '/api/members/updateMember/1', 'PUT', { name: 'Ada Yılmaz' }],
  ['member lessons', () => getMemberLessons(1), '/api/members/getMemberLessons/1'],
  ['empty member lessons update', () => updateMemberLessons(1, []), '/api/members/updateMemberLessons/1', 'PUT', { lessonTypeIds: [] }],
  ['member monthly fee', () => getMemberMonthlyFee(1), '/api/members/getMemberMonthlyFee/1'],
  ['member monthly fee update', () => updateMemberMonthlyFee(1, '1200.5'), '/api/members/updateMemberMonthlyFee/1', 'PUT', { monthlyFee: 1200.5 }],
  ['member period due', () => getMemberDue(1, '2026-12'), '/api/members/getMemberDue/1/2026-12'],
  ['unpaid member period due update', () => updateMemberDue(1, '2026-12', { amount: '1200.5', isPaid: false }), '/api/members/updateMemberDue/1/2026-12', 'PUT', { amount: 1200.5, isPaid: false }],
];

// status 204: silme başarılıdır ve gövde yoktur; servis null döndürür.
for (const [name, call, path, method = 'GET', body, status = 200] of cases) {
  test(name, async ({ mock }) => {
    const transport = mock.method(globalThis, 'fetch', async () =>
      status === 204 ? new Response(null, { status: 204 }) : Response.json({ id: 42 }));
    assert.deepEqual(await call(), status === 204 ? null : { id: 42 });
    assert.equal(transport.mock.callCount(), 1);
    const [url, options] = transport.mock.calls[0].arguments;
    assert.equal(url, API_URL + path);
    assert.equal(options.method, method);
    assert.deepEqual(options.body === undefined ? undefined : JSON.parse(options.body), body);
  });
}

test('read signals are forwarded to the shared transport', async ({ mock }) => {
  let signal;
  mock.method(globalThis, 'fetch', async (_url, options) => {
    signal = options.signal;
    return Response.json([]);
  });
  const controller = new AbortController();
  await getMembers({ signal: controller.signal });
  assert.equal(signal.aborted, false);
  controller.abort();
  assert.equal(signal.aborted, true);
});

test('service errors preserve transport messages and validation details', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () =>
    Response.json({ title: 'Geçersiz istek', errors: { name: ['Ad zorunludur.'] } }, { status: 400 }),
  );
  await assert.rejects(createMember(''), (error) =>
    error instanceof ApiError && error.status === 400 && error.details[0] === 'Ad zorunludur.',
  );
});

test('page and hook files do not own API endpoints or make requests directly', () => {
  for (const directory of ['pages', 'hooks']) {
    const url = new URL(`../src/${directory}/`, import.meta.url);
    for (const name of readdirSync(url)) {
      const source = readFileSync(new URL(name, url), 'utf8');
      assert.doesNotMatch(source, /\/api\/|\brequest\s*\(|\bfetch\s*\(/, name);
    }
  }
});

test('dues overview pairs every member with the selected period', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async (url) =>
    Response.json(url.endsWith('/getMembers') ? [{ id: 1, name: 'Ada' }, { id: 2, name: 'Can' }] : { path: url.replace(API_URL, '') }),
  );
  assert.deepEqual(await getDuesForPeriod('2026-12'), [
    { member: { id: 1, name: 'Ada' }, due: { path: '/api/members/getMemberDue/1/2026-12' } },
    { member: { id: 2, name: 'Can' }, due: { path: '/api/members/getMemberDue/2/2026-12' } },
  ]);
});

test('trainer list carries each trainer’s hourly fee', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async (url) =>
    Response.json(url.endsWith('/getTrainers') ? [{ id: 1, name: 'Ece' }, { id: 2, name: 'Can' }] : { hourlyFee: Number(url.at(-1)) * 100 }),
  );
  assert.deepEqual(await getTrainersWithFees(), [
    { id: 1, name: 'Ece', hourlyFee: 100 },
    { id: 2, name: 'Can', hourlyFee: 200 },
  ]);
});


test('a blocked delete shows the API reason (409)', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () => Response.json(
    { title: 'İşlem yapılamadı.', status: 409, detail: 'Salon 1 silinemez: programda bu salonda 2 ders var.' }, { status: 409 }));
  await assert.rejects(deleteRoom(1), (error) => error instanceof ApiError && error.status === 409 && /2 ders var/.test(error.message));
});
