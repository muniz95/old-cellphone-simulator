import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '@/app/providers/i18n';
import AddReminderPage from '@/features/reminders/ui/pages/add-reminder-page';
import {
  resetRemindersStore,
  useRemindersStore,
} from '@/features/reminders/state/reminders-store';
import { resetIndexedDbCache } from '@/shared/hooks/use-indexed-db';
import { resetUiStore, useUiStore } from '@/app/state/ui-store';
import vibration from '@/shared/lib/vibration';

const NOW = new Date(2026, 11, 20, 10, 0);

describe('AddReminderPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
    resetIndexedDbCache();
    resetRemindersStore();
    resetUiStore();
    vi.spyOn(vibration, 'success').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders note, date and time inputs prefilled one hour ahead', () => {
    const { container } = render(<AddReminderPage />);

    const date = container.querySelector('input[name="date"]');
    const time = container.querySelector('input[name="time"]');

    expect(screen.getByRole('textbox')).toBeTruthy();
    expect(date?.getAttribute('type')).toBe('date');
    expect(time?.getAttribute('type')).toBe('time');
    expect((date as HTMLInputElement).value).toBe('2026-12-20');
    expect((time as HTMLInputElement).value).toBe('11:00');
  });

  it('shows a validation error when the note is empty', () => {
    render(<AddReminderPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByRole('alert').textContent).toBe('Write a note');
    expect(useRemindersStore.getState().reminders).toHaveLength(0);
  });

  it('saves the reminder and confirms with the modal', () => {
    render(<AddReminderPage />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Buy milk' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    const [saved] = useRemindersStore.getState().reminders;
    expect(saved).toMatchObject({
      text: 'Buy milk',
      alarmAt: new Date(2026, 11, 20, 11, 0).getTime(),
      notified: false,
    });
    expect(useUiStore.getState().showModal).toBe(true);
    expect(vibration.success).toHaveBeenCalled();
  });
});
