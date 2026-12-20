import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import '@/app/providers/i18n';
import ReminderAlarm from '@/features/reminders/ui/components/reminder-alarm';

describe('ReminderAlarm', () => {
  const renderAlarm = () => {
    const onStop = vi.fn();
    const onSnooze = vi.fn();

    render(
      <ReminderAlarm
        text="Water the plants"
        alarmLabel="20/12/26 10:00"
        color="#c0b400"
        backlightLevel={80}
        onStop={onStop}
        onSnooze={onSnooze}
      />
    );

    return { onStop, onSnooze };
  };

  it('shows the note and alarm time in an alert dialog', () => {
    renderAlarm();

    expect(screen.getByRole('alertdialog', { name: 'Reminder!' })).toBeTruthy();
    expect(screen.getByText('Water the plants')).toBeTruthy();
    expect(screen.getByText('20/12/26 10:00')).toBeTruthy();
  });

  it('forwards stop and snooze', () => {
    const { onStop, onSnooze } = renderAlarm();

    fireEvent.click(screen.getByRole('button', { name: 'Snooze' }));
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));

    expect(onSnooze).toHaveBeenCalledTimes(1);
    expect(onStop).toHaveBeenCalledTimes(1);
  });
});
