import SwipeMenu from '@/shared/ui/swipe-menu';
import { useRemindersMenuController } from '@/features/reminders/infrastructure/controllers/use-reminders-menu-controller';

const RemindersPage = () => {
  const { label, onTap, onSwipedLeft, onSwipedRight } =
    useRemindersMenuController();

  return (
    <SwipeMenu
      label={label}
      onTap={onTap}
      onSwipedLeft={onSwipedLeft}
      onSwipedRight={onSwipedRight}
    />
  );
};

export default RemindersPage;
