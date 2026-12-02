import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { API_URL, useLanguage, useTheme, getTemplateName, type Template } from '../../App';
import { reachGoal } from '../../utils/analytics';
import { prefersReducedMotion, useSmoothScroll } from './scroll';
import { Hero } from './sections/Hero';
import { Opening } from './sections/Opening';
import { LivePhone } from './sections/LivePhone';
import { Catalog } from './sections/Catalog';
import { Steps } from './sections/Steps';
import { Faq } from './sections/Faq';
import { FinalCta } from './sections/FinalCta';
import './landing.css';

const Scene = lazy(() => import('./three/Scene'));

/** If WebGL throws, keep the static poster instead of a blank page. */
class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Template shown inside the live phone: the Malika & Ulugʻbek design if present, otherwise any website template. */
function pickShowcase(list: Template[]) {
  const sites = list.filter((t) => t.type === 'website');
  const byName = (s: string) => sites.find((t) => getTemplateName(t).toLowerCase().includes(s));
  return byName('malika') ?? byName('hilal') ?? sites[0];
}

export function LandingPage() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === 'dark';
  const rootRef = useRef<HTMLDivElement>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [scene, setScene] = useState<'poster' | 'ready' | 'none'>('poster');
  const [mountScene, setMountScene] = useState(false);
  const [showFloatCta, setShowFloatCta] = useState(false);
  useSmoothScroll();

  useEffect(() => {
    fetch(`${API_URL}/templates`)
      .then((res) => res.json())
      .then((data) => setTemplates(Array.isArray(data) ? data : data?.data || []))
      .catch((err) => console.error(err));
  }, []);

  // Load the WebGL chunk after first paint so the headline and poster are the LCP, not the canvas.
  useEffect(() => {
    if (prefersReducedMotion() || !hasWebGL()) {
      setScene('none');
      return;
    }
    const start = () => setMountScene(true);
    // Phones: building the scene costs seconds of main thread, so wait for the first scroll/touch; the poster covers until then.
    if (window.innerWidth < 768) {
      const evs = ['scroll', 'pointerdown', 'keydown'] as const;
      const go = () => { evs.forEach((e) => window.removeEventListener(e, go)); start(); };
      evs.forEach((e) => window.addEventListener(e, go, { passive: true, once: true }));
      return () => evs.forEach((e) => window.removeEventListener(e, go));
    }
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(start, { timeout: 1500 });
    else setTimeout(start, 300);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let catalogVisible = false;
    let finalVisible = false;
    let raf = 0;

    const update = () => {
      raf = 0;
      const pastTop = window.scrollY >= window.innerHeight;
      setShowFloatCta(pastTop && !catalogVisible && !finalVisible);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const catalogEl = root.querySelector('#catalog');
    const finalEl = root.querySelector('.lx-final');
    const io = 'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.target === catalogEl) catalogVisible = entry.isIntersecting;
              if (entry.target === finalEl) finalVisible = entry.isIntersecting;
            }
            update();
          },
          { threshold: 0 },
        )
      : null;

    if (io) {
      if (catalogEl) io.observe(catalogEl);
      if (finalEl) io.observe(finalEl);
    }

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      io?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={rootRef} className="lx" data-scene={scene}>
      {mountScene && (
        <SceneBoundary onFail={() => setScene('none')}>
          <Suspense fallback={null}>
            <Scene key={theme} isDark={isDark} onReady={() => setScene('ready')} />
          </Suspense>
        </SceneBoundary>
      )}
      <div className="lx-content">
        <Hero />
        <Opening />
        <LivePhone template={pickShowcase(templates)} />
        <Catalog templates={templates} />
        <Steps />
        <Faq />
        <FinalCta />
      </div>
      <div className="lx-float-cta" data-visible={showFloatCta} aria-hidden={!showFloatCta}>
        <a
          href="#catalog"
          className="lx-btn"
          tabIndex={showFloatCta ? 0 : -1}
          onClick={() => reachGoal('LANDING_CHOOSE_DESIGN', { from: 'mobile_sticky' })}
        >
          {t('heroChooseDesign')}
        </a>
      </div>
    </div>
  );
}
