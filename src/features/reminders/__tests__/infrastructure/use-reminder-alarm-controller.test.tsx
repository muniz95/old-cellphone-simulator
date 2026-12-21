import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useReminderAlarmController } from '@/features/reminders/infrastructure/controllers/use-reminder-alarm-controller';
import {
  resetRemindersStore,
  useRemindersStore,
} from '@/features/reminders/state/reminders-store';
import {
  Reminder,
  SNOOZE_DURATION_MS,
} from '@/features/reminders/domain/types';
import { resetIndexedDbCache } from '@/shared/hooks/use-indexed-db';

const NOW = new Date(2026, 11, 20, 10, 0).getTime();

const seed = (reminders: Reminder[]) => {
  useRemindersStore.getState().hydrate(reminders);
};

describe('useReminderAlarmController', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    resetIndexedDbCache();
    resetRemindersStore();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('starts ringing once the alarm time is reached', () => {
    seed([
      {
        id: 'r1',
        text: 'Take pills',
        alarmAt: NOW + 2000,
        createdAt: NOW,
        notified: false,
      },
    ]);

    const { result } = renderHook(() => useReminderAlarmController());
    expect(result.current.isRinging).toBe(false);

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(result.current.isRinging).toBe(true);
    expect(result.current.text).toBe('Take pills');
  });

  it('marks the reminder as notified when stopped', () => {
    seed([
      { id: 'r1', text: 'a', alarmAt: NOW, createdAt: NOW, notified: false },
    ]);

    const { result } = renderHook(() => useReminderAlarmController());
    expect(result.current.isRinging).toBe(true);

    act(() => result.current.stopAlarm());

    expect(result.current.isRinging).toBe(false);
    expect(useRemindersStore.getState().reminders[0].notified).toBe(true);
  });

  it('re-arms the reminder a few minutes later when snoozed', () => {
    seed([
      { id: 'r1', text: 'a', alarmAt: NOW, createdAt: NOW, notified: false },
    ]);

    const { result } = renderHook(() => useReminderAlarmController());
    act(() => result.current.snoozeAlarm());

    expect(result.current.isRinging).toBe(false);
    expect(useRemindersStore.getState().reminders[0]).toMatchObject({
      alarmAt: NOW + SNOOZE_DURATION_MS,
      notified: false,
    });

    act(() => {
      vi.advanceTimersByTime(SNOOZE_DURATION_MS);
    });

    expect(result.current.isRinging).toBe(true);
  });

  it('stays silent for reminders already notified', () => {
    seed([
      { id: 'r1', text: 'a', alarmAt: NOW - 1, createdAt: NOW, notified: true },
    ]);

    const { result } = renderHook(() => useReminderAlarmController());
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(result.current.isRinging).toBe(false);
  });
});
