import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, RotateCcw, Volume2, VolumeX, AlertTriangle, Trophy } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { engineAudio } from '../lib/audio';
import { MagneticButton } from '../components/common/MagneticButton';
import type { Car } from '../types';

function estimateSpeedAtTime(car: Car, t: number): number {
  const maxMs = car.topSpeedKmh / 3.6;
  // Calibrated exponential curve so v(accel0_100) ≈ 100 km/h
  const targetRatio = Math.min(0.85, (100 / 3.6) / maxMs);
  const k = -Math.log(1 - targetRatio) / Math.max(1.2, car.acceleration0_100);
  return maxMs * (1 - Math.exp(-k * t)) * 3.6;
}

export function SimulatorPage() {
  const { cars, lang, recordPageView } = useApp();
  const t = getT(lang);

  const [carAId, setCarAId] = useState('v12-apex');
  const [carBId, setCarBId] = useState('solara-evr');
  const [soundOn, setSoundOn] = useState(false);

  const carA = useMemo(() => cars.find((c) => c.id === carAId) || cars[0], [cars, carAId]);
  const carB = useMemo(() => cars.find((c) => c.id === carBId) || cars[1] || cars[0], [cars, carBId]);

  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [speedA, setSpeedA] = useState(0);
  const [speedB, setSpeedB] = useState(0);
  const [distA, setDistA] = useState(0);
  const [distB, setDistB] = useState(0);
  const [winner, setWinner] = useState<string | null>(null);
  const [chartPoints, setChartPoints] = useState<{ t: string; a: number; b: number }[]>([]);

  const rafRef = useRef<number>(0);

  useEffect(() => {
    recordPageView('simulator');
    return () => {
      window.cancelAnimationFrame(rafRef.current);
      engineAudio.stop();
    };
  }, [recordPageView]);

  const reset = () => {
    window.cancelAnimationFrame(rafRef.current);
    engineAudio.stop();
    setRunning(false);
    setElapsed(0);
    setSpeedA(0);
    setSpeedB(0);
    setDistA(0);
    setDistB(0);
    setWinner(null);
    setChartPoints([]);
  };

  const launch = () => {
    if (!carA || !carB) return;
    reset();
    setRunning(true);
    if (soundOn) engineAudio.start(carA.fuelType === 'Electric', 1400);

    const start = performance.now();
    let lastSample = 0;
    let dA = 0;
    let dB = 0;
    let lastT = 0;

    const tick = (now: number) => {
      const sec = (now - start) / 1000;
      const dt = Math.max(0, sec - lastT);
      lastT = sec;

      const vA = estimateSpeedAtTime(carA, sec);
      const vB = estimateSpeedAtTime(carB, sec);

      dA += (vA / 3.6) * dt;
      dB += (vB / 3.6) * dt;

      setElapsed(sec);
      setSpeedA(vA);
      setSpeedB(vB);
      setDistA(Math.min(1000, dA));
      setDistB(Math.min(1000, dB));

      if (soundOn) {
        const gearBand = ((vA % 65) / 65) * 6500 + 2200;
        engineAudio.setRpm(carA.fuelType === 'Electric' ? 1200 + vA * 22 : gearBand, carA.fuelType === 'Electric');
      }

      if (sec - lastSample >= 0.35) {
        lastSample = sec;
        setChartPoints((prev) => [...prev, { t: sec.toFixed(1), a: Math.round(vA), b: Math.round(vB) }]);
      }

      if (dA >= 1000 || dB >= 1000 || sec >= 22) {
        setRunning(false);
        engineAudio.stop();
        setWinner(dA >= dB ? (lang === 'ar' ? carA.nameAr : carA.nameEn) : (lang === 'ar' ? carB.nameAr : carB.nameEn));
        return;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
  };

  const gearA = carA?.fuelType === 'Electric' ? 'E1' : Math.min(8, Math.max(1, Math.floor(speedA / 48) + 1));
  const rpmA = carA?.fuelType === 'Electric' ? Math.round((speedA / Math.max(1, carA.topSpeedKmh)) * 18000) : Math.round(1200 + ((speedA % 48) / 48) * 6800);

  return (
    <div className="min-h-[100dvh] pt-24 pb-28 lg:pb-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.26em] text-sky-400">
            VIRTUAL TELEMETRY
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-5xl font-bold text-white">{t.simulator.title}</h1>
        </div>
        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold cursor-pointer min-h-[42px] ${
            soundOn ? 'border-sky-400 bg-sky-400/20 text-sky-200' : 'border-white/15 bg-white/5 text-slate-300'
          }`}
        >
          {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          {t.simulator.soundToggle}
        </button>
      </div>

      {/* Explicit Estimate Disclaimer */}
      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs sm:text-sm text-amber-200">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>{t.simulator.disclaimer}</span>
      </div>

      {/* Vehicle Selectors & Controls */}
      <div className="glass-panel rounded-3xl p-5 mb-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <label className="md:col-span-4 space-y-1.5">
          <span className="text-xs text-sky-300">{t.simulator.carA}</span>
          <select value={carAId} onChange={(e) => { reset(); setCarAId(e.target.value); }} className="w-full rounded-xl border border-white/15 bg-[#0c1018] px-3 py-2.5 text-sm text-white min-h-[44px]">
            {cars.map((c) => (
              <option key={c.id} value={c.id}>{lang === 'ar' ? c.nameAr : c.nameEn} ({c.acceleration0_100}s)</option>
            ))}
          </select>
        </label>

        <label className="md:col-span-4 space-y-1.5">
          <span className="text-xs text-slate-300">{t.simulator.carB}</span>
          <select value={carBId} onChange={(e) => { reset(); setCarBId(e.target.value); }} className="w-full rounded-xl border border-white/15 bg-[#0c1018] px-3 py-2.5 text-sm text-white min-h-[44px]">
            {cars.map((c) => (
              <option key={c.id} value={c.id}>{lang === 'ar' ? c.nameAr : c.nameEn} ({c.acceleration0_100}s)</option>
            ))}
          </select>
        </label>

        <div className="md:col-span-4 flex gap-2.5">
          <MagneticButton variant="neon" onClick={launch} disabled={running || !carA || !carB} className="flex-1">
            <Play className="h-4 w-4 fill-current" />
            {t.simulator.launch}
          </MagneticButton>
          <MagneticButton variant="secondary" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
          </MagneticButton>
        </div>
      </div>

      {/* Digital Cockpit Gauges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="glass-panel rounded-3xl p-5 text-center">
          <div className="text-xs text-slate-400">{t.simulator.speed} (A)</div>
          <div className="mt-2 font-display text-4xl sm:text-5xl font-bold text-sky-300 tabular-nums">
            {Math.round(speedA)}
          </div>
          <div className="text-[11px] text-slate-500">km/h</div>
        </div>
        <div className="glass-panel rounded-3xl p-5 text-center">
          <div className="text-xs text-slate-400">{t.simulator.rpm}</div>
          <div className="mt-2 font-display text-4xl sm:text-5xl font-bold text-white tabular-nums">
            {rpmA}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-gradient-to-r from-sky-400 to-rose-500 transition-all duration-75" style={{ width: `${Math.min(100, (rpmA / (carA?.fuelType === 'Electric' ? 18000 : 8500)) * 100)}%` }} />
          </div>
        </div>
        <div className="glass-panel rounded-3xl p-5 text-center">
          <div className="text-xs text-slate-400">{t.simulator.gear}</div>
          <div className="mt-2 font-display text-4xl sm:text-5xl font-bold text-white tabular-nums">{gearA}</div>
        </div>
        <div className="glass-panel rounded-3xl p-5 text-center">
          <div className="text-xs text-slate-400">{t.simulator.time}</div>
          <div className="mt-2 font-display text-4xl sm:text-5xl font-bold text-white tabular-nums">
            {elapsed.toFixed(2)}s
          </div>
        </div>
      </div>

      {/* Virtual 1,000m Drag Strip */}
      <div className="glass-panel rounded-3xl p-6 mb-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">{t.simulator.trackProgress}</h2>
          {winner && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-400/20 border border-sky-400/50 px-3.5 py-1 text-xs font-semibold text-sky-200">
              <Trophy className="h-3.5 w-3.5" /> {t.simulator.winner}: {winner}
            </span>
          )}
        </div>

        {/* Lane A */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-sky-300 font-semibold">{carA ? (lang === 'ar' ? carA.nameAr : carA.nameEn) : ''}</span>
            <span className="text-slate-300 tabular-nums">{Math.round(distA)}m • {Math.round(speedA)} km/h</span>
          </div>
          <div className="relative h-10 rounded-full bg-white/[0.05] border border-white/10 overflow-hidden">
            <div className="absolute inset-y-0 start-0 bg-gradient-to-r from-sky-500/30 to-sky-400/70 transition-all duration-75" style={{ width: `${Math.min(100, (distA / 1000) * 100)}%` }} />
            <div className="absolute top-1/2 -translate-y-1/2 h-6 w-12 rounded-full bg-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.9)] transition-all duration-75" style={{ insetInlineStart: `calc(${Math.min(92, (distA / 1000) * 92)}%)` }} />
          </div>
        </div>

        {/* Lane B */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-200 font-semibold">{carB ? (lang === 'ar' ? carB.nameAr : carB.nameEn) : ''}</span>
            <span className="text-slate-300 tabular-nums">{Math.round(distB)}m • {Math.round(speedB)} km/h</span>
          </div>
          <div className="relative h-10 rounded-full bg-white/[0.05] border border-white/10 overflow-hidden">
            <div className="absolute inset-y-0 start-0 bg-gradient-to-r from-slate-500/30 to-slate-200/70 transition-all duration-75" style={{ width: `${Math.min(100, (distB / 1000) * 100)}%` }} />
            <div className="absolute top-1/2 -translate-y-1/2 h-6 w-12 rounded-full bg-slate-200 shadow-[0_0_16px_rgba(255,255,255,0.6)] transition-all duration-75" style={{ insetInlineStart: `calc(${Math.min(92, (distB / 1000) * 92)}%)` }} />
          </div>
        </div>
      </div>

      {/* Speed vs Time Chart */}
      <div className="glass-panel rounded-3xl p-6">
        <h2 className="font-display text-lg font-bold text-white mb-4">
          {lang === 'ar' ? 'منحنى السرعة مقابل الزمن' : 'Speed vs. Time Curve'}
        </h2>
        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartPoints}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="t" stroke="#94a3b8" unit="s" fontSize={12} />
              <YAxis stroke="#94a3b8" unit=" km/h" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#0b0e14', border: '1px solid rgba(56,189,248,0.35)', borderRadius: 12 }} />
              <Legend />
              <Line type="monotone" dataKey="a" name={carA?.model || 'A'} stroke="#38bdf8" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="b" name={carB?.model || 'B'} stroke="#cbd5e1" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
