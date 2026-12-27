import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, Share2, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { formatPrice } from '../lib/format';
import {
  ADDON_OPTIONS,
  CALIPER_OPTIONS,
  QUICK_PAINT_PALETTE,
  SEAT_OPTIONS,
  TRIM_OPTIONS,
  WHEEL_OPTIONS,
} from '../data/configOptions';
import { CarScene3D } from '../components/showroom/CarScene3D';
import { MagneticButton } from '../components/common/MagneticButton';
import type { PaintFinish } from '../types';

export function ConfiguratorPage() {
  const { cars, lang, saveConfig, notify, recordPageView } = useApp();
  const t = getT(lang);
  const [params] = useSearchParams();

  const [carId, setCarId] = useState(params.get('car') || 'v12-apex');
  const car = useMemo(() => cars.find((c) => c.id === carId) || cars[0], [cars, carId]);

  const [paintHex, setPaintHex] = useState(QUICK_PAINT_PALETTE[0].hex);
  const [paintFinish, setPaintFinish] = useState<PaintFinish>('metallic');
  const [paintPrice, setPaintPrice] = useState(0);
  const [wheelId, setWheelId] = useState(WHEEL_OPTIONS[0].id);
  const [caliperId, setCaliperId] = useState(CALIPER_OPTIONS[0].id);
  const [seatId, setSeatId] = useState(SEAT_OPTIONS[0].id);
  const [trimId, setTrimId] = useState(TRIM_OPTIONS[0].id);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [buildTitle, setBuildTitle] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    recordPageView('configurator', carId);
  }, [carId, recordPageView]);

  const wheel = WHEEL_OPTIONS.find((w) => w.id === wheelId) || WHEEL_OPTIONS[0];
  const caliper = CALIPER_OPTIONS.find((c) => c.id === caliperId) || CALIPER_OPTIONS[0];
  const seat = SEAT_OPTIONS.find((s) => s.id === seatId) || SEAT_OPTIONS[0];
  const trim = TRIM_OPTIONS.find((tr) => tr.id === trimId) || TRIM_OPTIONS[0];

  const addonsTotal = selectedAddons.reduce((sum, id) => sum + (ADDON_OPTIONS.find((a) => a.id === id)?.price ?? 0), 0);
  const totalPrice = (car?.price ?? 0) + paintPrice + wheel.price + caliper.price + seat.price + trim.price + addonsTotal;

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSave = async () => {
    if (!car) return;
    setSaving(true);
    const saved = await saveConfig({
      carId: car.id,
      title: buildTitle.trim() || `${car.model} Bespoke`,
      paintColor: paintHex,
      paintFinish,
      wheelType: wheel.id,
      caliperColor: caliper.hex || '#38bdf8',
      seatColor: seat.hex || '#181c24',
      interiorTrim: trim.id,
      environment: 'studio',
      selectedOptions: selectedAddons,
      totalPrice,
    });
    setSaving(false);
    if (saved) setBuildTitle('');
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/configurator?car=${carId}`;
    await navigator.clipboard.writeText(shareUrl);
    notify(t.actions.copied, 'success');
  };

  return (
    <div className="min-h-[100dvh] pt-20 pb-28 lg:pb-14 px-4 sm:px-6 lg:px-8 mx-auto max-w-[1440px]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-5">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.26em] text-sky-400">
            BESPOKE STUDIO
          </span>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-white">{t.nav.configurator}</h1>
        </div>
        <select
          value={carId}
          onChange={(e) => setCarId(e.target.value)}
          className="rounded-full border border-white/15 bg-[#0c1018] px-4 py-2.5 text-sm text-white min-h-[44px]"
        >
          {cars.map((c) => (
            <option key={c.id} value={c.id}>{lang === 'ar' ? c.nameAr : c.nameEn}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Live 3D Preview */}
        <div className="lg:col-span-7 xl:col-span-8 lg:sticky lg:top-20 h-[44dvh] min-h-[300px] lg:h-[74dvh] rounded-3xl overflow-hidden border border-white/12 bg-[#050608] relative">
          <CarScene3D
            bodyType={car?.model3dStyle || 'hypercar'}
            modelUrl={car?.model3dUrl}
            paintColor={paintHex}
            paintFinish={paintFinish}
            wheelType={wheel.id}
            caliperColor={caliper.hex || '#38bdf8'}
            seatColor={seat.hex || '#181c24'}
            lightsOn={true}
            doorsOpen={false}
            interiorView={false}
            environment="studio"
            autoRotate={true}
            fallbackImageUrl={car?.imageUrl}
          />
          <div className="absolute bottom-4 start-4 end-4 sm:end-auto glass-panel rounded-2xl px-4 py-3 flex items-center justify-between gap-6">
            <div>
              <div className="text-[11px] text-slate-400">{lang === 'ar' ? 'السعر الإجمالي اللحظي' : 'Live Total Price'}</div>
              <div className="font-display text-xl sm:text-2xl font-bold text-white tabular-nums">
                {formatPrice(totalPrice, car?.currency ?? 'USD', lang)}
              </div>
            </div>
            <div className="text-end text-[11px] text-sky-300 tabular-nums">
              +{formatPrice(totalPrice - (car?.price ?? 0), 'USD', lang)}
            </div>
          </div>
        </div>

        {/* Configurator Controls */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-5">
          <section className="glass-panel rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-white mb-3">{lang === 'ar' ? '1. اللون الخارجي ونوع الطلاء' : '1. Exterior Paint & Finish'}</h2>
            <div className="grid grid-cols-3 gap-2">
              {QUICK_PAINT_PALETTE.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPaintHex(p.hex);
                    setPaintFinish(p.finish);
                    setPaintPrice(p.price);
                  }}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-[11px] cursor-pointer transition ${
                    paintHex === p.hex ? 'border-sky-400 bg-sky-400/10 text-white' : 'border-white/10 bg-white/[0.02] text-slate-300'
                  }`}
                >
                  <span className="h-7 w-7 rounded-full border border-white/25" style={{ backgroundColor: p.hex }} />
                  <span className="truncate w-full text-center">{lang === 'ar' ? p.nameAr : p.nameEn}</span>
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1.5">
              {(['metallic', 'matte', 'satin', 'gloss'] as PaintFinish[]).map((fin) => (
                <button
                  key={fin}
                  type="button"
                  onClick={() => setPaintFinish(fin)}
                  className={`rounded-lg py-2 text-xs capitalize border cursor-pointer ${
                    paintFinish === fin ? 'border-sky-400 bg-sky-400/20 text-sky-200' : 'border-white/10 bg-white/5 text-slate-400'
                  }`}
                >
                  {fin}
                </button>
              ))}
            </div>
          </section>

          <section className="glass-panel rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-white mb-3">{lang === 'ar' ? '2. الجنوط' : '2. Wheels'}</h2>
            <div className="space-y-2">
              {WHEEL_OPTIONS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWheelId(w.id)}
                  className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs cursor-pointer ${
                    wheelId === w.id ? 'border-sky-400 bg-sky-400/15 text-white' : 'border-white/10 bg-white/[0.02] text-slate-300'
                  }`}
                >
                  <span>{lang === 'ar' ? w.nameAr : w.nameEn}</span>
                  <span className="tabular-nums text-sky-300">{w.price === 0 ? (lang === 'ar' ? 'قياسي' : 'Std') : `+${formatPrice(w.price, 'USD', lang)}`}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="glass-panel rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-white mb-3">{lang === 'ar' ? '3. لون المكابح والمقاعد' : '3. Calipers & Upholstery'}</h2>
            <div className="text-xs text-slate-400 mb-2">{lang === 'ar' ? 'المكابح' : 'Brake Calipers'}</div>
            <div className="flex flex-wrap gap-2 mb-4">
              {CALIPER_OPTIONS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={lang === 'ar' ? c.nameAr : c.nameEn}
                  onClick={() => setCaliperId(c.id)}
                  className={`h-9 w-9 rounded-full border-2 cursor-pointer transition ${
                    caliperId === c.id ? 'border-white scale-110' : 'border-white/20'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <div className="text-xs text-slate-400 mb-2">{lang === 'ar' ? 'المقاعد' : 'Seat Material'}</div>
            <div className="grid grid-cols-2 gap-2">
              {SEAT_OPTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSeatId(s.id)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs cursor-pointer ${
                    seatId === s.id ? 'border-sky-400 bg-sky-400/15 text-white' : 'border-white/10 bg-white/[0.02] text-slate-300'
                  }`}
                >
                  <span className="h-4 w-4 rounded-full border border-white/25 shrink-0" style={{ backgroundColor: s.hex }} />
                  <span className="truncate">{lang === 'ar' ? s.nameAr : s.nameEn}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="glass-panel rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-white mb-3">{lang === 'ar' ? '4. التشطيبات الداخلية' : '4. Interior Trim'}</h2>
            <div className="space-y-2">
              {TRIM_OPTIONS.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setTrimId(tr.id)}
                  className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs cursor-pointer ${
                    trimId === tr.id ? 'border-sky-400 bg-sky-400/15 text-white' : 'border-white/10 bg-white/[0.02] text-slate-300'
                  }`}
                >
                  <span>{lang === 'ar' ? tr.nameAr : tr.nameEn}</span>
                  <span className="tabular-nums text-sky-300">{tr.price === 0 ? (lang === 'ar' ? 'قياسي' : 'Std') : `+${formatPrice(tr.price, 'USD', lang)}`}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="glass-panel rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-white mb-3">{lang === 'ar' ? '5. التجهيزات الاختيارية' : '5. Optional Packages'}</h2>
            <div className="space-y-2">
              {ADDON_OPTIONS.map((a) => {
                const active = selectedAddons.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleAddon(a.id)}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs cursor-pointer transition ${
                      active ? 'border-sky-400 bg-sky-400/15 text-white' : 'border-white/10 bg-white/[0.02] text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-start">
                      <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${active ? 'bg-sky-400 border-sky-400 text-black' : 'border-white/30'}`}>
                        {active && <Check className="h-3 w-3" />}
                      </span>
                      {lang === 'ar' ? a.nameAr : a.nameEn}
                    </span>
                    <span className="tabular-nums text-sky-300 shrink-0">+{formatPrice(a.price, 'USD', lang)}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Save & Share */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <input
              type="text"
              value={buildTitle}
              onChange={(e) => setBuildTitle(e.target.value)}
              placeholder={lang === 'ar' ? 'اسم تصميمك (مثال: نسختي الخاصة)' : 'Build name (e.g. Midnight Spec)'}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 min-h-[44px]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <MagneticButton variant="neon" onClick={() => void handleSave()} disabled={saving}>
                <Bookmark className="h-4 w-4" />
                {t.actions.saveDesign}
              </MagneticButton>
              <MagneticButton variant="secondary" onClick={() => void handleShare()}>
                <Share2 className="h-4 w-4" />
                {t.actions.share}
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
