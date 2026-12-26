import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { buildApiHeaders, useUniverse } from './UniverseContext';
import {
  DEFAULT_PRINT_SECTIONS,
  type PrintSectionKey,
  type PrintSectionSelection,
} from '../components/keepsake/keepsakeResolver';

export type { PrintSectionKey, PrintSectionSelection };

export interface KeepsakeMark {
  memoryId: string;
  starred: boolean;
  note: string;
  updatedAt: number;
}

interface KeepsakeContextValue {
  marks: Record<string, KeepsakeMark>;
  starredCount: number;
  notesCount: number;
  getMark: (memoryId: string) => KeepsakeMark | undefined;
  toggleStar: (memoryId: string) => void;
  saveNote: (memoryId: string, note: string) => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  printSections: PrintSectionSelection;
  togglePrintSection: (key: PrintSectionKey) => void;
}

const LOCAL_STORAGE_KEY = 'sonakshi_keepsake_marks_v1';
const PRINT_SECTIONS_STORAGE_KEY = 'sonakshi_print_sections_v1';

const KeepsakeContext = createContext<KeepsakeContextValue | undefined>(undefined);

function normalizeMemoryId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9:_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 78);
}

function readLocalMarks(): Record<string, KeepsakeMark> {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, KeepsakeMark>;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed;
  } catch {
    return {};
  }
}

function writeLocalMarks(marks: Record<string, KeepsakeMark>): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(marks));
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalPrintSections(): PrintSectionSelection {
  try {
    const raw = window.localStorage.getItem(PRINT_SECTIONS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PRINT_SECTIONS };
    const parsed = JSON.parse(raw) as Partial<PrintSectionSelection>;
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_PRINT_SECTIONS };
    return {
      favouriteChapters:
        typeof parsed.favouriteChapters === 'boolean'
          ? parsed.favouriteChapters
          : DEFAULT_PRINT_SECTIONS.favouriteChapters,
      personalNotes:
        typeof parsed.personalNotes === 'boolean'
          ? parsed.personalNotes
          : DEFAULT_PRINT_SECTIONS.personalNotes,
      birthdayWishes:
        typeof parsed.birthdayWishes === 'boolean'
          ? parsed.birthdayWishes
          : DEFAULT_PRINT_SECTIONS.birthdayWishes,
      birthdayLetters:
        typeof parsed.birthdayLetters === 'boolean'
          ? parsed.birthdayLetters
          : DEFAULT_PRINT_SECTIONS.birthdayLetters,
    };
  } catch {
    return { ...DEFAULT_PRINT_SECTIONS };
  }
}

function writeLocalPrintSections(selection: PrintSectionSelection): void {
  try {
    window.localStorage.setItem(PRINT_SECTIONS_STORAGE_KEY, JSON.stringify(selection));
  } catch {
    // Ignore storage quota errors
  }
}

