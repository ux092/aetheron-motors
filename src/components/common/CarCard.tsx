import { Link } from 'react-router-dom';
import { Heart, GitCompareArrows, ArrowUpRight, Zap, Gauge, Timer } from 'lucide-react';
import type { Car } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatPrice } from '../../lib/format';
import { getT } from '../../lib/i18n';
import { TiltCard } from './TiltCard';

export function CarCard({ car }: { car: Car }) {
  const { lang, favorites, toggleFavorite, compareIds, toggleCompare } = useApp();
  const t = getT(lang);
  const isFav = favorites.includes(car.id);
  const isCmp = compareIds.includes(car.id);
  const title = lang === 'ar' ? car.nameAr : car.nameEn;
  const tagline = lang === 'ar' ? car.taglineAr : car.taglineEn;

  return (
    <TiltCard className="group flex flex-col overflow-hidden">
      <Link to={`/cars/${car.id}`} className="relative block aspect-[16/10] overflow-hidden bg-[#0a0d12]">
        <img
          src={car.imageUrl}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050608] via-transparent to-black/25" />

        <div className="absolute top-3 start-3 flex items-center gap-2">
          <span className="rounded-full bg-black/55 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-medium text-slate-200">
            {car.year}
          </span>
          {car.fuelType === 'Electric' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 backdrop-blur-md border border-sky-400/40 px-2.5 py-1 text-[11px] font-medium text-sky-200">
              <Zap className="h-3 w-3" /> EV
            </span>
          )}
        </div>

        <div className="absolute top-3 end-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              void toggleFavorite(car.id);
            }}
            aria-label={isFav ? t.actions.saved : t.actions.favorite}
            className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md border transition cursor-pointer ${
              isFav
                ? 'bg-sky-400/25 border-sky-400/60 text-sky-300'
                : 'bg-black/45 border-white/15 text-slate-200 hover:border-white/40'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFav ? 'fill-sky-300' : ''}`} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleCompare(car.id);
            }}
            aria-label={isCmp ? t.actions.comparing : t.actions.compare}
            className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md border transition cursor-pointer ${
              isCmp
                ? 'bg-white text-black border-white'
                : 'bg-black/45 border-white/15 text-slate-200 hover:border-white/40'
            }`}
          >
            <GitCompareArrows className="h-4 w-4" />
          </button>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
            <p className="mt-1 text-xs text-slate-400 line-clamp-1">{tagline}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
          <div>
            <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
              <Gauge className="h-3 w-3 text-sky-400" />
              {t.hero.power}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-white tabular-nums">
              {car.horsepower} <span className="text-[10px] font-normal text-slate-400">{t.hero.hp}</span>
            </div>
          </div>
          <div className="border-x border-white/[0.06]">
            <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
              <Timer className="h-3 w-3 text-sky-400" />
              0-100
            </div>
            <div className="mt-0.5 text-sm font-semibold text-white tabular-nums">
              {car.acceleration0_100} <span className="text-[10px] font-normal text-slate-400">{t.hero.sec}</span>
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">
              {car.fuelType === 'Electric' ? (lang === 'ar' ? 'المدى' : 'Range') : (lang === 'ar' ? 'السرعة' : 'Top')}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-white tabular-nums">
              {car.fuelType === 'Electric' ? `${car.batteryRangeKm} ${t.hero.km}` : `${car.topSpeedKmh} ${t.hero.kmh}`}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 pt-1">
          <div>
            <div className="text-[11px] text-slate-400">{t.hero.price}</div>
            <div className="font-display text-lg font-bold text-white tabular-nums">
              {formatPrice(car.price, car.currency, lang)}
            </div>
          </div>
          <Link
            to={`/cars/${car.id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-sky-400 hover:text-black px-4 py-2.5 text-xs font-semibold text-white transition min-h-[40px]"
          >
            {t.actions.details}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </TiltCard>
  );
}
