import React, { useEffect, useState } from 'react';
import { ShieldAlert, Plus, Trash2, Mail, BarChart3, Car as CarIcon } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { mapCarToDb, mapDbMessage, supabase } from '../lib/supabase';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { formatPrice } from '../lib/format';
import { MagneticButton } from '../components/common/MagneticButton';
import type { BodyType, ContactMessage, FuelType } from '../types';

export function AdminPage() {
  const { cars, refreshCars, profile, lang, notify, recordPageView } = useApp();
  const t = getT(lang);

  const [tab, setTab] = useState<'analytics' | 'cars' | 'messages'>('analytics');
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [viewsCount, setViewsCount] = useState<number>(0);

  // Quick Add Car Form
  const [newId, setNewId] = useState('');
  const [newNameEn, setNewNameEn] = useState('');
  const [newNameAr, setNewNameAr] = useState('');
  const [newPrice, setNewPrice] = useState('150000');
  const [newHp, setNewHp] = useState('680');
  const [newAccel, setNewAccel] = useState('3.1');
  const [newBody, setNewBody] = useState<BodyType>('coupe');
  const [newFuel, setNewFuel] = useState<FuelType>('Electric');
  const [newModelUrl, setNewModelUrl] = useState('');

  useEffect(() => {
    recordPageView('admin');
    if (profile?.isAdmin) {
      void supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).then(({ data }) => {
        if (data) setMessages(data.map(mapDbMessage));
      });
      void supabase.from('page_views').select('*', { count: 'exact', head: true }).then(({ count }) => {
        if (typeof count === 'number') setViewsCount(count);
      });
    }
  }, [profile?.isAdmin, recordPageView]);

  const totalCatalogViews = cars.reduce((s, c) => s + c.viewsCount, 0);
  const totalFavorites = cars.reduce((s, c) => s + c.favoritesCount, 0);
  const chartData = [...cars]
    .sort((a, b) => b.viewsCount - a.viewsCount)
    .slice(0, 6)
    .map((c) => ({ name: c.model, Views: c.viewsCount, Favorites: c.favoritesCount }));

  const handleAddCar = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = newId.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
    if (!id || !newNameEn) return;

    const payload = mapCarToDb({
      id,
      brand: 'AETHERON',
      model: newNameEn,
      nameEn: `AETHERON ${newNameEn}`,
      nameAr: newNameAr || `أيثيرون ${newNameEn}`,
      taglineEn: 'Engineered for tomorrow.',
      taglineAr: 'مصممة للمستقبل.',
      descriptionEn: 'Added via AETHERON Cloud Admin Dashboard.',
      descriptionAr: 'أُضيفت عبر لوحة تحكم أيثيرون السحابية.',
      year: 2026,
      price: Number(newPrice),
      currency: 'USD',
      bodyType: newBody,
      cylinders: newFuel === 'Electric' ? 0 : 8,
      horsepower: Number(newHp),
      torqueNm: Math.round(Number(newHp) * 1.05),
      acceleration0_100: Number(newAccel),
      topSpeedKmh: 330,
      weightKg: 1750,
      fuelConsumption: newFuel === 'Electric' ? '18.0 kWh/100km' : '10.2 L/100km',
      batteryRangeKm: newFuel === 'Electric' ? 680 : 0,
      drivetrain: 'AWD',
      fuelType: newFuel,
      transmission: newFuel === 'Electric' ? 'Single-Speed Direct' : '8-Speed Dual-Clutch',
      imageUrl: '/images/v12-apex.jpg',
      galleryUrls: ['/images/v12-apex.jpg', '/images/interior-cockpit.jpg'],
      model3dUrl: newModelUrl.trim() || null,
      model3dStyle: newBody,
      featured: false,
      isPublished: true,
    });

    const { error } = await supabase.from('cars').insert(payload);
    if (error) {
      notify(error.message, 'error');
      return;
    }
    notify(lang === 'ar' ? 'تمت إضافة السيارة بنجاح!' : 'Vehicle published to Supabase!', 'success');
    setNewId('');
    setNewNameEn('');
    setNewNameAr('');
    setNewModelUrl('');
    void refreshCars();
  };

  const handleDeleteCar = async (id: string) => {
    const { error } = await supabase.from('cars').delete().eq('id', id);
    if (error) {
      notify(error.message, 'error');
      return;
    }
    notify(lang === 'ar' ? 'تم حذف السيارة' : 'Vehicle deleted', 'info');
    void refreshCars();
  };

  return (
    <div className="min-h-[100dvh] pt-24 pb-28 lg:pb-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.26em] text-sky-400">
          SUPABASE ADMIN CONSOLE
        </span>
        <h1 className="mt-1 font-display text-3xl sm:text-5xl font-bold text-white">{t.nav.admin}</h1>
      </div>

      {!profile?.isAdmin && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-400/10 p-4 text-xs sm:text-sm text-amber-200">
          <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            {lang === 'ar'
              ? 'وضع المعاينة التحليلية: التعديل والحذف وقراءة الرسائل محمية بسياسات RLS في Supabase ولا تتاح إلا لحساب يملك صلاحية app_metadata.role = "admin".'
              : 'Read-only preview mode: creating/deleting vehicles and reading private contact submissions require an authenticated account with app_metadata.role = "admin" enforced by Supabase RLS.'}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'analytics', label: lang === 'ar' ? 'الإحصائيات' : 'Analytics', icon: BarChart3 },
          { id: 'cars', label: lang === 'ar' ? 'إدارة السيارات' : 'Manage Cars', icon: CarIcon },
          { id: 'messages', label: lang === 'ar' ? 'رسائل التواصل' : 'Messages', icon: Mail },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as typeof tab)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold border cursor-pointer transition min-h-[42px] ${
              tab === id ? 'bg-sky-400 text-black border-sky-400' : 'glass-panel text-slate-300 hover:text-white'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel rounded-2xl p-5">
              <div className="text-xs text-slate-400">{lang === 'ar' ? 'إجمالي السيارات' : 'Total Fleet'}</div>
              <div className="mt-1 font-display text-3xl font-bold text-white">{cars.length}</div>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <div className="text-xs text-slate-400">{lang === 'ar' ? 'مشاهدات الأسطول' : 'Fleet Views'}</div>
              <div className="mt-1 font-display text-3xl font-bold text-sky-300 tabular-nums">{totalCatalogViews.toLocaleString()}</div>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <div className="text-xs text-slate-400">{lang === 'ar' ? 'إضافات المفضلة' : 'Total Favorites'}</div>
              <div className="mt-1 font-display text-3xl font-bold text-white tabular-nums">{totalFavorites.toLocaleString()}</div>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <div className="text-xs text-slate-400">{lang === 'ar' ? 'سجلات الزيارات' : 'Logged Visits'}</div>
              <div className="mt-1 font-display text-3xl font-bold text-white tabular-nums">{profile?.isAdmin ? viewsCount : 'RLS'}</div>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-white mb-5">
              {lang === 'ar' ? 'السيارات الأكثر مشاهدة وإضافة للمفضلة' : 'Most Viewed & Favorited Vehicles'}
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0b0e14', border: '1px solid rgba(56,189,248,0.35)', borderRadius: 12 }} />
                  <Bar dataKey="Views" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Favorites" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'cars' && (
        <div className="space-y-6">
          <form onSubmit={(e) => void handleAddCar(e)} className="glass-panel rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-sky-400" />
              {lang === 'ar' ? 'إضافة سيارة جديدة (Supabase)' : 'Publish New Vehicle (Supabase)'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input value={newId} onChange={(e) => setNewId(e.target.value)} placeholder="ID slug (e.g. aero-x1)" required className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white min-h-[44px]" />
              <input value={newNameEn} onChange={(e) => setNewNameEn(e.target.value)} placeholder="Model Name (EN)" required className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white min-h-[44px]" />
              <input value={newNameAr} onChange={(e) => setNewNameAr(e.target.value)} placeholder="اسم السيارة (عربي)" className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white min-h-[44px]" />
              <input type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="Price USD" className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white min-h-[44px]" />
              <input type="number" value={newHp} onChange={(e) => setNewHp(e.target.value)} placeholder="Horsepower" className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white min-h-[44px]" />
              <input type="number" step="0.1" value={newAccel} onChange={(e) => setNewAccel(e.target.value)} placeholder="0-100 sec" className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white min-h-[44px]" />
              <select value={newBody} onChange={(e) => setNewBody(e.target.value as BodyType)} className="rounded-xl border border-white/15 bg-[#0c1018] px-3 py-2.5 text-sm text-white min-h-[44px]">
                <option value="hypercar">Hypercar</option>
                <option value="gt">GT</option>
                <option value="coupe">Coupe</option>
                <option value="suv">SUV</option>
                <option value="sedan">Sedan</option>
                <option value="roadster">Roadster</option>
              </select>
              <select value={newFuel} onChange={(e) => setNewFuel(e.target.value as FuelType)} className="rounded-xl border border-white/15 bg-[#0c1018] px-3 py-2.5 text-sm text-white min-h-[44px]">
                <option value="Electric">Electric</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Petrol">Petrol</option>
              </select>
            </div>
            <input value={newModelUrl} onChange={(e) => setNewModelUrl(e.target.value)} placeholder="Optional GLB/GLTF 3D model URL (/models/car.glb)" className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white min-h-[44px]" />
            <MagneticButton type="submit" variant="neon" disabled={!profile?.isAdmin}>
              {lang === 'ar' ? 'نشر السيارة' : 'Publish Vehicle'}
            </MagneticButton>
          </form>

          <div className="glass-panel rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.03] text-xs text-slate-400">
                    <th className="p-4 text-start">{lang === 'ar' ? 'السيارة' : 'Vehicle'}</th>
                    <th className="p-4 text-start">{lang === 'ar' ? 'الفئة' : 'Body'}</th>
                    <th className="p-4 text-start">{lang === 'ar' ? 'السعر' : 'Price'}</th>
                    <th className="p-4 text-start">{lang === 'ar' ? 'المشاهدات' : 'Views'}</th>
                    <th className="p-4 text-end">{lang === 'ar' ? 'إجراء' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody>
                  {cars.map((car) => (
                    <tr key={car.id} className="border-b border-white/[0.05]">
                      <td className="p-4 flex items-center gap-3">
                        <img src={car.imageUrl} alt="" className="h-10 w-16 rounded-lg object-cover" />
                        <span className="font-medium text-white">{lang === 'ar' ? car.nameAr : car.nameEn}</span>
                      </td>
                      <td className="p-4 text-slate-300 uppercase text-xs">{car.bodyType}</td>
                      <td className="p-4 text-sky-300 tabular-nums">{formatPrice(car.price, car.currency, lang)}</td>
                      <td className="p-4 text-slate-300 tabular-nums">{car.viewsCount.toLocaleString()}</td>
                      <td className="p-4 text-end">
                        <button
                          type="button"
                          disabled={!profile?.isAdmin}
                          onClick={() => void handleDeleteCar(car.id)}
                          className="text-slate-400 hover:text-rose-400 disabled:opacity-30 cursor-pointer p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'messages' && (
        <div className="glass-panel rounded-3xl p-6 space-y-3">
          {messages.length === 0 ? (
            <p className="text-sm text-slate-400">
              {profile?.isAdmin
                ? lang === 'ar'
                  ? 'لا توجد رسائل تواصل حالياً.'
                  : 'No contact submissions yet.'
                : lang === 'ar'
                  ? 'عرض الرسائل متاح لحساب الإدارة فقط.'
                  : 'Contact inbox is restricted to admin accounts.'}
            </p>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-white">{m.name} ({m.email})</span>
                  <span className="text-sky-300 uppercase">{m.status}</span>
                </div>
                <div className="text-sm font-medium text-slate-200">{m.subject}</div>
                <p className="text-xs text-slate-400">{m.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
