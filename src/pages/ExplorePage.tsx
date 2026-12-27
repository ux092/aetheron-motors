import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { formatPrice } from '../lib/format';
import { SmartSearchBar } from '../components/common/SmartSearchBar';
import { CarCard } from '../components/common/CarCard';

export function ExplorePage() {
  const { cars, carsLoading, lang, recordPageView } = useApp();
  const t = getT(lang);

  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  const [bodyType, setBodyType] = useState('all');
  const [fuelType, setFuelType] = useState('all');
  const [drivetrain, setDrivetrain] = useState('all');
  const [transmission, setTransmission] = useState('all');
  const [cylinders, setCylinders] = useState('all');
  const [year, setYear] = useState('all');
  const [color, setColor] = useState('all');
  const [maxPrice, setMaxPrice] = useState(2600000);
  const [minHp, setMinHp] = useState(0);
  const [maxAccel, setMaxAccel] = useState(6);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    recordPageView('explore');
  }, [recordPageView]);

  const brandsAndTrans = useMemo(() => {
    const trans = Array.from(new Set(cars.map((c) => c.transmission)));
    const years = Array.from(new Set(cars.map((c) => c.year))).sort((a, b) => b - a);
    const cyls = Array.from(new Set(cars.map((c) => c.cylinders))).sort((a, b) => a - b);
    const colors = Array.from(new Set(cars.flatMap((c) => c.colors.map((col) => col.id))));
    return { trans, years, cyls, colors };
  }, [cars]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = cars.filter((car) => {
      if (q) {
        const hay = `${car.nameEn} ${car.nameAr} ${car.brand} ${car.model} ${car.bodyType} ${car.fuelType} ${car.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (bodyType !== 'all' && car.bodyType !== bodyType) return false;
      if (fuelType !== 'all' && car.fuelType !== fuelType) return false;
      if (drivetrain !== 'all' && car.drivetrain !== drivetrain) return false;
      if (transmission !== 'all' && car.transmission !== transmission) return false;
      if (cylinders !== 'all' && String(car.cylinders) !== cylinders) return false;
      if (year !== 'all' && String(car.year) !== year) return false;
      if (color !== 'all' && !car.colors.some((c) => c.id === color)) return false;
      if (car.price > maxPrice) return false;
      if (car.horsepower < minHp) return false;
      if (car.acceleration0_100 > maxAccel) return false;
      return true;
    });

    switch (sortBy) {
      case 'priceAsc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'priceDesc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'powerDesc':
        list = [...list].sort((a, b) => b.horsepower - a.horsepower);
        break;
      case 'accelAsc':
        list = [...list].sort((a, b) => a.acceleration0_100 - b.acceleration0_100);
        break;
      case 'newest':
        list = [...list].sort((a, b) => b.year - a.year);
        break;
      default:
        list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || b.viewsCount - a.viewsCount);
    }
    return list;
  }, [cars, query, bodyType, fuelType, drivetrain, transmission, cylinders, year, color, maxPrice, minHp, maxAccel, sortBy]);

  const resetAll = () => {
    setQuery('');
    setBodyType('all');
    setFuelType('all');
    setDrivetrain('all');
    setTransmission('all');
    setCylinders('all');
    setYear('all');
    setColor('all');
    setMaxPrice(2600000);
    setMinHp(0);
    setMaxAccel(6);
    setSortBy('featured');
  };

  return (
    <div className="min-h-[100dvh] pt-24 pb-28 lg:pb-20 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-400">
          {lang === 'ar' ? 'محرك البحث الذكي' : 'SMART DISCOVERY'}
        </span>
        <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-white">{t.nav.explore}</h1>
      </div>

      {/* Top Search & Controls Row */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex-1">
          <SmartSearchBar value={query} onChange={setQuery} cars={cars} />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-white hover:border-sky-400/50 transition min-h-[48px] cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4 text-sky-300" />
            {t.search.filters}
          </button>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label={t.search.sortBy}
            className="rounded-2xl border border-white/15 bg-[#0c0f16] px-4 py-3 text-sm text-white focus:border-sky-400 focus:outline-none min-h-[48px]"
          >
            <option value="featured">{t.search.sortFeatured}</option>
            <option value="priceAsc">{t.search.sortPriceAsc}</option>
            <option value="priceDesc">{t.search.sortPriceDesc}</option>
            <option value="powerDesc">{t.search.sortPowerDesc}</option>
            <option value="accelAsc">{t.search.sortAccelAsc}</option>
            <option value="newest">{t.search.sortNewest}</option>
          </select>
        </div>
      </div>

      {/* Dynamic Smart Filters Drawer */}
      {showFilters && (
        <div className="mt-5 glass-panel rounded-2xl p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-400">{t.search.bodyType}</span>
              <select value={bodyType} onChange={(e) => setBodyType(e.target.value)} className="w-full rounded-xl border border-white/12 bg-[#0c0f16] px-3 py-2.5 text-sm text-white min-h-[44px]">
                <option value="all">{t.search.all}</option>
                <option value="hypercar">Hypercar</option>
                <option value="gt">GT</option>
                <option value="coupe">Coupe</option>
                <option value="suv">SUV</option>
                <option value="sedan">Sedan</option>
                <option value="roadster">Roadster</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-slate-400">{t.search.fuelType}</span>
              <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} className="w-full rounded-xl border border-white/12 bg-[#0c0f16] px-3 py-2.5 text-sm text-white min-h-[44px]">
                <option value="all">{t.search.all}</option>
                <option value="Electric">Electric</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Petrol">Petrol</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-slate-400">{t.search.drivetrain}</span>
              <select value={drivetrain} onChange={(e) => setDrivetrain(e.target.value)} className="w-full rounded-xl border border-white/12 bg-[#0c0f16] px-3 py-2.5 text-sm text-white min-h-[44px]">
                <option value="all">{t.search.all}</option>
                <option value="AWD">AWD</option>
                <option value="RWD">RWD</option>
                <option value="FWD">FWD</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-slate-400">{t.search.transmission}</span>
              <select value={transmission} onChange={(e) => setTransmission(e.target.value)} className="w-full rounded-xl border border-white/12 bg-[#0c0f16] px-3 py-2.5 text-sm text-white min-h-[44px]">
                <option value="all">{t.search.all}</option>
                {brandsAndTrans.trans.map((tr) => (
                  <option key={tr} value={tr}>{tr}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-slate-400">{t.search.cylinders}</span>
              <select value={cylinders} onChange={(e) => setCylinders(e.target.value)} className="w-full rounded-xl border border-white/12 bg-[#0c0f16] px-3 py-2.5 text-sm text-white min-h-[44px]">
                <option value="all">{t.search.all}</option>
                {brandsAndTrans.cyls.map((cy) => (
                  <option key={cy} value={String(cy)}>{cy === 0 ? (lang === 'ar' ? 'كهربائي (0)' : 'EV (0)') : `V${cy} / ${cy}`}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-slate-400">{t.search.year}</span>
              <select value={year} onChange={(e) => setYear(e.target.value)} className="w-full rounded-xl border border-white/12 bg-[#0c0f16] px-3 py-2.5 text-sm text-white min-h-[44px]">
                <option value="all">{t.search.all}</option>
                {brandsAndTrans.years.map((y) => (
                  <option key={y} value={String(y)}>{y}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-slate-400">{t.search.color}</span>
              <select value={color} onChange={(e) => setColor(e.target.value)} className="w-full rounded-xl border border-white/12 bg-[#0c0f16] px-3 py-2.5 text-sm text-white min-h-[44px]">
                <option value="all">{t.search.all}</option>
                {brandsAndTrans.colors.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>

            <div className="flex items-end">
              <button
                type="button"
                onClick={resetAll}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-sky-400/50 min-h-[44px] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                {t.search.reset}
              </button>
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-white/10 pt-4">
            <label className="block space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">{t.search.maxPrice}</span>
                <span className="font-semibold text-sky-300 tabular-nums">{formatPrice(maxPrice, 'USD', lang)}</span>
              </div>
              <input type="range" min={50000} max={2600000} step={25000} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="aether-slider w-full" />
            </label>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">{t.search.minHp}</span>
                <span className="font-semibold text-sky-300 tabular-nums">{minHp} HP</span>
              </div>
              <input type="range" min={0} max={1650} step={50} value={minHp} onChange={(e) => setMinHp(Number(e.target.value))} className="aether-slider w-full" />
            </label>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">{t.search.maxAccel}</span>
                <span className="font-semibold text-sky-300 tabular-nums">{maxAccel.toFixed(1)}s</span>
              </div>
              <input type="range" min={1.9} max={6} step={0.1} value={maxAccel} onChange={(e) => setMaxAccel(Number(e.target.value))} className="aether-slider w-full" />
            </label>
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-xs text-slate-400">
        <span>
          <strong className="text-white tabular-nums">{filtered.length}</strong> {t.search.results}
        </span>
      </div>

      {carsLoading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-white/[0.04] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 glass-panel rounded-2xl p-12 text-center">
          <p className="text-slate-300">{t.search.noResults}</p>
          <button onClick={resetAll} className="mt-4 rounded-full bg-sky-400 px-5 py-2.5 text-sm font-semibold text-black cursor-pointer">
            {t.search.reset}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}
    </div>
  );
}
