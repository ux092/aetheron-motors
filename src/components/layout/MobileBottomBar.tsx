import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Box, GitCompareArrows, Warehouse } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getT } from '../../lib/i18n';

export function MobileBottomBar() {
  const { lang, compareIds } = useApp();
  const t = getT(lang);
  const location = useLocation();

  const items = [
    { to: '/', label: t.nav.home, icon: Home },
    { to: '/explore', label: lang === 'ar' ? 'استكشف' : 'Explore', icon: Search },
    { to: '/showroom', label: '3D', icon: Box },
    { to: '/compare', label: t.nav.compare, icon: GitCompareArrows, badge: compareIds.length },
    { to: '/garage', label: t.nav.garage, icon: Warehouse },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden glass-nav border-t border-white/10 pb-safe"
    >
      <div className="mx-auto grid grid-cols-5 max-w-lg px-2 pt-2">
        {items.map(({ to, label, icon: Icon, badge }) => {
          const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 min-h-[48px] transition ${
                active ? 'text-sky-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className={`h-5 w-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                {badge && badge > 0 ? (
                  <span className="absolute -top-1.5 -end-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-sky-400 px-1 text-[9px] font-bold text-black">
                    {badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px] font-medium truncate max-w-[64px]">{label}</span>
              {active && <span className="absolute top-0 h-[2px] w-7 rounded-full bg-sky-400" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