export function KeepsakeProvider({ children }: { children: ReactNode }) {
  const { serverUnlocked } = useUniverse();
  const [marks, setMarks] = useState<Record<string, KeepsakeMark>>(() => readLocalMarks());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [printSections, setPrintSections] = useState<PrintSectionSelection>(() =>
    readLocalPrintSections()
  );

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setDrawerOpen((prev) => !prev), []);
  const togglePrintSection = useCallback((key: PrintSectionKey) => {
    setPrintSections((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      writeLocalPrintSections(next);
      return next;
    });
  }, []);

  // Sync persisted server marks once the visitor session is unlocked
  useEffect(() => {
    if (!serverUnlocked) {
      setDrawerOpen(false);
      return;
    }
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/keepsake/marks', {
          credentials: 'include',
          headers: buildApiHeaders(),
        });
        if (!res.ok || !active) return;
        const data = (await res.json()) as {
          ok?: boolean;
          marks?: Record<string, KeepsakeMark>;
        };
        if (!active || !data.ok || !data.marks) return;

        setMarks((prev) => {
          // Merge by most recent updatedAt so local edits are never clobbered
          const merged: Record<string, KeepsakeMark> = { ...prev };
          for (const [id, remote] of Object.entries(data.marks!)) {
            const local = merged[id];
            if (!local || (remote.updatedAt ?? 0) >= (local.updatedAt ?? 0)) {
              merged[id] = remote;
            }
          }
          writeLocalMarks(merged);
          return merged;
        });
      } catch {
        // Keep local cache gracefully if offline
      }
    })();
    return () => {
      active = false;
    };
  }, [serverUnlocked]);

  const persistRemote = useCallback(
    async (memoryId: string, starred: boolean, note: string) => {
      if (!serverUnlocked) return;
      try {
        await fetch(`/api/keepsake/marks/${encodeURIComponent(memoryId)}`, {
          method: 'PUT',
          credentials: 'include',
          headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ starred, note }),
        });
      } catch {
        // Local storage already persisted optimistically
      }
    },
    [serverUnlocked]
  );

  const toggleStar = useCallback(
    (rawId: string) => {
      const memoryId = normalizeMemoryId(rawId);
      if (!memoryId) return;

      let nextStarred = true;
      let existingNote = '';

      setMarks((prev) => {
        const existing = prev[memoryId];
        nextStarred = !existing?.starred;
        existingNote = existing?.note || '';
        const next = { ...prev };
        if (!nextStarred && !existingNote) {
          delete next[memoryId];
        } else {
          next[memoryId] = {
            memoryId,
            starred: nextStarred,
            note: existingNote,
            updatedAt: Date.now(),
          };
        }
        writeLocalMarks(next);
        return next;
      });

      void persistRemote(memoryId, nextStarred, existingNote);
    },
    [persistRemote]
  );

  const saveNote = useCallback(
    (rawId: string, rawNote: string) => {
      const memoryId = normalizeMemoryId(rawId);
      if (!memoryId) return;
      const trimmed = rawNote.trim().slice(0, 280);

      let nextStarred = false;

      setMarks((prev) => {
        const existing = prev[memoryId];
        nextStarred = Boolean(existing?.starred);
        const next = { ...prev };
        if (!nextStarred && !trimmed) {
          delete next[memoryId];
        } else {
          next[memoryId] = {
            memoryId,
            starred: nextStarred,
            note: trimmed,
            updatedAt: Date.now(),
          };
        }
        writeLocalMarks(next);
        return next;
      });

      void persistRemote(memoryId, nextStarred, trimmed);
    },
    [persistRemote]
  );

  const getMark = useCallback(
    (rawId: string) => {
      const memoryId = normalizeMemoryId(rawId);
      return marks[memoryId];
    },
    [marks]
  );

  const starredCount = useMemo(
    () => Object.values(marks).filter((m) => m.starred).length,
    [marks]
  );

  const notesCount = useMemo(
    () => Object.values(marks).filter((m) => m.note.trim().length > 0).length,
    [marks]
  );

  const value = useMemo<KeepsakeContextValue>(
    () => ({
      marks,
      starredCount,
      notesCount,
      getMark,
      toggleStar,
      saveNote,
      drawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      printSections,
      togglePrintSection,
    }),
    [
      marks,
      starredCount,
      notesCount,
      getMark,
      toggleStar,
      saveNote,
      drawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      printSections,
      togglePrintSection,
    ]
  );

  return <KeepsakeContext.Provider value={value}>{children}</KeepsakeContext.Provider>;
}

export function useKeepsake(): KeepsakeContextValue {
  const ctx = useContext(KeepsakeContext);
  if (!ctx) {
    throw new Error('useKeepsake must be used inside KeepsakeProvider');
  }
  return ctx;
}

export function useOptionalKeepsake(): KeepsakeContextValue | undefined {
  return useContext(KeepsakeContext);
}
