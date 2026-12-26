import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AlertCircle, ExternalLink, Film, Play, RotateCcw } from 'lucide-react';
import { useOptionalPetWorld } from '../../context/PetWorldContext';
import type { ParsedYouTubeVideo } from '../../data/birthdayMediaConfig';
import { BloomingPeonySvg } from '../opening/FloralSvgArtwork';

interface BirthdayFilmShowcaseProps {
  video: ParsedYouTubeVideo;
  title?: string;
  subtitle?: string;
}

export function BirthdayFilmShowcase({
  video,
  title = 'A Little Film About You',
  subtitle = 'Some memories deserve more than a photograph.',
}: BirthdayFilmShowcaseProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const petWorld = useOptionalPetWorld();
  const reportVideoPlayback = petWorld?.reportVideoPlayback;

  const [isPlaying, setIsPlaying] = useState(false);
  const [posterIndex, setPosterIndex] = useState(0);
  const [posterExhausted, setPosterExhausted] = useState(false);

  const activeVideoKey = video.status === 'valid' ? video.videoId : video.status;

  useEffect(() => {
    setIsPlaying(false);
    setPosterIndex(0);
    setPosterExhausted(false);
  }, [activeVideoKey]);

  useEffect(() => {
    reportVideoPlayback?.(isPlaying);
    return () => {
      if (isPlaying) reportVideoPlayback?.(false);
    };
  }, [isPlaying, reportVideoPlayback]);

  const handlePosterFallback = () => {
    if (video.status !== 'valid') return;
    if (posterIndex + 1 < video.posterUrls.length) {
      setPosterIndex((idx) => idx + 1);
    } else {
      setPosterExhausted(true);
    }
  };

  const currentPosterUrl =
    video.status === 'valid' && !posterExhausted ? video.posterUrls[posterIndex] : null;

  return (
    <section
      id="birthday-film"
      data-pet-section="birthday-film"
      aria-labelledby="birthday-film-heading"
      className="py-16 sm:py-24 relative scroll-mt-20"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-8 sm:space-y-10">
        {/* Editorial Section Header */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center space-y-3 max-w-2xl mx-auto"
        >
          <p className="text-xs tracking-[0.22em] uppercase text-[#B8D8EE]">
            Featured Screening · Birthday Film
          </p>
          <h2
            id="birthday-film-heading"
            className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F7F1EB] leading-[1.06] text-balance"
          >
            {title}
          </h2>
          <p className="font-display italic text-xl sm:text-2xl text-[#E8DBF4]">{subtitle}</p>
        </motion.div>

        {/* Responsive Cinema Stage */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          data-pet-context="video"
          data-pet-target="birthday-film"
          className="relative rounded-[28px] border border-[#E6C79C]/25 bg-[#120B1F]/92 p-3 sm:p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.88)]"
        >
          {video.status === 'valid' ? (
            <div className="space-y-3">
              {/* Aspect-Preserving YouTube Player Container */}
              <div
                className={`relative mx-auto overflow-hidden rounded-2xl bg-[#090510] border border-white/10 ${
                  video.isShorts ? 'max-w-[400px]' : 'w-full'
                }`}
                style={{ aspectRatio: video.aspectRatio }}
              >
                {isPlaying ? (
                  <iframe
                    src={video.embedUrl}
                    title={title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="w-full h-full border-0 bg-black"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsPlaying(true)}
                    aria-label={`Play ${title}`}
                    className="group relative w-full h-full block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
                  >
                    {currentPosterUrl ? (
                      <img
                        src={currentPosterUrl}
                        alt={`Preview frame for ${title}`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onLoad={(e) => {
                          // YouTube returns a 120x90 grey stub when maxresdefault.jpg doesn't exist
                          if (e.currentTarget.naturalWidth <= 120) {
                            handlePosterFallback();
                          }
                        }}
                        onError={handlePosterFallback}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="w-full h-full"
                        style={{
                          background:
                            'radial-gradient(circle at 30% 25%, rgba(242,184,198,0.22), transparent 55%), radial-gradient(circle at 75% 70%, rgba(184,216,238,0.18), transparent 55%), linear-gradient(155deg, #1E1332 0%, #120B1F 100%)',
                        }}
                      />
                    )}

                    {/* Atmospheric Scrim */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/28 to-black/18 group-hover:from-black/58 group-hover:via-black/20 transition-colors duration-300"
                    />

                    {/* Centered Play Invitation */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4 text-center">
                      <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#160E24]/90 border border-[#E6C79C]/75 text-[#E6C79C] flex items-center justify-center shadow-[0_14px_38px_rgba(0,0,0,0.7)] transition-transform duration-200 group-hover:scale-105">
                        <Play className="w-7 h-7 sm:w-8 sm:h-8 ml-1" aria-hidden="true" />
                      </span>
                      <span className="text-xs tracking-[0.22em] uppercase text-[#FAF2E5]">
                        Play Birthday Film
                      </span>
                    </div>
                  </button>
                )}
              </div>

              {/* Clean Utility Strip */}
              <div className="rounded-xl bg-[#19112A]/88 border border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#CFC3DC]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Film className="w-4 h-4 text-[#E6C79C] shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {isPlaying
                      ? 'Playing via privacy-enhanced YouTube player'
                      : 'Press play to begin the birthday film with sound'}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {isPlaying && (
                    <button
                      type="button"
                      onClick={() => setIsPlaying(false)}
                      className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/14 bg-white/5 hover:bg-white/12 text-[#F7F1EB] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                  )}
                  <a
                    href={video.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E6C79C]/35 text-[#E6C79C] hover:bg-[#E6C79C]/12 transition-colors whitespace-nowrap"
                  >
                    <span>Open on YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          ) : video.status === 'invalid' ? (
            /* Graceful Invalid / Unavailable Link State */
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#140D22] aspect-[16/9] min-h-[260px] sm:min-h-[360px] flex items-center justify-center p-6 text-center">
              <div className="max-w-md space-y-4">
                <span className="w-12 h-12 rounded-full border border-[#F2B8C6]/45 bg-[#F2B8C6]/10 text-[#F2B8C6] flex items-center justify-center mx-auto">
                  <AlertCircle className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="space-y-1.5">
                  <h3 className="font-display text-2xl sm:text-3xl text-[#F7F1EB]">
                    Birthday Film Link Unavailable
                  </h3>
                  <p className="text-xs sm:text-sm text-[#CFC3DC] leading-relaxed">
                    {video.reason} Update <span className="text-[#E6C79C]">BIRTHDAY_YOUTUBE_URL</span>{' '}
                    with a valid YouTube watch, share, or Shorts link.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Designed Empty State When No YouTube Link Is Configured Yet */
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#120B20] aspect-[16/9] min-h-[260px] sm:min-h-[360px] flex items-center justify-center p-6 text-center">
              <div className="max-w-md space-y-4">
                <div className="flex items-center justify-center gap-3">
                  <BloomingPeonySvg tone="blush" size={36} animateBloom={false} />
                  <span className="w-12 h-12 rounded-full border border-[#E6C79C]/45 bg-[#1B112E]/85 text-[#E6C79C] flex items-center justify-center">
                    <Film className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <BloomingPeonySvg tone="lilac" size={36} animateBloom={false} />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-2xl sm:text-3xl text-[#F7F1EB]">
                    Reserved for Sonakshi&apos;s Birthday Film
                  </h3>
                  <p className="text-xs sm:text-sm text-[#CFC3DC] leading-relaxed">
                    Add the birthday YouTube link to{' '}
                    <span className="text-[#E6C79C]">BIRTHDAY_YOUTUBE_URL</span> to enable the
                    featured screening here.
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
