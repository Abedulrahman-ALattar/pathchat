import { useEffect, useState } from 'react';

const translations = {
  en: {
    dir: 'ltr',
    switchLabel: 'العربية',
    badge: 'Multi-tenant SaaS starter',
    title: 'Path Chat',
    subtitle:
      'Conversations that follow the right path — from bot to human, without the chaos.',
    cta: 'Get started',
    features: [
      {
        title: 'Shared states',
        body: 'One source of truth for every conversation state: bot, waiting_human, human, closed.',
      },
      {
        title: 'Ready to grow',
        body: 'A minimal workspace built to add features one at a time.',
      },
      {
        title: 'Bilingual',
        body: 'First-class Arabic and English with full RTL/LTR support.',
      },
    ],
  },
  ar: {
    dir: 'rtl',
    switchLabel: 'English',
    badge: 'قالب متعدد المستأجرين',
    title: 'Path Chat',
    subtitle: 'محادثات تسير في المسار الصحيح — من البوت إلى الموظف، دون فوضى.',
    cta: 'ابدأ الآن',
    features: [
      {
        title: 'حالات مشتركة',
        body: 'مصدر واحد للحقيقة لكل حالة محادثة: bot، waiting_human، human، closed.',
      },
      {
        title: 'جاهز للنمو',
        body: 'مساحة عمل بسيطة مبنية لإضافة الميزات خطوة بخطوة.',
      },
      {
        title: 'ثنائي اللغة',
        body: 'دعم كامل للعربية والإنجليزية مع اتجاهي RTL/LTR.',
      },
    ],
  },
};

export default function App() {
  const [lang, setLang] = useState('en');
  const t = translations[lang];
  const nextLang = lang === 'en' ? 'ar' : 'en';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
  }, [lang, t.dir]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <span className="text-lg font-semibold tracking-tight">Path Chat</span>
        <button
          type="button"
          onClick={() => setLang(nextLang)}
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
        >
          {t.switchLabel}
        </button>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-24 pt-16">
        <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          {t.badge}
        </span>
        <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">{t.title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-400">{t.subtitle}</p>

        <a
          href="#"
          className="mt-8 inline-block rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
        >
          {t.cta}
        </a>

        <section className="mt-20 grid gap-4 sm:grid-cols-3">
          {t.features.map((feature) => (
            <article
              key={feature.title}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-5"
            >
              <h2 className="font-semibold">{feature.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.body}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
