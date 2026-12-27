import { useEffect, useMemo } from 'react';
import { Zap, BatteryCharging, Gauge } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CarCard } from '../components/common/CarCard';
import { AnimatedCounter } from '../components/common/AnimatedCounter';

export function ElectricPage() {
  const { cars, lang, recordPageView } = useApp();

  useEffect(() => {
    recordPageView('electric');
  }, [recordPageView]);

  const evCars = useMemo(() => cars.filter((c) => c.fuelType === 'Electric'), [cars]);
  const maxRange = useMemo(() => Math.max(0, ...evCars.map((c) => c.batteryRangeKm)), [evCars]);
  const maxHp = useMemo(() => Math.max(0, ...evCars.map((c) => c.horsepower)), [evCars]);
  const fastest = useMemo(() => (evCars.length ? Math.min(...evCars.map((c) => c.acceleration0_100)) : 1.9), [evCars]);

  return (
    <div className="min-h-[100dvh] pt-24 pb-28 lg:pb-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl">
      <div className="relative overflow-hidden rounded-3xl border border-sky-400/20 mb-10">
        <img src="/images/solara-evr.jpg" alt="AETHERON Electric Fleet" className="absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="relative z-10 bg-gradient-to-r from-[#050608]/95 via-[#050608]/75 to-transparent p-8 sm:p-14">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-400/15 px-3 py-1 text-xs font-semibold text-sky-200">
            <Zap className="h-3.5 w-3.5" /> ZERO EMISSIONS
          </span>
          <h1 className="mt-4 font-display text-3xl sm:text-5xl font-bold text-white">
            {lang === 'ar' ? 'الأسطول الكهربائي بالكامل' : 'Pure Electric Architecture'}
          </h1>
          <p className="mt-3 max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
            {lang === 'ar'
              ? 'معمارية 900 فولت فائقة السرعة، محركات تدفق محوري صامتة، ومدى يصل إلى أكثر من 800 كم في الشحنة الواحدة.'
              : '900V ultra-rapid charging, silent axial-flux motors, and over 800 km of WLTP range crafted for effortless velocity.'}
          </p>

          <div className="mt-8 grid grid-cols-3 gap-4 max-w-xl">
            <div className="glass-panel rounded-2xl p-4">
              <BatteryCharging className="h-4 w-4 text-sky-300 mb-1" />
              <div className="font-display text-xl sm:text-2xl font-bold text-white">
                <AnimatedCounter value={maxRange || 810} suffix=" km" />
              </div>
              <div className="text-[11px] text-slate-400">{lang === 'ar' ? 'أعلى مدى' : 'Max Range'}</div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <Gauge className="h-4 w-4 text-sky-300 mb-1" />
              <div className="font-display text-xl sm:text-2xl font-bold text-white">
                <AnimatedCounter value={maxHp || 1640} suffix=" HP" />
              </div>
              <div className="text-[11px] text-slate-400">{lang === 'ar' ? 'أعلى قوة' : 'Peak Power'}</div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <Zap className="h-4 w-4 text-sky-300 mb-1" />
              <div className="font-display text-xl sm:text-2xl font-bold text-sky-300">
                <AnimatedCounter value={fastest} decimals={1} suffix=" s" />
              </div>
              <div className="text-[11px] text-slate-400">0-100 km/h</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {evCars.map((car) => (
          <CarCard key={car.id} car={car} />
        ))}
      </div>
    </div>
  );
}
