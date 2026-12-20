import { useEffect } from 'react';
import { useUiStore } from '@/app/state/ui-store';

export const useRemindersThirdLevel = () => {
  const setThirdLevel = useUiStore((state) => state.setThirdLevel);

  useEffect(() => {
    setThirdLevel(1);
  }, [setThirdLevel]);
};
