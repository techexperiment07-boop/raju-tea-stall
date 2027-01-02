import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Eye,
  EyeOff,
  MapPin,
  Menu,
  Moon,
  Pause,
  Phone,
  Play,
  QrCode,
  Share2,
  Sparkles,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Lightbox } from './components/Lightbox';
import { InquiryForm } from './components/InquiryForm';
import { ambientSound } from './utils/ambientSound';
import {
  ARCHITECTURAL_DETAILS,
  CAMERA_PRESETS,
  CHAI_VARIETIES,
  GALLERY_PHOTOS,
  MENU_CATEGORIES,
  SHOP_FACTS,
  TOUR_STOPS,
  type CameraPresetId,
  type GalleryCategory,
  type LightingMood,
  type RajuAction,
} from './data/stallData';

const TeaStallScene = lazy(() =>
  import('./scene/TeaStallScene').then((m) => ({ default: m.TeaStallScene }))
);

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'chai', label: 'Chai' },
  { id: 'menu', label: 'Menu' },
  { id: 'experience', label: '3D Experience' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'location', label: 'Location' },
  { id: 'contact', label: 'Contact' },
];

const SECTION_TO_CAMERA: Record<string, CameraPresetId> = {
  home: 'hero',
  about: 'raju',
  chai: 'chai',
  menu: 'chai',
  experience: 'hero',
  gallery: 'interior',
  location: 'bench',
  contact: 'hero',
};

const RAJU_GREETINGS = [
  'Namaste! Ek garam bhar chai banau?',
  'Welcome to Raju Tea Stall — Har cup mein apnapan!',
  'Chai bilkul ready hai, aaram se baithiye!',
];

type MenuFilter = 'all' | 'chai' | 'snacks' | 'cold';

