# AETHERON — منصة السيارات المستقبلية الفاخرة

منصة رقمية متكاملة لعرض وتخصيص ومقارنة السيارات المستقبلية، مبنية بـ **React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Three.js/WebGL + GSAP + Recharts + Supabase**، متجاوبة بالكامل مع الهواتف الذكية (iOS/Android) وحواسيب Windows بدعم **العربية (RTL)** و**الإنجليزية (LTR)**.

## هيكل المشروع

```text
aetheron-motors/
├── public/
│   ├── images/          # صور الاستوديو عالية الدقة (بدون روابط خارجية مكسورة)
│   └── models/          # ضع هنا ملفات GLB/GLTF المرخصة
├── src/
│   ├── components/
│   │   ├── common/      # CarCard, SmartSearchBar, MagneticButton, TiltCard, AnimatedCounter
│   │   ├── layout/      # Navbar, MobileBottomBar, Footer, LoadingScreen, AssistantDrawer
│   │   └── showroom/    # CarScene3D (Three.js/WebGL 360° + GLTFLoader + Fallback)
│   ├── context/         # AppContext (Supabase Live Data + Auth + RTL/LTR + Compare)
│   ├── data/            # configOptions.ts
│   ├── lib/             # supabase.ts, i18n.ts, audio.ts, aiAssistant.ts, format.ts
│   ├── pages/           # جميع الصفحات الـ 16 المطلوبة
│   ├── types/           # index.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── vercel.json
└── vite.config.ts
```

## 1. البرامج المطلوبة (Windows 11)
- [Node.js LTS](https://nodejs.org/) (الإصدار 20 أو 22)
- [Git for Windows](https://git-scm.com/download/win)
- [VS Code](https://code.visualstudio.com/)

## 2. التشغيل على Windows 11
```powershell
git clone https://github.com/ux092/aetheron-motors.git
cd aetheron-motors
npm install
copy .env.example .env
# أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY داخل ملف .env
npm run dev
```

## 3. قاعدة البيانات والمصادقة (Supabase)
المشروع مرتبط مباشرة بمشروع **Supabase** سحابي حقيقي يضم الجداول:
- `cars` — أسطول السيارات والمواصفات
- `profiles` — ملفات المستخدمين وطابع الكراج
- `favorites` — المفضلة
- `saved_configs` — التصاميم المحفوظة من المعرض والمخصص
- `saved_comparisons` — المقارنات المحفوظة
- `dream_list` — قائمة سيارات الأحلام
- `contact_messages` — رسائل التواصل
- `page_views` — إحصائيات الزيارات

> جميع الجداول محمية بـ **Row Level Security (RLS)**. صلاحيات الإدارة (`admin`) تُضبط حصراً عبر `app_metadata.role = "admin"` في لوحة Supabase Auth.

## 4. إضافة السيارات والنماذج ثلاثية الأبعاد
- لإضافة سيارة: سجّل دخولك بحساب Admin وانتقل إلى صفحة `/admin` أو أضف الصف مباشرة في جدول `public.cars`.
- لإضافة نموذج 3D: ارفع ملف `.glb` أو `.gltf` مرخص إلى `public/models/` وأدخل مساره `/models/اسم-الملف.glb` في حقل `model_3d_url`. عند غياب الملف يُعرض النموذج الإجرائي عالي التفاصيل في Three.js تلقائياً مع دعم كامل للتخصيص.

## 5. المساعد الذكي للسيارات
يعمل المساعد الذكي افتراضياً بمحرك تحليل لغة طبيعية ثنائي اللغة بدون أي مفاتيح API داخل الواجهة. لربطه بنموذج LLM خارجي، أنشئ دالة خادم (مثل Supabase Edge Function) وأضف رابطها في متغير البيئة `VITE_AI_PROXY_URL`.

## 6. النشر على الإنترنت (Vercel)
ارفع المستودع إلى GitHub ثم استورده في Vercel مع إضافة متغيرات البيئة:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
