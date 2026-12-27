import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  Box,
  Gauge,
  ChevronRight,
  ChevronLeft,
  Zap,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { formatPrice } from '../lib/format';
import { MagneticButton } from '../components/common/MagneticButton';
import { AnimatedCounter } from '../components/common/AnimatedCounter';
import { CarCard } from '../components/common/CarCard';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const { cars, carsLoading, lang, reducedMotion, recordPageView, setAssistantOpen } = useApp();
  const t = getT(lang);
  const heroRef = useRef<HTMLDivElement>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);

  const heroCars = useMemo(() => {
    const featured = cars.filter((c) => c.featured);
    return featured.length > 0 ? featured : cars.slice(0, 4);
  }, [cars]);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeCar = heroCars[activeIndex % Math.max(1, heroCars.length)];

  useEffect(() => {
    recordPageView('home');
  }, [recordPageView]);

  // Auto-cycle hero cars cinematically
  useEffect(() => {
    if (heroCars.length <= 1 || reducedMotion) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % heroCars.length);
    }, 6800);
    return () => window.clearInterval(id);
  }, [heroCars.length, reducedMotion]);

  // GSAP Hero Entrance & Scroll Parallax
  useEffect(() => {
    if (reducedMotion || !heroRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.to('.hero-parallax-img', {
        yPercent: 12,
        scale: 1.07,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, heroRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  // Reveal animations on scroll sections
  useEffect(() => {
    if (reducedMotion || !showcaseRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((el) => {
        gsap.from(el, {
          y: 38,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, showcaseRef);
    return () => ctx.revert();
  }, [reducedMotion, cars.length]);

  const handleNext = () => setActiveIndex((prev) => (prev + 1) % Math.max(1, heroCars.length));
  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + Math.max(1, heroCars.length)) % Math.max(1, heroCars.length));

  return (
    <div ref={showcaseRef} className="bg-[#050608] text-white">
      {/* FULL-BLEED CINEMATIC HERO */}
      <section
        ref={heroRef}
        className="relative min-h-[100dvh] w-full flex flex-col justify-end overflow-hidden pt-20 pb-20 lg:pb-14"
      >
        {/* Background Crossfade Vehicle Layer */}
        {heroCars.map((car, idx) => (
          <div
            key={car.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === activeIndex % heroCars.length ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
            }`}
          >
            <img
              src={car.imageUrl}
              alt={lang === 'ar' ? car.nameAr : car.nameEn}
              className="hero-parallax-img h-full w-full object-cover object-center"
            />
          </div>
        ))}

        {/* Fallback while loading */}
        {carsLoading && (
          <div className="absolute inset-0 bg-[#050608] flex items-center justify-center z-0">
            <img src="/images/v12-apex.jpg" alt="AETHERON" className="h-full w-full object-cover opacity-80" />
          </div>
        )}

        {/* Cinematic Lighting Sweep & Vignette */}
        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#050608] via-[#050608]/35 to-[#050608]/65" />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#050608]/85 via-transparent to-[#050608]/40" />
        <div className="pointer-events-none absolute -top-24 left-1/4 z-[2] h-72 w-[60vw] rounded-full bg-sky-400/12 blur-[120px] animate-float-light" />

        {/* Hero Foreground */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-black/50 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.2em] text-sky-300 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse-glow" />
              {t.hero.badge}
            </div>

            <h1 className="hero-stagger mt-4 font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.05]">
              {activeCar ? (lang === 'ar' ? activeCar.nameAr : activeCar.nameEn) : 'AETHERON V12 Apex'}
            </h1>

            <p className="hero-stagger mt-3 text-base sm:text-xl text-slate-300 max-w-xl leading-relaxed">
              {activeCar
                ? lang === 'ar'
                  ? activeCar.taglineAr
                  : activeCar.taglineEn
                : lang === 'ar'
                  ? 'ديناميكا هوائية منحوتة من ضوء الأوبسيديان.'
                  : 'Aerodynamics carved from obsidian light.'}
            </p>

            {/* Primary CTAs */}
            <div className="hero-stagger mt-6 sm:mt-8 flex flex-wrap items-center gap-3">
              <Link to={activeCar ? `/cars/${activeCar.id}` : '/explore'}>
                <MagneticButton variant="primary">
                  {t.hero.exploreBtn}
                  <ArrowUpRight className="h-4 w-4" />
                </MagneticButton>
              </Link>
              <Link to={activeCar ? `/showroom?car=${activeCar.id}` : '/showroom'}>
                <MagneticButton variant="secondary">
                  <Box className="h-4 w-4 text-sky-300" />
                  {t.hero.showroom3dBtn}
                </MagneticButton>
              </Link>
            </div>
          </div>

          {/* Live Spec Counters Strip + Cinematic Car Switcher */}
          <div className="hero-stagger mt-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 glass-panel rounded-2xl p-4 sm:p-5 flex-1 max-w-3xl">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400">{t.hero.power}</div>
                <div className="mt-1 font-display text-xl sm:text-2xl font-bold text-white">
                  <AnimatedCounter value={activeCar?.horsepower ?? 1280} suffix={` ${t.hero.hp}`} />
                </div>
              </div>
              <div className="sm:border-s border-white/10 sm:ps-4">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">{t.hero.accel}</div>
                <div className="mt-1 font-display text-xl sm:text-2xl font-bold text-sky-300">
                  <AnimatedCounter value={activeCar?.acceleration0_100 ?? 2.3} decimals={1} suffix={` ${t.hero.sec}`} />
                </div>
              </div>
              <div className="sm:border-s border-white/10 sm:ps-4">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">{t.hero.speed}</div>
                <div className="mt-1 font-display text-xl sm:text-2xl font-bold text-white">
                  <AnimatedCounter value={activeCar?.topSpeedKmh ?? 412} suffix={` ${t.hero.kmh}`} />
                </div>
              </div>
              <div className="sm:border-s border-white/10 sm:ps-4">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">{t.hero.price}</div>
                <div className="mt-1 font-display text-lg sm:text-xl font-bold text-white tabular-nums">
                  {formatPrice(activeCar?.price ?? 2450000, activeCar?.currency ?? 'USD', lang)}
                </div>
              </div>
            </div>

            {/* Switcher Controls */}
            {heroCars.length > 1 && (
              <div className="flex items-center justify-between sm:justify-end gap-3">
                <div className="flex items-center gap-1.5">
                  {heroCars.map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={c.nameEn}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === activeIndex % heroCars.length ? 'w-8 bg-sky-400' : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous vehicle"
                    className="flex h-11 w-11 items-center justify-center rounded-full glass-panel hover:border-sky-400/50 transition cursor-pointer"
                  >
                    {lang === 'ar' ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next vehicle"
                    className="flex h-11 w-11 items-center justify-center rounded-full glass-panel hover:border-sky-400/50 transition cursor-pointer"
                  >
                    {lang === 'ar' ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FEATURED FLEET */}
      <section className="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-400">
              {t.home.metricsTitle}
            </div>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
              {t.home.featuredTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-400 max-w-xl">{t.home.featuredSub}</p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 hover:text-sky-200 transition"
          >
            {t.home.viewAll}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cars.slice(0, 6).map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      </section>

      {/* 3D SHOWROOM SPOTLIGHT BANNER */}
      <section className="reveal-section mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#080b12]">
          <img
            src="/images/studio-architecture.jpg"
            alt="AETHERON 3D Showroom Architecture"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-gradient-to-r from-[#050608]/95 via-[#050608]/75 to-[#050608]/35 p-7 sm:p-12 lg:p-16">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-400/10 px-3 py-1 text-[11px] font-semibold text-sky-300">
                <Box className="h-3.5 w-3.5" /> WEBGL 360°
              </span>
              <h2 className="mt-4 font-display text-3xl sm:text-4xl font-bold text-white">
                {t.home.showroomBannerTitle}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
                {t.home.showroomBannerSub}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/showroom">
                  <MagneticButton variant="neon">
                    {t.home.openShowroom}
                    <ArrowUpRight className="h-4 w-4" />
                  </MagneticButton>
                </Link>
                <Link to="/configurator">
                  <MagneticButton variant="secondary">{t.nav.configurator}</MagneticButton>
                </Link>
              </div>
            </div>
            <div className="hidden lg:block aspect-[16/10] overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
              <img
                src="/images/interior-cockpit.jpg"
                alt="AETHERON Panoramic Cockpit"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* DUAL FEATURE CARDS: SIMULATOR + AI ADVISOR */}
      <section className="reveal-section mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="glass-panel rounded-3xl p-7 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-400/15 border border-sky-400/35 text-sky-300">
                <Gauge className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-2xl sm:text-3xl font-bold text-white">
                {t.home.simulatorBannerTitle}
              </h3>
              <p className="mt-2.5 text-sm sm:text-base text-slate-400 leading-relaxed">
                {t.home.simulatorBannerSub}
              </p>
            </div>
            <div className="mt-7">
              <Link to="/simulator">
                <MagneticButton variant="primary">
                  {t.home.openSimulator}
                  <ArrowUpRight className="h-4 w-4" />
                </MagneticButton>
              </Link>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-7 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 border border-white/20 text-sky-200">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-2xl sm:text-3xl font-bold text-white">
                {lang === 'ar' ? 'المستشار الذكي للسيارات' : 'AI Automotive Advisor'}
              </h3>
              <p className="mt-2.5 text-sm sm:text-base text-slate-400 leading-relaxed">
                {lang === 'ar'
                  ? 'ابحث باللغة الطبيعية: ميزانيتك، التسارع المطلوب، أو مقارنة سيارتين لتحصل على ترشيح فوري.'
                  : 'Ask in natural language about budget, 0-100 targets, EV range, or side-by-side comparisons.'}
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <MagneticButton variant="secondary" onClick={() => setAssistantOpen(true)}>
                <Zap className="h-4 w-4 text-sky-300" />
                {t.nav.assistant}
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
