import { useCallback, useMemo, useState } from 'react';
import useRemindersData from '@/features/reminders/infrastructure/hooks/use-reminders-data';
import { useRemindersThirdLevel } from '@/features/reminders/infrastructure/controllers/use-reminders-third-level';
import {
  formatAlarmLabel,
  removeReminder,
  sortRemindersByAlarm,
} from '@/features/reminders/domain/use-cases';
import vibration from '@/shared/lib/vibration';
import { useUiStore } from '@/app/state/ui-store';

interface ReminderListItem {
  id: string;
  text: string;
  alarmLabel: string;
  notified: boolean;
  selected: boolean;
}

export const useViewRemindersController = () => {
  useRemindersThirdLevel();

  const [reminders, setReminders] = useRemindersData();
  const openModal = useUiStore((state) => state.openModal);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const items = useMemo<ReminderListItem[]>(
    () =>
      sortRemindersByAlarm(reminders).map((reminder) => ({
        id: reminder.id,
        text: reminder.text,
        alarmLabel: formatAlarmLabel(reminder.alarmAt),
        notified: reminder.notified,
        selected: reminder.id === selectedId,
      })),
    [reminders, selectedId]
  );

  const selectReminder = useCallback((id: string) => {
    setSelectedId((current) => (current === id ? null : id));
  }, []);

  const eraseSelected = useCallback(() => {
    if (!selectedId) return;

    setReminders((current) => removeReminder(current, selectedId));
    setSelectedId(null);
    vibration.success();
    openModal();
  }, [openModal, selectedId, setReminders]);

  return {
    items,
    hasSelection: selectedId !== null,
    selectReminder,
    eraseSelected,
  };
};
