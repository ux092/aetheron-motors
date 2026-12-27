import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { MagneticButton } from '../components/common/MagneticButton';

export function RegisterPage() {
  const { lang, notify } = useApp();
  const t = getT(lang);
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    setDoneMsg(null);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    setLoading(false);
    if (error) {
      setErr(error.message);
      return;
    }
    if (data.session) {
      notify(lang === 'ar' ? 'تم إنشاء حسابك السحابي بنجاح!' : 'Cloud account created!', 'success');
      navigate('/garage');
    } else {
      setDoneMsg(
        lang === 'ar'
          ? 'تم إنشاء الحساب! تحقق من بريدك الإلكتروني لتأكيد الدخول.'
          : 'Account created! Please check your email inbox to confirm your account.'
      );
    }
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-4 pt-20 pb-24">
      <div className="w-full max-w-md glass-panel rounded-3xl p-7 sm:p-9">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-400/15 border border-sky-400/40 text-sky-300 mb-5">
          <UserPlus className="h-5 w-5" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{t.auth.signUpBtn}</h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-400">
          {lang === 'ar'
            ? 'أنشئ حسابك السحابي لحفظ المفضلة والتصاميم والوصول إليها من أي جهاز.'
            : 'Create a cloud account to sync favorites and custom builds across every device.'}
        </p>

        {err && (
          <div className="mt-4 rounded-xl border border-rose-400/40 bg-rose-400/10 px-3.5 py-2.5 text-xs text-rose-200">
            {err}
          </div>
        )}
        {doneMsg && (
          <div className="mt-4 rounded-xl border border-sky-400/40 bg-sky-400/10 px-3.5 py-2.5 text-xs text-sky-200">
            {doneMsg}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs text-slate-300">{t.auth.fullName}</span>
            <input
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-white focus:border-sky-400 focus:outline-none min-h-[46px]"
            />
          </label>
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
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-white focus:border-sky-400 focus:outline-none min-h-[46px]"
            />
          </label>

          <MagneticButton type="submit" variant="neon" disabled={loading} className="w-full mt-2">
            {loading ? t.actions.loading : t.auth.signUpBtn}
          </MagneticButton>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          {t.auth.hasAccount}{' '}
          <Link to="/login" className="text-sky-300 font-semibold hover:underline">
            {t.nav.login}
          </Link>
        </p>
      </div>
    </div>
  );
}
