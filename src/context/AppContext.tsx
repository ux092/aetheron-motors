import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  mapDbCarToCar,
  mapDbComparison,
  mapDbConfig,
  mapDbDream,
  supabase,
} from '../lib/supabase';
import { getDeviceType } from '../lib/format';
import type {
  Car,
  DreamCarItem,
  GarageTheme,
  Language,
  SavedComparison,
  SavedConfig,
  UserProfile,
} from '../types';

interface Toast {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  toggleLang: () => void;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  cars: Car[];
  carsLoading: boolean;
  carsError: string | null;
  refreshCars: () => Promise<void>;
  session: Session | null;
  profile: UserProfile | null;
  authLoading: boolean;
  favorites: string[];
  toggleFavorite: (carId: string) => Promise<void>;
  savedConfigs: SavedConfig[];
  saveConfig: (config: Omit<SavedConfig, 'id' | 'userId' | 'shareSlug' | 'createdAt'>) => Promise<SavedConfig | null>;
  deleteConfig: (id: string) => Promise<void>;
  savedComparisons: SavedComparison[];
  saveComparison: (title: string, carIds: string[]) => Promise<void>;
  deleteComparison: (id: string) => Promise<void>;
  dreamList: DreamCarItem[];
  toggleDreamCar: (carId: string, note?: string) => Promise<void>;
  updateGarageTheme: (theme: GarageTheme) => Promise<void>;
  compareIds: string[];
  toggleCompare: (carId: string) => void;
  setCompareIds: React.Dispatch<React.SetStateAction<string[]>>;
  recordPageView: (page: string, carId?: string) => void;
  signOut: () => Promise<void>;
  assistantOpen: boolean;
  setAssistantOpen: (v: boolean) => void;
  notify: (message: string, tone?: 'info' | 'success' | 'error') => void;
  refreshUserData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('aetheron_lang') : null;
    return saved === 'en' ? 'en' : 'ar';
  });
  const [reducedMotion, setReducedMotionState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('aetheron_reduce_motion') === 'true';
  });

  const [cars, setCars] = useState<Car[]>([]);
  const [carsLoading, setCarsLoading] = useState(true);
  const [carsError, setCarsError] = useState<string | null>(null);

  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [savedConfigs, setSavedConfigs] = useState<SavedConfig[]>([]);
  const [savedComparisons, setSavedComparisons] = useState<SavedComparison[]>([]);
  const [dreamList, setDreamList] = useState<DreamCarItem[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((message: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const setLang = useCallback((l: Language) => {
    setLangState(l);
    window.localStorage.setItem('aetheron_lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'ar' ? 'en' : 'ar');
  }, [lang, setLang]);

  const setReducedMotion = useCallback((v: boolean) => {
    setReducedMotionState(v);
    window.localStorage.setItem('aetheron_reduce_motion', String(v));
    document.documentElement.classList.toggle('reduce-motion', v);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reducedMotion);
  }, [reducedMotion]);

  // Load live cars catalog from Supabase
  const refreshCars = useCallback(async () => {
    setCarsLoading(true);
    setCarsError(null);
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .order('featured', { ascending: false })
      .order('price', { ascending: false });

    if (error) {
      setCarsError(error.message);
    } else if (data) {
      setCars(data.map(mapDbCarToCar));
    }
    setCarsLoading(false);
  }, []);

  useEffect(() => {
    void refreshCars();
  }, [refreshCars]);

  // Load authenticated user's profile & cloud collections
  const loadUserData = useCallback(async (activeSession: Session | null) => {
    if (!activeSession?.user) {
      setProfile(null);
      setFavorites([]);
      setSavedConfigs([]);
      setSavedComparisons([]);
      setDreamList([]);
      return;
    }

    const user = activeSession.user;
    const isAdmin = user.app_metadata?.role === 'admin';

    const [profileRes, favRes, cfgRes, cmpRes, dreamRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
      supabase.from('favorites').select('car_id').eq('user_id', user.id),
      supabase.from('saved_configs').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('saved_comparisons').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('dream_list').select('*').eq('user_id', user.id).order('priority', { ascending: true }),
    ]);

    if (profileRes.data) {
      setProfile({
        id: user.id,
        email: user.email ?? '',
        fullName: profileRes.data.full_name || user.email?.split('@')[0] || 'AETHERON Member',
        avatarUrl: profileRes.data.avatar_url ?? null,
        preferredLanguage: profileRes.data.preferred_language === 'en' ? 'en' : 'ar',
        garageTheme: (profileRes.data.garage_theme as GarageTheme) || 'obsidian',
        isAdmin,
      });
    } else {
      setProfile({
        id: user.id,
        email: user.email ?? '',
        fullName: (user.user_metadata?.full_name as string) || user.email?.split('@')[0] || 'AETHERON Member',
        avatarUrl: null,
        preferredLanguage: 'ar',
        garageTheme: 'obsidian',
        isAdmin,
      });
    }

    setFavorites((favRes.data ?? []).map((r) => r.car_id as string));
    setSavedConfigs((cfgRes.data ?? []).map(mapDbConfig));
    setSavedComparisons((cmpRes.data ?? []).map(mapDbComparison));
    setDreamList((dreamRes.data ?? []).map(mapDbDream));
  }, []);

  const refreshUserData = useCallback(async () => {
    await loadUserData(session);
  }, [loadUserData, session]);

  // Listen to Supabase Auth session
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      void loadUserData(data.session).finally(() => {
        if (mounted) setAuthLoading(false);
      });
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      void loadUserData(nextSession);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadUserData]);

  const toggleFavorite = useCallback(async (carId: string) => {
    if (!session?.user) {
      notify(
        lang === 'ar'
          ? 'يرجى تسجيل الدخول لحفظ المفضلة على حسابك السحابي.'
          : 'Please sign in to save favorites to your cloud account.',
        'info'
      );
      return;
    }

    const exists = favorites.includes(carId);
    if (exists) {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', session.user.id)
        .eq('car_id', carId);
      if (error) {
        notify(error.message, 'error');
        return;
      }
      setFavorites((prev) => prev.filter((id) => id !== carId));
      notify(lang === 'ar' ? 'تمت الإزالة من المفضلة' : 'Removed from favorites', 'info');
    } else {
      const { error } = await supabase
        .from('favorites')
        .insert({ user_id: session.user.id, car_id: carId });
      if (error) {
        notify(error.message, 'error');
        return;
      }
      setFavorites((prev) => [...prev, carId]);
      notify(lang === 'ar' ? 'تمت الإضافة إلى المفضلة السحابية' : 'Saved to cloud favorites', 'success');
    }
    void refreshCars();
  }, [favorites, lang, notify, refreshCars, session]);

  const saveConfig = useCallback(async (config: Omit<SavedConfig, 'id' | 'userId' | 'shareSlug' | 'createdAt'>) => {
    if (!session?.user) {
      notify(
        lang === 'ar'
          ? 'يرجى تسجيل الدخول لحفظ تصميم السيارة في كراجك السحابي.'
          : 'Please sign in to save your custom build to your cloud garage.',
        'info'
      );
      return null;
    }
    const { data, error } = await supabase
      .from('saved_configs')
      .insert({
        user_id: session.user.id,
        car_id: config.carId,
        title: config.title,
        paint_color: config.paintColor,
        paint_finish: config.paintFinish,
        wheel_type: config.wheelType,
        caliper_color: config.caliperColor,
        seat_color: config.seatColor,
        interior_trim: config.interiorTrim,
        environment: config.environment,
        selected_options: config.selectedOptions,
        total_price: config.totalPrice,
      })
      .select('*')
      .single();

    if (error || !data) {
      notify(error?.message ?? 'Error saving build', 'error');
      return null;
    }
    const mapped = mapDbConfig(data);
    setSavedConfigs((prev) => [mapped, ...prev]);
    notify(lang === 'ar' ? 'تم حفظ التصميم في كراجك السحابي!' : 'Custom build saved to cloud garage!', 'success');
    return mapped;
  }, [lang, notify, session]);

  const deleteConfig = useCallback(async (id: string) => {
    if (!session?.user) return;
    const { error } = await supabase.from('saved_configs').delete().eq('id', id).eq('user_id', session.user.id);
    if (error) {
      notify(error.message, 'error');
      return;
    }
    setSavedConfigs((prev) => prev.filter((c) => c.id !== id));
    notify(lang === 'ar' ? 'تم حذف التصميم' : 'Design deleted', 'info');
  }, [lang, notify, session]);

  const saveComparison = useCallback(async (title: string, carIds: string[]) => {
    if (!session?.user) {
      notify(
        lang === 'ar' ? 'سجّل دخولك لحفظ المقارنة على حسابك.' : 'Sign in to save comparisons.',
        'info'
      );
      return;
    }
    const { data, error } = await supabase
      .from('saved_comparisons')
      .insert({ user_id: session.user.id, title, car_ids: carIds })
      .select('*')
      .single();
    if (error || !data) {
      notify(error?.message ?? 'Failed to save comparison', 'error');
      return;
    }
    setSavedComparisons((prev) => [mapDbComparison(data), ...prev]);
    notify(lang === 'ar' ? 'تم حفظ المقارنة في كراجك!' : 'Comparison saved!', 'success');
  }, [lang, notify, session]);

  const deleteComparison = useCallback(async (id: string) => {
    if (!session?.user) return;
    const { error } = await supabase.from('saved_comparisons').delete().eq('id', id).eq('user_id', session.user.id);
    if (!error) setSavedComparisons((prev) => prev.filter((c) => c.id !== id));
  }, [session]);

  const toggleDreamCar = useCallback(async (carId: string, note = '') => {
    if (!session?.user) {
      notify(lang === 'ar' ? 'سجّل دخولك لإضافة سيارات الأحلام.' : 'Sign in to curate your dream list.', 'info');
      return;
    }
    const existing = dreamList.find((d) => d.carId === carId);
    if (existing) {
      const { error } = await supabase.from('dream_list').delete().eq('id', existing.id).eq('user_id', session.user.id);
      if (!error) {
        setDreamList((prev) => prev.filter((d) => d.id !== existing.id));
        notify(lang === 'ar' ? 'تمت الإزالة من قائمة الأحلام' : 'Removed from dream list', 'info');
      }
    } else {
      const { data, error } = await supabase
        .from('dream_list')
        .insert({ user_id: session.user.id, car_id: carId, note, priority: dreamList.length + 1 })
        .select('*')
        .single();
      if (!error && data) {
        setDreamList((prev) => [...prev, mapDbDream(data)]);
        notify(lang === 'ar' ? 'أُضيفت إلى قائمة سيارات الأحلام!' : 'Added to Dream List!', 'success');
      }
    }
  }, [dreamList, lang, notify, session]);

  const updateGarageTheme = useCallback(async (theme: GarageTheme) => {
    if (!session?.user) return;
    const { error } = await supabase
      .from('profiles')
      .update({ garage_theme: theme })
      .eq('id', session.user.id);
    if (!error) {
      setProfile((prev) => (prev ? { ...prev, garageTheme: theme } : prev));
      notify(lang === 'ar' ? 'تم تحديث طابع الكراج' : 'Garage theme updated', 'success');
    }
  }, [lang, notify, session]);

  const toggleCompare = useCallback((carId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(carId)) {
        return prev.filter((id) => id !== carId);
      }
      if (prev.length >= 4) {
        notify(lang === 'ar' ? 'يمكنك مقارنة حتى 4 سيارات فقط في نفس الوقت.' : 'You can compare up to 4 vehicles at once.', 'info');
        return prev;
      }
      notify(lang === 'ar' ? 'أُضيفت السيارة لقائمة المقارنة' : 'Added to compare tray', 'success');
      return [...prev, carId];
    });
  }, [lang, notify]);

  const recordPageView = useCallback((page: string, carId?: string) => {
    void supabase.from('page_views').insert({
      page,
      car_id: carId ?? null,
      device_type: getDeviceType(),
    });
    if (carId) {
      void supabase.rpc('increment_car_view', { p_car_id: carId });
    }
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    notify(lang === 'ar' ? 'تم تسجيل الخروج بنجاح' : 'Signed out successfully', 'info');
  }, [lang, notify]);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        reducedMotion,
        setReducedMotion,
        cars,
        carsLoading,
        carsError,
        refreshCars,
        session,
        profile,
        authLoading,
        favorites,
        toggleFavorite,
        savedConfigs,
        saveConfig,
        deleteConfig,
        savedComparisons,
        saveComparison,
        deleteComparison,
        dreamList,
        toggleDreamCar,
        updateGarageTheme,
        compareIds,
        toggleCompare,
        setCompareIds,
        recordPageView,
        signOut,
        assistantOpen,
        setAssistantOpen,
        notify,
        refreshUserData,
      }}
    >
      {children}
      {/* Toast Notifications */}
      <div
        className="fixed top-20 end-4 z-[90] flex flex-col gap-2 max-w-[90vw] sm:max-w-sm pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto glass-panel rounded-xl px-4 py-3 text-sm font-medium shadow-2xl border ${
              t.tone === 'success'
                ? 'border-sky-400/50 text-sky-100'
                : t.tone === 'error'
                  ? 'border-rose-400/50 text-rose-100'
                  : 'border-white/15 text-slate-100'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
