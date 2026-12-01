import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import type { ZaraDialogueMessage } from '../../types/secretChamber';

export function ZaraDialogue({
  message,
  onDismiss,
  align = 'left',
}: {
  message: ZaraDialogueMessage | null;
  onDismiss: () => void;
  align?: 'left' | 'right' | 'center';
}) {
  const alignClasses =
    align === 'right'
      ? 'right-0 origin-bottom-right'
      : align === 'center'
        ? 'left-1/2 -translate-x-1/2 origin-bottom'
        : 'left-0 origin-bottom-left';

  return (
    <AnimatePresence mode="wait">
      {message && (
        <motion.div
          key={message.id}
          initial={{ opacity: 0, y: 10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.97 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          role="status"
          aria-live="polite"
          className={`pointer-events-auto absolute bottom-full mb-3 z-40 w-[260px] sm:w-[295px] rounded-xl bg-[#180C12]/95 border border-[#D4AF6A]/45 px-4 py-3 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.85)] backdrop-blur-md ${alignClasses}`}
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="space-y-1 min-w-0">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#D4AF6A]">
                Zara
              </p>
              <p className="text-xs sm:text-[13px] text-[#F3E5C8] leading-relaxed">
                “{message.text}”
              </p>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close Zara dialogue"
              className="w-6 h-6 rounded-md text-[#B8A59A] hover:text-[#F3E5C8] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div
            aria-hidden="true"
            className={`absolute -bottom-1.5 w-3 h-3 rotate-45 bg-[#180C12] border-r border-b border-[#D4AF6A]/45 ${
              align === 'right'
                ? 'right-7'
                : align === 'center'
                  ? 'left-1/2 -translate-x-1/2'
                  : 'left-7'
            }`}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
