import { useState } from 'react';
import { CheckCircle2, Eye, MessageSquareHeart } from 'lucide-react';
import type { ChamberPuzzleSpec, ChamberSubmissionPayload } from '../../../../../shared/chamber/puzzleTypes';

interface Props {
  spec: ChamberPuzzleSpec;
  submitting: boolean;
  onDraftChange?: (draft: Record<string, unknown>) => void;
  onSubmit: (payload: ChamberSubmissionPayload) => void;
}

export function ScenarioBranchMechanic({ spec, submitting, onDraftChange, onSubmit }: Props) {
  const scenario = spec.scenarioConfig;
  const stages = scenario?.stages ?? [];

  const [selectedByStage, setSelectedByStage] = useState<Record<string, string>>({});
  const [activeLensByStage, setActiveLensByStage] = useState<Record<string, string>>({});

  if (!scenario) return null;

  const chooseOption = (stageId: string, optionId: string) => {
    setSelectedByStage((prev) => {
      const next = { ...prev, [stageId]: optionId };
      onDraftChange?.({ selectedByStage: next });
      return next;
    });
  };

  const allStagesChosen = stages.every((s) => Boolean(selectedByStage[s.stageId]));

  return (
    <div className="space-y-6">
      {/* Framing Banner — Respectful, Non-Scientific, Multi-Path */}
      <div className="rounded-2xl border border-[#D4AF6A]/25 bg-[#10060B]/92 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <span className="text-[#E8DACB]">{scenario.framingNote}</span>
        <span className="text-[#8DE2D8] font-medium">{scenario.nuancePromise}</span>
      </div>

      {/* Interactive Scenario Moments */}
      <div className="space-y-5">
        {stages.map((stage, idx) => {
          const chosenId = selectedByStage[stage.stageId];
          const perspectives = stage.perspectives ?? [];
          const activeLensId = activeLensByStage[stage.stageId] ?? perspectives[0]?.lensId;
          const activePerspective = perspectives.find((p) => p.lensId === activeLensId);

          return (
            <section
              key={stage.stageId}
              aria-label={`Scenario moment ${idx + 1}`}
              className="rounded-2xl border border-[#D4AF6A]/30 bg-[#0D0509]/95 p-5 space-y-4"
            >
              <div className="space-y-1.5">
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#D4AF6A] flex items-center gap-2">
                  <MessageSquareHeart className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Moment 0{idx + 1} of 0{stages.length}</span>
                </p>
                <h3 className="font-display text-xl text-[#FFF1CF] leading-snug">
                  {stage.prompt}
                </h3>
                {stage.contextNote && (
                  <p className="text-xs text-[#BDA99E] leading-relaxed">{stage.contextNote}</p>
                )}
              </div>

              {/* Dual-Perspective Lens Switcher (Wing III Through Another Lens & variants) */}
              {perspectives.length > 0 && (
                <div className="rounded-xl border border-[#5EEAD4]/28 bg-[#081315]/85 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] tracking-[0.15em] uppercase text-[#5EEAD4] inline-flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Switch Perspective Lens</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {perspectives.map((p) => {
                        const isLens = p.lensId === activeLensId;
                        return (
                          <button
                            key={p.lensId}
                            type="button"
                            onClick={() =>
                              setActiveLensByStage((prev) => ({
                                ...prev,
                                [stage.stageId]: p.lensId,
                              }))
                            }
                            className={`min-h-[34px] px-3 py-1 rounded-lg border text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                              isLens
                                ? 'border-[#5EEAD4] bg-[#133538] text-[#E6FFFA]'
                                : 'border-[#5EEAD4]/25 bg-[#09181A] text-[#9BC4C0]'
                            }`}
                          >
                            {p.speakerLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {activePerspective && (
                    <div className="text-xs space-y-1">
                      <p className="text-[#E5C47E] font-medium">
                        {activePerspective.speakerLabel} · {activePerspective.stance}
                      </p>
                      <p className="text-[#DFCFC5] italic leading-relaxed">
                        {activePerspective.innerThought}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Branching Decision Choices */}
              <div className="space-y-2.5" role="radiogroup" aria-label={stage.prompt}>
                {stage.options.map((opt) => {
                  const selected = chosenId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => chooseOption(stage.stageId, opt.id)}
                      className={`w-full text-left min-h-[54px] rounded-xl border p-3.5 sm:p-4 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                        selected
                          ? 'border-[#5EEAD4] bg-[#0D2325] text-[#F2FFFD]'
                          : 'border-[#D4AF6A]/22 bg-[#14080E] text-[#E5D7CE] hover:border-[#D4AF6A]/60'
                      }`}
                    >
                      <div className="space-y-1">
                        <p className="text-sm leading-relaxed">{opt.label}</p>
                        {selected && (
                          <p className="text-[11px] text-[#8DE2D8]">{opt.toneTag}</p>
                        )}
                      </div>
                      {selected && (
                        <CheckCircle2 className="w-4 h-4 text-[#5EEAD4] shrink-0 mt-1" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={submitting || !allStagesChosen}
          onClick={() =>
            onSubmit({
              mechanic: 'scenario-branch',
              selectedByStage,
            })
          }
          className="min-h-[46px] px-6 py-3 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.18em] uppercase text-[#FFF3DA] hover:shadow-[0_0_24px_rgba(212,175,106,0.3)] disabled:opacity-45 cursor-pointer"
        >
          {submitting
            ? 'Recording Reflection…'
            : allStagesChosen
              ? 'Seal Thoughtful Response'
              : 'Select Responses for All Moments'}
        </button>
      </div>
    </div>
  );
}
