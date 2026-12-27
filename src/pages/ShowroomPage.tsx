import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Lightbulb,
  DoorOpen,
  Eye,
  Volume2,
  VolumeX,
  RotateCw,
  Bookmark,
  Image as ImageIcon,
  Box,
  Sliders,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { formatPrice } from '../lib/format';
import { engineAudio } from '../lib/audio';
import { QUICK_PAINT_PALETTE, SEAT_OPTIONS, WHEEL_OPTIONS } from '../data/configOptions';
import { CarScene3D } from '../components/showroom/CarScene3D';
import { MagneticButton } from '../components/common/MagneticButton';
import type { PaintFinish, ShowroomEnv } from '../types';

export function ShowroomPage() {
  const { cars, lang, saveConfig, recordPageView } = useApp();
  const t = getT(lang);
  const [params] = useSearchParams();
  const initialId = params.get('car') || 'v12-apex';

  const [carId, setCarId] = useState(initialId);
  const selectedCar = useMemo(() => cars.find((c) => c.id === carId) || cars[0], [cars, carId]);

  const [paintColor, setPaintColor] = useState('#b8c2cf');
  const [paintFinish, setPaintFinish] = useState<PaintFinish>('metallic');
  const [wheelType, setWheelType] = useState('turbine-21');
  const [seatColor, setSeatColor] = useState('#181c24');
  const [lightsOn, setLightsOn] = useState(true);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [interiorView, setInteriorView] = useState(false);
  const [environment, setEnvironment] = useState<ShowroomEnv>('studio');
  const [autoRotate, setAutoRotate] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [mode2d, setMode2d] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (selectedCar?.colors?.[0]) {
      setPaintColor(selectedCar.colors[0].hex);
      setPaintFinish(selectedCar.colors[0].finish);
    }
  }, [selectedCar?.id]);

  useEffect(() => {
    recordPageView('showroom', carId);
    return () => {
      engineAudio.stop();
    };
  }, [carId, recordPageView]);

  const toggleSound = () => {
    const isEv = selectedCar?.fuelType === 'Electric';
    if (soundOn) {
      engineAudio.stop();
      setSoundOn(false);
    } else {
      engineAudio.start(isEv, 1450);
      setSoundOn(true);
    }
  };

  const handleSave = async () => {
    if (!selectedCar) return;
    setSaving(true);
    await saveConfig({
      carId: selectedCar.id,
      title: `${lang === 'ar' ? selectedCar.nameAr : selectedCar.nameEn} • ${environment.toUpperCase()}`,
      paintColor,
      paintFinish,
      wheelType,
      caliperColor: '#38bdf8',
      seatColor,
      interiorTrim: 'matte-carbon',
      environment,
      selectedOptions: [],
      totalPrice: selectedCar.price,
    });
    setSaving(false);
  };

  const envOptions: { id: ShowroomEnv; label: string }[] = [
    { id: 'studio', label: t.showroom.envStudio },
    { id: 'city', label: t.showroom.envCity },
    { id: 'desert', label: t.showroom.envDesert },
    { id: 'track', label: t.showroom.envTrack },
  ];

  return (
    <div className="min-h-[100dvh] pt-20 pb-28 lg:pb-10 px-3 sm:px-6 lg:px-8 mx-auto max-w-[1440px]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-sky-400">
            INTERACTIVE WEBGL 360°
          </span>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-white">{t.showroom.title}</h1>
          <p className="text-xs sm:text-sm text-slate-400">{t.showroom.sub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={carId}
            onChange={(e) => setCarId(e.target.value)}
            aria-label="Select vehicle"
            className="rounded-full border border-white/15 bg-[#0c1018] px-4 py-2 text-xs sm:text-sm font-medium text-white min-h-[42px]"
          >
            {cars.map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'ar' ? c.nameAr : c.nameEn}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setMode2d((m) => !m)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white hover:border-sky-400/50 min-h-[42px] cursor-pointer"
          >
            {mode2d ? <Box className="h-3.5 w-3.5 text-sky-300" /> : <ImageIcon className="h-3.5 w-3.5 text-sky-300" />}
            {mode2d ? t.showroom.mode3d : t.showroom.fallback2d}
          </button>
        </div>
      </div>

      {/* Main Split Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 3D Canvas Stage */}
        <div className="lg:col-span-8 xl:col-span-9 relative h-[46dvh] min-h-[320px] sm:h-[56dvh] lg:h-[72dvh] overflow-hidden rounded-3xl border border-white/12 bg-[#050608] shadow-2xl">
          {mode2d ? (
            <img
              src={interiorView ? '/images/interior-cockpit.jpg' : selectedCar?.imageUrl || '/images/v12-apex.jpg'}
              alt={selectedCar?.nameEn || 'Vehicle'}
              className="h-full w-full object-cover transition-all duration-500"
            />
          ) : (
            <CarScene3D
              bodyType={selectedCar?.model3dStyle || 'hypercar'}
              modelUrl={selectedCar?.model3dUrl}
              paintColor={paintColor}
              paintFinish={paintFinish}
              wheelType={wheelType}
              caliperColor="#38bdf8"
              seatColor={seatColor}
              lightsOn={lightsOn}
              doorsOpen={doorsOpen}
              interiorView={interiorView}
              environment={environment}
              autoRotate={autoRotate}
              fallbackImageUrl={selectedCar?.imageUrl}
            />
          )}

          {/* Overlay Quick Actions Bar */}
          <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 pointer-events-none">
            {[
              { label: t.showroom.lights, active: lightsOn, onClick: () => setLightsOn((v) => !v), icon: Lightbulb },
              { label: t.showroom.doors, active: doorsOpen, onClick: () => setDoorsOpen((v) => !v), icon: DoorOpen },
              {
                label: interiorView ? t.showroom.exterior : t.showroom.interior,
                active: interiorView,
                onClick: () => setInteriorView((v) => !v),
                icon: Eye,
              },
              {
                label: t.showroom.autoRotate,
                active: autoRotate,
                onClick: () => setAutoRotate((v) => !v),
                icon: RotateCw,
              },
              {
                label: t.showroom.sound,
                active: soundOn,
                onClick: toggleSound,
                icon: soundOn ? Volume2 : VolumeX,
              },
            ].map(({ label, active, onClick, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] sm:text-xs font-medium backdrop-blur-xl border transition cursor-pointer min-h-[38px] ${
                  active
                    ? 'bg-sky-400/25 border-sky-400/60 text-sky-100'
                    : 'bg-black/55 border-white/15 text-slate-300 hover:border-white/35'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Floating Car Badge */}
          {selectedCar && (
            <div className="absolute top-3 start-3 glass-panel rounded-2xl px-3.5 py-2 pointer-events-none">
              <div className="text-xs font-semibold text-white">
                {lang === 'ar' ? selectedCar.nameAr : selectedCar.nameEn}
              </div>
              <div className="text-[11px] text-sky-300 tabular-nums">
                {formatPrice(selectedCar.price, selectedCar.currency, lang)} • {selectedCar.horsepower} HP
              </div>
            </div>
          )}
        </div>

        {/* Right Controls Studio Panel */}
        <aside className="lg:col-span-4 xl:col-span-3 glass-panel rounded-3xl p-4 sm:p-5 space-y-5 lg:max-h-[72dvh] lg:overflow-y-auto">
          {/* Paint */}
          <div>
            <div className="text-xs font-semibold text-slate-300 mb-2.5">{t.showroom.paint}</div>
            <div className="grid grid-cols-6 gap-2">
              {QUICK_PAINT_PALETTE.map((swatch) => (
                <button
                  key={swatch.id}
                  type="button"
                  title={lang === 'ar' ? swatch.nameAr : swatch.nameEn}
                  onClick={() => {
                    setPaintColor(swatch.hex);
                    setPaintFinish(swatch.finish);
                  }}
                  className={`h-9 w-full rounded-xl border-2 transition cursor-pointer ${
                    paintColor === swatch.hex ? 'border-sky-400 scale-105' : 'border-white/15'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
            </div>
            <div className="mt-2.5 grid grid-cols-4 gap-1.5">
              {(['metallic', 'matte', 'satin', 'gloss'] as PaintFinish[]).map((fin) => (
                <button
                  key={fin}
                  type="button"
                  onClick={() => setPaintFinish(fin)}
                  className={`rounded-lg py-1.5 text-[11px] font-medium capitalize border cursor-pointer transition ${
                    paintFinish === fin
                      ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                      : 'border-white/10 bg-white/5 text-slate-400'
                  }`}
                >
                  {fin}
                </button>
              ))}
            </div>
          </div>

          {/* Wheels */}
          <div>
            <div className="text-xs font-semibold text-slate-300 mb-2">{t.showroom.wheels}</div>
            <div className="space-y-1.5">
              {WHEEL_OPTIONS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWheelType(w.id)}
                  className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-xs border transition cursor-pointer ${
                    wheelType === w.id
                      ? 'border-sky-400 bg-sky-400/15 text-white'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'
                  }`}
                >
                  <span className="truncate">{lang === 'ar' ? w.nameAr : w.nameEn}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Seats */}
          <div>
            <div className="text-xs font-semibold text-slate-300 mb-2">{t.showroom.seats}</div>
            <div className="grid grid-cols-4 gap-2">
              {SEAT_OPTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  title={lang === 'ar' ? s.nameAr : s.nameEn}
                  onClick={() => setSeatColor(s.hex || '#181c24')}
                  className={`h-9 rounded-xl border-2 transition cursor-pointer ${
                    seatColor === s.hex ? 'border-sky-400 scale-105' : 'border-white/15'
                  }`}
                  style={{ backgroundColor: s.hex }}
                />
              ))}
            </div>
          </div>

          {/* Environment */}
          <div>
            <div className="text-xs font-semibold text-slate-300 mb-2">{t.showroom.environment}</div>
            <div className="grid grid-cols-2 gap-2">
              {envOptions.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setEnvironment(ev.id)}
                  className={`rounded-xl py-2.5 text-xs font-medium border transition cursor-pointer min-h-[40px] ${
                    environment === ev.id
                      ? 'border-sky-400 bg-sky-400/20 text-white'
                      : 'border-white/10 bg-white/[0.03] text-slate-300'
                  }`}
                >
                  {ev.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-white/10">
            <MagneticButton variant="neon" onClick={handleSave} disabled={saving} className="w-full">
              <Bookmark className="h-4 w-4" />
              {saving ? t.actions.loading : t.actions.saveDesign}
            </MagneticButton>
            {selectedCar && (
              <Link
                to={`/configurator?car=${selectedCar.id}`}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-white hover:border-sky-400/50 transition min-h-[42px]"
              >
                <Sliders className="h-3.5 w-3.5" />
                {t.nav.configurator}
              </Link>
            )}
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500">{t.showroom.uploadGlbHint}</p>
        </aside>
      </div>
    </div>
  );
}
