import useTranslation from '@/shared/hooks/use-translation';
import Blink from '@/shared/ui/blink';
import { ALARM_BLINK_INTERVAL_MS } from '@/features/reminders/application/alarm';
import useAlarmSound from '@/features/reminders/infrastructure/hooks/use-alarm-sound';
import S from '@/features/reminders/ui/styled';

interface ReminderAlarmProps {
  text: string;
  alarmLabel: string;
  color: string;
  backlightLevel: number;
  onStop: () => void;
  onSnooze: () => void;
}

const ReminderAlarm = ({
  text,
  alarmLabel,
  color,
  backlightLevel,
  onStop,
  onSnooze,
}: ReminderAlarmProps) => {
  const { t } = useTranslation(['reminders']);
  useAlarmSound();

  return (
    <S.AlarmOverlay
      role="alertdialog"
      aria-label={t('alarmTitle')}
      $color={color}
      $backlightLevel={backlightLevel}
    >
      <Blink interval={ALARM_BLINK_INTERVAL_MS}>
        <S.AlarmTitle>{t('alarmTitle')}</S.AlarmTitle>
      </Blink>
      <S.AlarmText>{text}</S.AlarmText>
      <small>{alarmLabel}</small>
      <S.Actions>
        <S.ActionButton type="button" onClick={onSnooze}>
          {t('snooze')}
        </S.ActionButton>
        <S.ActionButton type="button" onClick={onStop} autoFocus>
          {t('stop')}
        </S.ActionButton>
      </S.Actions>
    </S.AlarmOverlay>
  );
};

export default ReminderAlarm;
