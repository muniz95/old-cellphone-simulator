import { lazy, ReactNode, Suspense } from 'react';
import { useReminderAlarmController } from '@/features/reminders/infrastructure/controllers/use-reminder-alarm-controller';

// Loaded only when an alarm actually rings (overlay + tone player).
const ReminderAlarm = lazy(
  () => import('@/features/reminders/ui/components/reminder-alarm')
);

interface ReminderAlarmProviderProps {
  children: ReactNode;
}

const ReminderAlarmProvider = ({ children }: ReminderAlarmProviderProps) => {
  const {
    isRinging,
    text,
    alarmLabel,
    color,
    backlightLevel,
    stopAlarm,
    snoozeAlarm,
  } = useReminderAlarmController();

  return (
    <>
      {children}
      {isRinging && (
        <Suspense fallback={null}>
          <ReminderAlarm
            text={text}
            alarmLabel={alarmLabel}
            color={color}
            backlightLevel={backlightLevel}
            onStop={stopAlarm}
            onSnooze={snoozeAlarm}
          />
        </Suspense>
      )}
    </>
  );
};

export default ReminderAlarmProvider;
