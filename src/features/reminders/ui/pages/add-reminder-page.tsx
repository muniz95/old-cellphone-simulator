import useTranslation from '@/shared/hooks/use-translation';
import { useAddReminderController } from '@/features/reminders/infrastructure/controllers/use-add-reminder-controller';
import S from '@/features/reminders/ui/styled';

const AddReminderPage = () => {
  const { t } = useTranslation(['reminders']);
  const {
    text,
    date,
    time,
    error,
    maxLength,
    handleTextChange,
    handleDateChange,
    handleTimeChange,
    saveReminder,
  } = useAddReminderController();

  return (
    <S.PageContainer>
      <S.Form onSubmit={saveReminder} noValidate>
        <S.Field>
          {t('noteLabel')}
          <S.NoteInput
            name="note"
            autoComplete="off"
            maxLength={maxLength}
            value={text}
            onChange={handleTextChange}
          />
        </S.Field>
        <S.Field>
          {t('dateLabel')}
          <S.DateInput name="date" value={date} onChange={handleDateChange} />
        </S.Field>
        <S.Field>
          {t('timeLabel')}
          <S.TimeInput name="time" value={time} onChange={handleTimeChange} />
        </S.Field>
        {error && (
          <S.ErrorMessage role="alert">{t(`errors.${error}`)}</S.ErrorMessage>
        )}
        <S.Actions>
          <S.ActionButton type="submit">{t('save')}</S.ActionButton>
        </S.Actions>
      </S.Form>
    </S.PageContainer>
  );
};

export default AddReminderPage;
