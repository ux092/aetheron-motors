import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useApp } from '../context/AppContext';
import { getT } from '../lib/i18n';
import { MagneticButton } from '../components/common/MagneticButton';

export function ContactPage() {
  const { cars, lang, notify } = useApp();
  const t = getT(lang);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [carId, setCarId] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const { error } = await supabase.from('contact_messages').insert({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
      car_id: carId || null,
      subject: subject.trim(),
      message: message.trim(),
    });
    setSending(false);
    if (error) {
      notify(error.message, 'error');
      return;
    }
    setSent(true);
    notify(lang === 'ar' ? 'تم استلام رسالتك بنجاح في Supabase!' : 'Message submitted successfully!', 'success');
  };

  return (
    <div className="min-h-[100dvh] pt-24 pb-28 lg:pb-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-3xl">
      <span className="text-xs font-semibold uppercase tracking-[0.26em] text-sky-400">CONCIERGE</span>
      <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-white mb-3">{t.nav.contact}</h1>
      <p className="text-sm text-slate-400 mb-8">
        {lang === 'ar'
          ? 'تواصل معنا لحجز استشارة تخصيص أو تجربة قيادة افتراضية.'
          : 'Connect with our concierge team for bespoke commissions or showroom inquiries.'}
      </p>

      {sent ? (
        <div className="glass-panel rounded-3xl p-10 text-center space-y-3">
          <CheckCircle2 className="h-12 w-12 text-sky-400 mx-auto" />
          <h2 className="font-display text-2xl font-bold text-white">
            {lang === 'ar' ? 'تم إرسال طلبك!' : 'Inquiry Received!'}
          </h2>
          <p className="text-sm text-slate-400">
            {lang === 'ar' ? 'تم حفظ رسالتك بأمان وسيتواصل معك فريقنا قريباً.' : 'Your message has been securely stored in our cloud inbox.'}
          </p>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Full Name'} className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white min-h-[46px]" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.auth.email} className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white min-h-[46px]" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={lang === 'ar' ? 'رقم الهاتف (اختياري)' : 'Phone (optional)'} className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white min-h-[46px]" />
            <select value={carId} onChange={(e) => setCarId(e.target.value)} className="rounded-xl border border-white/15 bg-[#0c1018] px-4 py-3 text-sm text-white min-h-[46px]">
              <option value="">{lang === 'ar' ? 'السيارة محل الاهتمام (اختياري)' : 'Vehicle of interest (optional)'}</option>
              {cars.map((c) => (
                <option key={c.id} value={c.id}>{lang === 'ar' ? c.nameAr : c.nameEn}</option>
              ))}
            </select>
          </div>
          <input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={lang === 'ar' ? 'الموضوع' : 'Subject'} className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white min-h-[46px]" />
          <textarea required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={lang === 'ar' ? 'رسالتك...' : 'How can we help you?'} className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white resize-y" />
          <MagneticButton type="submit" variant="neon" disabled={sending} className="w-full sm:w-auto">
            <Send className="h-4 w-4" />
            {sending ? t.actions.loading : t.actions.send}
          </MagneticButton>
        </form>
      )}
    </div>
  );
}
