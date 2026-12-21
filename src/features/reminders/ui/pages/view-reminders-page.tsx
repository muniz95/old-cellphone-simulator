import useTranslation from '@/shared/hooks/use-translation';
import BaseS from '@/shared/ui/base';
import ListItem from '@/shared/ui/list-item';
import { useViewRemindersController } from '@/features/reminders/infrastructure/controllers/use-view-reminders-controller';
import S from '@/features/reminders/ui/styled';

const ViewRemindersPage = () => {
  const { t } = useTranslation(['reminders']);
  const { items, hasSelection, selectReminder, eraseSelected } =
    useViewRemindersController();

  if (items.length === 0) {
    return (
      <S.PageContainer>
        <S.EmptyMessage>{t('empty')}</S.EmptyMessage>
      </S.PageContainer>
    );
  }

  return (
    <S.PageContainer>
      <BaseS.ResultsBox>
        {items.map((item) => (
          <ListItem key={item.id} onClick={() => selectReminder(item.id)}>
            <S.ItemContent $muted={item.notified}>
              <span>
                {item.selected ? '> ' : ''}
                {item.text}
              </span>
              <S.ItemLabel>
                {item.notified ? t('done') : item.alarmLabel}
              </S.ItemLabel>
            </S.ItemContent>
          </ListItem>
        ))}
      </BaseS.ResultsBox>
      <S.Actions>
        <S.ActionButton
          type="button"
          onClick={eraseSelected}
          disabled={!hasSelection}
        >
          {t('erase')}
        </S.ActionButton>
      </S.Actions>
    </S.PageContainer>
  );
};

export default ViewRemindersPage;
