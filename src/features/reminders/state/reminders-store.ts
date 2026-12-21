import { create } from 'zustand';
import { Reminder } from '@/features/reminders/domain/types';

interface RemindersState {
  reminders: Reminder[];
  hydrated: boolean;
  setReminders: (reminders: Reminder[]) => void;
  hydrate: (reminders: Reminder[]) => void;
}

const initialRemindersState = {
  reminders: [] as Reminder[],
  hydrated: false,
};

export const useRemindersStore = create<RemindersState>((set) => ({
  ...initialRemindersState,
  setReminders: (reminders) => set({ reminders }),
  hydrate: (reminders) => set({ reminders, hydrated: true }),
}));

export const resetRemindersStore = () => {
  useRemindersStore.setState(initialRemindersState);
};
