import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MagneticButton } from '../components/common/MagneticButton';

export function AboutPage() {
  const { lang } = useApp();

  return (
    <div className="min-h-[100dvh] pt-24 pb-28 lg:pb-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-6xl space-y-12">
      <div className="relative overflow-hidden rounded-3xl border border-white/12">
        <img src="/images/studio-architecture.jpg" alt="AETHERON Design Studio" className="w-full h-[360px] sm:h-[460px] object-cover opacity-75" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/30 to-transparent flex items-end p-8 sm:p-12">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-400">ATELIER & PHILOSOPHY</span>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-white">
              {lang === 'ar' ? 'نعيد صياغة صالة عرض المستقبل' : 'Reimagining the Digital Showroom'}
            </h1>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: lang === 'ar' ? 'هندسة أصلية' : 'Original Sculpture',
            body: lang === 'ar' ? 'هوية بصرية مستقلة بالكامل تستلهم جماليات الأوبسيديان والتيتانيوم وإضاءة النيون الجليدي.' : 'An independent design identity forged in obsidian carbon, liquid titanium, and subtle cryo-blue optics.',
          },
          {
            title: lang === 'ar' ? 'تجربة WebGL حقيقية' : 'Real-Time WebGL 3D',
            body: lang === 'ar' ? 'معرض تفاعلي 360° يعمل بسلاسة على الهواتف الذكية وحواسيب Windows مع دعم نماذج GLB/GLTF.' : 'Responsive 360° studio running fluidly across mobile touchscreens and Windows desktops with GLB/GLTF support.',
          },
          {
            title: lang === 'ar' ? 'سحابية بالكامل' : 'Cloud-Native Architecture',
            body: lang === 'ar' ? 'بيانات السيارات والحسابات والمفضلة والتصاميم محفوظة عبر Supabase ومحمية بسياسات RLS.' : 'Fleet data, accounts, builds, and garage collections live directly on Supabase PostgreSQL with Row-Level Security.',
          },
        ].map((item) => (
          <div key={item.title} className="glass-panel rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-white">{item.title}</h2>
            <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link to="/showroom">
          <MagneticButton variant="neon">
            {lang === 'ar' ? 'ادخل الصالة ثلاثية الأبعاد' : 'Enter the 3D Showroom'}
            <ArrowUpRight className="h-4 w-4" />
          </MagneticButton>
        </Link>
      </div>
    </div>
  );
}
