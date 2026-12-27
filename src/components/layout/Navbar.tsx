import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Globe,
  Menu,
  X,
  Sparkles,
  GitCompareArrows,
  Heart,
  User,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getT } from '../../lib/i18n';

export function Navbar() {
  const { lang, toggleLang, compareIds, favorites, profile, setAssistantOpen } = useApp();
  const t = getT(lang);
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const primaryLinks = [
    { to: '/', label: t.nav.home },
    { to: '/explore', label: t.nav.explore },
    { to: '/showroom', label: t.nav.showroom },
    { to: '/configurator', label: t.nav.configurator },
    { to: '/compare', label: t.nav.compare },
    { to: '/simulator', label: t.nav.simulator },
    { to: '/electric', label: t.nav.electric },
  ];

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 pt-safe transition-all duration-300 ${
          scrolled || menuOpen ? 'glass-nav' : 'bg-gradient-to-b from-black/75 via-black/30 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 focus-visible:outline-sky-400 rounded-lg">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-400/10 text-sky-300 font-display text-sm font-bold shadow-[0_0_20px_rgba(56,189,248,0.2)]">
              A
            </span>
            <span className="font-display text-base sm:text-lg font-bold tracking-[0.18em] text-white">
              AETHERON
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            {primaryLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-full px-3.5 py-2 text-[13px] font-medium transition whitespace-nowrap ${
                  isActive(item.to)
                    ? 'bg-white/12 text-white border border-white/15'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              aria-label={t.nav.assistant}
              className="flex h-10 items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-400/10 px-3 text-xs font-medium text-sky-200 hover:bg-sky-400/20 transition cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t.nav.assistant}</span>
            </button>

            <Link
              to="/compare"
              aria-label={t.nav.compare}
              className="relative hidden sm:flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-200 hover:border-sky-400/40 transition"
            >
              <GitCompareArrows className="h-4 w-4" />
              {compareIds.length > 0 && (
                <span className="absolute -top-1 -end-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-sky-400 px-1 text-[10px] font-bold text-black">
                  {compareIds.length}
                </span>
              )}
            </Link>

            <Link
              to="/favorites"
              aria-label={t.nav.favorites}
              className="relative hidden sm:flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-200 hover:border-sky-400/40 transition"
            >
              <Heart className="h-4 w-4" />
              {favorites.length > 0 && (
                <span className="absolute -top-1 -end-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-black">
                  {favorites.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={toggleLang}
              aria-label="Switch language"
              className="flex h-10 items-center gap-1 rounded-full border border-white/12 bg-white/5 px-2.5 sm:px-3 text-xs font-semibold text-slate-200 hover:border-white/30 transition cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'ع'}</span>
            </button>

            <Link
              to={profile ? '/garage' : '/login'}
              className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-semibold text-[#050608] hover:bg-slate-200 transition"
            >
              <User className="h-3.5 w-3.5" />
              <span>{profile ? t.nav.garage : t.nav.login}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              className="flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Slide Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden bg-black/75 backdrop-blur-md pt-20 pb-24 px-5 overflow-y-auto">
          <div className="mx-auto max-w-md space-y-2">
            {[
              ...primaryLinks,
              { to: '/favorites', label: t.nav.favorites },
              { to: '/garage', label: t.nav.garage },
              { to: '/profile', label: t.nav.profile },
              { to: '/about', label: t.nav.about },
              { to: '/contact', label: t.nav.contact },
              ...(profile?.isAdmin ? [{ to: '/admin', label: t.nav.admin }] : []),
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center justify-between rounded-2xl px-4 py-3.5 text-base font-medium border transition ${
                  isActive(item.to)
                    ? 'border-sky-400/50 bg-sky-400/12 text-white'
                    : 'border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/10'
                }`}
              >
                <span>{item.label}</span>
                {item.to === '/admin' && <ShieldCheck className="h-4 w-4 text-sky-400" />}
              </Link>
            ))}

            <div className="pt-4 grid grid-cols-2 gap-3">
              <Link
                to={profile ? '/profile' : '/login'}
                className="flex items-center justify-center rounded-full bg-white py-3 text-sm font-semibold text-black min-h-[44px]"
              >
                {profile ? t.nav.profile : t.nav.login}
              </Link>
              <Link
                to="/register"
                className="flex items-center justify-center rounded-full border border-white/20 bg-white/5 py-3 text-sm font-semibold text-white min-h-[44px]"
              >
                {t.nav.register}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
