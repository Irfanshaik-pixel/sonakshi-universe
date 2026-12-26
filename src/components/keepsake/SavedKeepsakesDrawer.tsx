import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Feather,
  Heart,
  Mail,
  Printer,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useKeepsake, type PrintSectionKey } from '../../context/KeepsakeContext';
import { useUniverse } from '../../context/UniverseContext';
import { BloomingPeonySvg } from '../opening/FloralSvgArtwork';
import { hasSelectedPrintContent, resolveKeepsakeCollection } from './keepsakeResolver';

function formatDrawerDate(ts: number): string {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function SavedKeepsakesDrawer() {
  const { marks, drawerOpen, closeDrawer, printSections, togglePrintSection } = useKeepsake();
  const { contributors, wishes, deleteWish } = useUniverse();
  const navigate = useNavigate();
  const reducedMotion = Boolean(useReducedMotion());

  const [expandedLetterId, setExpandedLetterId] = useState<string | null>(null);
  const [confirmDeleteWishId, setConfirmDeleteWishId] = useState<string | null>(null);
  const [deletingWishId, setDeletingWishId] = useState<string | null>(null);
  const [wishError, setWishError] = useState<string | null>(null);

  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const collection = useMemo(
    () => resolveKeepsakeCollection({ marks, contributors, wishes }),
    [marks, contributors, wishes]
  );

  const canPrintSelected = useMemo(
    () => hasSelectedPrintContent(collection, printSections),
    [collection, printSections]
  );

  // Close on Escape, lock body scroll, and manage drawer focus
  useEffect(() => {
    if (!drawerOpen) {
      setConfirmDeleteWishId(null);
      setWishError(null);
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 40);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [drawerOpen, closeDrawer]);

  const handleNavigate = (to: string) => {
    closeDrawer();
    navigate(to);
  };

  const handlePrintMemoryBook = () => {
    if (!canPrintSelected) return;
    window.print();
  };

  const handleConfirmDeleteWish = async (wishId: string) => {
    setWishError(null);
    setDeletingWishId(wishId);
    try {
      await deleteWish(wishId);
      setConfirmDeleteWishId(null);
    } catch (err) {
      setWishError(err instanceof Error ? err.message : 'Could not remove this wish right now.');
    } finally {
      setDeletingWishId(null);
    }
  };

  const sectionCheckboxes: Array<{ key: PrintSectionKey; label: string; count: number }> = [
    { key: 'favouriteChapters', label: 'Favourite Chapters', count: collection.favouriteChapters.length },
    { key: 'personalNotes', label: 'Personal Notes', count: collection.personalNotes.length },
    { key: 'birthdayWishes', label: 'Birthday Wishes', count: collection.birthdayWishes.length },
    { key: 'birthdayLetters', label: 'Birthday Letters', count: collection.birthdayLetters.length },
  ];

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.22 }}
          onClick={closeDrawer}
          className="fixed inset-0 z-[65] bg-[#0B0612]/72 backdrop-blur-sm flex justify-end print:hidden"
        >
          <motion.aside
            initial={reducedMotion ? false : { x: 44, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reducedMotion ? undefined : { x: 44, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Saved Keepsakes"
            className="paper-grain-surface text-[#2C1919] w-full max-w-[520px] h-full border-l border-[#B78F64]/45 shadow-2xl flex flex-col"
          >
            {/* Warm Scrapbook Header */}
            <header className="px-5 sm:px-7 pt-5 pb-4 border-b border-[#9A743B]/25 bg-[#FBF4E7]/85 backdrop-blur-sm shrink-0">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <BloomingPeonySvg tone="blush" size={42} animateBloom={false} />
                  <div className="min-w-0">
                    <p className="text-[10px] tracking-[0.22em] uppercase text-[#7A3548]">
                      Personal Keepsakes
                    </p>
                    <h2 className="font-display text-3xl text-[#3E1924] leading-tight">
                      Your Kept Pages
                    </h2>
                  </div>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close Saved Keepsakes drawer"
                  className="w-11 h-11 rounded-full border border-[#9A743B]/35 bg-[#FFFDF9]/80 hover:bg-[#F2E3CA] text-[#4C232A] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#541524]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-2.5 text-xs text-[#5E4145] leading-relaxed">
                Chapters you starred, notes written in the margin, birthday wishes, and letters
                gathered calmly in one place.
              </p>
            </header>

            {/* Four Quiet Scrollable Sections */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-8">
              {/* Section 1: Favourite Chapters */}
              <section aria-labelledby="keepsake-favourites-heading" className="space-y-3">
                <div className="flex items-baseline justify-between gap-2 border-b border-[#9A743B]/20 pb-2">
                  <div className="flex items-center gap-2">
                    <Heart className="w-3.5 h-3.5 text-[#8F2D45]" aria-hidden="true" />
                    <h3
                      id="keepsake-favourites-heading"
                      className="font-display text-2xl text-[#3E1924]"
                    >
                      Favourite Chapters
                    </h3>
                  </div>
                  <span className="text-[11px] tabular-nums text-[#7A5B56]">
                    {collection.favouriteChapters.length}
                  </span>
                </div>

                {collection.favouriteChapters.length === 0 ? (
                  <p className="text-xs italic text-[#6D5352] leading-relaxed py-1">
                    No chapters favourited yet. Tap <span className="not-italic font-medium text-[#541524]">Favourite</span> while reading a chapter or letter page to keep it close.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {collection.favouriteChapters.map((item) => (
                      <li
                        key={`fav-${item.memoryId}`}
                        className="rounded-xl border border-[#9A743B]/24 bg-[#FFFDF8]/88 px-4 py-3 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-[10px] tracking-[0.16em] uppercase text-[#8A5A5E]">
                            {item.contextLabel}
                          </p>
                          <p className="font-display text-xl text-[#3E1924] leading-snug">
                            {item.title}
                          </p>
                          {item.subtitle && (
                            <p className="text-xs text-[#614749] line-clamp-1">
                              {item.subtitle}
                            </p>
                          )}
                          {item.note && (
                            <p className="font-hand text-[17px] text-[#541524] pt-1 leading-snug">
                              “{item.note}”
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleNavigate(item.to)}
                          aria-label={`Revisit ${item.title}`}
                          className="min-h-[40px] shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#9A743B]/30 bg-[#F9EFE0] hover:bg-[#EFE0C7] text-[10.5px] tracking-[0.14em] uppercase text-[#4C232A] transition-colors cursor-pointer"
                        >
                          <span>Open</span>
                          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Section 2: Personal Notes */}
              <section aria-labelledby="keepsake-notes-heading" className="space-y-3">
                <div className="flex items-baseline justify-between gap-2 border-b border-[#9A743B]/20 pb-2">
                  <div className="flex items-center gap-2">
                    <Feather className="w-3.5 h-3.5 text-[#7B527A]" aria-hidden="true" />
                    <h3
                      id="keepsake-notes-heading"
                      className="font-display text-2xl text-[#3E1924]"
                    >
                      Personal Notes
                    </h3>
                  </div>
                  <span className="text-[11px] tabular-nums text-[#7A5B56]">
                    {collection.personalNotes.length}
                  </span>
                </div>

                {collection.personalNotes.length === 0 ? (
                  <p className="text-xs italic text-[#6D5352] leading-relaxed py-1">
                    No margin notes written yet. Add a quiet reflection on any story chapter or friend&apos;s page and it will appear here.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {collection.personalNotes.map((entry) => {
                      const dateText = formatDrawerDate(entry.updatedAt);
                      return (
                        <li
                          key={`note-${entry.memoryId}`}
                          className="rounded-xl border border-[#CBB6E8]/65 bg-[#FFFDF9]/92 px-4 py-3 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[10px] tracking-[0.16em] uppercase text-[#7A3548]">
                                {entry.contextTitle}
                                {dateText ? ` · ${dateText}` : ''}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleNavigate(entry.to)}
                              aria-label={`Revisit ${entry.contextTitle}`}
                              className="min-h-[36px] shrink-0 inline-flex items-center gap-1 px-1.5 text-[10.5px] tracking-[0.14em] uppercase text-[#541524] hover:underline underline-offset-4 cursor-pointer"
                            >
                              <span>Revisit</span>
                              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                          <p className="font-hand text-[19px] text-[#3E1924] leading-snug">
                            “{entry.note}”
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Section 3: Birthday Wishes */}
              <section aria-labelledby="keepsake-wishes-heading" className="space-y-3">
                <div className="flex items-baseline justify-between gap-2 border-b border-[#9A743B]/20 pb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#8A6230]" aria-hidden="true" />
                    <h3
                      id="keepsake-wishes-heading"
                      className="font-display text-2xl text-[#3E1924]"
                    >
                      Birthday Wishes
                    </h3>
                  </div>
                  <span className="text-[11px] tabular-nums text-[#7A5B56]">
                    {collection.birthdayWishes.length}
                  </span>
                </div>

                {wishError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#8F2D45]/30 bg-[#FDECEF] px-3 py-2 text-xs text-[#6E1A2E]"
                  >
                    {wishError}
                  </p>
                )}

                {collection.birthdayWishes.length === 0 ? (
                  <p className="text-xs italic text-[#6D5352] leading-relaxed py-1">
                    Wishes shared through <span className="not-italic font-medium text-[#541524]">Write a Wish</span> will appear here automatically.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {collection.birthdayWishes.map((wish) => {
                      const canDelete = wish.id.startsWith('wish_');
                      const confirmingDelete = confirmDeleteWishId === wish.id;
                      const isDeleting = deletingWishId === wish.id;

                      return (
                        <li
                          key={`wish-${wish.id}`}
                          className="rounded-xl border border-[#F2B8C6]/75 bg-[#FFFDF8]/92 px-4 py-3.5 space-y-2"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2.5">
                            <div className="min-w-0">
                              <p className="font-display text-xl text-[#3E1924] leading-snug">
                                {wish.authorName}
                              </p>
                              {wish.relationship && (
                                <p className="text-[10.5px] tracking-[0.14em] uppercase text-[#7A5B56]">
                                  {wish.relationship}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleNavigate(wish.to)}
                                className="min-h-[38px] inline-flex items-center gap-1 px-2 text-[10.5px] tracking-[0.14em] uppercase text-[#541524] hover:underline underline-offset-4 cursor-pointer"
                              >
                                <span>View Page</span>
                                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                              </button>

                              {canDelete && !confirmingDelete && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setWishError(null);
                                    setConfirmDeleteWishId(wish.id);
                                  }}
                                  aria-label={`Remove wish from ${wish.authorName}`}
                                  title="Remove wish"
                                  className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-[#8F2D45]/22 bg-[#FFF4F6] hover:bg-[#FCE5EA] text-[#7A2337] transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>

                          {confirmingDelete && (
                            <div className="rounded-lg border border-[#8F2D45]/30 bg-[#FFF2F4] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[11px] font-medium text-[#541524]">
                                Remove this birthday wish?
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => setConfirmDeleteWishId(null)}
                                  className="min-h-[36px] px-2.5 py-1 rounded-md border border-[#9A743B]/30 bg-white text-[10.5px] tracking-[0.12em] uppercase text-[#4C232A] hover:bg-[#F7ECDA] cursor-pointer disabled:opacity-50"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => void handleConfirmDeleteWish(wish.id)}
                                  className="min-h-[36px] px-2.5 py-1 rounded-md bg-[#7A2337] hover:bg-[#5E1929] text-[#FFFDF9] text-[10.5px] tracking-[0.12em] uppercase font-medium cursor-pointer disabled:opacity-50"
                                >
                                  {isDeleting ? 'Removing...' : 'Remove'}
                                </button>
                              </div>
                            </div>
                          )}

                          {wish.title && (
                            <p className="text-xs font-medium text-[#541524]">{wish.title}</p>
                          )}
                          {wish.body && (
                            <p className="text-xs leading-relaxed text-[#382325] whitespace-pre-line">
                              {wish.body}
                            </p>
                          )}
                          {wish.birthdayWish && (
                            <p className="text-xs leading-relaxed text-[#4C232A]">
                              <span className="uppercase tracking-[0.12em] text-[10px] text-[#7A3548] mr-1.5">
                                Wish:
                              </span>
                              {wish.birthdayWish}
                            </p>
                          )}
                          {wish.sharedMemory && (
                            <p className="text-xs leading-relaxed text-[#4C232A]">
                              <span className="uppercase tracking-[0.12em] text-[10px] text-[#7A3548] mr-1.5">
                                Memory:
                              </span>
                              {wish.sharedMemory}
                            </p>
                          )}
                          {wish.optionalSurprise && (
                            <p className="text-xs leading-relaxed text-[#4C232A]">
                              <span className="uppercase tracking-[0.12em] text-[10px] text-[#7A3548] mr-1.5">
                                Note:
                              </span>
                              {wish.optionalSurprise}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Section 4: Birthday Letters (Verbatim from Existing Registry) */}
              <section aria-labelledby="keepsake-letters-heading" className="space-y-3">
                <div className="flex items-baseline justify-between gap-2 border-b border-[#9A743B]/20 pb-2">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#5D6A8A]" aria-hidden="true" />
                    <h3
                      id="keepsake-letters-heading"
                      className="font-display text-2xl text-[#3E1924]"
                    >
                      Birthday Letters
                    </h3>
                  </div>
                  <span className="text-[11px] tabular-nums text-[#7A5B56]">
                    {collection.birthdayLetters.length}
                  </span>
                </div>

                {collection.birthdayLetters.length === 0 ? (
                  <p className="text-xs italic text-[#6D5352] leading-relaxed py-1">
                    Letters written for your birthday will gather here as they become ready.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {collection.birthdayLetters.map((letter) => {
                      const isExpanded = expandedLetterId === letter.id;
                      return (
                        <li
                          key={`letter-${letter.id}`}
                          className="rounded-xl border border-[#9A743B]/24 bg-[#FFFDF8]/90 px-4 py-3 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[10px] tracking-[0.16em] uppercase text-[#7A5B56]">
                                {String(letter.orderNumber).padStart(2, '0')} · {letter.name}
                                {letter.relationship ? ` · ${letter.relationship}` : ''}
                              </p>
                              <p className="font-display text-xl text-[#3E1924] leading-snug">
                                {letter.title}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedLetterId((prev) => (prev === letter.id ? null : letter.id))
                              }
                              aria-expanded={isExpanded}
                              className="min-h-[40px] shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#9A743B]/30 bg-[#F9EFE0] hover:bg-[#EFE0C7] text-[10.5px] tracking-[0.14em] uppercase text-[#4C232A] transition-colors cursor-pointer"
                            >
                              <span>{isExpanded ? 'Hide' : 'Read'}</span>
                              {isExpanded ? (
                                <ChevronUp className="w-3 h-3" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="w-3 h-3" aria-hidden="true" />
                              )}
                            </button>
                          </div>

                          {isExpanded && (
                            <div className="pt-2.5 border-t border-[#9A743B]/18 space-y-2.5 text-xs leading-relaxed text-[#2C1919]">
                              {letter.paragraphs.map((para) => {
                                if (para.tone === 'empty_notice') return null;
                                if (para.tone === 'section_label') {
                                  return (
                                    <p
                                      key={para.id}
                                      className="pt-1 text-[10px] tracking-[0.18em] uppercase text-[#7A3548]"
                                    >
                                      {para.lines.join(' ')}
                                    </p>
                                  );
                                }
                                if (para.tone === 'signature') {
                                  return (
                                    <div
                                      key={para.id}
                                      className="pt-1 text-right font-display italic text-base text-[#4C232A]"
                                    >
                                      {para.lines.map((line, i) => (
                                        <p key={i}>{line}</p>
                                      ))}
                                    </div>
                                  );
                                }
                                return (
                                  <div
                                    key={para.id}
                                    className={
                                      para.tone === 'salutation'
                                        ? 'font-display text-base font-medium text-[#3E1924]'
                                        : para.tone === 'emphasis'
                                          ? 'font-display italic text-base text-[#541524]'
                                          : para.tone === 'ps'
                                            ? 'italic text-[#5E4145] pt-1'
                                            : ''
                                    }
                                  >
                                    {para.lines.map((line, i) => (
                                      <p key={i} className="whitespace-pre-line">
                                        {line}
                                      </p>
                                    ))}
                                  </div>
                                );
                              })}

                              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#9A743B]/15">
                                <button
                                  type="button"
                                  onClick={() => handleNavigate(letter.corridorRoute)}
                                  className="inline-flex items-center gap-1 text-[10.5px] tracking-[0.14em] uppercase text-[#7A3548] hover:underline underline-offset-4 cursor-pointer"
                                >
                                  <span>Visit Birthday Corridor</span>
                                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleNavigate(letter.personRoute)}
                                  className="inline-flex items-center gap-1 text-[10.5px] tracking-[0.14em] uppercase text-[#5C4448] hover:underline underline-offset-4 cursor-pointer"
                                >
                                  <span>{letter.name}&apos;s Page</span>
                                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </div>

            {/* Memory Book Section Checkboxes + Print Action */}
            <footer className="px-5 sm:px-7 py-4 border-t border-[#9A743B]/25 bg-[#F7ECDA]/95 shrink-0 space-y-3">
              <fieldset className="space-y-1.5">
                <legend className="text-[10px] tracking-[0.18em] uppercase text-[#6D4D4A]">
                  Include in Memory Book
                </legend>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                  {sectionCheckboxes.map((sec) => {
                    const checked = printSections[sec.key];
                    return (
                      <label
                        key={sec.key}
                        className="min-h-[36px] inline-flex items-center gap-2 text-xs text-[#3E1924] cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePrintSection(sec.key)}
                          className="w-4 h-4 rounded border-[#9A743B]/60 accent-[#4C232A] cursor-pointer shrink-0"
                        />
                        <span className="truncate">{sec.label}</span>
                        <span className="text-[10.5px] tabular-nums text-[#7A5B56]">
                          ({sec.count})
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <button
                type="button"
                onClick={handlePrintMemoryBook}
                disabled={!canPrintSelected}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-xl bg-[#4C232A] hover:bg-[#5E2B34] disabled:opacity-45 disabled:cursor-not-allowed text-[#FBF4E7] text-xs font-medium tracking-[0.15em] uppercase transition-colors cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C232A]"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Create My Memory Book</span>
              </button>
              <p className="text-[11px] text-center text-[#6D5352] flex items-center justify-center gap-1.5">
                <Bookmark className="w-3 h-3 text-[#8A6230] shrink-0" aria-hidden="true" />
                <span>
                  {canPrintSelected
                    ? 'Opens your clean Print / Save as PDF Memory Book'
                    : 'Select at least one non-empty section to print.'}
                </span>
              </p>
            </footer>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
