import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ArrowUpRight, Warehouse, Star, Palette, GitCompareArrows } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { formatPrice } from '../lib/format';
import { CarCard } from '../components/common/CarCard';
import { MagneticButton } from '../components/common/MagneticButton';
import { AnimatedCounter } from '../components/common/AnimatedCounter';
import type { GarageTheme } from '../types';

export function GaragePage() {
  const {
    cars,
    session,
    profile,
    favorites,
    savedConfigs,
    deleteConfig,
    savedComparisons,
    deleteComparison,
    dreamList,
    toggleDreamCar,
    updateGarageTheme,
    lang,
    recordPageView,
  } = useApp();
  const t = getT(lang);

  useEffect(() => {
    recordPageView('garage');
  }, [recordPageView]);

  const favCars = useMemo(() => cars.filter((c) => favorites.includes(c.id)), [cars, favorites]);
  const dreamCars = useMemo(() => cars.filter((c) => dreamList.some((d) => d.carId === c.id)), [cars, dreamList]);

  const totalValue = useMemo(() => {
    const ids = new Set([...favorites, ...dreamList.map((d) => d.carId)]);
    let sum = 0;
    ids.forEach((id) => {
      const car = cars.find((c) => c.id === id);
      if (car) sum += car.price;
    });
    savedConfigs.forEach((cfg) => {
      sum += cfg.totalPrice;
    });
    return sum;
  }, [cars, favorites, dreamList, savedConfigs]);

  const themeClass =
    profile?.garageTheme === 'cobalt'
      ? 'from-[#061428] via-[#050608] to-[#050608]'
      : profile?.garageTheme === 'titanium'
        ? 'from-[#14171d] via-[#090b0f] to-[#050608]'
        : 'from-[#080a0e] via-[#050608] to-[#050608]';

  if (!session) {
    return (
      <div className="min-h-[100dvh] pt-28 px-4">
        <div className="glass-panel rounded-3xl p-10 text-center max-w-lg mx-auto">
          <Warehouse className="h-12 w-12 text-sky-400 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-white mb-2">{t.nav.garage}</h1>
          <p className="text-sm text-slate-300 leading-relaxed">{t.auth.loginRequired}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/login"><MagneticButton variant="neon">{t.nav.login}</MagneticButton></Link>
            <Link to="/register"><MagneticButton variant="secondary">{t.nav.register}</MagneticButton></Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-[100dvh] bg-gradient-to-b ${themeClass} pt-24 pb-28 lg:pb-16 px-4 sm:px-6 lg:px-8`}>
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Header & Total Value */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.26em] text-sky-400">
              {profile?.fullName} • {lang === 'ar' ? 'كراجك السحابي' : 'CLOUD GARAGE'}
            </span>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-white">{t.nav.garage}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 glass-panel rounded-full px-3 py-2">
              <Palette className="h-3.5 w-3.5 text-sky-300 me-1" />
              {(['obsidian', 'titanium', 'cobalt'] as GarageTheme[]).map((th) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => void updateGarageTheme(th)}
                  className={`rounded-full px-2.5 py-1 text-[11px] capitalize cursor-pointer transition ${
                    profile?.garageTheme === th ? 'bg-sky-400 text-black font-semibold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {th}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel rounded-2xl p-5">
            <div className="text-xs text-slate-400">{lang === 'ar' ? 'القيمة الإجمالية للكراج' : 'Portfolio Valuation'}</div>
            <div className="mt-1 font-display text-xl sm:text-2xl font-bold text-sky-300 tabular-nums">
              <AnimatedCounter value={totalValue} prefix="$" />
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-5">
            <div className="text-xs text-slate-400">{t.nav.favorites}</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">{favCars.length}</div>
          </div>
          <div className="glass-panel rounded-2xl p-5">
            <div className="text-xs text-slate-400">{lang === 'ar' ? 'التصاميم المحفوظة' : 'Saved Builds'}</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">{savedConfigs.length}</div>
          </div>
          <div className="glass-panel rounded-2xl p-5">
            <div className="text-xs text-slate-400">{lang === 'ar' ? 'المقارنات المحفوظة' : 'Saved Comparisons'}</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">{savedComparisons.length}</div>
          </div>
        </div>

        {/* Saved Custom Builds */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              {lang === 'ar' ? 'تصاميمك الخاصة' : 'Saved Custom Builds'}
            </h2>
            <Link to="/configurator" className="text-xs font-semibold text-sky-300 hover:underline">
              + {t.nav.configurator}
            </Link>
          </div>
          {savedConfigs.length === 0 ? (
            <div className="glass-panel rounded-2xl p-6 text-sm text-slate-400">
              {lang === 'ar' ? 'لم تحفظ أي تصميم مخصص بعد.' : 'No bespoke builds saved yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedConfigs.map((cfg) => {
                const car = cars.find((c) => c.id === cfg.carId);
                return (
                  <div key={cfg.id} className="glass-panel rounded-2xl p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-white text-sm">{cfg.title}</div>
                        <div className="text-xs text-slate-400">{car ? (lang === 'ar' ? car.nameAr : car.nameEn) : cfg.carId}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteConfig(cfg.id)}
                        aria-label="Delete build"
                        className="text-slate-400 hover:text-rose-400 cursor-pointer p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <span className="h-4 w-4 rounded-full border border-white/25" style={{ backgroundColor: cfg.paintColor }} />
                      <span className="capitalize">{cfg.paintFinish}</span>
                      <span>•</span>
                      <span>{cfg.wheelType}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <span className="font-display font-bold text-sky-300 text-sm tabular-nums">
                        {formatPrice(cfg.totalPrice, 'USD', lang)}
                      </span>
                      <Link to={`/showroom?car=${cfg.carId}`} className="inline-flex items-center gap-1 text-xs text-white hover:text-sky-300">
                        3D <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Saved Comparisons */}
        <section>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white mb-4">
            {lang === 'ar' ? 'المقارنات المحفوظة' : 'Saved Comparisons'}
          </h2>
          {savedComparisons.length === 0 ? (
            <div className="glass-panel rounded-2xl p-6 text-sm text-slate-400">
              {lang === 'ar' ? 'لا توجد مقارنات محفوظة بعد.' : 'No saved comparisons yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedComparisons.map((cmp) => (
                <div key={cmp.id} className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-white text-sm flex items-center gap-2">
                      <GitCompareArrows className="h-4 w-4 text-sky-400" />
                      {cmp.title}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">{cmp.carIds.join(' • ')}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/compare?ids=${cmp.carIds.join(',')}`}
                      className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-400 hover:text-black transition"
                    >
                      {lang === 'ar' ? 'فتح' : 'Open'}
                    </Link>
                    <button
                      type="button"
                      onClick={() => void deleteComparison(cmp.id)}
                      className="text-slate-400 hover:text-rose-400 p-1 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Dream Cars List */}
        <section>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-300 fill-amber-300" />
            {lang === 'ar' ? 'قائمة سيارات الأحلام' : 'Dream Cars Wishlist'}
          </h2>
          {dreamCars.length === 0 ? (
            <div className="glass-panel rounded-2xl p-6 text-sm text-slate-400">
              {lang === 'ar' ? 'أضف سياراتك المفضلة من صفحة التفاصيل إلى قائمة الأحلام.' : 'Add dream vehicles from any vehicle detail page.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {dreamCars.map((car) => (
                <div key={car.id} className="relative">
                  <CarCard car={car} />
                  <button
                    type="button"
                    onClick={() => void toggleDreamCar(car.id)}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.03] py-2 text-xs text-slate-400 hover:text-rose-300 cursor-pointer"
                  >
                    {lang === 'ar' ? 'إزالة من قائمة الأحلام' : 'Remove from dream list'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Favorites Grid */}
        <section>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white mb-4">{t.nav.favorites}</h2>
          {favCars.length === 0 ? (
            <div className="glass-panel rounded-2xl p-6 text-sm text-slate-400">
              {lang === 'ar' ? 'لا توجد سيارات في المفضلة بعد.' : 'No favorited cars yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {favCars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
