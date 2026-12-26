import { useOptionalChamberCompanions } from '../companions/ChamberCompanionContext';
import { ChamberCompanionStage } from '../companions/ChamberCompanionStage';

/**
 * Architectural foreground plinth embedded inside the Grand Atrium stonework
 * housing Zara and Ash directly on the Atrium steps and compass border.
 */
export function CompanionSanctuaryAlcove() {
  const companions = useOptionalChamberCompanions();

  if (!companions) return null;

  return (
    <div
      data-companion-anchor="atrium-sanctuary"
      className="relative w-full pt-2 sm:pt-3"
    >
      <ChamberCompanionStage surfaceLabel="Grand Atrium carved steps with Zara and Ash" />
    </div>
  );
}
