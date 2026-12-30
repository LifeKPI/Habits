import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateHabitAnalytics } from '../src/utils/habitAnalytics.ts';

const at = (year, month, day, hour = 12) => new Date(year, month - 1, day, hour);
const habit = (createdAt, completionDates, frequency = 'daily') => ({ createdAt, completionDates, frequency });

test('a habit started today has one elapsed day and can be 100% complete', () => {
  const stats = calculateHabitAnalytics(habit('2026-03-08', ['2026-03-08']), 'all', at(2026, 3, 8, 23));
  assert.equal(stats.totalPeriods, 1);
  assert.equal(stats.completedPeriods, 1);
  assert.equal(stats.completionRate, 100);
  assert.equal(stats.currentStreak, 1);
});

test('a backdated completion remains in statistics even if the habit was created today', () => {
  const stats = calculateHabitAnalytics(habit('2026-03-08', ['2026-03-07']), 'all', at(2026, 3, 8));
  assert.equal(stats.totalPeriods, 2);
  assert.equal(stats.completedPeriods, 1);
  assert.equal(stats.completionRate, 50);
  assert.equal(stats.currentStreak, 1);
});

test('a week is seven inclusive dates, duplicate and future marks do not inflate results', () => {
  const stats = calculateHabitAnalytics(habit('2026-02-01', ['2026-03-02', '2026-03-07', '2026-03-07', '2026-03-10']), 'week', at(2026, 3, 8));
  assert.equal(stats.totalPeriods, 7);
  assert.equal(stats.completedPeriods, 2);
  assert.equal(stats.completionRate, 29);
  assert.equal(stats.currentStreak, 1);
  assert.equal(stats.bestStreak, 1);
  assert.equal(stats.calendarData.length, 7);
  assert.equal(stats.calendarData[0].column, 1);
});

test('weekly habits count each Monday-to-Sunday week once across the year boundary', () => {
  const stats = calculateHabitAnalytics(habit('2025-12-22', ['2025-12-22', '2025-12-28', '2025-12-31', '2026-01-05'], 'weekly'), 'all', at(2026, 1, 7));
  assert.equal(stats.totalPeriods, 3);
  assert.equal(stats.completedPeriods, 3);
  assert.equal(stats.completionRate, 100);
  assert.equal(stats.currentStreak, 3);
  assert.equal(stats.bestStreak, 3);
});

test('the weekly range for a weekly habit contains the current calendar week', () => {
  const stats = calculateHabitAnalytics(habit('2026-03-01', ['2026-03-08'], 'weekly'), 'week', at(2026, 3, 10));
  assert.equal(stats.totalPeriods, 1);
  assert.equal(stats.completedPeriods, 0);
  assert.deepEqual(stats.calendarData.map((day) => day.date), ['2026-03-09', '2026-03-10']);
});

test('month range clamps correctly at the end of the month', () => {
  const stats = calculateHabitAnalytics(habit('2026-01-01', []), 'month', at(2026, 3, 31));
  assert.equal(stats.calendarData[0].date, '2026-03-01');
  assert.equal(stats.totalPeriods, 31);
});

test('a prior completed day or week keeps the current streak; gaps break it', () => {
  assert.equal(calculateHabitAnalytics(habit('2026-03-01', ['2026-03-05', '2026-03-06', '2026-03-07']), 'all', at(2026, 3, 8)).currentStreak, 3);
  assert.equal(calculateHabitAnalytics(habit('2026-03-01', ['2026-03-05', '2026-03-06']), 'all', at(2026, 3, 8)).currentStreak, 0);
  const weekly = calculateHabitAnalytics(habit('2026-02-01', ['2026-02-23', '2026-03-02'], 'weekly'), 'all', at(2026, 3, 10));
  assert.equal(weekly.currentStreak, 2);
});

test('calendar dates and streaks survive daylight-saving changes', () => {
  const originalTimezone = process.env.TZ;
  process.env.TZ = 'America/New_York';
  try {
    const stats = calculateHabitAnalytics(habit('2026-03-07', ['2026-03-07', '2026-03-08', '2026-03-09']), 'all', at(2026, 3, 9));
    assert.equal(stats.totalPeriods, 3);
    assert.equal(stats.currentStreak, 3);
    assert.deepEqual(stats.calendarData.map((day) => day.date), ['2026-03-07', '2026-03-08', '2026-03-09']);
    assert.equal(stats.calendarData[0].column, 6);
  } finally {
    process.env.TZ = originalTimezone;
  }
});

test('a future start has no elapsed periods or calendar days', () => {
  const stats = calculateHabitAnalytics(habit('2026-03-12', ['2026-03-12']), 'all', at(2026, 3, 8));
  assert.equal(stats.totalPeriods, 0);
  assert.equal(stats.completedPeriods, 0);
  assert.equal(stats.currentStreak, 0);
  assert.deepEqual(stats.calendarData, []);
});
