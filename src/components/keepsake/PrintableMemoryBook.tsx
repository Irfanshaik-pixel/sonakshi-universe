import { useMemo } from 'react';
import { useKeepsake } from '../../context/KeepsakeContext';
import { useUniverse } from '../../context/UniverseContext';
import { BloomingPeonySvg } from '../opening/FloralSvgArtwork';
import { filterPrintableCollection, resolveKeepsakeCollection } from './keepsakeResolver';

function formatPrintDate(ts: number): string {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function PrintableMemoryBook() {
  const { marks, printSections } = useKeepsake();
  const { contributors, wishes } = useUniverse();

  const collection = useMemo(() => {
    const resolved = resolveKeepsakeCollection({ marks, contributors, wishes });
    return filterPrintableCollection(resolved, printSections);
  }, [marks, contributors, wishes, printSections]);

  const generatedLabel = useMemo(
    () =>
      new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    []
  );

  if (!collection.hasAnyPrintContent) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="hidden print:block memory-book-print-root bg-white text-[#1F1416] max-w-[176mm] mx-auto font-sans"
    >
      {/* 1. Quiet Editorial Cover Page */}
      <section className="memory-book-cover flex flex-col justify-between py-12 px-4 text-center border border-[#D9C6B8]/70 bg-[#FFFDF9]">
        <div className="pt-8 space-y-2">
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#7A3548]">
            Private Archive · Kept Pages
          </p>
        </div>

        <div className="my-auto py-16 space-y-6 max-w-md mx-auto">
          <div className="flex justify-center">
            <BloomingPeonySvg tone="blush" size={76} animateBloom={false} />
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-[40px] leading-[1.08] text-[#3E1924] tracking-tight">
              A Universe Called Sonakshi
            </h1>
            <p className="font-display italic text-[22px] text-[#6E3B4A]">
              My Memory Book
            </p>
          </div>

          <div className="w-20 h-px bg-[#C7A78B] mx-auto" />

          <p className="text-xs leading-relaxed text-[#5C4448]">
            A quiet keepsake gathering saved chapters, margin notes, birthday wishes, and letters
            preserved word for word.
          </p>
        </div>

        <div className="pb-4 space-y-1 text-[10px] tracking-[0.18em] uppercase text-[#7A6366]">
          <p>Compiled {generatedLabel}</p>
        </div>
      </section>

      {/* 2. Section I: Favourite Chapters (Non-Empty Only) */}
      {collection.favouriteChapters.length > 0 && (
        <section className="memory-book-section pt-8 pb-6 space-y-5">
          <header className="memory-book-section-heading border-b border-[#C7A78B]/55 pb-3">
            <p className="text-[9.5px] tracking-[0.24em] uppercase text-[#7A3548]">
              Kept Close
            </p>
            <h2 className="font-display text-[28px] text-[#3E1924] leading-tight mt-0.5">
              Favourite Chapters
            </h2>
          </header>

          <div className="space-y-4">
            {collection.favouriteChapters.map((item) => (
              <article
                key={`print-fav-${item.memoryId}`}
                className="memory-book-keep-together border-l-2 border-[#D497A7] pl-4 py-1 space-y-1"
              >
                <p className="text-[9.5px] tracking-[0.18em] uppercase text-[#7A6366]">
                  {item.contextLabel}
                </p>
                <h3 className="font-display text-[20px] text-[#2C1919] leading-snug">
                  {item.title}
                </h3>
                {item.subtitle && (
                  <p className="text-xs text-[#5C4448]">{item.subtitle}</p>
                )}
                {item.note && (
                  <p className="font-display italic text-[15px] text-[#4C232A] pt-1">
                    “{item.note}”
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 3. Section II: Personal Margin Notes (Non-Empty Only) */}
      {collection.personalNotes.length > 0 && (
        <section className="memory-book-section pt-8 pb-6 space-y-5">
          <header className="memory-book-section-heading border-b border-[#C7A78B]/55 pb-3">
            <p className="text-[9.5px] tracking-[0.24em] uppercase text-[#7A3548]">
              Written In The Margins
            </p>
            <h2 className="font-display text-[28px] text-[#3E1924] leading-tight mt-0.5">
              Personal Notes
            </h2>
          </header>

          <div className="space-y-4">
            {collection.personalNotes.map((entry) => {
              const dateText = formatPrintDate(entry.updatedAt);
              return (
                <article
                  key={`print-note-${entry.memoryId}`}
                  className="memory-book-keep-together rounded-lg border border-[#E4D5C7] bg-[#FFFDF9] px-4 py-3 space-y-1.5"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="text-[10px] tracking-[0.16em] uppercase text-[#7A3548]">
                      {entry.contextTitle}
                    </p>
                    {dateText && (
                      <span className="text-[9.5px] text-[#7A6366] shrink-0">
                        {dateText}
                      </span>
                    )}
                  </div>
                  <p className="font-display italic text-[16px] leading-relaxed text-[#2C1919]">
                    “{entry.note}”
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Section III: Birthday Wishes (Non-Empty Only) */}
      {collection.birthdayWishes.length > 0 && (
        <section className="memory-book-section pt-8 pb-6 space-y-5">
          <header className="memory-book-section-heading border-b border-[#C7A78B]/55 pb-3">
            <p className="text-[9.5px] tracking-[0.24em] uppercase text-[#7A3548]">
              Messages From Your People
            </p>
            <h2 className="font-display text-[28px] text-[#3E1924] leading-tight mt-0.5">
              Birthday Wishes
            </h2>
          </header>

          <div className="space-y-5">
            {collection.birthdayWishes.map((wish) => (
              <article
                key={`print-wish-${wish.id}`}
                className="memory-book-keep-together rounded-lg border border-[#E4D5C7] bg-[#FFFDF9] px-4 py-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EDE1D6] pb-1.5">
                  <p className="font-display text-[20px] text-[#3E1924]">
                    {wish.authorName}
                  </p>
                  {wish.relationship && (
                    <span className="text-[9.5px] tracking-[0.16em] uppercase text-[#7A6366]">
                      {wish.relationship}
                    </span>
                  )}
                </div>

                {wish.title && (
                  <p className="text-xs font-medium text-[#4C232A]">{wish.title}</p>
                )}

                {wish.body && (
                  <p className="text-[12.5px] leading-relaxed text-[#2C1919] whitespace-pre-line">
                    {wish.body}
                  </p>
                )}

                {wish.birthdayWish && (
                  <p className="text-[12px] leading-relaxed text-[#4C232A]">
                    <span className="font-medium uppercase text-[9.5px] tracking-[0.14em] text-[#7A3548] mr-1.5">
                      Wish:
                    </span>
                    {wish.birthdayWish}
                  </p>
                )}

                {wish.sharedMemory && (
                  <p className="text-[12px] leading-relaxed text-[#4C232A]">
                    <span className="font-medium uppercase text-[9.5px] tracking-[0.14em] text-[#7A3548] mr-1.5">
                      Shared Memory:
                    </span>
                    {wish.sharedMemory}
                  </p>
                )}

                {wish.optionalSurprise && (
                  <p className="text-[12px] leading-relaxed text-[#4C232A]">
                    <span className="font-medium uppercase text-[9.5px] tracking-[0.14em] text-[#7A3548] mr-1.5">
                      Note:
                    </span>
                    {wish.optionalSurprise}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 5. Section IV: Birthday Letters (Verbatim Preservation Across Page Breaks) */}
      {collection.birthdayLetters.length > 0 && (
        <section className="memory-book-section pt-8 pb-6 space-y-8">
          <header className="memory-book-section-heading border-b border-[#C7A78B]/55 pb-3">
            <p className="text-[9.5px] tracking-[0.24em] uppercase text-[#7A3548]">
              Preserved Word For Word
            </p>
            <h2 className="font-display text-[28px] text-[#3E1924] leading-tight mt-0.5">
              Birthday Letters
            </h2>
          </header>

          <div className="space-y-8">
            {collection.birthdayLetters.map((letter) => (
              <article
                key={`print-letter-${letter.id}`}
                className="memory-book-letter-flow border-t border-[#E4D5C7] pt-5 space-y-3"
              >
                <header className="memory-book-letter-header space-y-1">
                  <p className="text-[9.5px] tracking-[0.18em] uppercase text-[#7A3548]">
                    {String(letter.orderNumber).padStart(2, '0')} · {letter.attributionLabel}
                  </p>
                  <h3 className="font-display text-[24px] text-[#3E1924] leading-snug">
                    {letter.title}
                  </h3>
                  {letter.subtitle && (
                    <p className="text-xs text-[#5C4448]">{letter.subtitle}</p>
                  )}
                </header>

                <div className="space-y-2.5 pt-1">
                  {letter.paragraphs.map((para) => {
                    if (para.tone === 'empty_notice') return null;

                    if (para.tone === 'section_label') {
                      return (
                        <p
                          key={para.id}
                          className="memory-book-section-heading pt-2 text-[9.5px] tracking-[0.2em] uppercase text-[#7A3548]"
                        >
                          {para.lines.join(' ')}
                        </p>
                      );
                    }

                    if (para.tone === 'signature') {
                      return (
                        <div
                          key={para.id}
                          className="memory-book-paragraph pt-2 text-right font-display italic text-[17px] text-[#4C232A]"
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
                        className={`memory-book-paragraph leading-[1.72] text-[#221618] ${
                          para.tone === 'salutation'
                            ? 'font-display text-[17px] font-medium text-[#3E1924]'
                            : para.tone === 'emphasis'
                              ? 'font-display italic text-[17px] text-[#4C232A]'
                              : para.tone === 'ps'
                                ? 'text-[12px] italic text-[#5C4448] pt-1 border-t border-[#EDE1D6]'
                                : 'text-[12.5px]'
                        }`}
                      >
                        {para.lines.map((line, i) => (
                          <p key={i} className="whitespace-pre-line">
                            {line}
                          </p>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
