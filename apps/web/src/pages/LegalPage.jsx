import AuthLayout, { AUTH_LINK } from '../components/auth/AuthLayout.jsx';
import { useLocale } from '../context/LocaleContext.jsx';

// Placeholder for the terms and privacy pages until the legal text exists.
export default function LegalPage({ page }) {
  const { t } = useLocale();

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold leading-8 tracking-tight text-ink">
        {page === 'terms' ? t.auth.legal.termsTitle : t.auth.legal.privacyTitle}
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">{t.auth.legal.placeholder}</p>
      <p className="mt-4 text-center text-[13px] leading-5">
        <a href="#/signup" className={AUTH_LINK}>
          {t.auth.legal.back}
        </a>
      </p>
    </AuthLayout>
  );
}
