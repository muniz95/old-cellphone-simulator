export interface Reminder {
  id: string;
  text: string;
  /** Epoch milliseconds at which the alarm goes off. */
  alarmAt: number;
  createdAt: number;
  /** True once the user has stopped the alarm for this reminder. */
  notified: boolean;
}

export interface NewReminderInput {
  text: string;
  /** Local date as produced by `<input type="date">` (YYYY-MM-DD). */
  date: string;
  /** Local time as produced by `<input type="time">` (HH:MM). */
  time: string;
}

export type ReminderValidationError =
  | 'emptyText'
  | 'textTooLong'
  | 'invalidDateTime'
  | 'pastDateTime';

export type CreateReminderResult =
  | { ok: true; reminder: Reminder }
  | { ok: false; error: ReminderValidationError };

export interface RemindersMenuItem {
  path: string;
  title: string;
}

export const MAX_REMINDER_TEXT_LENGTH = 50;
export const SNOOZE_DURATION_MS = 5 * 60 * 1000;
