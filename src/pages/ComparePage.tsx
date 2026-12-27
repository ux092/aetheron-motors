import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, X, Bookmark, Trophy } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { formatPrice } from '../lib/format';
import { MagneticButton } from '../components/common/MagneticButton';
import type { Car } from '../types';

export function ComparePage() {
  const { cars, lang, compareIds, setCompareIds, saveComparison, recordPageView } = useApp();
  const t = getT(lang);
  const [params] = useSearchParams();
  const [saveTitle, setSaveTitle] = useState('');

  useEffect(() => {
    recordPageView('compare');
    const urlIds = params.get('ids');
    if (urlIds) {
      const parsed = urlIds.split(',').filter(Boolean).slice(0, 4);
      if (parsed.length >= 2) setCompareIds(parsed);
    } else if (compareIds.length === 0 && cars.length >= 2) {
      setCompareIds([cars[0].id, cars[1].id]);
    }
  }, [params, cars.length]);

  const selectedCars = useMemo(
    () => compareIds.map((id) => cars.find((c) => c.id === id)).filter((c): c is Car => Boolean(c)),
    [compareIds, cars]
  );

  const availableToAdd = cars.filter((c) => !compareIds.includes(c.id));

  const addCar = (id: string) => {
    if (!id || compareIds.includes(id) || compareIds.length >= 4) return;
    setCompareIds((prev) => [...prev, id]);
  };

  const removeCar = (id: string) => {
    setCompareIds((prev) => prev.filter((x) => x !== id));
  };

  const rows: {
    key: string;
    label: string;
    getVal: (c: Car) => string;
    getNum?: (c: Car) => number;
    mode?: 'max' | 'min' | 'neutral'; // Price is intentionally 'neutral'
  }[] = [
    { key: 'price', label: lang === 'ar' ? 'السعر' : 'Price', getVal: (c) => formatPrice(c.price, c.currency, lang), mode: 'neutral' },
    { key: 'hp', label: lang === 'ar' ? 'القوة الحصانية' : 'Horsepower', getVal: (c) => `${c.horsepower} HP`, getNum: (c) => c.horsepower, mode: 'max' },
    { key: 'torque', label: lang === 'ar' ? 'عزم الدوران' : 'Torque', getVal: (c) => `${c.torqueNm} Nm`, getNum: (c) => c.torqueNm, mode: 'max' },
    { key: 'accel', label: '0-100 km/h', getVal: (c) => `${c.acceleration0_100} s`, getNum: (c) => c.acceleration0_100, mode: 'min' },
    { key: 'top', label: lang === 'ar' ? 'السرعة القصوى' : 'Top Speed', getVal: (c) => `${c.topSpeedKmh} km/h`, getNum: (c) => c.topSpeedKmh, mode: 'max' },
    { key: 'weight', label: lang === 'ar' ? 'الوزن' : 'Weight', getVal: (c) => `${c.weightKg} kg`, getNum: (c) => c.weightKg, mode: 'min' },
    { key: 'range', label: lang === 'ar' ? 'مدى البطارية' : 'EV Range', getVal: (c) => (c.batteryRangeKm > 0 ? `${c.batteryRangeKm} km` : '—'), getNum: (c) => c.batteryRangeKm, mode: 'max' },
    { key: 'fuel', label: lang === 'ar' ? 'استهلاك الوقود/الطاقة' : 'Consumption', getVal: (c) => c.fuelConsumption, mode: 'neutral' },
    { key: 'drive', label: lang === 'ar' ? 'نظام الدفع' : 'Drivetrain', getVal: (c) => c.drivetrain, mode: 'neutral' },
    { key: 'dims', label: lang === 'ar' ? 'الأبعاد (مم)' : 'Dimensions (mm)', getVal: (c) => `${c.dimensions.lengthMm}×${c.dimensions.widthMm}`, mode: 'neutral' },
  ];

  const getWinnerIds = (row: (typeof rows)[number]): string[] => {
    if (!row.getNum || !row.mode || row.mode === 'neutral' || selectedCars.length < 2) return [];
    const vals = selectedCars.map((c) => row.getNum!(c));
    const best = row.mode === 'max' ? Math.max(...vals) : Math.min(...vals);
    if (best <= 0 && row.key === 'range') return [];
    return selectedCars.filter((c) => row.getNum!(c) === best).map((c) => c.id);
  };

  const chartData = selectedCars.map((c) => ({
    name: c.model,
    HP: c.horsepower,
    Torque: c.torqueNm,
    TopSpeed: c.topSpeedKmh,
  }));

  const handleSave = async () => {
    if (selectedCars.length < 2) return;
    const label = saveTitle.trim() || selectedCars.map((c) => c.model).join(' vs ');
    await saveComparison(label, selectedCars.map((c) => c.id));
    setSaveTitle('');
  };

  return (
    <div className="min-h-[100dvh] pt-24 pb-28 lg:pb-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-400">
            HEAD-TO-HEAD ANALYSIS
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-white">{t.compare.title}</h1>
          <p className="mt-2 text-sm text-slate-400">{t.compare.sub}</p>
          <p className="mt-1 text-xs text-sky-300/80">{t.compare.priceNote}</p>
        </div>

        {selectedCars.length >= 2 && (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={saveTitle}
              onChange={(e) => setSaveTitle(e.target.value)}
              placeholder={t.compare.savePrompt}
              className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 min-h-[42px] w-48 sm:w-56"
            />
            <MagneticButton variant="neon" onClick={() => void handleSave()} className="px-4 py-2 text-xs">
              <Bookmark className="h-3.5 w-3.5" />
              {t.actions.save}
            </MagneticButton>
          </div>
        )}
      </div>

      {/* Selected Vehicle Slots */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        {selectedCars.map((car) => (
          <div key={car.id} className="relative glass-panel rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => removeCar(car.id)}
              aria-label="Remove vehicle"
              className="absolute top-2 end-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/65 border border-white/20 text-white hover:border-rose-400 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-[16/10] bg-black">
              <img src={car.imageUrl} alt={car.nameEn} className="h-full w-full object-cover" />
            </div>
            <div className="p-3 sm:p-4">
              <div className="font-display text-sm sm:text-base font-bold text-white truncate">
                {lang === 'ar' ? car.nameAr : car.nameEn}
              </div>
              <div className="mt-1 text-xs text-sky-300 tabular-nums">{formatPrice(car.price, car.currency, lang)}</div>
            </div>
          </div>
        ))}

        {selectedCars.length < 4 && (
          <div className="glass-panel rounded-2xl border-dashed border-white/20 p-4 flex flex-col items-center justify-center text-center min-h-[160px] gap-3">
            <Plus className="h-6 w-6 text-sky-400" />
            <select
              defaultValue=""
              onChange={(e) => {
                addCar(e.target.value);
                e.target.value = '';
              }}
              aria-label={t.compare.addCar}
              className="w-full rounded-xl border border-white/15 bg-[#0c1018] px-3 py-2 text-xs text-white min-h-[40px]"
            >
              <option value="" disabled>{t.compare.addCar}</option>
              {availableToAdd.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === 'ar' ? c.nameAr : c.nameEn}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {selectedCars.length < 2 ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-slate-300">{t.compare.needTwo}</div>
      ) : (
        <>
          {/* Responsive Comparison Matrix */}
          <div className="glass-panel rounded-3xl overflow-hidden mb-8">
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison specifications table">
              <table className="w-full min-w-[600px] text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.03]">
                    <th className="p-4 text-start text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {lang === 'ar' ? 'المعيار' : 'Metric'}
                    </th>
                    {selectedCars.map((c) => (
                      <th key={c.id} className="p-4 text-start font-display font-bold text-white">
                        {lang === 'ar' ? c.nameAr : c.nameEn}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const winners = getWinnerIds(row);
                    return (
                      <tr key={row.key} className="border-b border-white/[0.06] last:border-b-0">
                        <td className="p-4 text-xs sm:text-sm font-medium text-slate-300">{row.label}</td>
                        {selectedCars.map((car) => {
                          const isWinner = winners.includes(car.id);
                          return (
                            <td key={car.id} className="p-4 tabular-nums">
                              <div className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 ${isWinner ? 'bg-sky-400/15 border border-sky-400/45 text-sky-200 font-semibold' : 'text-slate-200'}`}>
                                {isWinner && <Trophy className="h-3.5 w-3.5 text-sky-300 shrink-0" />}
                                <span>{row.getVal(car)}</span>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                  <tr className="border-t border-white/10">
                    <td className="p-4 text-xs sm:text-sm font-medium text-slate-300">
                      {lang === 'ar' ? 'أبرز التجهيزات' : 'Key Features'}
                    </td>
                    {selectedCars.map((car) => (
                      <td key={car.id} className="p-4 align-top">
                        <ul className="space-y-1 text-xs text-slate-400">
                          {(lang === 'ar' ? car.featuresAr : car.featuresEn).slice(0, 4).map((f) => (
                            <li key={f}>• {f}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Interactive Bar Chart */}
          <div className="glass-panel rounded-3xl p-6">
            <h2 className="font-display text-xl font-bold text-white mb-5">
              {lang === 'ar' ? 'مقارنة القوة والعزم والسرعة القصوى' : 'Power, Torque & Top Speed Comparison'}
            </h2>
            <div className="h-72 sm:h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0b0e14', border: '1px solid rgba(56,189,248,0.35)', borderRadius: 12 }} />
                  <Bar dataKey="HP" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Torque" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="TopSpeed" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
