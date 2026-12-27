import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { CarCard } from '../components/common/CarCard';
import { MagneticButton } from '../components/common/MagneticButton';

export function FavoritesPage() {
  const { cars, favorites, session, lang, recordPageView } = useApp();
  const t = getT(lang);

  useEffect(() => {
    recordPageView('favorites');
  }, [recordPageView]);

  const favCars = cars.filter((c) => favorites.includes(c.id));

  return (
    <div className="min-h-[100dvh] pt-24 pb-28 lg:pb-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-400">CLOUD COLLECTION</span>
        <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-white">{t.nav.favorites}</h1>
      </div>

      {!session ? (
        <div className="glass-panel rounded-3xl p-10 text-center max-w-lg mx-auto">
          <Heart className="h-10 w-10 text-sky-400 mx-auto mb-4" />
          <p className="text-slate-300 text-sm leading-relaxed">{t.auth.loginRequired}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/login"><MagneticButton variant="neon">{t.nav.login}</MagneticButton></Link>
            <Link to="/register"><MagneticButton variant="secondary">{t.nav.register}</MagneticButton></Link>
          </div>
        </div>
      ) : favCars.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center">
          <p className="text-slate-300">
            {lang === 'ar' ? 'قائمة المفضلة فارغة حالياً.' : 'Your favorites list is currently empty.'}
          </p>
          <Link to="/explore" className="mt-5 inline-block">
            <MagneticButton variant="primary">{t.nav.explore}</MagneticButton>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favCars.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}
    </div>
  );
}
