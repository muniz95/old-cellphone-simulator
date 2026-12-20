import { useEffect } from 'react';
import {
  ALARM_TONE,
  ALARM_VIBRATION_PATTERN,
} from '@/features/reminders/application/alarm';
import useRingtone from '@/shared/hooks/use-ringtone';
import vibration from '@/shared/lib/vibration';

/**
 * Loops the alarm tone, with a vibration burst each round, for as long as the
 * calling component is mounted. Unmounting disposes the player (silence).
 */
const useAlarmSound = () => {
  const { play, isPlaying } = useRingtone();

  useEffect(() => {
    if (isPlaying) return;

    play(ALARM_TONE.composition, ALARM_TONE.bpm);
    vibration.vibrate(ALARM_VIBRATION_PATTERN);
  }, [isPlaying, play]);

  useEffect(() => () => vibration.vibrate(0), []);
};

export default useAlarmSound;
