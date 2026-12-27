import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { getT } from '../../lib/i18n';

export function Footer() {
  const { lang, reducedMotion, setReducedMotion } = useApp();
  const t = getT(lang);

  return (
    <footer className="border-t border-white/10 bg-[#040507] pt-14 pb-28 lg:pb-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-400/10 text-sky-300 font-display text-sm font-bold">
                A
              </span>
              <span className="font-display text-lg font-bold tracking-[0.2em] text-white">AETHERON</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400 max-w-xs">{t.footer.tagline}</p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-300">{t.footer.platform}</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><Link to="/explore" className="hover:text-white transition">{t.nav.explore}</Link></li>
              <li><Link to="/electric" className="hover:text-white transition">{t.nav.electric}</Link></li>
              <li><Link to="/compare" className="hover:text-white transition">{t.nav.compare}</Link></li>
              <li><Link to="/about" className="hover:text-white transition">{t.nav.about}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-300">{t.footer.services}</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><Link to="/showroom" className="hover:text-white transition">{t.nav.showroom}</Link></li>
              <li><Link to="/configurator" className="hover:text-white transition">{t.nav.configurator}</Link></li>
              <li><Link to="/simulator" className="hover:text-white transition">{t.nav.simulator}</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">{t.nav.contact}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-300">{t.footer.account}</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><Link to="/garage" className="hover:text-white transition">{t.nav.garage}</Link></li>
              <li><Link to="/favorites" className="hover:text-white transition">{t.nav.favorites}</Link></li>
              <li><Link to="/profile" className="hover:text-white transition">{t.nav.profile}</Link></li>
              <li><Link to="/admin" className="hover:text-white transition">{t.nav.admin}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">{t.footer.rights}</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setReducedMotion(!reducedMotion)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                reducedMotion
                  ? 'border-sky-400/60 bg-sky-400/15 text-sky-200'
                  : 'border-white/12 bg-white/5 text-slate-300 hover:border-white/30'
              }`}
            >
              {t.footer.reduceMotion}: {reducedMotion ? (lang === 'ar' ? 'مفعّل' : 'On') : (lang === 'ar' ? 'إيقاف' : 'Off')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
