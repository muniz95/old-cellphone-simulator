import { describe, expect, it } from 'vitest';
import {
  buildDefaultAlarmInput,
  createReminder,
  dismissReminder,
  findDueReminder,
  formatAlarmLabel,
  parseAlarmDateTime,
  removeReminder,
  snoozeReminder,
  sortRemindersByAlarm,
} from '@/features/reminders/domain/use-cases';
import {
  MAX_REMINDER_TEXT_LENGTH,
  Reminder,
  SNOOZE_DURATION_MS,
} from '@/features/reminders/domain/types';

const NOW = new Date(2026, 11, 20, 10, 0).getTime();

const makeReminder = (overrides: Partial<Reminder>): Reminder => ({
  id: 'r1',
  text: 'Call mom',
  alarmAt: NOW,
  createdAt: NOW - 1000,
  notified: false,
  ...overrides,
});

describe('parseAlarmDateTime', () => {
  it('parses a local date and time into epoch ms', () => {
    expect(parseAlarmDateTime('2026-12-20', '14:30')).toBe(
      new Date(2026, 11, 20, 14, 30).getTime()
    );
  });

  it.each([
    ['', '10:00'],
    ['2026-12-20', ''],
    ['20/12/2026', '10:00'],
    ['2026-02-30', '10:00'],
    ['2026-12-20', '25:00'],
    ['2026-12-20', '10:60'],
  ])('rejects %s %s', (date, time) => {
    expect(parseAlarmDateTime(date, time)).toBeNull();
  });
});

describe('createReminder', () => {
  it('builds a pending reminder with trimmed text', () => {
    const result = createReminder(
      { text: '  Dentist  ', date: '2026-12-21', time: '09:15' },
      NOW
    );

    expect(result).toEqual({
      ok: true,
      reminder: {
        id: expect.any(String),
        text: 'Dentist',
        alarmAt: new Date(2026, 11, 21, 9, 15).getTime(),
        createdAt: NOW,
        notified: false,
      },
    });
  });

  it('rejects empty text', () => {
    expect(
      createReminder({ text: '   ', date: '2026-12-21', time: '09:15' }, NOW)
    ).toEqual({ ok: false, error: 'emptyText' });
  });

  it('rejects text longer than the limit', () => {
    const text = 'x'.repeat(MAX_REMINDER_TEXT_LENGTH + 1);
    expect(
      createReminder({ text, date: '2026-12-21', time: '09:15' }, NOW)
    ).toEqual({ ok: false, error: 'textTooLong' });
  });

  it('rejects an invalid date or time', () => {
    expect(
      createReminder({ text: 'a', date: '2026-13-01', time: '09:15' }, NOW)
    ).toEqual({ ok: false, error: 'invalidDateTime' });
  });

  it('rejects a moment that is not in the future', () => {
    expect(
      createReminder({ text: 'a', date: '2026-12-20', time: '10:00' }, NOW)
    ).toEqual({ ok: false, error: 'pastDateTime' });
  });
});

describe('findDueReminder', () => {
  it('returns the earliest pending reminder whose time has come', () => {
    const reminders = [
      makeReminder({ id: 'later', alarmAt: NOW - 1000 }),
      makeReminder({ id: 'earliest', alarmAt: NOW - 5000 }),
      makeReminder({ id: 'future', alarmAt: NOW + 1000 }),
    ];

    expect(findDueReminder(reminders, NOW)?.id).toBe('earliest');
  });

  it('ignores notified and future reminders', () => {
    const reminders = [
      makeReminder({ id: 'done', alarmAt: NOW - 1000, notified: true }),
      makeReminder({ id: 'future', alarmAt: NOW + 1000 }),
    ];

    expect(findDueReminder(reminders, NOW)).toBeUndefined();
  });
});

describe('reminder list operations', () => {
  const reminders = [
    makeReminder({ id: 'a', alarmAt: NOW + 2000 }),
    makeReminder({ id: 'b', alarmAt: NOW + 1000 }),
  ];

  it('sorts by alarm time without mutating the input', () => {
    expect(sortRemindersByAlarm(reminders).map((r) => r.id)).toEqual([
      'b',
      'a',
    ]);
    expect(reminders.map((r) => r.id)).toEqual(['a', 'b']);
  });

  it('dismisses only the matching reminder', () => {
    const result = dismissReminder(reminders, 'a');
    expect(result.find((r) => r.id === 'a')?.notified).toBe(true);
    expect(result.find((r) => r.id === 'b')?.notified).toBe(false);
  });

  it('snoozes by moving the alarm forward and re-arming it', () => {
    const result = snoozeReminder(
      [makeReminder({ id: 'a', notified: true })],
      'a',
      NOW
    );
    expect(result[0]).toMatchObject({
      alarmAt: NOW + SNOOZE_DURATION_MS,
      notified: false,
    });
  });

  it('removes the matching reminder', () => {
    expect(removeReminder(reminders, 'a').map((r) => r.id)).toEqual(['b']);
  });
});

describe('formatting helpers', () => {
  it('formats the alarm as DD/MM/YY HH:MM', () => {
    expect(formatAlarmLabel(new Date(2026, 0, 5, 7, 3).getTime())).toBe(
      '05/01/26 07:03'
    );
  });

  it('prefills the form one hour ahead, across midnight', () => {
    expect(
      buildDefaultAlarmInput(new Date(2026, 11, 31, 23, 30).getTime())
    ).toEqual({ date: '2027-01-01', time: '00:30' });
  });
});
