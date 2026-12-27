import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import type { Car } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatPrice } from '../../lib/format';
import { getT } from '../../lib/i18n';

interface SmartSearchBarProps {
  value: string;
  onChange: (v: string) => void;
  cars: Car[];
}

export function SmartSearchBar({ value, onChange, cars }: SmartSearchBarProps) {
  const { lang } = useApp();
  const t = getT(lang);
  const [focused, setFocused] = useState(false);

  const suggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return [];
    return cars
      .filter(
        (c) =>
          c.nameEn.toLowerCase().includes(q) ||
          c.nameAr.includes(q) ||
          c.brand.toLowerCase().includes(q) ||
          c.model.toLowerCase().includes(q) ||
          c.bodyType.toLowerCase().includes(q) ||
          c.fuelType.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [value, cars]);

  return (
    <div className="relative w-full">
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute start-4 h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 180)}
          placeholder={t.search.placeholder}
          className="w-full rounded-2xl border border-white/12 bg-white/[0.04] ps-11 pe-10 py-3.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:bg-white/[0.06] focus:outline-none transition min-h-[48px]"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="absolute end-3 flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {focused && suggestions.length > 0 && (
        <div className="absolute top-full mt-2 inset-x-0 z-30 glass-panel rounded-2xl p-2 space-y-1">
          {suggestions.map((car) => (
            <Link
              key={car.id}
              to={`/cars/${car.id}`}
              className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-white/10 transition"
            >
              <img src={car.imageUrl} alt={car.nameEn} className="h-10 w-16 rounded-lg object-cover shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-white truncate">
                  {lang === 'ar' ? car.nameAr : car.nameEn}
                </div>
                <div className="text-xs text-slate-400">
                  {car.year} • {car.horsepower} HP • {car.fuelType}
                </div>
              </div>
              <div className="text-xs font-semibold text-sky-300 tabular-nums">
                {formatPrice(car.price, car.currency, lang)}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
