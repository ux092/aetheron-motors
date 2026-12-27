import type { ConfigOptionItem } from '../types';

export const WHEEL_OPTIONS: ConfigOptionItem[] = [
  { id: 'turbine-21', category: 'wheel', nameEn: '21" Forged Aero Turbine', nameAr: 'جنط توربين مطروق 21 إنش', price: 0 },
  { id: 'blade-22', category: 'wheel', nameEn: '22" Carbon Blade Matte', nameAr: 'جنط شفرات كربون 22 إنش مطفي', price: 6800 },
  { id: 'spoke-21', category: 'wheel', nameEn: '21" Titanium Multi-Spoke', nameAr: 'جنط تيتانيوم متعدد الأضلاع 21 إنش', price: 4500 },
  { id: 'disc-22', category: 'wheel', nameEn: '22" Monoblock Aero Disc', nameAr: 'جنط إيرو ديسك أحادي الكتلة 22 إنش', price: 8200 },
];

export const CALIPER_OPTIONS: ConfigOptionItem[] = [
  { id: 'ice-blue', category: 'caliper', nameEn: 'Aether Neon Blue', nameAr: 'أزرق نيون أيثير', hex: '#38bdf8', price: 0 },
  { id: 'silver', category: 'caliper', nameEn: 'Brushed Silver', nameAr: 'فضي مصقول', hex: '#cbd5e1', price: 1200 },
  { id: 'crimson', category: 'caliper', nameEn: 'Track Crimson', nameAr: 'قرمزي الحلبة', hex: '#e11d48', price: 1500 },
  { id: 'bronze', category: 'caliper', nameEn: 'Carbon Bronze', nameAr: 'برونز كربوني', hex: '#b48a4e', price: 1800 },
  { id: 'obsidian', category: 'caliper', nameEn: 'Stealth Obsidian', nameAr: 'أسود أوبسيديان', hex: '#1e2430', price: 900 },
];

export const SEAT_OPTIONS: ConfigOptionItem[] = [
  { id: 'obsidian-alcantara', category: 'seat', nameEn: 'Obsidian Alcantara', nameAr: 'ألكانتارا أوبسيديان داكن', hex: '#181c24', price: 0 },
  { id: 'slate-leather', category: 'seat', nameEn: 'Arctic Slate Leather', nameAr: 'جلد رمادي قطبي', hex: '#64748b', price: 3200 },
  { id: 'ivory-pearl', category: 'seat', nameEn: 'Chalk Pearl Nappa', nameAr: 'جلد نابا أبيض طباشيري', hex: '#cbd2d9', price: 4500 },
  { id: 'cobalt-stitch', category: 'seat', nameEn: 'Night Cobalt Suede', nameAr: 'شامواه كوبالت ليلي', hex: '#1e3a5f', price: 4900 },
];

export const TRIM_OPTIONS: ConfigOptionItem[] = [
  { id: 'matte-carbon', category: 'trim', nameEn: 'Exposed Matte Carbon', nameAr: 'ألياف كربون مطفية مكشوفة', price: 0 },
  { id: 'brushed-titanium', category: 'trim', nameEn: 'Brushed Dark Titanium', nameAr: 'تيتانيوم داكن مصقول', price: 3800 },
  { id: 'smoked-oak', category: 'trim', nameEn: 'Open-Pore Smoked Ash', nameAr: 'خشب رماد مدخن فاخر', price: 2900 },
  { id: 'forged-carbon', category: 'trim', nameEn: 'Forged Marble Carbon', nameAr: 'كربون مطروق رخامي', price: 6400 },
];

export const ADDON_OPTIONS: ConfigOptionItem[] = [
  { id: 'aero-pack', category: 'addon', nameEn: 'Active Carbon Aero Kit', nameAr: 'حزمة الكربون الهوائية النشطة', price: 14500 },
  { id: 'spatial-audio', category: 'addon', nameEn: '3D Spatial Studio Audio (24 spk)', nameAr: 'نظام صوتي مكاني 3D (24 سماعة)', price: 5400 },
  { id: 'track-telemetry', category: 'addon', nameEn: 'Track Telemetry AI Pack', nameAr: 'حزمة قياس أداء الحلبة بالذكاء الاصطناعي', price: 4200 },
  { id: 'night-vision', category: 'addon', nameEn: 'Thermal Night Vision Assist', nameAr: 'مساعد الرؤية الليلية الحرارية', price: 3800 },
  { id: 'ceramic-shield', category: 'addon', nameEn: 'Graphene Paint Protection', nameAr: 'حماية طلاء الغرافين الكاملة', price: 3100 },
  { id: 'electrochromic-roof', category: 'addon', nameEn: 'Electrochromic Glass Canopy', nameAr: 'سقف زجاجي ذكي متغير التعتيم', price: 6200 },
];

export const QUICK_PAINT_PALETTE = [
  { id: 'obsidian', nameEn: 'Obsidian Matte', nameAr: 'أوبسيديان مطفي', hex: '#11141b', finish: 'matte' as const, price: 0 },
  { id: 'silver', nameEn: 'Liquid Silver', nameAr: 'فضي سائل', hex: '#b8c2cf', finish: 'metallic' as const, price: 4800 },
  { id: 'graphite', nameEn: 'Basalt Graphite', nameAr: 'جرافيت بازلتي', hex: '#3c434f', finish: 'satin' as const, price: 3600 },
  { id: 'cobalt', nameEn: 'Aether Cobalt', nameAr: 'أزرق كوبالت أيثير', hex: '#193b6b', finish: 'metallic' as const, price: 6200 },
  { id: 'ice', nameEn: 'Cryo Ice Blue', nameAr: 'أزرق جليدي', hex: '#2878a8', finish: 'metallic' as const, price: 7500 },
  { id: 'pearl', nameEn: 'Glacier Pearl', nameAr: 'لؤلؤي جليدي', hex: '#dde2e8', finish: 'gloss' as const, price: 5400 },
];
