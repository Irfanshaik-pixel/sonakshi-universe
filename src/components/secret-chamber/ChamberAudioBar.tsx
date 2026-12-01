import { useState } from 'react';
import { Music2, Volume2, VolumeX } from 'lucide-react';
import { chamberAudio } from './AudioController';

export function ChamberAudioBar() {
  const [ambientOn, setAmbientOn] = useState(() => chamberAudio.isAmbientEnabled());
  const [sfxOn, setSfxOn] = useState(() => chamberAudio.isSfxEnabled());

  const handleToggleAmbient = async () => {
    const next = await chamberAudio.toggleAmbient();
    setAmbientOn(next);
  };

  const handleToggleSfx = () => {
    const next = !sfxOn;
    chamberAudio.setSfxEnabled(next);
    setSfxOn(next);
    if (next) {
      chamberAudio.playClockTick();
    }
  };

  return (
    <div className="flex items-center gap-2 shrink-0">
      <button
        type="button"
        onClick={handleToggleAmbient}
        aria-pressed={ambientOn}
        className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          ambientOn
            ? 'bg-[#D4AF6A]/18 border-[#D4AF6A]/60 text-[#F3E5C8]'
            : 'bg-[#160B12]/90 border-[#D4AF6A]/22 text-[#C8B9AE] hover:text-[#F3E5C8] hover:border-[#D4AF6A]/45'
        }`}
      >
        <Music2 className="w-3.5 h-3.5 text-[#D4AF6A]" />
        <span>{ambientOn ? 'Score On' : 'Chamber Score'}</span>
      </button>

      <button
        type="button"
        onClick={handleToggleSfx}
        aria-pressed={sfxOn}
        aria-label={sfxOn ? 'Mute sound effects' : 'Enable sound effects'}
        className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          sfxOn
            ? 'bg-[#160B12]/90 border-[#D4AF6A]/30 text-[#E8DACB] hover:border-[#D4AF6A]/55'
            : 'bg-[#12080D]/80 border-[#F3E5C8]/12 text-[#8F807A]'
        }`}
      >
        {sfxOn ? (
          <Volume2 className="w-3.5 h-3.5 text-[#D4AF6A]" />
        ) : (
          <VolumeX className="w-3.5 h-3.5" />
        )}
        <span className="hidden sm:inline">{sfxOn ? 'SFX On' : 'SFX Off'}</span>
      </button>
    </div>
  );
}
