import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { MagneticButton } from '../components/common/MagneticButton';

export function LoginPage() {
  const { lang, notify } = useApp();
  const t = getT(lang);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setErr(error.message);
      return;
    }
    notify(lang === 'ar' ? 'أهلاً بعودتك إلى أيثيرون!' : 'Welcome back to AETHERON!', 'success');
    navigate('/garage');
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-4 pt-20 pb-24">
      <div className="w-full max-w-md glass-panel rounded-3xl p-7 sm:p-9">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-400/15 border border-sky-400/40 text-sky-300 mb-5">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{t.auth.signInBtn}</h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-400">{t.auth.loginRequired}</p>

        {err && (
          <div className="mt-4 rounded-xl border border-rose-400/40 bg-rose-400/10 px-3.5 py-2.5 text-xs text-rose-200">
            {err}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs text-slate-300">{t.auth.email}</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-white focus:border-sky-400 focus:outline-none min-h-[46px]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs text-slate-300">{t.auth.password}</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-white focus:border-sky-400 focus:outline-none min-h-[46px]"
            />
          </label>

          <MagneticButton type="submit" variant="neon" disabled={loading} className="w-full mt-2">
            {loading ? t.actions.loading : t.auth.signInBtn}
          </MagneticButton>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          {t.auth.noAccount}{' '}
          <Link to="/register" className="text-sky-300 font-semibold hover:underline">
            {t.nav.register}
          </Link>
        </p>
      </div>
    </div>
  );
}
