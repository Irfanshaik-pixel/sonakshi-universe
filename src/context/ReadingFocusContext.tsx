import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

interface ReadingFocusContextValue {
  focusMode: boolean;
  setFocusMode: (value: boolean) => void;
  toggleFocusMode: () => void;
}

const ReadingFocusContext = createContext<ReadingFocusContextValue | undefined>(undefined);

export function ReadingFocusProvider({ children }: { children: ReactNode }) {
  const [focusMode, setFocusModeState] = useState(false);

  const setFocusMode = useCallback((value: boolean) => {
    setFocusModeState(value);
  }, []);

  const toggleFocusMode = useCallback(() => {
    setFocusModeState((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({ focusMode, setFocusMode, toggleFocusMode }),
    [focusMode, setFocusMode, toggleFocusMode]
  );

  return <ReadingFocusContext.Provider value={value}>{children}</ReadingFocusContext.Provider>;
}

export function useReadingFocus(): ReadingFocusContextValue {
  const ctx = useContext(ReadingFocusContext);
  if (!ctx) {
    throw new Error('useReadingFocus must be used inside ReadingFocusProvider');
  }
  return ctx;
}
