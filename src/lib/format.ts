import type { Language } from '../types';

export function formatPrice(amount: number, currency = 'USD', lang: Language = 'en'): string {
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-US' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(value: number, lang: Language = 'en'): string {
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-US' : 'en-US').format(value);
}

export function getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
