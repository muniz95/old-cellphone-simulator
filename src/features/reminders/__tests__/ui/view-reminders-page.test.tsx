import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '@/app/providers/i18n';
import { useViewRemindersController } from '@/features/reminders/infrastructure/controllers/use-view-reminders-controller';
import ViewRemindersPage from '@/features/reminders/ui/pages/view-reminders-page';

vi.mock(
  '@/features/reminders/infrastructure/controllers/use-view-reminders-controller'
);

const baseController = {
  items: [
    {
      id: 'a',
      text: 'Dentist',
      alarmLabel: '21/12/26 09:15',
      notified: false,
      selected: false,
    },
    {
      id: 'b',
      text: 'Pay rent',
      alarmLabel: '01/12/26 08:00',
      notified: true,
      selected: true,
    },
  ],
  hasSelection: true,
  selectReminder: vi.fn(),
  eraseSelected: vi.fn(),
};

describe('ViewRemindersPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useViewRemindersController).mockReturnValue(baseController);
  });

  it('lists reminders with their alarm label or done state', () => {
    render(<ViewRemindersPage />);

    expect(screen.getByText('Dentist')).toBeTruthy();
    expect(screen.getByText('21/12/26 09:15')).toBeTruthy();
    expect(screen.getByText('> Pay rent')).toBeTruthy();
    expect(screen.getByText('Done')).toBeTruthy();
  });

  it('selects a reminder and erases the selection', () => {
    render(<ViewRemindersPage />);

    fireEvent.click(screen.getAllByTestId('list-item')[0]);
    expect(baseController.selectReminder).toHaveBeenCalledWith('a');

    fireEvent.click(screen.getByRole('button', { name: 'Erase' }));
    expect(baseController.eraseSelected).toHaveBeenCalled();
  });

  it('disables erase when nothing is selected', () => {
    vi.mocked(useViewRemindersController).mockReturnValue({
      ...baseController,
      hasSelection: false,
    });
    render(<ViewRemindersPage />);

    expect(
      (screen.getByRole('button', { name: 'Erase' }) as HTMLButtonElement)
        .disabled
    ).toBe(true);
  });

  it('shows an empty message when there are no reminders', () => {
    vi.mocked(useViewRemindersController).mockReturnValue({
      ...baseController,
      items: [],
      hasSelection: false,
    });
    render(<ViewRemindersPage />);

    expect(screen.getByText('No reminders')).toBeTruthy();
  });
});
