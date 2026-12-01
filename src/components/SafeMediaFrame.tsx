import { EditorialPhoto, EmptyMediaSlot } from './media/EditorialMedia';
import { isSafeMediaUrl } from '../lib/mediaUtils';

interface SafeMediaFrameProps {
  src?: string;
  alt: string;
  caption?: string;
  dateLabel?: string;
  placeholderLabel?: string;
  aspectClass?: string;
  className?: string;
  token?: string | null;
}

/**
 * Compatibility wrapper backed by EditorialPhoto + EmptyMediaSlot
 * with lightbox viewing and safe URL enforcement.
 */
export function SafeMediaFrame({
  src,
  alt,
  caption,
  dateLabel,
  placeholderLabel = 'Space reserved for a photograph',
  aspectClass = 'aspect-[4/3]',
  className = '',
}: SafeMediaFrameProps) {
  const validSrc = src && isSafeMediaUrl(src, false) ? src.trim() : '';

  if (!validSrc) {
    return (
      <EmptyMediaSlot
        aspectClass={aspectClass}
        title={alt}
        description={placeholderLabel}
        kind="image"
        className={className}
      />
    );
  }

  return (
    <EditorialPhoto
      src={validSrc}
      alt={alt}
      caption={caption}
      dateLabel={dateLabel}
      aspectClass={aspectClass}
      className={className}
    />
  );
}