export function App() {
  const [sceneReady, setSceneReady] = useState(false);
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [activePreset, setActivePreset] = useState<CameraPresetId>('hero');
  const [lightingMood, setLightingMood] = useState<LightingMood>('morning');
  const [rajuAction, setRajuAction] = useState<RajuAction>('idle');
  const [exploreMode, setExploreMode] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [tourAutoPlay, setTourAutoPlay] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<GalleryCategory>('all');
  const [menuFilter, setMenuFilter] = useState<MenuFilter>('all');
  const [selectedChaiId, setSelectedChaiId] = useState(CHAI_VARIETIES[0].id);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const greetCounter = useRef(0);
  const toastTimer = useRef<number | null>(null);

  // Listen for system prefers-reduced-motion changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Reveal opening cinema curtain smoothly once scene mounts (with safety fallback timer)
  useEffect(() => {
    const t = window.setTimeout(() => setCurtainOpen(true), sceneReady ? 420 : 1800);
    return () => window.clearTimeout(t);
  }, [sceneReady]);

  // Header blur + scroll progress hairline
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(100, Math.max(0, (y / max) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-linked camera choreography (only when NOT in free Explore/Tour mode)
  useEffect(() => {
    const ids = NAV_ITEMS.map((n) => n.id);
    const observer = new IntersectionObserver(
      (entries) => {
        if (exploreMode || tourActive) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const id = visible[0].target.id;
          setActiveSection(id);
          const cam = SECTION_TO_CAMERA[id];
          if (cam) setActivePreset(cam);
        }
      },
      { threshold: [0.25, 0.5, 0.7] }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [exploreMode, tourActive]);

  // Guided Virtual 3D Tour auto-advance timer
  useEffect(() => {
    if (!tourActive || !tourAutoPlay) return;
    const id = window.setInterval(() => {
      setTourIndex((prev) => {
        const next = (prev + 1) % TOUR_STOPS.length;
        const stop = TOUR_STOPS[next];
        setActivePreset(stop.preset);
        setRajuAction(stop.action);
        return next;
      });
    }, 5200);
    return () => window.clearInterval(id);
  }, [tourActive, tourAutoPlay]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  const handleRajuGreet = useCallback(() => {
    const msg = RAJU_GREETINGS[greetCounter.current % RAJU_GREETINGS.length];
    greetCounter.current += 1;
    setRajuAction('greet');
    ambientSound.playChime();
    showToast(`Raju says: "${msg}"`);
  }, [showToast]);

  const handleToggleSound = async () => {
    const next = !soundEnabled;
    try {
      await ambientSound.toggle(next);
      setSoundEnabled(next);
      showToast(next ? 'Ambient tea stall audio on' : 'Audio muted');
    } catch {
      showToast('Audio unavailable in this browser');
    }
  };

  const handleCycleLighting = () => {
    const order: LightingMood[] = ['morning', 'golden', 'evening'];
    const next = order[(order.indexOf(lightingMood) + 1) % order.length];
    setLightingMood(next);
    showToast(`Lighting: ${next === 'morning' ? 'Kolkata Morning' : next === 'golden' ? 'Golden Hour' : 'Warm Evening'}`);
  };

  const enterExploreMode = (preset?: CameraPresetId) => {
    setTourActive(false);
    setTourAutoPlay(false);
    if (preset) setActivePreset(preset);
    setExploreMode(true);
    setMobileMenuOpen(false);
    showToast('Drag to orbit · Scroll to zoom · Click Raju to say hello');
  };

  const startGuidedTour = () => {
    const first = TOUR_STOPS[0];
    setExploreMode(true);
    setTourActive(true);
    setTourIndex(0);
    setTourAutoPlay(false);
    setActivePreset(first.preset);
    setRajuAction(first.action);
    setMobileMenuOpen(false);
  };

  const goToTourStop = (nextIdx: number) => {
    const wrapped = (nextIdx + TOUR_STOPS.length) % TOUR_STOPS.length;
    const stop = TOUR_STOPS[wrapped];
    setTourIndex(wrapped);
    setActivePreset(stop.preset);
    setRajuAction(stop.action);
    ambientSound.playChime();
  };

  const exitExploreMode = () => {
    setExploreMode(false);
    setTourActive(false);
    setTourAutoPlay(false);
    if (window.scrollY < 320) {
      setActiveSection('home');
      setActivePreset('hero');
    } else {
      setActivePreset(SECTION_TO_CAMERA[activeSection] ?? 'hero');
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(SHOP_FACTS.phoneRaw);
      setCopiedPhone(true);
      showToast(`Copied ${SHOP_FACTS.phoneDisplay}`);
      window.setTimeout(() => setCopiedPhone(false), 2200);
    } catch {
      showToast(SHOP_FACTS.phoneDisplay);
    }
  };

  const handleShareSite = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Raju Tea Stall — Har Cup Mein Apnapan',
          text: 'Explore the real Raju Tea Stall in interactive 3D!',
          url,
        });
        return;
      } catch {
        // User cancelled or share failed — fall back to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast('Website link copied to clipboard.');
    } catch {
      showToast('Copy the address bar URL to share this stall.');
    }
  };

  const handleSceneReady = useCallback(() => setSceneReady(true), []);

  const filteredMenu = useMemo(
    () =>
      menuFilter === 'all'
        ? MENU_CATEGORIES
        : MENU_CATEGORIES.filter((cat) => cat.id === menuFilter),
    [menuFilter]
  );

  const filteredGallery = useMemo(
    () =>
      galleryFilter === 'all'
        ? GALLERY_PHOTOS
        : GALLERY_PHOTOS.filter((p) => p.category === galleryFilter),
    [galleryFilter]
  );

  const activeTourStop = TOUR_STOPS[tourIndex];
  const MoodIcon = lightingMood === 'morning' ? Sun : lightingMood === 'golden' ? Sunset : Moon;
  const moodLabel =
    lightingMood === 'morning' ? 'Morning' : lightingMood === 'golden' ? 'Golden' : 'Evening';

  return (
    <>
      {/* Ultra-thin scroll progress bar */}
      {!exploreMode && (
        <div
          className="scroll-progress-bar"
          style={{ width: `${scrollProgress}%` }}
          aria-hidden="true"
        />
      )}

      {/* Accessible Skip Link */}
      <a href="#about" className="sr-only">
        Skip to story and menu
      </a>

      {/* Cinematic Opening Dark Curtain */}
      <div className={`cinema-curtain ${curtainOpen ? 'revealed' : ''}`} aria-hidden="true">
        <div className="curtain-title">Raju Tea Stall</div>
        <div className="curtain-bar">
          <div className="curtain-bar-fill" style={{ width: sceneReady ? '100%' : '58%' }} />
        </div>
        <div className="curtain-sub">Har Cup Mein Apnapan</div>
      </div>

      {/* Persistent Lazy-Loaded Live 3D World Canvas */}
      <div
        className={`scene-viewport ${exploreMode ? 'interactive' : ''}`}
        aria-label="Interactive 3D reconstruction of Raju Tea Stall"
      >
        <Suspense
          fallback={
            <div className="webgl-fallback">
              <img
                src="./photos/shop-exterior.jpg"
                alt="Real exterior photograph of Raju Tea Stall"
              />
            </div>
          }
        >
          <TeaStallScene
            activePreset={activePreset}
            lightingMood={lightingMood}
            rajuAction={rajuAction}
            exploreMode={exploreMode}
            showHotspots={showHotspots && !tourActive}
            reducedMotion={reducedMotion}
            onSelectPreset={(id) => setActivePreset(id)}
            onRajuGreet={handleRajuGreet}
            onSceneReady={handleSceneReady}
          />
        </Suspense>
      </div>

      {/* Atmospheric Readability Vignette Scrim */}
      <div className={`scene-scrim ${exploreMode ? 'explore-active' : ''}`} aria-hidden="true" />

      {/* Minimal Frosted Navigation Header */}
      <header className={`site-header ${scrolled || exploreMode ? 'scrolled' : ''}`}>
        <a
          href="#home"
          className="brand-link"
          onClick={() => {
            if (exploreMode) exitExploreMode();
          }}
        >
          <span className="brand-dot" aria-hidden="true" />
          <span className="brand-wordmark">Raju Tea Stall</span>
        </a>

        <nav className="header-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-link ${activeSection === item.id && !exploreMode ? 'active' : ''}`}
              aria-current={activeSection === item.id && !exploreMode ? 'true' : undefined}
              onClick={() => {
                if (exploreMode) {
                  setExploreMode(false);
                  setTourActive(false);
                }
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label={`Switch lighting (current: ${moodLabel})`}
            title={`Lighting: ${moodLabel}`}
            onClick={handleCycleLighting}
          >
            <MoodIcon size={16} />
          </button>
          <button
            type="button"
            className={`icon-btn ${soundEnabled ? 'active' : ''}`}
            aria-label={soundEnabled ? 'Mute ambient sound' : 'Enable ambient sound'}
            title={soundEnabled ? 'Mute ambient sound' : 'Enable ambient sound'}
            onClick={handleToggleSound}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            type="button"
            className="header-cta"
            id="header-explore-btn"
            onClick={() => (exploreMode ? exitExploreMode() : enterExploreMode('hero'))}
          >
            <Compass size={15} />
            <span>{exploreMode ? 'Exit 3D' : 'Explore 3D'}</span>
          </button>
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav className="mobile-drawer" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => {
                setMobileMenuOpen(false);
                if (exploreMode) {
                  setExploreMode(false);
                  setTourActive(false);
                }
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}

      {/* Fullscreen Interactive 3D Exploration & Guided Tour HUD */}
      {exploreMode && (
        <div className="explore-hud" aria-label="3D exploration controls">
          <div className="explore-top-row">
            <div className="explore-hint">
              <Compass size={15} />
              <span>
                {tourActive
                  ? 'Guided Virtual Tour · Use Next/Prev or switch to free orbit anytime'
                  : 'Drag to orbit · Scroll / pinch to zoom · Click Raju to greet'}
              </span>
            </div>
            <div className="explore-top-actions">
              <button
                type="button"
                className="btn-secondary hud-tour-toggle"
                onClick={() => {
                  if (tourActive) {
                    setTourActive(false);
                    setTourAutoPlay(false);
                  } else {
                    startGuidedTour();
                  }
                }}
              >
                {tourActive ? <Compass size={15} /> : <Play size={14} />}
                <span>{tourActive ? 'Free Orbit' : 'Guided Tour'}</span>
              </button>
              <button type="button" className="explore-exit-btn" onClick={exitExploreMode}>
                <X size={16} />
                <span>Back to Page</span>
              </button>
            </div>
          </div>

          {tourActive ? (
            <div className="tour-card" role="region" aria-label="Guided 3D tour narration">
              <div className="tour-card-top">
                <span className="eyebrow" style={{ marginBottom: 0 }}>
                  Stop {activeTourStop.step}
                </span>
                <div className="tour-progress-dots" aria-hidden="true">
                  {TOUR_STOPS.map((stop, idx) => (
                    <button
                      key={stop.id}
                      type="button"
                      className={`tour-dot ${idx === tourIndex ? 'active' : ''}`}
                      aria-label={`Go to ${stop.title}`}
                      onClick={() => goToTourStop(idx)}
                    />
                  ))}
                </div>
              </div>
              <h3>{activeTourStop.title}</h3>
              <p className="tour-subtitle">{activeTourStop.subtitle}</p>
              <p className="tour-desc">{activeTourStop.description}</p>
              <div className="tour-controls">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Previous tour stop"
                  onClick={() => goToTourStop(tourIndex - 1)}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className={`dock-btn ${tourAutoPlay ? 'active' : ''}`}
                  onClick={() => setTourAutoPlay((v) => !v)}
                >
                  {tourAutoPlay ? <Pause size={13} /> : <Play size={13} />}
                  <span>{tourAutoPlay ? 'Pause' : 'Auto-Play'}</span>
                </button>
                <button
                  type="button"
                  className="btn-primary tour-next-btn"
                  onClick={() => goToTourStop(tourIndex + 1)}
                >
                  <span>Next Stop</span>
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          ) : (
            <div className="explore-dock">
              <div className="dock-row">
                <span className="dock-label">View</span>
                {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={`dock-btn ${activePreset === id ? 'active' : ''}`}
                    onClick={() => setActivePreset(id)}
                  >
                    {CAMERA_PRESETS[id].label}
                  </button>
                ))}
              </div>
              <div className="dock-row">
                <span className="dock-label">Raju</span>
                {(['idle', 'greet', 'stir', 'pour'] as RajuAction[]).map((act) => (
                  <button
                    key={act}
                    type="button"
                    className={`dock-btn ${rajuAction === act ? 'active' : ''}`}
                    onClick={() => {
                      setRajuAction(act);
                      if (act === 'greet') handleRajuGreet();
                      if (act === 'pour') showToast('Raju is pouring fresh steaming chai!');
                    }}
                  >
                    {act === 'idle'
                      ? 'Standing'
                      : act === 'greet'
                      ? 'Greet'
                      : act === 'stir'
                      ? 'Stir Chai'
                      : 'Pour Chai'}
                  </button>
                ))}
                <span className="dock-divider" aria-hidden="true" />
                <span className="dock-label">Light</span>
                {(['morning', 'golden', 'evening'] as LightingMood[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`dock-btn ${lightingMood === m ? 'active' : ''}`}
                    onClick={() => setLightingMood(m)}
                  >
                    {m === 'morning' ? 'Morning' : m === 'golden' ? 'Golden' : 'Evening'}
                  </button>
                ))}
                <span className="dock-divider" aria-hidden="true" />
                <button
                  type="button"
                  className={`dock-btn ${showHotspots ? 'active' : ''}`}
                  onClick={() => setShowHotspots((v) => !v)}
                >
                  {showHotspots ? <Eye size={13} /> : <EyeOff size={13} />} Pins
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Editorial Website Content */}
      <main className={`page-content ${exploreMode ? 'hidden-for-explore' : ''}`}>
        {/* 1. HOME / HERO */}
        <section id="home" className="hero-section">
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="hero-kicker">Interactive 3D Reconstruction · Kolkata</p>
              <h1 className="hero-title">Welcome to Raju Tea Stall</h1>
              <p className="hero-subtitle">{SHOP_FACTS.tagline}</p>
              <div className="hero-actions">
                <button
                  type="button"
                  className="btn-primary"
                  id="hero-explore-cta"
                  onClick={() => enterExploreMode('hero')}
                >
                  <Compass size={18} />
                  <span>Explore Our Tea Stall</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  id="hero-tour-cta"
                  onClick={startGuidedTour}
                >
                  <Play size={15} />
                  <span>Take Guided Tour</span>
                </button>
              </div>
            </div>

            <div className="hero-meta-strip">
              <div className="hero-status-line">
                <Sparkles size={13} color="#e8a75a" />
                <span>Built from 5 real on-site photographs</span>
              </div>
              <a href="#about" className="scroll-cue">
                <span>Scroll to enter</span>
                <ArrowDown size={14} />
              </a>
            </div>
          </div>
        </section>

        {/* 2. ABOUT RAJU */}
        <section id="about" className="page-section about-section">
          <div className="section-inner">
            <div className="about-grid">
              <div className="glass-panel about-copy">
                <span className="eyebrow">About Raju</span>
                <h2 className="section-title">A real neighborhood stall, remembered in every detail.</h2>
                <p>
                  Step beneath the blue hinged shutters and marigold-wrapped bamboo poles of{' '}
                  <strong>Raju Tea Shop</strong>. Every surface you see in our 3D scene comes straight from
                  the morning photographs: the coal-fired concrete chulha boosted by its spinning blower
                  fan, the speckled green granite slab, the weathered aluminum kettle, and the warm
                  patterned back wall watched over by the blue wooden shrine.
                </p>
                <p>
                  Rather than replacing a genuine street tea stall with a generic café, this digital
                  experience honors the quiet honesty of Kolkata’s daily chai ritual — where neighbors
                  pause over morning newspapers, clay bhar cups, and unhurried conversation.
                </p>

                <div className="honest-note">
                  <strong>Owner details pending:</strong> Founding year, Raju’s full personal story, and
                  daily stall timings are intentionally left as placeholders so nothing is invented. Share
                  those details anytime to publish them here.
                </div>

                <div className="about-details">
                  <div className="detail-item">
                    <span>Signboard Name</span>
                    <strong>{SHOP_FACTS.signboardName}</strong>
                  </div>
                  <div className="detail-item">
                    <span>Stall Phone</span>
                    <strong>{SHOP_FACTS.phoneDisplay}</strong>
                  </div>
                  <div className="detail-item">
                    <span>Opening Story</span>
                    <strong>[Year to be added]</strong>
                  </div>
                </div>
              </div>

              <div className="about-photos">
                <figure
                  className="photo-frame tall"
                  onClick={() => setLightboxIdx(1)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setLightboxIdx(1)}
                >
                  <img
                    src="./photos/raju-brewing.jpg"
                    alt="Raju brewing fresh milk chai at the steaming pot"
                  />
                  <figcaption>Raju at the steaming degchi (Real photograph)</figcaption>
                </figure>
                <figure
                  className="photo-frame wide"
                  onClick={() => setLightboxIdx(2)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setLightboxIdx(2)}
                >
                  <img
                    src="./photos/shop-interior-street.jpg"
                    alt="Inside Raju Tea Stall looking out toward the sunlit street"
                  />
                  <figcaption>Inside looking out to the street</figcaption>
                </figure>
              </div>
            </div>

            {/* Interactive Photograph-to-3D Architectural Breakdown */}
            <div className="arch-breakdown">
              <span className="eyebrow">Reconstructed from the Photos</span>
              <div className="arch-grid">
                {ARCHITECTURAL_DETAILS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="arch-card"
                    onClick={() => enterExploreMode(item.preset)}
                  >
                    <strong>{item.label}</strong>
                    <p>{item.note}</p>
                    <span className="arch-link">Inspect in 3D →</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. OUR SPECIAL CHAI */}
        <section id="chai" className="page-section chai-section">
          <div className="section-inner">
            <div className="chai-header">
              <div>
                <span className="eyebrow">Our Special Chai</span>
                <h2 className="section-title">Crafted slowly over live embers.</h2>
                <p className="section-lead">
                  Select a ritual below to shift the camera toward the coal chulha and watch Raju
                  stir or pour directly in the 3D scene.
                </p>
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setRajuAction('pour');
                  enterExploreMode('chai');
                }}
              >
                <span>Watch Raju Pour in 3D</span>
              </button>
            </div>

            <div className="chai-grid">
              {CHAI_VARIETIES.map((chai) => {
                const isActive = selectedChaiId === chai.id;
                return (
                  <button
                    key={chai.id}
                    type="button"
                    className={`chai-card ${isActive ? 'active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => {
                      setSelectedChaiId(chai.id);
                      setRajuAction(chai.action);
                      setActivePreset(chai.camera);
                      ambientSound.playChime();
                      if (chai.action === 'pour') showToast('Raju is pouring fresh steaming chai!');
                      if (chai.action === 'stir') showToast('Raju is stirring the simmering milk pot.');
                    }}
                  >
                    <div>
                      <div className="chai-card-index">{chai.index}</div>
                      <h3>{chai.name}</h3>
                      <div className="chai-hindi">{chai.subtitle}</div>
                      <p>{chai.description}</p>
                    </div>
                    <div className="chai-card-footer">
                      <span>{chai.note}</span>
                      <span>{isActive ? 'Showing in 3D' : 'View in 3D →'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. MENU */}
        <section id="menu" className="page-section menu-section">
          <div className="section-inner menu-layout">
            <div>
              <span className="eyebrow">Menu</span>
              <h2 className="section-title">Honest counter offerings.</h2>
              <p className="section-lead">
                Only items visibly present at the stall are listed below. Prices and exact daily
                specials are intentionally marked as pending confirmation so nothing is fabricated.
              </p>

              <div className="filter-bar" role="tablist" aria-label="Filter menu categories">
                {[
                  { id: 'all', label: 'All Items' },
                  { id: 'chai', label: 'Hot Chai' },
                  { id: 'snacks', label: 'Snacks & Biscuits' },
                  { id: 'cold', label: 'Cold Drinks' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={menuFilter === tab.id}
                    className={`preset-chip ${menuFilter === tab.id ? 'active' : ''}`}
                    onClick={() => setMenuFilter(tab.id as MenuFilter)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="honest-note">
                <strong>Update needed:</strong> Share the current price list (per glass, per bhar,
                special chai varieties, and morning snacks) to replace the placeholders cleanly.
              </div>
            </div>

            <div className="glass-panel menu-board">
              {filteredMenu.map((category) => (
                <div key={category.id} className="menu-category">
                  <h3 className="menu-category-title">{category.title}</h3>
                  {category.items.map((item) => (
                    <div key={item.name} className="menu-row">
                      <div>
                        <div className="menu-item-top">
                          <span className="menu-item-name">{item.name}</span>
                          <span className="serve-tag">{item.serve}</span>
                        </div>
                        <span className="menu-item-note">{item.note}</span>
                      </div>
                      <span className="menu-item-price">{item.price}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. EXPERIENCE (Interactive 3D Launch) */}
        <section id="experience" className="page-section experience-section">
          <div className="section-inner">
            <div className="glass-panel experience-card">
              <span className="eyebrow">Interactive 3D Experience</span>
              <h2 className="section-title">Walk right up to the counter.</h2>
              <p className="section-lead">
                Switch from the exterior signboard to the steaming coal chulha, peek behind Raju into
                the blue shrine and snack kitchen, or change the light from crisp Kolkata morning to
                warm starry evening.
              </p>

              <div className="experience-controls-preview">
                {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={`preset-chip ${activePreset === id ? 'active' : ''}`}
                    onClick={() => enterExploreMode(id)}
                  >
                    {CAMERA_PRESETS[id].label}
                  </button>
                ))}
              </div>

              <div className="hero-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => enterExploreMode('hero')}
                >
                  <Compass size={18} />
                  <span>Enter Free 3D Orbit</span>
                </button>
                <button type="button" className="btn-secondary" onClick={startGuidedTour}>
                  <Play size={15} />
                  <span>Guided 6-Stop Tour</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 6. GALLERY (All 5 Real Shop Photographs) */}
        <section id="gallery" className="page-section gallery-section">
          <div className="section-inner">
            <div className="gallery-top-row">
              <div>
                <span className="eyebrow">Real Shop Gallery</span>
                <h2 className="section-title">The five photographs behind our 3D world.</h2>
                <p className="section-lead">
                  Click any real photograph to inspect it full screen or jump directly to its
                  matching 3D viewpoint.
                </p>
              </div>

              <div className="filter-bar" role="tablist" aria-label="Filter shop photographs">
                {[
                  { id: 'all', label: 'All (5)' },
                  { id: 'exterior', label: 'Exterior' },
                  { id: 'raju', label: 'Raju & Counter' },
                  { id: 'interior', label: 'Interior & Kitchen' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={galleryFilter === tab.id}
                    className={`preset-chip ${galleryFilter === tab.id ? 'active' : ''}`}
                    onClick={() => setGalleryFilter(tab.id as GalleryCategory)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="gallery-grid">
              {filteredGallery.map((photo) => {
                const realIdx = GALLERY_PHOTOS.findIndex((p) => p.id === photo.id);
                const tileSpan = galleryFilter === 'all' ? photo.span : 'span-6-filtered';
                return (
                  <button
                    key={photo.id}
                    type="button"
                    className={`gallery-tile ${tileSpan}`}
                    onClick={() => setLightboxIdx(realIdx)}
                  >
                    <img src={photo.src} alt={photo.title} />
                    <div className="gallery-caption">
                      <strong>{photo.title}</strong>
                      <span>{photo.caption}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7 & 8. LOCATION & CONTACT */}
        <section id="location" className="page-section info-section">
          <div className="section-inner info-grid">
            <div className="glass-panel info-card">
              <div>
                <span className="eyebrow">Location</span>
                <h2 className="section-title">Visit the Stall</h2>
              </div>

              <div className="info-item">
                <div className="info-icon">
                  <MapPin size={18} />
                </div>
                <div>
                  <label>Area Reference</label>
                  <p>{SHOP_FACTS.areaHint}</p>
                  <small>{SHOP_FACTS.areaNote}</small>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon">
                  <Clock size={18} />
                </div>
                <div>
                  <label>Opening Hours</label>
                  <p>[Daily hours pending confirmation]</p>
                  <small>Photographs captured around 8:25 – 8:43 AM during active morning service.</small>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon">
                  <QrCode size={18} />
                </div>
                <div>
                  <label>Payment at Counter</label>
                  <p>Cash &amp; UPI QR Payment</p>
                  <small>UPI payment standee is visibly displayed on the left counter edge.</small>
                </div>
              </div>

              <a
                href={SHOP_FACTS.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="map-placeholder"
                style={{ textDecoration: 'none' }}
              >
                <MapPin size={22} color="#e8a75a" />
                <div>
                  <strong>Open Exact Location on Google Maps →</strong>
                  <span>Tap for turn-by-turn directions to Raju Tea Stall.</span>
                </div>
              </a>
            </div>

            <div id="contact" className="glass-panel info-card">
              <div>
                <span className="eyebrow">Contact</span>
                <h2 className="section-title">Reach Raju Tea Stall</h2>
              </div>

              <div className="info-item">
                <div className="info-icon">
                  <Phone size={18} />
                </div>
                <div>
                  <label>Phone &amp; WhatsApp ({SHOP_FACTS.phoneSource})</label>
                  <p>
                    <a href={`tel:+91${SHOP_FACTS.phoneRaw}`}>{SHOP_FACTS.phoneDisplay}</a>
                  </p>
                  <small>Call directly or send a WhatsApp message to the same number.</small>
                </div>
              </div>

              <div className="contact-actions">
                <a href={`tel:+91${SHOP_FACTS.phoneRaw}`} className="btn-primary">
                  <Phone size={16} />
                  <span>Call {SHOP_FACTS.phoneDisplay}</span>
                </a>
                <a
                  href={`${SHOP_FACTS.whatsappUrl}?text=${encodeURIComponent('Namaste Raju ji, I would like to contact Raju Tea Stall.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <span>WhatsApp</span>
                </a>
                <a
                  href={SHOP_FACTS.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <MapPin size={15} />
                  <span>Directions</span>
                </a>
                <button type="button" className="btn-secondary" onClick={handleCopyPhone}>
                  {copiedPhone ? <Check size={16} /> : <Copy size={16} />}
                  <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
                </button>
                <button type="button" className="btn-secondary" onClick={handleShareSite}>
                  <Share2 size={15} />
                  <span>Share</span>
                </button>
              </div>

              <InquiryForm onNotify={showToast} />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      {!exploreMode && (
        <footer className="site-footer">
          <div className="footer-inner">
            <div>
              <div className="footer-brand">Raju Tea Stall</div>
              <div className="footer-tagline">
                {SHOP_FACTS.tagline} · Reconstructed from 5 real photographs.
              </div>
            </div>
            <div className="footer-links">
              <a href="#home">Home</a>
              <a href="#menu">Menu</a>
              <a href="#gallery">Real Photos</a>
              <a href="#location">Location</a>
              <button
                type="button"
                onClick={startGuidedTour}
                style={{ color: 'var(--ink-cream)' }}
              >
                Guided Tour
              </button>
              <button
                type="button"
                onClick={() => enterExploreMode('hero')}
                style={{ color: 'var(--accent-amber)' }}
              >
                Explore 3D
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* Fullscreen Lightbox Modal */}
      {lightboxIdx !== null && (
        <Lightbox
          photos={GALLERY_PHOTOS}
          index={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onChangeIndex={setLightboxIdx}
          onInspectIn3D={(preset) => enterExploreMode(preset)}
        />
      )}

      {/* Toast Banner */}
      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <Sparkles size={15} color="#e8a75a" />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}

export default App;
