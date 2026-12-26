import { HelpCircle, Sparkles } from 'lucide-react';
import type {
  ChamberPuzzleSpec,
  CompanionAnchorCue,
} from '../../../../shared/chamber/puzzleTypes';
import type { PetId } from '../../pets/petTypes';
import { getApprovedProfileSnapshot } from '../companions/ChamberCompanionAnimations';
import {
  buildCompanionThreeTierHint,
  HINT_TIER_LABELS,
} from '../companions/ChamberCompanionInteractions';
import type {
  CompanionHintDelivery,
  HintTierNumber,
} from '../companions/ChamberCompanionTypes';

interface HintProgressBarProps {
  spec?: ChamberPuzzleSpec;
  hints: [string, string, string];
  revealedCount: number;
  companionAnchor: CompanionAnchorCue;
  disabled?: boolean;
  onRequestNextHint: () => void;
}

export function HintProgressBar({
  spec,
  hints,
  revealedCount,
  companionAnchor,
  disabled = false,
  onRequestNextHint,
}: HintProgressBarProps) {
  const safeCount = Math.max(0, Math.min(3, revealedCount));
  const nextAvailable = safeCount < 3;
  const nextTier = Math.min(3, safeCount + 1) as HintTierNumber;

  const fallbackSpeaker: PetId =
    companionAnchor.recommendedCompanion === 'ash' ? 'ash' : 'zara';
  const companionProfile = getApprovedProfileSnapshot(fallbackSpeaker);
  const previewPortraitUrl = companionProfile.clips.curious.frames[0];

  return (
    <section
      aria-label="Chamber guidance and Zara and Ash hints"
      data-companion-anchor={companionAnchor.anchorId}
      data-companion-speaker={companionAnchor.recommendedCompanion}
      className="rounded-2xl border border-[#D4AF6A]/25 bg-[#11060B]/92 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF6A]/15 pb-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#D4AF6A]" aria-hidden="true" />
          <h3 className="text-xs tracking-[0.18em] uppercase text-[#F5D896]">
            Guidance Ledger ({safeCount} / 3 Tiers)
          </h3>
        </div>

        <button
          type="button"
          disabled={disabled || !nextAvailable}
          onClick={onRequestNextHint}
          className={`min-h-[40px] px-3.5 py-2 rounded-lg border text-xs tracking-[0.14em] uppercase transition-colors ${
            disabled || !nextAvailable
              ? 'border-[#D4AF6A]/15 bg-[#0C0508] text-[#78665D] cursor-not-allowed'
              : 'border-[#D4AF6A]/45 bg-[#230B13] text-[#FFF1CF] hover:border-[#F5D896] cursor-pointer'
          }`}
        >
          {disabled
            ? 'Awaiting Published Content'
            : nextAvailable
              ? `Ask for Tier ${nextTier} (${HINT_TIER_LABELS[nextTier]})`
              : 'All 3 Tiers Revealed'}
        </button>
      </div>

      {safeCount > 0 ? (
        <ol className="space-y-3">
          {hints.slice(0, safeCount).map((rawHint, idx) => {
            const tier = (idx + 1) as HintTierNumber;
            const delivery: CompanionHintDelivery = spec
              ? buildCompanionThreeTierHint(spec, tier)
              : {
                  tier,
                  tierTitle: HINT_TIER_LABELS[tier],
                  speaker: fallbackSpeaker,
                  speakerLabel: fallbackSpeaker === 'ash' ? 'Ash' : 'Zara',
                  introLine: 'A quiet observation:',
                  hintText: rawHint,
                };
            const speakerProfile = getApprovedProfileSnapshot(delivery.speaker);
            const badgePortrait = speakerProfile.clips.affectionate.frames[0];

            return (
              <li
                key={tier}
                className="rounded-xl border border-[#D4AF6A]/24 bg-[#0A0306] p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <img
                      src={badgePortrait}
                      alt={delivery.speakerLabel}
                      className="w-6 h-6 rounded-full object-contain bg-[#17090F] border border-[#D4AF6A]/35 p-0.5"
                    />
                    <span
                      className="text-[11px] font-medium uppercase tracking-[0.14em]"
                      style={{ color: speakerProfile.accentColor }}
                    >
                      {delivery.speakerLabel} · Tier {tier} ({delivery.tierTitle})
                    </span>
                  </div>
                </div>
                <p className="text-[11px] italic text-[#A89389]">{delivery.introLine}</p>
                <p className="text-xs text-[#E8D8CE] leading-relaxed">{delivery.hintText}</p>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="text-xs text-[#9E8B80] leading-relaxed">
          {disabled
            ? 'Hints stay gracefully still until Irfan approves and publishes personal content for this chamber.'
            : 'Three graded tiers — Subtle Nudge, Mechanism Clue, and Directional Breakdown — reveal only when you explicitly tap.'}
        </p>
      )}

      {/* Companion Guidance Attunement Footer using approved sprite thumbnail */}
      <div className="rounded-xl border border-[#D4AF6A]/22 bg-[#16080D]/80 px-3.5 py-2.5 flex items-center justify-between gap-3 text-[11px] text-[#CBBBAE]">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={previewPortraitUrl}
            alt={companionProfile.name}
            className="w-7 h-7 rounded-full object-contain bg-[#0B0407] border border-[#D4AF6A]/30 shrink-0 p-0.5"
          />
          <span className="truncate">
            {companionAnchor.recommendedCompanion === 'both'
              ? 'Zara & Ash listening nearby'
              : companionAnchor.recommendedCompanion === 'ash'
                ? 'Ash keeping quiet watch beside the clue'
                : 'Zara watching the mechanism carefully'}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-[#D4AF6A] shrink-0">
          <Sparkles className="w-3 h-3" aria-hidden="true" />
          <span>On Request Only</span>
        </span>
      </div>
    </section>
  );
}
