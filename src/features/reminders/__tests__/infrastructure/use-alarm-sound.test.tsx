import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useAlarmSound from '@/features/reminders/infrastructure/hooks/use-alarm-sound';
import { ALARM_VIBRATION_PATTERN } from '@/features/reminders/application/alarm';
import vibration from '@/shared/lib/vibration';

describe('useAlarmSound', () => {
  beforeEach(() => {
    vi.spyOn(vibration, 'vibrate').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('vibrates with the alarm pattern while mounted', () => {
    renderHook(() => useAlarmSound());

    expect(vibration.vibrate).toHaveBeenCalledWith(ALARM_VIBRATION_PATTERN);
  });

  it('cancels vibration on unmount', () => {
    const { unmount } = renderHook(() => useAlarmSound());
    unmount();

    expect(vibration.vibrate).toHaveBeenLastCalledWith(0);
  });
});
