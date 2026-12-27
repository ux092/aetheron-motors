import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Heart,
  GitCompareArrows,
  Share2,
  Sliders,
  Box,
  Star,
  Check,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  Tooltip,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { formatPrice } from '../lib/format';
import { CarScene3D } from '../components/showroom/CarScene3D';
import { CarCard } from '../components/common/CarCard';
import { MagneticButton } from '../components/common/MagneticButton';

export function CarDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { cars, lang, favorites, toggleFavorite, compareIds, toggleCompare, dreamList, toggleDreamCar, recordPageView, notify } = useApp();
  const t = getT(lang);

  const car = useMemo(() => cars.find((c) => c.id === id), [cars, id]);
  const [activeImg, setActiveImg] = useState(0);
  const [viewMode, setViewMode] = useState<'gallery' | '3d'>('gallery');
  const [selectedColorHex, setSelectedColorHex] = useState<string>('');

  useEffect(() => {
    if (id) recordPageView('car_details', id);
    setActiveImg(0);
    setViewMode('gallery');
  }, [id, recordPageView]);

  useEffect(() => {
    if (car?.colors[0]) setSelectedColorHex(car.colors[0].hex);
  }, [car]);

  if (!car) {
    return (
      <div className="min-h-[100dvh] pt-32 px-4 text-center">
        <p className="text-slate-300">{lang === 'ar' ? 'جاري تحميل بيانات السيارة...' : 'Loading vehicle details...'}</p>
        <Link to="/explore" className="mt-4 inline-block text-sky-400 underline">
          {t.nav.explore}
        </Link>
      </div>
    );
  }

  const isFav = favorites.includes(car.id);
  const isCmp = compareIds.includes(car.id);
  const isDream = dreamList.some((d) => d.carId === car.id);
  const similar = cars.filter((c) => c.id !== car.id && (c.bodyType === car.bodyType || c.fuelType === car.fuelType)).slice(0, 3);
  const title = lang === 'ar' ? car.nameAr : car.nameEn;

  const radarData = [
    { metric: lang === 'ar' ? 'القوة' : 'Power', value: Math.min(100, Math.round((car.horsepower / 1650) * 100)) },
    { metric: lang === 'ar' ? 'التسارع' : 'Launch', value: Math.min(100, Math.round(((5 - car.acceleration0_100) / 3.1) * 100)) },
    { metric: lang === 'ar' ? 'السرعة' : 'Top Speed', value: Math.min(100, Math.round((car.topSpeedKmh / 420) * 100)) },
    { metric: lang === 'ar' ? 'العزم' : 'Torque', value: Math.min(100, Math.round((car.torqueNm / 1850) * 100)) },
    { metric: lang === 'ar' ? 'الرشاقة' : 'Agility', value: Math.min(100, Math.round(((2600 - car.weightKg) / 1300) * 100)) },
  ];

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // fallback copy
      }
    }
    await navigator.clipboard.writeText(url);
    notify(t.actions.copied, 'success');
  };

  const specs = [
    { label: lang === 'ar' ? 'الشركة المصنعة' : 'Brand', value: car.brand },
    { label: lang === 'ar' ? 'سنة الصنع' : 'Year', value: car.year },
    { label: lang === 'ar' ? 'نوع الهيكل' : 'Body Type', value: car.bodyType.toUpperCase() },
    { label: lang === 'ar' ? 'القوة الحصانية' : 'Horsepower', value: `${car.horsepower} HP` },
    { label: lang === 'ar' ? 'عزم الدوران' : 'Torque', value: `${car.torqueNm} Nm` },
    { label: '0-100 km/h', value: `${car.acceleration0_100} s` },
    { label: lang === 'ar' ? 'السرعة القصوى' : 'Top Speed', value: `${car.topSpeedKmh} km/h` },
    { label: lang === 'ar' ? 'الوزن' : 'Weight', value: `${car.weightKg} kg` },
    { label: lang === 'ar' ? 'نظام الدفع' : 'Drivetrain', value: car.drivetrain },
    { label: lang === 'ar' ? 'نوع الوقود' : 'Powertrain', value: car.fuelType },
    { label: lang === 'ar' ? 'ناقل الحركة' : 'Transmission', value: car.transmission },
    { label: lang === 'ar' ? 'الاستهلاك' : 'Consumption', value: car.fuelConsumption },
    { label: lang === 'ar' ? 'مدى البطارية' : 'EV Range', value: car.batteryRangeKm > 0 ? `${car.batteryRangeKm} km` : '—' },
    { label: lang === 'ar' ? 'الأبعاد (مم)' : 'Dimensions (mm)', value: `${car.dimensions.lengthMm} × ${car.dimensions.widthMm} × ${car.dimensions.heightMm}` },
  ];

  return (
    <div className="min-h-[100dvh] pt-24 pb-28 lg:pb-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl">
      {/* Top Split Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-3">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/12 bg-[#080b10]">
            {viewMode === '3d' ? (
              <CarScene3D
                bodyType={car.model3dStyle}
                modelUrl={car.model3dUrl}
                paintColor={selectedColorHex || '#11141b'}
                paintFinish="metallic"
                wheelType="turbine-21"
                caliperColor="#38bdf8"
                seatColor="#181c24"
                lightsOn={true}
                doorsOpen={false}
                interiorView={false}
                environment="studio"
                autoRotate={true}
                fallbackImageUrl={car.imageUrl}
              />
            ) : (
              <img
                src={car.galleryUrls[activeImg] || car.imageUrl}
                alt={title}
                className="h-full w-full object-cover"
              />
            )}

            <div className="absolute top-3 end-3 flex gap-2">
              <button
                type="button"
                onClick={() => setViewMode(viewMode === '3d' ? 'gallery' : '3d')}
                className="inline-flex items-center gap-1.5 rounded-full bg-black/65 backdrop-blur-md border border-sky-400/45 px-3.5 py-2 text-xs font-semibold text-sky-200 cursor-pointer"
              >
                <Box className="h-3.5 w-3.5" />
                {viewMode === '3d' ? (lang === 'ar' ? 'الصور' : 'Photos') : '3D 360°'}
              </button>
            </div>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {car.galleryUrls.map((url, idx) => (
              <button
                key={url + idx}
                type="button"
                onClick={() => {
                  setViewMode('gallery');
                  setActiveImg(idx);
                }}
                className={`relative h-16 w-24 sm:h-20 sm:w-32 shrink-0 overflow-hidden rounded-xl border-2 transition cursor-pointer ${
                  viewMode === 'gallery' && activeImg === idx ? 'border-sky-400' : 'border-white/10 opacity-70 hover:opacity-100'
                }`}
              >
                <img src={url} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Details & Actions Column */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-sky-400/35 bg-sky-400/10 px-3 py-1 text-[11px] font-semibold text-sky-300 uppercase">
                {car.bodyType} • {car.fuelType}
              </span>
              <span className="text-xs text-slate-400">{car.year}</span>
            </div>

            <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold text-white">{title}</h1>
            <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
              {lang === 'ar' ? car.descriptionAr : car.descriptionEn}
            </p>

            <div className="mt-5 font-display text-3xl sm:text-4xl font-bold text-white tabular-nums">
              {formatPrice(car.price, car.currency, lang)}
            </div>

            {/* Color Swatches */}
            <div className="mt-6">
              <div className="text-xs text-slate-400 mb-2.5">
                {lang === 'ar' ? 'الألوان المتوفرة' : 'Available Finishes'}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {car.colors.map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => {
                      setSelectedColorHex(col.hex);
                      setViewMode('3d');
                    }}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition cursor-pointer ${
                      selectedColorHex === col.hex ? 'border-sky-400 bg-sky-400/15 text-white' : 'border-white/15 bg-white/5 text-slate-300'
                    }`}
                  >
                    <span className="h-3.5 w-3.5 rounded-full border border-white/30" style={{ backgroundColor: col.hex }} />
                    <span>{lang === 'ar' ? col.nameAr : col.nameEn}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Link to={`/configurator?car=${car.id}`} className="col-span-2">
                <MagneticButton variant="neon" className="w-full">
                  <Sliders className="h-4 w-4" />
                  {t.actions.configure}
                </MagneticButton>
              </Link>
              <MagneticButton variant="secondary" onClick={() => void toggleFavorite(car.id)}>
                <Heart className={`h-4 w-4 ${isFav ? 'fill-sky-300 text-sky-300' : ''}`} />
                {isFav ? t.actions.saved : t.actions.favorite}
              </MagneticButton>
              <MagneticButton variant="secondary" onClick={() => toggleCompare(car.id)}>
                <GitCompareArrows className={`h-4 w-4 ${isCmp ? 'text-sky-300' : ''}`} />
                {isCmp ? t.actions.comparing : t.actions.compare}
              </MagneticButton>
              <MagneticButton variant="ghost" onClick={() => void toggleDreamCar(car.id)} className="border border-white/10">
                <Star className={`h-4 w-4 ${isDream ? 'fill-amber-300 text-amber-300' : ''}`} />
                {t.actions.addToDream}
              </MagneticButton>
              <MagneticButton variant="ghost" onClick={() => void handleShare()} className="border border-white/10">
                <Share2 className="h-4 w-4" />
                {t.actions.share}
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>

      {/* Specs & Radar Performance Chart */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6">
          <h2 className="font-display text-xl font-bold text-white mb-5">
            {lang === 'ar' ? 'المواصفات التقنية الكاملة' : 'Full Technical Specifications'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
            {specs.map((s) => (
              <div key={s.label} className="flex items-center justify-between border-b border-white/[0.07] pb-2.5 text-sm">
                <span className="text-slate-400">{s.label}</span>
                <span className="font-medium text-white tabular-nums">{s.value}</span>
              </div>
            ))}
          </div>

          <h3 className="mt-8 text-sm font-semibold text-slate-200 mb-3">
            {lang === 'ar' ? 'أبرز التجهيزات القياسية' : 'Key Standard Equipment'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(lang === 'ar' ? car.featuresAr : car.featuresEn).map((feat) => (
              <div key={feat} className="flex items-center gap-2 text-xs sm:text-sm text-slate-300">
                <Check className="h-4 w-4 text-sky-400 shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 flex flex-col">
          <h2 className="font-display text-xl font-bold text-white mb-4">
            {lang === 'ar' ? 'مؤشر الأداء الهندسي' : 'Performance Profile'}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.12)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: '#cbd5e1', fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0b0e14', border: '1px solid rgba(56,189,248,0.35)', borderRadius: 12 }} />
                <Radar dataKey="value" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.32} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Similar Vehicles */}
      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-6">
            {lang === 'ar' ? 'سيارات مشابهة' : 'Similar Vehicles'}
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <CarCard key={s.id} car={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
