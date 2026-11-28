import React from 'react';
import { ActiveDialogueUI } from '../types/game';
import { PsxDialoguePanel } from './PsxDialoguePanel';

interface DialogueBoxProps {
  dialogue: ActiveDialogueUI;
  lineSeq: number;
  revealed: boolean;
  onTypingComplete: () => void;
  onSelectChoice: (choiceId: string) => void;
  onAdvance: () => void;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({
  dialogue,
  lineSeq,
  revealed,
  onTypingComplete,
  onSelectChoice,
  onAdvance,
}) => {
  const { node } = dialogue;

  return (
    <PsxDialoguePanel
      speaker={node.speaker}
      text={node.text}
      lineSeq={lineSeq}
      revealed={revealed}
      choices={node.choices}
      onTypingComplete={onTypingComplete}
      onAdvance={onAdvance}
      onSelectChoice={onSelectChoice}
    />
  );
};
