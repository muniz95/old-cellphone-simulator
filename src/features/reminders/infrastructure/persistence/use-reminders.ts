import { Reminder } from '@/features/reminders/domain/types';
import useIndexedDb from '@/shared/hooks/use-indexed-db';

const REMINDERS_STORAGE_KEY = 'reminders';

const useReminders = () => useIndexedDb<Reminder[]>(REMINDERS_STORAGE_KEY, []);

export default useReminders;
