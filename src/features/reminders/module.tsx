import { lazy } from 'react';
import { RouteObject } from 'react-router-dom';
import { FeatureModule } from '@/app/modules/feature-module';
import ReminderAlarmProvider from '@/features/reminders/ui/components/reminder-alarm-provider';

const RemindersPage = lazy(
  () => import('@/features/reminders/ui/pages/reminders-page')
);
const AddReminderPage = lazy(
  () => import('@/features/reminders/ui/pages/add-reminder-page')
);
const ViewRemindersPage = lazy(
  () => import('@/features/reminders/ui/pages/view-reminders-page')
);

const routes: RouteObject[] = [
  { path: '/reminders/add', element: <AddReminderPage /> },
  { path: '/reminders/view', element: <ViewRemindersPage /> },
  { path: '/reminders', element: <RemindersPage /> },
];

export const remindersModule: FeatureModule = {
  id: 'reminders',
  basePath: '/reminders',
  routes,
  registerMenuEntry: () => [
    {
      path: '/reminders',
      titleKey: 'remindersTitle',
      namespace: 'home',
    },
  ],
  // Eager on purpose: the alarm must ring from any screen, not only when a
  // reminders page has been loaded. It lazy-loads its own overlay and sound.
  Provider: ReminderAlarmProvider,
};
