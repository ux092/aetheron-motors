import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { MagneticButton } from '../components/common/MagneticButton';

export function ProfilePage() {
  const { session, profile, lang, setLang, reducedMotion, setReducedMotion, signOut, notify, refreshUserData } = useApp();
  const t = getT(lang);
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile?.fullName) setFullName(profile.fullName);
  }, [profile?.fullName]);

  if (!session || !profile) {
    return (
      <div className="min-h-[100dvh] pt-28 px-4 text-center">
        <div className="glass-panel rounded-3xl p-10 max-w-md mx-auto">
          <User className="h-10 w-10 text-sky-400 mx-auto mb-3" />
          <p className="text-sm text-slate-300">{t.auth.loginRequired}</p>
          <Link to="/login" className="mt-5 inline-block">
            <MagneticButton variant="neon">{t.nav.login}</MagneticButton>
          </Link>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, preferred_language: lang })
      .eq('id', session.user.id);
    setSaving(false);
    if (error) {
      notify(error.message, 'error');
      return;
    }
    await refreshUserData();
    notify(lang === 'ar' ? 'تم تحديث الملف الشخصي!' : 'Profile updated!', 'success');
  };

  return (
    <div className="min-h-[100dvh] pt-24 pb-28 px-4 sm:px-6 lg:px-8 mx-auto max-w-2xl">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-6">{t.nav.profile}</h1>

      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-4 border-b border-white/10 pb-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-400/15 border border-sky-400/40 font-display text-xl font-bold text-sky-200">
            {profile.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="text-lg font-semibold text-white">{profile.fullName}</div>
            <div className="text-xs text-slate-400">{profile.email}</div>
            {profile.isAdmin && (
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-sky-400/15 border border-sky-400/40 px-2.5 py-0.5 text-[10px] font-semibold text-sky-200">
                <ShieldCheck className="h-3 w-3" /> Administrator
              </span>
            )}
          </div>
        </div>

        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs text-slate-300">{t.auth.fullName}</span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-white min-h-[46px]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setLang('ar')}
              className={`rounded-xl border py-3 text-sm font-medium cursor-pointer ${lang === 'ar' ? 'border-sky-400 bg-sky-400/15 text-white' : 'border-white/10 bg-white/5 text-slate-400'}`}
            >
              العربية (RTL)
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`rounded-xl border py-3 text-sm font-medium cursor-pointer ${lang === 'en' ? 'border-sky-400 bg-sky-400/15 text-white' : 'border-white/10 bg-white/5 text-slate-400'}`}
            >
              English (LTR)
            </button>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 cursor-pointer">
            <span className="text-sm text-slate-200">{t.footer.reduceMotion}</span>
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
              className="h-5 w-5 accent-sky-400"
            />
          </label>

          <MagneticButton type="submit" variant="neon" disabled={saving} className="w-full">
            {saving ? t.actions.loading : t.actions.save}
          </MagneticButton>
        </form>

        <div className="pt-4 border-t border-white/10 flex flex-wrap justify-between gap-3">
          {profile.isAdmin && (
            <Link to="/admin" className="text-xs font-semibold text-sky-300 hover:underline">
              {t.nav.admin} →
            </Link>
          )}
          <button
            type="button"
            onClick={async () => {
              await signOut();
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300 hover:text-rose-200 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            {t.nav.logout}
          </button>
        </div>
      </div>
    </div>
  );
}
