import { useCallback, useEffect, useMemo, useState } from 'react';
import useRemindersData from '@/features/reminders/infrastructure/hooks/use-reminders-data';
import {
  dismissReminder,
  findDueReminder,
  formatAlarmLabel,
  snoozeReminder,
} from '@/features/reminders/domain/use-cases';
import { ALARM_CHECK_INTERVAL_MS } from '@/features/reminders/application/alarm';
import { useSettingsStore } from '@/features/settings/state/settings-store';

/**
 * App-wide watcher: detects when a reminder's date and time are reached,
 * whatever screen is open. Mounted once by the reminders module Provider, so it
 * stays tiny; the sound and overlay load lazily only when an alarm rings.
 */
export const useReminderAlarmController = () => {
  const [reminders, setReminders] = useRemindersData();
  const [activeId, setActiveId] = useState<string | null>(null);
  const color = useSettingsStore((state) => state.color);
  // Light the screen at the configured level, even if it was dimmed.
  const backlightLevel = useSettingsStore((state) => state.backlightLevel);

  useEffect(() => {
    if (activeId) return;

    const check = () => {
      const due = findDueReminder(reminders, Date.now());
      if (due) setActiveId(due.id);
    };

    check();
    const intervalId = setInterval(check, ALARM_CHECK_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [activeId, reminders]);

  const activeReminder = useMemo(
    () => reminders.find((reminder) => reminder.id === activeId) ?? null,
    [activeId, reminders]
  );

  // The reminder may disappear while ringing (e.g. erased elsewhere).
  useEffect(() => {
    if (activeId && !activeReminder) setActiveId(null);
  }, [activeId, activeReminder]);

  const stopAlarm = useCallback(() => {
    if (!activeId) return;
    setReminders((current) => dismissReminder(current, activeId));
    setActiveId(null);
  }, [activeId, setReminders]);

  const snoozeAlarm = useCallback(() => {
    if (!activeId) return;
    setReminders((current) => snoozeReminder(current, activeId, Date.now()));
    setActiveId(null);
  }, [activeId, setReminders]);

  return {
    isRinging: activeReminder !== null,
    text: activeReminder?.text ?? '',
    alarmLabel: activeReminder ? formatAlarmLabel(activeReminder.alarmAt) : '',
    color,
    backlightLevel,
    stopAlarm,
    snoozeAlarm,
  };
};
