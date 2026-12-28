// Haftalık takvimin tarih ve saat hesaplarını denetler.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findNextLesson, timeUntil } from '../src/nextLesson.js';
import { summarizeDues } from '../src/dues.js';
import { addMonths, monthLabel, monthsUntil } from '../src/month.js';
import { addDays, visibleHours, weekDays } from '../src/week.js';

test('week starts on Monday, including for a Sunday', () => {
  assert.equal(weekDays('2026-12-21')[0], '2026-12-21');
  assert.equal(weekDays('2026-12-27')[0], '2026-12-21');
  assert.equal(weekDays('2026-12-27')[6], '2026-12-27');
});

test('weeks cross month and year boundaries', () => {
  assert.deepEqual(weekDays('2027-01-01').slice(3, 6), ['2026-12-31', '2027-01-01', '2027-01-02']);
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
});

test('visible hours widen for early and late sessions', () => {
  assert.deepEqual([visibleHours([])[0], visibleHours([]).at(-1)], [8, 20]);
  const hours = visibleHours([{ time: '06.30' }, { time: '22.15' }]);
  assert.deepEqual([hours[0], hours.at(-1)], [6, 22]);
});

test('dues period moves across years', () => {
  assert.equal(addMonths('2026-12', 1), '2027-01');
  assert.equal(addMonths('2026-01', -1), '2025-12');
  assert.equal(monthLabel('2026-12'), 'Aralık 2026');
});

test('report range ends with the selected month', () => {
  assert.deepEqual(monthsUntil('2027-01', 3), ['2026-11', '2026-12', '2027-01']);
});

test('report separates collected, pending and unrecorded dues', () => {
  const row = (amount, isPaid, isRecorded = true) => ({ due: { amount, isPaid, isRecorded } });
  assert.deepEqual(summarizeDues([row(750, true), row(750, true), row(750, false), row(1800, false, false)]), {
    paid: { count: 2, total: 1500 },
    unpaid: { count: 1, total: 750 },
    unrecorded: { count: 1, total: 1800 },
  });
  assert.equal(summarizeDues([row(0.1, true), row(0.2, true)]).paid.total, 0.3);
});

test('next lesson skips started ones and describes the wait', () => {
  const sessions = [
    { date: '2026-12-22', time: '10.00' },
    { date: '2026-12-23', time: '09.00' },
    { date: '2026-12-22', time: '17.30' },
  ];
  const next = findNextLesson(sessions, '2026-12-22', '10.00');
  assert.equal(next.time, '17.30');
  assert.equal(timeUntil(next, '2026-12-22', '15.15'), '2 sa 15 dk sonra');
  assert.equal(timeUntil(next, '2026-12-22', '16.30'), '1 sa sonra');
  assert.equal(timeUntil(sessions[1], '2026-12-22', '20.00'), 'Yarın');
  assert.equal(findNextLesson(sessions, '2026-12-24', '08.00'), undefined);
});
