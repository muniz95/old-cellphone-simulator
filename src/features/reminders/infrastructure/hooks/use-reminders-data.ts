import { SetStateAction, useCallback, useEffect } from 'react';
import { Reminder } from '@/features/reminders/domain/types';
import useReminders from '@/features/reminders/infrastructure/persistence/use-reminders';
import { useRemindersStore } from '@/features/reminders/state/reminders-store';

const resolveReminders = (
  value: SetStateAction<Reminder[]>,
  currentReminders: Reminder[]
) => (typeof value === 'function' ? value(currentReminders) : value);

const useRemindersData = () => {
  const [storedReminders, setStoredReminders] = useReminders();
  const reminders = useRemindersStore((state) => state.reminders);
  const hydrated = useRemindersStore((state) => state.hydrated);
  const hydrate = useRemindersStore((state) => state.hydrate);
  const setRemindersStore = useRemindersStore((state) => state.setReminders);

  useEffect(() => {
    if (!hydrated) {
      hydrate(storedReminders);
    }
  }, [hydrate, hydrated, storedReminders]);

  const currentReminders = hydrated ? reminders : storedReminders;
  const setReminders = useCallback(
    (value: SetStateAction<Reminder[]>) => {
      // Resolve against the live store so the global alarm watcher and the
      // pages never overwrite each other's changes with a stale snapshot.
      const state = useRemindersStore.getState();
      const base = state.hydrated ? state.reminders : storedReminders;
      const nextReminders = resolveReminders(value, base);
      setRemindersStore(nextReminders);
      setStoredReminders(nextReminders);
    },
    [setRemindersStore, setStoredReminders, storedReminders]
  );

  return [currentReminders, setReminders] as const;
};

export default useRemindersData;
