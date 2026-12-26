import { useState } from 'react';
import { Cpu, RotateCw } from 'lucide-react';
import type { ChamberPuzzleSpec, ChamberSubmissionPayload } from '../../../../../shared/chamber/puzzleTypes';
import { evaluateClockmakerCircuit } from '../../../../../shared/chamber/puzzleEvaluators';

interface Props {
  spec: ChamberPuzzleSpec;
  submitting: boolean;
  onDraftChange?: (draft: Record<string, unknown>) => void;
  onSubmit: (payload: ChamberSubmissionPayload) => void;
}

const ELBOW_MODES: Array<{ id: string; label: string }> = [
  { id: 'north-east', label: 'North–East' },
  { id: 'east-south', label: 'East–South' },
  { id: 'south-west', label: 'South–West' },
  { id: 'west-north', label: 'West–North' },
];

export function ClockmakerCircuitMechanic({ submitting, onDraftChange, onSubmit }: Props) {
  const [switches, setSwitches] = useState({ A: false, B: true, C: true, D: false });
  const [elbows, setElbows] = useState({ E1: 'north-east', E2: 'south-west' });

  const status = evaluateClockmakerCircuit(switches, elbows);

  const toggleSwitch = (key: 'A' | 'B' | 'C' | 'D') => {
    setSwitches((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      onDraftChange?.({ switches: next, elbows });
      return next;
    });
  };

  const rotateElbow = (key: 'E1' | 'E2') => {
    setElbows((prev) => {
      const curIdx = ELBOW_MODES.findIndex((m) => m.id === prev[key]);
      const nextMode = ELBOW_MODES[(curIdx + 1) % ELBOW_MODES.length].id;
      const next = { ...prev, [key]: nextMode };
      onDraftChange?.({ switches, elbows: next });
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {/* Live SVG Schematic Trace */}
      <div className="rounded-2xl border border-[#D4AF6A]/30 bg-[#0A0506] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 uppercase tracking-[0.16em] text-[#D4AF6A]">
            <Cpu className="w-4 h-4" aria-hidden="true" />
            <span>Horology Logic Grid</span>
          </span>
          <span className="font-mono tabular-nums text-[#5EEAD4]">
            Mask: {switches.A ? 1 : 0}{switches.B ? 1 : 0}{switches.C ? 1 : 0}{switches.D ? 1 : 0}
          </span>
        </div>

        <svg viewBox="0 0 640 165" className="w-full h-auto" role="img" aria-label="Horology circuit schematic">
          {/* Input Switches */}
          {(['A', 'B', 'C', 'D'] as const).map((k, idx) => {
            const on = switches[k];
            const y = 26 + idx * 36;
            return (
              <g key={k}>
                <circle cx="38" cy={y} r="13" fill={on ? '#134E4A' : '#1E1114'} stroke={on ? '#5EEAD4' : '#7D685E'} strokeWidth="2" />
                <text x="38" y={y + 4} textAnchor="middle" fill={on ? '#CCFBF1' : '#CBBBAE'} fontSize="11" fontWeight="600">
                  {k}
                </text>
                <line x1="51" y1={y} x2="210" y2={y} stroke={on ? '#5EEAD4' : '#4C3D38'} strokeWidth="2" strokeDasharray={on ? undefined : '4 4'} />
              </g>
            );
          })}

          {/* Logic Gates */}
          <rect x="210" y="14" width="145" height="36" rx="8" fill="#14090D" stroke={status.alphaGate ? '#5EEAD4' : '#6B5850'} strokeWidth="1.8" />
          <text x="282" y="36" textAnchor="middle" fill="#F5E7CC" fontSize="11">A AND B</text>

          <rect x="210" y="64" width="145" height="36" rx="8" fill="#14090D" stroke={status.betaGate ? '#5EEAD4' : '#6B5850'} strokeWidth="1.8" />
          <text x="282" y="86" textAnchor="middle" fill="#F5E7CC" fontSize="11">B XOR C</text>

          <rect x="210" y="114" width="145" height="36" rx="8" fill="#14090D" stroke={status.gammaGate ? '#5EEAD4' : '#6B5850'} strokeWidth="1.8" />
          <text x="282" y="136" textAnchor="middle" fill="#F5E7CC" fontSize="11">(NOT C) AND D</text>

          {/* Conduits to Relays */}
          <line x1="355" y1="32" x2="500" y2="32" stroke={status.alphaEnergized ? '#5EEAD4' : '#4C3D38'} strokeWidth="2.5" />
          <line x1="355" y1="82" x2="500" y2="82" stroke={status.betaEnergized ? '#5EEAD4' : '#4C3D38'} strokeWidth="2.5" />
          <line x1="355" y1="132" x2="500" y2="132" stroke={status.gammaEnergized ? '#5EEAD4' : '#4C3D38'} strokeWidth="2.5" />

          {/* Relay Lamps */}
          {[
            { label: 'Relay Alpha', y: 32, lit: status.alphaEnergized },
            { label: 'Relay Beta', y: 82, lit: status.betaEnergized },
            { label: 'Relay Gamma', y: 132, lit: status.gammaEnergized },
          ].map((r) => (
            <g key={r.label}>
              <rect x="500" y={r.y - 16} width="124" height="32" rx="8" fill={r.lit ? '#0B2B2C' : '#13090C'} stroke={r.lit ? '#5EEAD4' : '#6B5850'} strokeWidth="1.8" />
              <text x="562" y={r.y + 4} textAnchor="middle" fill={r.lit ? '#CCFBF1' : '#9E8B80'} fontSize="11">
                {r.label} {r.lit ? '✓' : ''}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Controls: 4 Brass Switches + 2 Rotatable Elbows */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-7 grid grid-cols-2 gap-3">
          {(['A', 'B', 'C', 'D'] as const).map((k) => {
            const on = switches[k];
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => toggleSwitch(k)}
                className={`min-h-[60px] rounded-xl border px-4 py-3 flex items-center justify-between transition-colors cursor-pointer ${
                  on
                    ? 'border-[#5EEAD4] bg-[#0B2224] text-[#E6FFFA]'
                    : 'border-[#D4AF6A]/25 bg-[#12070C] text-[#CBBBAE] hover:border-[#D4AF6A]'
                }`}
              >
                <span className="font-display text-lg">Switch {k}</span>
                <span className="font-mono text-xs uppercase tracking-[0.14em]">
                  {on ? 'ON (1)' : 'OFF (0)'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="md:col-span-5 grid grid-cols-1 gap-3">
          {(['E1', 'E2'] as const).map((ek) => {
            const curLabel = ELBOW_MODES.find((m) => m.id === elbows[ek])?.label ?? elbows[ek];
            return (
              <button
                key={ek}
                type="button"
                onClick={() => rotateElbow(ek)}
                className="min-h-[60px] rounded-xl border border-[#D4AF6A]/35 bg-[#15080D] hover:border-[#FFF1CF] px-4 py-3 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
              >
                <div>
                  <p className="text-[10px] tracking-[0.16em] uppercase text-[#D4AF6A]">
                    Bridge {ek} ({ek === 'E1' ? 'Alpha Rail' : 'Gamma Rail'})
                  </p>
                  <p className="text-sm text-[#F5E7CC] mt-0.5">{curLabel}</p>
                </div>
                <RotateCw className="w-4 h-4 text-[#D4AF6A] shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={submitting}
          onClick={() => onSubmit({ mechanic: 'clockmaker-circuit', switches, elbows })}
          className="min-h-[46px] px-6 py-3 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.18em] uppercase text-[#FFF3DA] hover:shadow-[0_0_24px_rgba(212,175,106,0.3)] disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Energizing Relays…' : 'Engage Chime Circuit'}
        </button>
      </div>
    </div>
  );
}
