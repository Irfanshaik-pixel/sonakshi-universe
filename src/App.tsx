import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { UniverseProvider, useUniverse } from './context/UniverseContext';
import { SoundtrackProvider, useSoundtrack } from './context/SoundtrackContext';
import { PetWorldProvider } from './context/PetWorldContext';
import { KeepsakeProvider } from './context/KeepsakeContext';
import { ReadingFocusProvider, useReadingFocus } from './context/ReadingFocusContext';
import { FloatingSoundtrackControl } from './components/audio/FloatingSoundtrackControl';
import { PetWorldLayer } from './components/pets/PetWorldLayer';
import { OpeningEntrance } from './components/opening/OpeningEntrance';
import { SanctuaryGate } from './components/SanctuaryGate';
import { UniverseTopBar } from './components/navigation/UniverseTopBar';
import { ChaptersDirectoryPage } from './pages/ChaptersDirectoryPage';
import { HowItStartedSectionPage } from './pages/HowItStartedSectionPage';
import { SixHourConversationPage } from './pages/SixHourConversationPage';
import { SpecialMemoriesSectionPage } from './pages/SpecialMemoriesSectionPage';
import { ThingsWeHoldDearSectionPage } from './pages/ThingsWeHoldDearSectionPage';
import { Page01NightClock } from './pages/Page01NightClock';
import { Page02BunnyGift } from './pages/Page02BunnyGift';
import { Page03FirstPages } from './pages/Page03FirstPages';
import { Page04CricketHeart } from './pages/Page04CricketHeart';
import { Page05LittleThings } from './pages/Page05LittleThings';
import { Page06PeopleSky } from './pages/Page06PeopleSky';
import { Page07DecemberSix } from './pages/Page07DecemberSix';
import { PersonStoryPage } from './pages/PersonStoryPage';
import { WishComposerModal } from './components/WishComposerModal';
import { SavedKeepsakesDrawer } from './components/keepsake/SavedKeepsakesDrawer';
import { PrintableMemoryBook } from './components/keepsake/PrintableMemoryBook';
import { ProgressManager } from './components/secret-chamber/ProgressManager';
import { SecretChamberLanding } from './components/secret-chamber/SecretChamberLanding';
import { ChamberHub } from './components/secret-chamber/ChamberHub';
import { GameIntroduction } from './components/secret-chamber/GameIntroduction';
import { LevelEntryPoint } from './components/secret-chamber/LevelEntryPoint';
import { DetectiveStudy } from './components/secret-chamber/DetectiveStudy';
import { LevelCompletionTransition } from './components/secret-chamber/LevelCompletionTransition';
import { PuzzleSceneRouter } from './components/secret-chamber/puzzles/PuzzleSceneRouter';
import { ChamberCompanionProvider } from './components/secret-chamber/companions/ChamberCompanionContext';
import { WingEntranceView } from './components/secret-chamber/atrium/WingEntranceView';
import { SanctumChamberPreview } from './components/secret-chamber/atrium/SanctumChamberPreview';
import { ChamberTrialView } from './components/secret-chamber/engine/ChamberTrialView';
import type { WishMessageType } from './types/archive';

function ScrollToTopOnRouteChange() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

function PublicEntranceShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const { enterLockScreen, exitLockScreen } = useSoundtrack();

  useEffect(() => {
    enterLockScreen();
    return () => {
      exitLockScreen();
    };
  }, [enterLockScreen, exitLockScreen]);

  return (
    <Routes>
      <Route
        path="/"
        element={<OpeningEntrance onEnterUniverse={() => navigate('/verify')} />}
      />
      <Route
        path="/verify"
        element={
          <SanctuaryGate
            onBackToOpening={() => navigate('/')}
            onUnlocked={() => {
              const from = (location.state as { from?: string } | null)?.from;
              navigate(from && from !== '/' && from !== '/verify' ? from : '/chapters', {
                replace: true,
              });
            }}
          />
        }
      />
      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
            state={{ from: location.pathname }}
          />
        }
      />
    </Routes>
  );
}

