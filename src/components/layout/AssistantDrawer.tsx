import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Sparkles, Send, ArrowUpRight, GitCompareArrows } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { askAutomotiveAssistant } from '../../lib/aiAssistant';
import { formatPrice } from '../../lib/format';
import type { Car } from '../../types';

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  cars?: Car[];
  compareLink?: string;
}

export function AssistantDrawer() {
  const { assistantOpen, setAssistantOpen, cars, lang } = useApp();
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        lang === 'ar'
          ? 'مرحباً! أنا مستشار أيثيرون الذكي. جرّب سؤالي باللغة الطبيعية، مثل: «أريد سيارة رياضية أقل من 100 ألف دولار وتسارع أقل من 4 ثوانٍ».'
          : 'Welcome! I am the AETHERON AI Advisor. Try asking: "I want a sports car under $100k with 0-100 under 4 seconds".',
    },
  ]);

  if (!assistantOpen) return null;

  const suggestions =
    lang === 'ar'
      ? [
          'أريد سيارة رياضية بسعر أقل من 100 ألف دولار وتسارع أقل من 4 ثوانٍ',
          'اقترح سيارة كهربائية للسفر بمدى طويل',
          'قارن بين V12 Apex و Solara EV-R',
        ]
      : [
          'Sports car under $100k and under 4s',
          'Best electric car for long-distance travel',
          'Compare V12 Apex vs Solara EV-R',
        ];

  const handleSend = async (raw?: string) => {
    const q = (raw ?? input).trim();
    if (!q || busy) return;
    setInput('');
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setBusy(true);
    const res = await askAutomotiveAssistant(q, cars, lang);
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.text,
        cars: res.recommendedCars,
        compareLink: res.compareLink,
      },
    ]);
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-end bg-black/60 backdrop-blur-sm">
      <div
        className="fixed inset-0"
        onClick={() => setAssistantOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-[100dvh] w-full max-w-md flex-col glass-panel border-s border-white/15">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 pt-safe">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-400/15 border border-sky-400/40 text-sky-300">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">
                {lang === 'ar' ? 'المساعد الذكي للسيارات' : 'AETHERON AI Advisor'}
              </div>
              <div className="text-[11px] text-slate-400">
                {lang === 'ar' ? 'تحليل محلي ذكي + جاهز لربط LLM' : 'Smart NLP engine • Ready for API proxy'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAssistantOpen(false)}
            aria-label="Close assistant"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-sky-400 text-[#04070d] font-medium'
                    : 'bg-white/[0.06] border border-white/10 text-slate-100'
                }`}
              >
                {m.text}
              </div>

              {m.cars && m.cars.length > 0 && (
                <div className="mt-2.5 w-full space-y-2">
                  {m.cars.map((car) => (
                    <Link
                      key={car.id}
                      to={`/cars/${car.id}`}
                      onClick={() => setAssistantOpen(false)}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-2 hover:border-sky-400/50 transition"
                    >
                      <img src={car.imageUrl} alt={car.nameEn} className="h-14 w-20 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-white truncate">
                          {lang === 'ar' ? car.nameAr : car.nameEn}
                        </div>
                        <div className="mt-0.5 text-[11px] text-sky-300 tabular-nums">
                          {formatPrice(car.price, car.currency, lang)} • {car.acceleration0_100}s
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 shrink-0" />
                    </Link>
                  ))}
                </div>
              )}

              {m.compareLink && (
                <Link
                  to={m.compareLink}
                  onClick={() => setAssistantOpen(false)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-400/10 px-3.5 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-400/20"
                >
                  <GitCompareArrows className="h-3.5 w-3.5" />
                  {lang === 'ar' ? 'افتح المقارنة التفصيلية' : 'Open Full Comparison'}
                </Link>
              )}
            </div>
          ))}

          {busy && (
            <div className="text-xs text-slate-400 animate-pulse">
              {lang === 'ar' ? 'جاري تحليل الأسطول...' : 'Analyzing fleet...'}
            </div>
          )}

          {messages.length <= 1 && (
            <div className="pt-2 space-y-2">
              <div className="text-[11px] text-slate-400">{lang === 'ar' ? 'أمثلة سريعة:' : 'Quick prompts:'}</div>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void handleSend(s)}
                  className="block w-full text-start rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs text-slate-200 hover:border-sky-400/40 hover:bg-white/[0.07] transition cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
          className="border-t border-white/10 p-3 pb-safe flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={lang === 'ar' ? 'اكتب طلبك هنا...' : 'Ask about budget, speed, EV range...'}
            className="flex-1 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none min-h-[44px]"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            aria-label="Send query"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-400 text-[#050608] hover:bg-sky-300 disabled:opacity-40 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </aside>
    </div>
  );
}
