import { useEffect, useRef, useState } from 'react';

export const DIALOGUE_CHARS_PER_SEC = 40;

export function useTypewriterText(
  text: string,
  lineSeq: number,
  revealed: boolean,
  onComplete?: () => void,
): { shownText: string; isTyping: boolean } {
  const [shownCount, setShownCount] = useState<number>(() =>
    revealed ? text.length : 0,
  );
  const completedRef = useRef<boolean>(revealed);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    completedRef.current = revealed || text.length === 0;
    if (revealed || text.length === 0) {
      setShownCount(text.length);
      return;
    }

    setShownCount(0);
    const startAt = performance.now();
    const interval = window.setInterval(() => {
      const elapsedSec = (performance.now() - startAt) / 1000;
      const nextCount = Math.min(
        text.length,
        Math.floor(elapsedSec * DIALOGUE_CHARS_PER_SEC) + 1,
      );
      setShownCount(nextCount);
      if (nextCount >= text.length) {
        window.clearInterval(interval);
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current?.();
        }
      }
    }, 24);

    return () => {
      window.clearInterval(interval);
    };
  }, [text, lineSeq]);

  useEffect(() => {
    if (revealed && shownCount < text.length) {
      completedRef.current = true;
      setShownCount(text.length);
    }
  }, [revealed, text.length, shownCount]);

  const effectiveCount = revealed ? text.length : Math.min(text.length, shownCount);
  return {
    shownText: text.slice(0, effectiveCount),
    isTyping: effectiveCount < text.length,
  };
}
