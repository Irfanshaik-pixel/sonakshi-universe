import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { usePetWorld } from '../../context/PetWorldContext';
import { PET_PROFILES } from './petAssets';
import { AshPet, ZaraPet, type PetInteractionHandlers } from './PetRenderer';
import { PetAccessibilityControls } from './PetAccessibilityControls';

/**
 * Persistent Global Pet Layer mounted once at the application root.
 * Remains alive across routes, book page turns, chapter transitions,
 * photo lightboxes, and video playback without duplicating instances
 * or blocking underlying page interactions.
 */
export function PetWorldLayer() {
  const {
    pets,
    physicsStore,
    bubbles,
    pawPrints,
    toy,
    preferences,
    effectiveReducedMotion,
    isSuppressedOnRoute,
    handleTap,
    handleDoubleTap,
    handleLongPress,
    handlePetStroke,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    handleAcceptSuggestion,
    handleDismissBubble,
  } = usePetWorld();

  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = () => setIsCompactViewport(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handlers = useMemo<PetInteractionHandlers>(
    () => ({
      onTap: handleTap,
      onDoubleTap: handleDoubleTap,
      onLongPress: handleLongPress,
      onPetStroke: handlePetStroke,
      onDragStart: handleDragStart,
      onDragMove: handleDragMove,
      onDragEnd: handleDragEnd,
      onAcceptSuggestion: handleAcceptSuggestion,
      onDismissBubble: handleDismissBubble,
    }),
    [
      handleAcceptSuggestion,
      handleDismissBubble,
      handleDoubleTap,
      handleDragEnd,
      handleDragMove,
      handleDragStart,
      handleLongPress,
      handlePetStroke,
      handleTap,
    ]
  );

  if (isSuppressedOnRoute) return null;

  return (
    <>
      {preferences.enabled && (
        <div
          data-pet-layer="true"
          aria-label="Zara and Ash interactive companions"
          className="fixed inset-0 z-40 pointer-events-none overflow-hidden"
        >
          {/* Subtle Fading Paw-Print Trail */}
          {!effectiveReducedMotion &&
            pawPrints.map((mark) => (
              <motion.svg
                key={mark.id}
                viewBox="0 0 20 20"
                initial={{ opacity: 0.45, scale: 0.85 }}
                animate={{ opacity: 0, scale: 1 }}
                transition={{ duration: 2.2, ease: 'easeOut' }}
                style={{
                  position: 'fixed',
                  left: Math.round(mark.x - 6),
                  top: Math.round(mark.y - 6),
                  width: 12,
                  height: 12,
                  transform: `rotate(${Math.round(mark.angle + 90)}deg)`,
                  color: PET_PROFILES[mark.petId].pawColor,
                }}
                fill="currentColor"
                aria-hidden="true"
              >
                <ellipse cx="10" cy="12.8" rx="3.4" ry="2.6" />
                <circle cx="6.2" cy="8.5" r="1.4" />
                <circle cx="8.8" cy="6.8" r="1.45" />
                <circle cx="11.5" cy="6.8" r="1.45" />
                <circle cx="14.0" cy="8.5" r="1.4" />
              </motion.svg>
            ))}

          {/* Small Parchment-Gold Yarn Toy Prop during Two-Cat Toy Play */}
          {toy.active && (
            <motion.div
              animate={{
                x: Math.round(toy.x - 11),
                y: Math.round(toy.y - 11),
                rotate: toy.rotation,
              }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="fixed top-0 left-0 w-[22px] h-[22px] pointer-events-none z-10"
            >
              <svg viewBox="0 0 24 24" className="w-full h-full drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]">
                <circle cx="12" cy="12" r="9" fill="#D49A6A" stroke="#6E3B1E" strokeWidth="1.3" />
                <path
                  d="M5 10 Q12 6 19 11 M5 14 Q12 10 19 15 M8 5 Q14 12 9 19 M14 4 Q10 12 16 19"
                  stroke="#F7DFC2"
                  strokeWidth="1"
                  fill="none"
                  opacity="0.7"
                />
              </svg>
            </motion.div>
          )}

          {/* Single Unique Persistent Instances of Zara & Ash (depth sorted live by zIndex in 60fps renderer) */}
          <ZaraPet
            pet={pets.zara}
            physicsStore={physicsStore}
            bubble={bubbles.zara}
            reducedMotion={effectiveReducedMotion}
            dragEnabled={preferences.dragEnabled}
            isCompactViewport={isCompactViewport}
            handlers={handlers}
          />
          <AshPet
            pet={pets.ash}
            physicsStore={physicsStore}
            bubble={bubbles.ash}
            reducedMotion={effectiveReducedMotion}
            dragEnabled={preferences.dragEnabled}
            isCompactViewport={isCompactViewport}
            handlers={handlers}
          />
        </div>
      )}

      <PetAccessibilityControls />
    </>
  );
}
