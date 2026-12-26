import { useState } from 'react';
import { KeyRound, RotateCcw, RotateCw } from 'lucide-react';
import type { ChamberPuzzleSpec, ChamberSubmissionPayload } from '../../../../../shared/chamber/puzzleTypes';

interface Props {
  spec: ChamberPuzzleSpec;
  submitting: boolean;
  onDraftChange?: (draft: Record<string, unknown>) => void;
  onSubmit: (payload: ChamberSubmissionPayload) => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function PolyalphabeticCipherMechanic({ spec, submitting, onDraftChange, onSubmit }: Props) {
  const ciphertext = spec.cipherConfig?.ciphertext ?? 'ZQNWZ';
  const [shiftOffset, setShiftOffset] = useState(14); // 0..25 (O is index 14)
  const [keyInput, setKeyInput] = useState('');
  const [decodedWord, setDecodedWord] = useState('');

  const keyLetter = ALPHABET[shiftOffset];

  const stepWheel = (delta: 1 | -1) => {
    setShiftOffset((prev) => ((prev + delta) % 26 + 26) % 26);
  };

  return (
    <div className="space-y-5">
      {/* Interactive Dual-Ring Decoder Aid */}
      <div className="rounded-2xl border border-[#D4AF6A]/30 bg-[#0B0408] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF6A]/18 pb-3">
          <div>
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#5EEAD4]">
              Polyalphabetic Cipher Collar · Ciphertext: {ciphertext}
            </p>
            <p className="text-xs text-[#BDA99E] mt-0.5">
              Align the inner Key Letter ({keyLetter}, shift −{shiftOffset}) to read Cipher → Plain directly.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Shift cipher collar backward"
              onClick={() => stepWheel(-1)}
              className="min-h-[42px] min-w-[42px] rounded-lg border border-[#D4AF6A]/35 bg-[#15080D] text-[#F5D896] flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <span className="min-w-[82px] text-center font-mono text-sm text-[#FFF1CF] border border-[#D4AF6A]/30 rounded-lg py-2 px-3 bg-[#1A0B11] tabular-nums">
              Key: {keyLetter}
            </span>
            <button
              type="button"
              aria-label="Shift cipher collar forward"
              onClick={() => stepWheel(1)}
              className="min-h-[42px] min-w-[42px] rounded-lg border border-[#D4AF6A]/35 bg-[#15080D] text-[#F5D896] flex items-center justify-center cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive Strip Showing All 5 Cipher Letters Under Current Key Shift */}
        <div className="grid grid-cols-5 gap-2 sm:gap-3 text-center">
          {ciphertext.split('').map((cipherChar, idx) => {
            const cIdx = cipherChar.charCodeAt(0) - 65;
            const decodedIdx = ((cIdx - shiftOffset) % 26 + 26) % 26;
            const plainPreview = ALPHABET[decodedIdx];
            return (
              <div
                key={`${cipherChar}-${idx}`}
                className="rounded-xl border border-[#D4AF6A]/25 bg-[#14070D] p-3 space-y-1"
              >
                <div className="text-[10px] tracking-[0.14em] uppercase text-[#9E8B80]">
                  Pos {idx + 1}
                </div>
                <div className="font-mono text-xl text-[#E5C47E]">{cipherChar}</div>
                <div className="text-[10px] text-[#5EEAD4]">− {keyLetter}</div>
                <div className="font-mono text-lg text-[#FFF1CF] border-t border-[#D4AF6A]/15 pt-1">
                  {plainPreview}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Keyword & Decrypted Word Entry */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <span className="text-[11px] tracking-[0.16em] uppercase text-[#D4AF6A]">
            3-Letter Keyword
          </span>
          <input
            type="text"
            maxLength={6}
            value={keyInput}
            onChange={(e) => {
              const v = e.target.value.toUpperCase();
              setKeyInput(v);
              onDraftChange?.({ keyInput: v, decodedWord });
            }}
            placeholder="e.g. ***"
            className="w-full min-h-[46px] rounded-xl border border-[#D4AF6A]/35 bg-[#0C0508] px-4 py-2.5 font-mono text-base tracking-[0.22em] text-[#FFF1CF] focus:outline-none focus:border-[#5EEAD4]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-[11px] tracking-[0.16em] uppercase text-[#D4AF6A]">
            Decoded 5-Letter Passphrase
          </span>
          <input
            type="text"
            maxLength={10}
            value={decodedWord}
            onChange={(e) => {
              const v = e.target.value.toUpperCase();
              setDecodedWord(v);
              onDraftChange?.({ keyInput, decodedWord: v });
            }}
            placeholder="Enter decoded word"
            className="w-full min-h-[46px] rounded-xl border border-[#D4AF6A]/35 bg-[#0C0508] px-4 py-2.5 font-mono text-base tracking-[0.22em] text-[#FFF1CF] focus:outline-none focus:border-[#5EEAD4]"
          />
        </label>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={submitting}
          onClick={() =>
            onSubmit({
              mechanic: 'polyalphabetic-seal',
              keyInput,
              decodedWord,
            })
          }
          className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.18em] uppercase text-[#FFF3DA] hover:shadow-[0_0_24px_rgba(212,175,106,0.3)] disabled:opacity-50 cursor-pointer"
        >
          <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{submitting ? 'Decrypting Seal…' : 'Unlatch Cipher Collar'}</span>
        </button>
      </div>
    </div>
  );
}
