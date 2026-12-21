import {
  CreateReminderResult,
  MAX_REMINDER_TEXT_LENGTH,
  NewReminderInput,
  Reminder,
  SNOOZE_DURATION_MS,
} from '@/features/reminders/domain/types';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^(\d{2}):(\d{2})$/;

const pad = (value: number) => value.toString().padStart(2, '0');

/**
 * Converts a local date (YYYY-MM-DD) and time (HH:MM) into epoch milliseconds.
 * Returns null when either part is malformed or names a non-existent moment
 * (e.g. 2026-02-30 or 25:00).
 */
export const parseAlarmDateTime = (date: string, time: string) => {
  const dateMatch = DATE_PATTERN.exec(date);
  const timeMatch = TIME_PATTERN.exec(time);
  if (!dateMatch || !timeMatch) return null;

  const [year, month, day] = dateMatch.slice(1).map(Number);
  const [hours, minutes] = timeMatch.slice(1).map(Number);
  const alarm = new Date(year, month - 1, day, hours, minutes, 0, 0);

  const isSameMoment =
    alarm.getFullYear() === year &&
    alarm.getMonth() === month - 1 &&
    alarm.getDate() === day &&
    alarm.getHours() === hours &&
    alarm.getMinutes() === minutes;

  return isSameMoment ? alarm.getTime() : null;
};

export const createReminder = (
  input: NewReminderInput,
  now: number = Date.now()
): CreateReminderResult => {
  const text = input.text.trim();
  if (!text) return { ok: false, error: 'emptyText' };
  if (text.length > MAX_REMINDER_TEXT_LENGTH) {
    return { ok: false, error: 'textTooLong' };
  }

  const alarmAt = parseAlarmDateTime(input.date, input.time);
  if (alarmAt === null) return { ok: false, error: 'invalidDateTime' };
  if (alarmAt <= now) return { ok: false, error: 'pastDateTime' };

  return {
    ok: true,
    reminder: {
      id: `${now}-${alarmAt}`,
      text,
      alarmAt,
      createdAt: now,
      notified: false,
    },
  };
};

export const sortRemindersByAlarm = (reminders: Reminder[]) =>
  [...reminders].sort((left, right) => left.alarmAt - right.alarmAt);

/** The earliest reminder whose alarm time has passed and was not stopped yet. */
export const findDueReminder = (
  reminders: Reminder[],
  now: number = Date.now()
) =>
  sortRemindersByAlarm(reminders).find(
    (reminder) => !reminder.notified && reminder.alarmAt <= now
  );

export const dismissReminder = (reminders: Reminder[], id: string) =>
  reminders.map((reminder) =>
    reminder.id === id ? { ...reminder, notified: true } : reminder
  );

export const snoozeReminder = (
  reminders: Reminder[],
  id: string,
  now: number = Date.now()
) =>
  reminders.map((reminder) =>
    reminder.id === id
      ? { ...reminder, alarmAt: now + SNOOZE_DURATION_MS, notified: false }
      : reminder
  );

export const removeReminder = (reminders: Reminder[], id: string) =>
  reminders.filter((reminder) => reminder.id !== id);

const DEFAULT_ALARM_OFFSET_MS = 60 * 60 * 1000;

/** Prefilled date/time inputs for a new reminder: one hour from `now`. */
export const buildDefaultAlarmInput = (now: number = Date.now()) => {
  const date = new Date(now + DEFAULT_ALARM_OFFSET_MS);

  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
};

/** Locale-independent LCD-style label: `DD/MM/YY HH:MM`. */
export const formatAlarmLabel = (alarmAt: number) => {
  const date = new Date(alarmAt);
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = pad(date.getFullYear() % 100);
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${day}/${month}/${year} ${hours}:${minutes}`;
};
