import type { Car, Language } from '../types';
import { formatPrice } from './format';

export interface AssistantResponse {
  text: string;
  recommendedCars: Car[];
  compareLink?: string;
}

/**
 * Bilingual Natural-Language Car Advisor.
 * Runs locally with zero API keys exposed in the frontend.
 * If VITE_AI_PROXY_URL is configured (server-side proxy), it forwards queries securely there.
 */
export async function askAutomotiveAssistant(
  query: string,
  cars: Car[],
  lang: Language
): Promise<AssistantResponse> {
  const proxyUrl = import.meta.env.VITE_AI_PROXY_URL as string | undefined;

  if (proxyUrl) {
    try {
      const res = await fetch(proxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, lang, catalogSummary: cars.map((c) => ({ id: c.id, name: c.nameEn, price: c.price, hp: c.horsepower, accel: c.acceleration0_100, fuel: c.fuelType, body: c.bodyType, range: c.batteryRangeKm })) }),
      });
      if (res.ok) {
        const data = await res.json();
        const ids: string[] = data.recommendedIds ?? [];
        return {
          text: data.reply ?? '',
          recommendedCars: cars.filter((c) => ids.includes(c.id)),
        };
      }
    } catch {
      // gracefully fall through to smart local engine
    }
  }

  const q = query.toLowerCase();
  const isAr = lang === 'ar';

  // Parse budget numbers (supports "100 ألف", "100k", "200000", "$150,000")
  let maxPrice: number | null = null;
  const kMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:k|ألف|الف|thousand)/i);
  const rawNumMatch = q.match(/(?:under|below|less than|<|أقل من|اقل من|بحدود|تحت|ميزانية)\s*\$?\s*(\d[\d,]*)/i);
  if (kMatch) {
    maxPrice = parseFloat(kMatch[1]) * 1000;
  } else if (rawNumMatch) {
    const val = parseFloat(rawNumMatch[1].replace(/,/g, ''));
    maxPrice = val < 1000 ? val * 1000 : val;
  }

  // Parse acceleration threshold
  let maxAccel: number | null = null;
  const accelMatch = q.match(/(?:0-100|تسارع|accel)[^\d]{0,18}(\d(?:\.\d+)?)/i) || q.match(/(?:under|below|less than|<|أقل من|اقل من)\s*(\d(?:\.\d+)?)\s*(?:s|sec|ث|ثوان|ثانية)/i);
  if (accelMatch) {
    maxAccel = parseFloat(accelMatch[1]);
  }

  const wantsElectric = /electric|ev|كهربا|بطارية|مدى|range/.test(q);
  const wantsHybrid = /hybrid|هجين/.test(q);
  const wantsSuv = /suv|عائل|دفع رباعي|سفر|رحلات|مرتفعة/.test(q);
  const wantsSport = /sport|hyper|track|fast|رياض|سريع|خارقة|حلبة|كوبيه|coupe|roadster|سبايدر/.test(q);
  const wantsCity = /city|daily|urban|مدين|يومي|اقتصاد/.test(q);
  const wantsCompare = /compare|مقارن|فرق|أفضل بين|افضل بين/.test(q);

  let filtered = [...cars];

  if (maxPrice !== null) {
    filtered = filtered.filter((c) => c.price <= maxPrice!);
  }
  if (maxAccel !== null) {
    filtered = filtered.filter((c) => c.acceleration0_100 <= maxAccel!);
  }
  if (wantsElectric) {
    filtered = filtered.filter((c) => c.fuelType === 'Electric');
  } else if (wantsHybrid) {
    filtered = filtered.filter((c) => c.fuelType === 'Hybrid');
  }
  if (wantsSuv) {
    filtered = filtered.filter((c) => c.bodyType === 'suv' || c.bodyType === 'sedan');
  } else if (wantsSport) {
    filtered = filtered.filter((c) => ['hypercar', 'coupe', 'gt', 'roadster'].includes(c.bodyType));
  }

  if (wantsCity) {
    filtered.sort((a, b) => (b.batteryRangeKm || 0) - (a.batteryRangeKm || 0) || a.price - b.price);
  } else if (wantsSport || maxAccel !== null) {
    filtered.sort((a, b) => a.acceleration0_100 - b.acceleration0_100);
  } else {
    filtered.sort((a, b) => b.horsepower - a.horsepower);
  }

  if (wantsCompare && cars.length >= 2) {
    const mentioned = cars.filter((c) => q.includes(c.model.toLowerCase()) || q.includes(c.id.toLowerCase()));
    const pair = mentioned.length >= 2 ? mentioned.slice(0, 4) : filtered.slice(0, 2);
    if (pair.length >= 2) {
      const names = pair.map((c) => (isAr ? c.nameAr : c.nameEn)).join(isAr ? ' و ' : ' vs ');
      return {
        text: isAr
          ? `أعددت لك مقارنة سريعة بين ${names}. يمكنك فتح صفحة المقارنة التفصيلية لاستعراض الرسوم البيانية الكاملة.`
          : `I prepared a head-to-head comparison for ${names}. Open the comparison studio for full interactive charts.`,
        recommendedCars: pair,
        compareLink: `/compare?ids=${pair.map((c) => c.id).join(',')}`,
      };
    }
  }

  if (filtered.length === 0) {
    const closest = [...cars].sort((a, b) => a.price - b.price).slice(0, 2);
    return {
      text: isAr
        ? 'لم أجد تطابقاً حرفياً لجميع الشروط معاً، لكن هذه أقرب خيارات متوفرة حالياً في الأسطول:'
        : 'I could not find an exact match for every constraint combined, so here are the closest options in our fleet:',
      recommendedCars: closest,
    };
  }

  const picks = filtered.slice(0, 3);
  const summaryLines = picks.map((c) =>
    isAr
      ? `• ${c.nameAr} — ${formatPrice(c.price, c.currency, 'ar')} | ${c.horsepower} حصان | ${c.acceleration0_100} ث`
      : `• ${c.nameEn} — ${formatPrice(c.price, c.currency, 'en')} | ${c.horsepower} HP | ${c.acceleration0_100}s`
  );

  const intro = isAr
    ? maxPrice || maxAccel
      ? `بناءً على متطلباتك${maxPrice ? ` (أقل من ${formatPrice(maxPrice, 'USD', 'ar')})` : ''}${maxAccel ? ` (تسارع أقل من ${maxAccel} ث)` : ''}، هذه أفضل الترشيحات:`
      : 'إليك أفضل الترشيحات من أسطول أيثيرون بناءً على طلبك:'
    : maxPrice || maxAccel
      ? `Based on your criteria${maxPrice ? ` (under ${formatPrice(maxPrice, 'USD', 'en')})` : ''}${maxAccel ? ` (0-100 under ${maxAccel}s)` : ''}, here are the top matches:`
      : 'Here are my top AETHERON recommendations for your request:';

  return {
    text: `${intro}\n${summaryLines.join('\n')}`,
    recommendedCars: picks,
    compareLink: picks.length >= 2 ? `/compare?ids=${picks.slice(0, 2).map((c) => c.id).join(',')}` : undefined,
  };
}
