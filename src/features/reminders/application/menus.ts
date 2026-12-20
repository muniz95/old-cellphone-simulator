import { RemindersMenuItem } from '@/features/reminders/domain/types';

export const buildRemindersMenu = (
  t: (key: string, options?: { ns?: string }) => string
): RemindersMenuItem[] => [
  { path: '/reminders/add', title: t('addTitle') },
  { path: '/reminders/view', title: t('viewTitle') },
];
