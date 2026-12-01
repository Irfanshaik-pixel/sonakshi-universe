import { useState } from 'react';
import { motion } from 'motion/react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { ambientScore } from '../lib/ambientAudio';

export function AudioController() {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.45);
  const [expanded, setExpanded] = useState(false);

  const togglePlay = async () => {
    if (playing) {
      ambientScore.stop();
      setPlaying(false);
    } else {
      const ok = await ambientScore.play();
      setPlaying(ok);
    }
  };

  const handleVolumeChange = (next: number) => {
    setVolume(next);
    ambientScore.setVolume(next);
  };

  return (
    <div className="fixed bottom-4 right-4 z-30 flex items-center gap-2 bg-[#1A1024]/92 backdrop-blur-md border border-[#F7F1EB]/14 rounded-full px-3 py-1.5 shadow-xl">
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? 'Pause ambient soundtrack' : 'Play ambient soundtrack'}
        className="w-8 h-8 rounded-full bg-[#E6C79C]/15 hover:bg-[#E6C79C]/25 text-[#E6C79C] flex items-center justify-center transition-colors cursor-pointer shrink-0"
      >
        {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
      </button>

      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex items-center gap-2 text-left pr-1 cursor-pointer"
        aria-expanded={expanded}
        aria-label="Toggle soundtrack volume controls"
      >
        <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
          {[0.45, 0.9, 0.6, 0.95].map((h, i) => (
            <motion.span
              key={i}
              className="w-0.5 h-3.5 origin-bottom rounded-full bg-[#F2B8C6]"
              animate={
                playing
                  ? { scaleY: [0.35, h, 0.45, h * 0.85] }
                  : { scaleY: 0.28, opacity: 0.45 }
              }
              transition={
                playing
                  ? {
                      duration: 1.1 + i * 0.18,
                      repeat: Infinity,
                      repeatType: 'mirror',
                      ease: 'easeInOut',
                    }
                  : { duration: 0.2 }
              }
            />
          ))}
        </div>
        <span className="text-xs text-[#F7F1EB]/90 whitespace-nowrap">
          {playing ? 'Soundtrack On' : 'Soundtrack'}
        </span>
      </button>

      {expanded && (
        <div className="flex items-center gap-2 pl-2 border-l border-[#F7F1EB]/12">
          <button
            type="button"
            onClick={() => handleVolumeChange(volume === 0 ? 0.45 : 0)}
            aria-label={volume === 0 ? 'Unmute soundtrack' : 'Mute soundtrack'}
            className="text-[#C4B7CE] hover:text-[#F7F1EB] transition-colors cursor-pointer"
          >
            {volume === 0 ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            aria-label="Soundtrack volume"
            className="w-20 accent-[#E6C79C] cursor-pointer"
          />
        </div>
      )}
    </div>
  );
}
