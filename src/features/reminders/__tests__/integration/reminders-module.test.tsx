import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import '@/app/providers/i18n';
import { remindersModule } from '@/features/reminders/module';
import RemindersPage from '@/features/reminders/ui/pages/reminders-page';
import ReminderAlarmProvider from '@/features/reminders/ui/components/reminder-alarm-provider';
import {
  resetRemindersStore,
  useRemindersStore,
} from '@/features/reminders/state/reminders-store';
import { featureProviders, featureRoutes } from '@/app/modules/registry';
import { resetIndexedDbCache } from '@/shared/hooks/use-indexed-db';
import vibration from '@/shared/lib/vibration';

describe('reminders module integration', () => {
  beforeEach(() => {
    resetIndexedDbCache();
    resetRemindersStore();
    vi.spyOn(vibration, 'vibrate').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('exposes expected route paths', () => {
    const routePaths = remindersModule.routes
      .map((route) => route.path)
      .filter((path): path is string => Boolean(path));

    expect(routePaths).toEqual([
      '/reminders/add',
      '/reminders/view',
      '/reminders',
    ]);
  });

  it('is registered with its routes and alarm provider', () => {
    const appPaths = featureRoutes.map((route) => route.path);

    expect(appPaths).toEqual(expect.arrayContaining(['/reminders']));
    expect(featureProviders).toContain(ReminderAlarmProvider);
  });

  it('renders the reminders menu through module UI', () => {
    render(
      <MemoryRouter initialEntries={['/reminders']}>
        <RemindersPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Add new')).toBeTruthy();
  });

  it('rings over any screen when a reminder becomes due', async () => {
    const now = new Date(2026, 11, 20, 10, 0).getTime();
    vi.useFakeTimers();
    vi.setSystemTime(now);
    useRemindersStore.getState().hydrate([
      {
        id: 'r1',
        text: 'Meeting',
        alarmAt: now + 1000,
        createdAt: now,
        notified: false,
      },
    ]);

    render(
      <ReminderAlarmProvider>
        <div>SOME_OTHER_SCREEN</div>
      </ReminderAlarmProvider>
    );

    expect(screen.queryByRole('alertdialog')).toBeNull();

    // Advancing fires the watcher; the async flush lets the lazy overlay load.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
      await import('@/features/reminders/ui/components/reminder-alarm');
    });

    expect(screen.getByText('SOME_OTHER_SCREEN')).toBeTruthy();
    expect(screen.getByRole('alertdialog')).toBeTruthy();
    expect(screen.getByText('Meeting')).toBeTruthy();

    act(() => {
      screen.getByRole('button', { name: 'Stop' }).click();
    });

    expect(screen.queryByRole('alertdialog')).toBeNull();
  });
});
