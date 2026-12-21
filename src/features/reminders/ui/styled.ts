import styled from 'styled-components';
import { colors } from '@/shared/styles/tokens';
import { UiButton, UiTextInput } from '@/shared/ui/controls';

const PageContainer = styled.div`
  height: 100%;
  width: 100%;
  display: flex;
  flex-flow: column;
  justify-content: flex-start;
  align-items: center;
  gap: 8px;
  overflow: auto;
`;

const Form = styled.form`
  width: 100%;
  display: flex;
  flex-flow: column;
  gap: 8px;
`;

const Field = styled.label`
  width: 100%;
  display: flex;
  flex-flow: column;
  align-items: flex-start;
  gap: 2px;
`;

const NoteInput = styled(UiTextInput)``;

// The primitive pins `type="text"`; later attrs win, so these reuse its look
// with the native date/time pickers.
const DateInput = styled(UiTextInput).attrs(() => ({
  type: 'date' as string,
}))``;

const TimeInput = styled(UiTextInput).attrs(() => ({
  type: 'time' as string,
}))``;

const ErrorMessage = styled.p`
  margin: 0;
  font-size: 0.8em;
  color: ${colors.textPrimary};
`;

const Actions = styled.div`
  display: flex;
  justify-content: center;
  gap: 12px;
`;

const ActionButton = styled(UiButton)`
  min-width: 30%;
`;

const ItemContent = styled.span<{ $muted: boolean }>`
  display: flex;
  flex-flow: column;
  align-items: center;
  color: ${({ $muted }) => ($muted ? colors.textMuted : 'inherit')};
`;

const ItemLabel = styled.small``;

const EmptyMessage = styled.p`
  margin: 0;
`;

const AlarmOverlay = styled.div<{ $color: string; $backlightLevel: number }>`
  position: fixed;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-flow: column;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 0 15%;
  text-align: center;
  color: ${colors.textPrimary};
  background-color: ${({ $color }) => $color};
  background-image: ${({ $backlightLevel }) =>
    `linear-gradient(rgb(0 0 0 / ${100 - $backlightLevel}%) 0 0)`};
`;

const AlarmTitle = styled.h2`
  margin: 0;
`;

const AlarmText = styled.p`
  margin: 0;
  word-break: break-word;
`;

const S = {
  PageContainer,
  Form,
  Field,
  NoteInput,
  DateInput,
  TimeInput,
  ErrorMessage,
  Actions,
  ActionButton,
  ItemContent,
  ItemLabel,
  EmptyMessage,
  AlarmOverlay,
  AlarmTitle,
  AlarmText,
};

export default S;