function UniverseAppShell() {
  const {
    serverAuthReady,
    serverUnlocked,
    universeProfile,
  } = useUniverse();
  const { focusMode } = useReadingFocus();
  const reducedMotion = Boolean(useReducedMotion());

  const [wishModalOpen, setWishModalOpen] = useState(false);
  const [wishModalType, setWishModalType] = useState<WishMessageType>('letter');

  const location = useLocation();

  const isSecretChamberRoute = location.pathname.startsWith('/secret-chamber');
  const isFullUniverseUnlocked = serverUnlocked && Boolean(universeProfile);
  const showTopBar = isFullUniverseUnlocked && !isSecretChamberRoute && !focusMode;

  const openWishModal = (type: WishMessageType = 'letter') => {
    setWishModalType(type);
    setWishModalOpen(true);
  };

  if (!serverAuthReady) {
    return (
      <div className="min-h-screen bg-[#110A18] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#E6C79C]/35 border-t-[#E6C79C] rounded-full animate-spin mx-auto" />
          <p className="text-xs tracking-[0.2em] uppercase text-[#C4B7CE]">Loading</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#110A18] text-[#F7F1EB] print:bg-white print:text-[#1F1416] print:min-h-0">
      <div className="print:hidden">
        <ScrollToTopOnRouteChange />

        {!serverUnlocked ? (
          <PublicEntranceShell />
        ) : !isFullUniverseUnlocked ? (
          <div className="min-h-screen bg-[#110A18] flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-8 h-8 border-2 border-[#E6C79C]/35 border-t-[#E6C79C] rounded-full animate-spin mx-auto" />
              <p className="text-xs tracking-[0.2em] uppercase text-[#C4B7CE]">
                Opening your pages...
              </p>
            </div>
          </div>
        ) : (
          <ChamberCompanionProvider>
            <ProgressManager>
              <div className="relative z-10 min-h-screen flex flex-col">
              {showTopBar && (
                <UniverseTopBar onOpenWishModal={() => openWishModal('letter')} />
              )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={location.pathname}
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.2, ease: 'easeOut' }}
                className="flex-1 flex flex-col"
              >
                <Routes location={location}>
                  <Route path="/" element={<Navigate to="/chapters" replace />} />
                  <Route path="/home" element={<Navigate to="/chapters" replace />} />
                  <Route path="/verify" element={<Navigate to="/chapters" replace />} />
                  <Route path="/chapters" element={<ChaptersDirectoryPage />} />

                  {/* Three Primary Narrative Story Sections */}
                  <Route path="/how-it-started" element={<HowItStartedSectionPage />} />
                  <Route
                    path="/how-it-started/six-hour-conversation"
                    element={<SixHourConversationPage />}
                  />
                  <Route path="/special-memories" element={<SpecialMemoriesSectionPage />} />
                  <Route path="/things-we-hold-dear" element={<ThingsWeHoldDearSectionPage />} />

                  {/* Preserved Existing Memory Chapter Routes */}
                  <Route
                    path="/chapters/the-night-that-forgot-the-clock"
                    element={<Page01NightClock />}
                  />
                  <Route
                    path="/chapters/the-bunny-that-reminded-me-of-you"
                    element={<Page02BunnyGift />}
                  />
                  <Route
                    path="/chapters/the-first-pages-we-made"
                    element={<Page03FirstPages />}
                  />
                  <Route
                    path="/chapters/the-game-that-has-your-heart"
                    element={<Page04CricketHeart />}
                  />
                  <Route
                    path="/chapters/the-little-things-that-give-you-away"
                    element={<Page05LittleThings />}
                  />
                  <Route
                    path="/chapters/the-people-who-know-you"
                    element={<Page06PeopleSky onOpenWishModal={() => openWishModal('letter')} />}
                  />
                  <Route
                    path="/chapters/december-six"
                    element={<Page07DecemberSix />}
                  />
                  <Route
                    path="/people/:slug"
                    element={<PersonStoryPage onOpenWishModal={() => openWishModal('letter')} />}
                  />

                  {/* Secret Chamber Routes */}
                  <Route path="/secret-chamber" element={<SecretChamberLanding />} />
                  <Route path="/secret-chamber/hub" element={<ChamberHub />} />
                  <Route
                    path="/secret-chamber/convergence"
                    element={<SanctumChamberPreview kind="convergence" />}
                  />
                  <Route
                    path="/secret-chamber/final"
                    element={<SanctumChamberPreview kind="final" />}
                  />
                  <Route path="/secret-chamber/wing/:wingId" element={<WingEntranceView />} />
                  <Route
                    path="/secret-chamber/wing/:wingId/level/:levelNumber"
                    element={<ChamberTrialView />}
                  />
                  <Route path="/secret-chamber/level/:levelId" element={<GameIntroduction />} />
                  <Route path="/secret-chamber/level/:levelId/play" element={<LevelEntryPoint />} />
                  <Route path="/secret-chamber/level/1/study" element={<DetectiveStudy />} />
                  <Route
                    path="/secret-chamber/level/1/puzzle/:puzzleId"
                    element={<PuzzleSceneRouter />}
                  />
                  <Route
                    path="/secret-chamber/level/:levelId/complete"
                    element={<LevelCompletionTransition />}
                  />

                  <Route path="*" element={<Navigate to="/chapters" replace />} />
                </Routes>
              </motion.div>
            </AnimatePresence>

            <PetWorldLayer />

            <WishComposerModal
              open={wishModalOpen}
              defaultType={wishModalType}
              onClose={() => setWishModalOpen(false)}
            />

            <SavedKeepsakesDrawer />
          </div>
          </ProgressManager>
          </ChamberCompanionProvider>
        )}

      <FloatingSoundtrackControl dockedInMobileHeader={showTopBar} />
      </div>

      {isFullUniverseUnlocked && <PrintableMemoryBook />}
    </div>
  );
}

export default function App() {
  return (
    <UniverseProvider>
      <KeepsakeProvider>
        <ReadingFocusProvider>
          <SoundtrackProvider>
            <PetWorldProvider>
              <UniverseAppShell />
            </PetWorldProvider>
          </SoundtrackProvider>
        </ReadingFocusProvider>
      </KeepsakeProvider>
    </UniverseProvider>
  );
}
