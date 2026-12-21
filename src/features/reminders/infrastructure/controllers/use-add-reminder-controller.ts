import { ChangeEvent, FormEvent, useCallback, useState } from 'react';
import useRemindersData from '@/features/reminders/infrastructure/hooks/use-reminders-data';
import { useRemindersThirdLevel } from '@/features/reminders/infrastructure/controllers/use-reminders-third-level';
import {
  buildDefaultAlarmInput,
  createReminder,
} from '@/features/reminders/domain/use-cases';
import {
  MAX_REMINDER_TEXT_LENGTH,
  ReminderValidationError,
} from '@/features/reminders/domain/types';
import vibration from '@/shared/lib/vibration';
import { useUiStore } from '@/app/state/ui-store';

export const useAddReminderController = () => {
  useRemindersThirdLevel();

  const [, setReminders] = useRemindersData();
  const openModal = useUiStore((state) => state.openModal);
  const [defaults] = useState(() => buildDefaultAlarmInput());
  const [text, setText] = useState('');
  const [date, setDate] = useState(defaults.date);
  const [time, setTime] = useState(defaults.time);
  const [error, setError] = useState<ReminderValidationError | null>(null);

  const handleTextChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setText(event.currentTarget.value);
      setError(null);
    },
    []
  );

  const handleDateChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setDate(event.currentTarget.value);
      setError(null);
    },
    []
  );

  const handleTimeChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setTime(event.currentTarget.value);
      setError(null);
    },
    []
  );

  const saveReminder = useCallback(
    (event?: FormEvent) => {
      event?.preventDefault();

      const result = createReminder({ text, date, time });
      if (!result.ok) {
        setError(result.error);
        return;
      }

      setReminders((current) => [...current, result.reminder]);
      vibration.success();
      openModal();
      setText('');
    },
    [date, openModal, setReminders, text, time]
  );

  return {
    text,
    date,
    time,
    error,
    maxLength: MAX_REMINDER_TEXT_LENGTH,
    handleTextChange,
    handleDateChange,
    handleTimeChange,
    saveReminder,
  };
};
