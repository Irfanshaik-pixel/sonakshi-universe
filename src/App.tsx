import { memo, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { UniverseProvider, useUniverse } from './context/UniverseContext';
import { AtmosphericBackdrop } from './components/AtmosphericBackdrop';
import { OpeningEntrance } from './components/opening/OpeningEntrance';
import { SanctuaryGate } from './components/SanctuaryGate';
import { ContributorPortal } from './components/ContributorPortal';
import { UniverseTopBar } from './components/navigation/UniverseTopBar';
import { ChaptersDirectoryPage } from './pages/ChaptersDirectoryPage';
import { Page01NightClock } from './pages/Page01NightClock';
import { Page02BunnyGift } from './pages/Page02BunnyGift';
import { Page03FirstPages } from './pages/Page03FirstPages';
import { Page04CricketHeart } from './pages/Page04CricketHeart';
import { Page05LittleThings } from './pages/Page05LittleThings';
import { Page06PeopleSky } from './pages/Page06PeopleSky';
import { Page07DecemberSix } from './pages/Page07DecemberSix';
import { PersonStoryPage } from './pages/PersonStoryPage';
import { AudioController } from './components/AudioController';
import { WishComposerModal } from './components/WishComposerModal';
import { AdminStudioDrawer, type AdminMediaPreset } from './components/AdminStudioDrawer';
import { ProgressManager } from './components/secret-chamber/ProgressManager';
import { SecretChamberLanding } from './components/secret-chamber/SecretChamberLanding';
import { ChamberHub } from './components/secret-chamber/ChamberHub';
import { GameIntroduction } from './components/secret-chamber/GameIntroduction';
import { DetectiveStudy } from './components/secret-chamber/DetectiveStudy';
import { PuzzleSceneRouter } from './components/secret-chamber/puzzles/PuzzleSceneRouter';
import { LevelEntryPoint } from './components/secret-chamber/LevelEntryPoint';
import { LevelCompletionTransition } from './components/secret-chamber/LevelCompletionTransition';
import type { MediaCategory, RelatedChapter, WishMessageType } from './types/archive';

function ScrollToTopOnRouteChange() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

const SecretChamberRoutes = memo(function SecretChamberRoutes() {
  return (
    <Routes>
      <Route index element={<SecretChamberLanding />} />
      <Route path="hub" element={<ChamberHub />} />
      <Route path="level/:levelId" element={<GameIntroduction />} />
      <Route path="level/1/study" element={<DetectiveStudy />} />
      <Route path="level/1/puzzle/:puzzleId" element={<PuzzleSceneRouter />} />
      <Route path="level/:levelId/play" element={<LevelEntryPoint />} />
      <Route path="level/:levelId/complete" element={<LevelCompletionTransition />} />
      <Route path="*" element={<Navigate to="/secret-chamber" replace />} />
    </Routes>
  );
});

const SecretChamberShell = memo(function SecretChamberShell() {
  return (
    <ProgressManager>
      <SecretChamberRoutes />
    </ProgressManager>
  );
});

function UniverseExperience() {
  const {
    user,
    authReady,
    serverAuthReady,
    serverUnlocked,
    accessTier,
    isAdmin,
    visitorProfile,
    universeProfile,
  } = useUniverse();

  const location = useLocation();
  const navigate = useNavigate();

  const [wishModalOpen, setWishModalOpen] = useState(false);
  const [wishModalType, setWishModalType] = useState<WishMessageType>('letter');
  const [adminDrawerOpen, setAdminDrawerOpen] = useState(false);
  const [adminPreset, setAdminPreset] = useState<AdminMediaPreset | null>(null);

  const isSecretChamberRoute = location.pathname.startsWith('/secret-chamber');

  const isFullUniverseUnlocked =
    Boolean(universeProfile) &&
    (serverUnlocked || (authReady && (accessTier === 'visitor' || accessTier === 'admin')));

  // Invited contributors (with an approved/pending/revoked contributor record & NO full unlock)
  // are routed exclusively to the isolated Contributor Portal.
  const showContributorPortal =
    !isFullUniverseUnlocked &&
    authReady &&
    Boolean(user && user.emailVerified) &&
    !isAdmin &&
    Boolean(visitorProfile) &&
    (accessTier === 'contributor' || accessTier === 'pending' || accessTier === 'revoked');

  // When unlocking from /verify, enter directly into /chapters (preserving any deep link if already on /chapters/* or /people/*)
  useEffect(() => {
    if (isFullUniverseUnlocked && location.pathname === '/verify') {
      navigate('/chapters', { replace: true });
    }
  }, [isFullUniverseUnlocked, location.pathname, navigate]);

  const openWishModal = (type: WishMessageType = 'letter') => {
    setWishModalType(type);
    setWishModalOpen(true);
  };

  const openMediaUploadPreset = (preset: {
    chapter: RelatedChapter;
    category: MediaCategory;
    subSlot?: string;
  }) => {
    setAdminPreset({
      tab: 'media',
      chapter: preset.chapter,
      category: preset.category,
      subSlot: preset.subSlot,
    });
    setAdminDrawerOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#110A18] text-[#F7F1EB] relative film-grain">
      <ScrollToTopOnRouteChange />

      <AnimatePresence mode="wait">
        {!serverAuthReady ? (
          <motion.div
            key="boot-backdrop"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="min-h-screen w-full"
            style={{
              background:
                'radial-gradient(ellipse 85% 70% at 50% 42%, #241030 0%, #14081C 52%, #0B0411 100%)',
            }}
          />
        ) : showContributorPortal ? (
          <motion.div
            key="contributor-portal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-screen w-full"
          >
            <ContributorPortal onBackToGate={() => navigate('/verify')} />
          </motion.div>
        ) : !isFullUniverseUnlocked ? (
          location.pathname === '/verify' ||
          location.pathname.startsWith('/chapters') ||
          location.pathname.startsWith('/people') ||
          location.pathname.startsWith('/secret-chamber') ? (
            <motion.div
              key="verify-gate"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="min-h-screen w-full"
            >
              <AtmosphericBackdrop />
              <SanctuaryGate onBackToOpening={() => navigate('/')} />
            </motion.div>
          ) : (
            <motion.div
              key="opening-entrance"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="min-h-screen w-full"
            >
              <OpeningEntrance onEnterUniverse={() => navigate('/verify')} />
            </motion.div>
          )
        ) : (
          <motion.div
            key="protected-universe"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-screen w-full"
          >
            {!isSecretChamberRoute && (
              <UniverseTopBar
                onOpenWishModal={() => openWishModal('letter')}
                onOpenAdminDrawer={() => {
                  setAdminPreset(null);
                  setAdminDrawerOpen(true);
                }}
              />
            )}

            <Routes>
              <Route path="/" element={<Navigate to="/chapters" replace />} />
              <Route path="/verify" element={<Navigate to="/chapters" replace />} />
              <Route
                path="/chapters"
                element={<ChaptersDirectoryPage onOpenMediaUpload={openMediaUploadPreset} />}
              />
              <Route
                path="/chapters/the-night-that-forgot-the-clock"
                element={<Page01NightClock onOpenMediaUpload={openMediaUploadPreset} />}
              />
              <Route
                path="/chapters/the-bunny-that-reminded-me-of-you"
                element={<Page02BunnyGift onOpenMediaUpload={openMediaUploadPreset} />}
              />
              <Route
                path="/chapters/the-first-pages-we-made"
                element={<Page03FirstPages onOpenMediaUpload={openMediaUploadPreset} />}
              />
              <Route
                path="/chapters/the-game-that-has-your-heart"
                element={<Page04CricketHeart onOpenMediaUpload={openMediaUploadPreset} />}
              />
              <Route
                path="/chapters/the-little-things-that-give-you-away"
                element={<Page05LittleThings onOpenMediaUpload={openMediaUploadPreset} />}
              />
              <Route
                path="/chapters/the-people-who-know-you"
                element={
                  <Page06PeopleSky
                    onOpenWishModal={() => openWishModal('letter')}
                    onOpenMediaUpload={openMediaUploadPreset}
                  />
                }
              />
              <Route
                path="/chapters/december-six"
                element={<Page07DecemberSix onOpenMediaUpload={openMediaUploadPreset} />}
              />
              <Route
                path="/people/:slug"
                element={<PersonStoryPage onOpenWishModal={() => openWishModal('letter')} />}
              />
              <Route path="/secret-chamber/*" element={<SecretChamberShell />} />
              <Route path="*" element={<Navigate to="/chapters" replace />} />
            </Routes>

            <WishComposerModal
              open={wishModalOpen}
              defaultType={wishModalType}
              onClose={() => setWishModalOpen(false)}
            />

            {isAdmin && (
              <AdminStudioDrawer
                open={adminDrawerOpen}
                initialPreset={adminPreset}
                onClose={() => {
                  setAdminDrawerOpen(false);
                  setAdminPreset(null);
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {!isSecretChamberRoute && <AudioController />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <UniverseProvider>
          <UniverseExperience />
        </UniverseProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
