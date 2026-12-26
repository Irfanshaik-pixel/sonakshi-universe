import { useEffect, useState } from 'react';
import { Check, Feather, Heart, X } from 'lucide-react';
import { useKeepsake } from '../../context/KeepsakeContext';

interface MemoryKeepsakeBarProps {
  memoryId: string;
  label?: string;
  /** 'parchment' for the open hardcover book, 'dark' for night-sky editorial pages */
  variant?: 'parchment' | 'dark';
  compact?: boolean;
  className?: string;
}

export function MemoryKeepsakeBar({
  memoryId,
  label = 'this memory',
  variant = 'dark',
  compact = false,
  className = '',
}: MemoryKeepsakeBarProps) {
  const { getMark, toggleStar, saveNote } = useKeepsake();
  const mark = getMark(memoryId);
  const isStarred = Boolean(mark?.starred);
  const savedNote = mark?.note || '';

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(savedNote);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setDraft(savedNote);
  }, [savedNote, memoryId]);

  const handleSave = () => {
    saveNote(memoryId, draft);
    setEditing(false);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  const isParchment = variant === 'parchment';

  return (
    <div
      data-no-page-drag="true"
      onClick={(e) => e.stopPropagation()}
      className={`w-full ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => toggleStar(memoryId)}
            aria-pressed={isStarred}
            aria-label={isStarred ? `Remove favourite from ${label}` : `Favourite ${label}`}
            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-offset-2 ${
              compact ? 'min-h-[44px] sm:min-h-[38px] text-[10.5px]' : 'min-h-[44px] text-xs'
            } tracking-[0.15em] uppercase ${
              isParchment
                ? isStarred
                  ? 'text-[#7A2337] font-semibold focus-visible:outline-[#7A2337]'
                  : 'text-[#7E5D38] hover:text-[#541524] focus-visible:outline-[#7A2337]'
                : isStarred
                  ? 'text-[#E6C79C] font-medium focus-visible:outline-[#E6C79C]'
                  : 'text-[#C4B7CE] hover:text-[#F7F1EB] focus-visible:outline-[#E6C79C]'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                isStarred
                  ? isParchment
                    ? 'fill-[#9E2A3B] text-[#9E2A3B] scale-110'
                    : 'fill-[#E6C79C] text-[#E6C79C] scale-110'
                  : ''
              }`}
              aria-hidden="true"
            />
            <span>{isStarred ? 'Kept Close' : 'Favourite'}</span>
          </button>

          <span
            aria-hidden="true"
            className={isParchment ? 'text-[#9A743B]/45' : 'text-white/20'}
          >
            ·
          </span>

          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            aria-expanded={editing}
            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-offset-2 ${
              compact ? 'min-h-[44px] sm:min-h-[38px] text-[10.5px]' : 'min-h-[44px] text-xs'
            } tracking-[0.15em] uppercase ${
              isParchment
                ? 'text-[#7E5D38] hover:text-[#541524] focus-visible:outline-[#7A2337]'
                : 'text-[#C4B7CE] hover:text-[#E6C79C] focus-visible:outline-[#E6C79C]'
            }`}
          >
            <Feather className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{savedNote ? 'Margin Note' : 'Add Margin Note'}</span>
          </button>
        </div>

        {justSaved && (
          <span
            className={`inline-flex items-center gap-1 text-[10.5px] tracking-[0.14em] uppercase ${
              isParchment ? 'text-[#6E2133]' : 'text-[#7DD3A8]'
            }`}
          >
            <Check className="w-3 h-3" aria-hidden="true" />
            <span>Saved</span>
          </span>
        )}
      </div>

      {/* Existing margin note preview when not editing */}
      {!editing && savedNote && (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className={`mt-1.5 w-full text-left rounded-md px-3 py-2 transition-colors cursor-pointer ${
            isParchment
              ? 'border border-[#9A743B]/30 bg-[#F4E6CE]/65 hover:bg-[#EFE0C3] text-[#4C232A]'
              : 'border border-[#E6C79C]/22 bg-[#160C22]/75 hover:border-[#E6C79C]/45 text-[#E8DCED]'
          }`}
        >
          <p
            className={`text-[10px] tracking-[0.18em] uppercase mb-0.5 ${
              isParchment ? 'text-[#8A673B]' : 'text-[#E6C79C]/85'
            }`}
          >
            Your Margin Note
          </p>
          <p
            className={`leading-snug ${
              isParchment ? 'font-hand text-[17px] text-[#541524]' : 'font-display italic text-[15px] text-[#F7F1EB]'
            }`}
          >
            “{savedNote}”
          </p>
        </button>
      )}

      {/* Inline private margin note editor */}
      {editing && (
        <div
          className={`mt-2 rounded-lg p-3 space-y-2.5 ${
            isParchment
              ? 'border border-[#9A743B]/45 bg-[#FBF4E5] text-[#2C1919] shadow-sm'
              : 'border border-[#E6C79C]/30 bg-[#130B1E]/95 text-[#F7F1EB] shadow-lg'
          }`}
        >
          <label
            htmlFor={`margin-note-${memoryId}`}
            className={`block text-[10px] tracking-[0.18em] uppercase ${
              isParchment ? 'text-[#7E5D38]' : 'text-[#E6C79C]'
            }`}
          >
            Private Margin Note · {draft.length}/280
          </label>
          <textarea
            id={`margin-note-${memoryId}`}
            rows={2}
            maxLength={280}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a quiet note to keep in the margin..."
            className={`w-full rounded-md px-3 py-2 text-sm leading-relaxed resize-none focus:outline-none ${
              isParchment
                ? 'bg-[#FFFDF8] border border-[#A8824B]/45 text-[#2C1919] placeholder:text-[#8E7358] focus:border-[#541524]'
                : 'bg-[#0C0714] border border-white/15 text-[#F7F1EB] placeholder:text-[#998CA8] focus:border-[#E6C79C]'
            }`}
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setDraft(savedNote);
                setEditing(false);
              }}
              className={`min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1 px-3 py-1 rounded-md text-[10.5px] tracking-[0.14em] uppercase cursor-pointer transition-colors ${
                isParchment
                  ? 'text-[#6D4D3D] hover:bg-[#EFE0C3]'
                  : 'text-[#C4B7CE] hover:text-[#F7F1EB] hover:bg-white/5'
              }`}
            >
              <X className="w-3 h-3" aria-hidden="true" />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className={`min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1 rounded-md text-[10.5px] tracking-[0.14em] uppercase font-medium cursor-pointer transition-colors ${
                isParchment
                  ? 'bg-[#541524] hover:bg-[#6B1C2F] text-[#FAF0DE]'
                  : 'bg-[#E6C79C] hover:bg-[#F3DAB4] text-[#110A18]'
              }`}
            >
              <Check className="w-3 h-3" aria-hidden="true" />
              <span>Save Note</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
