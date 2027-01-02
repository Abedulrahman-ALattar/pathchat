import { useEffect, useId, useMemo, useState } from 'react';
import {
  ArrowForwardIcon,
  EyeIcon,
  EyeOffIcon,
  GoogleIcon,
} from '../components/icons.jsx';
import AuthLayout, { Field, inputClass } from '../components/auth/AuthLayout.jsx';
import { useLocale } from '../context/LocaleContext.jsx';

// Turn on once Google sign-in is actually connected.
const GOOGLE_SIGN_IN_ENABLED = false;

const STRENGTH_TONES = ['bg-waiting', 'bg-gold', 'bg-gold', 'bg-agent'];

function getPasswordStrength(password) {
  if (!password) {
    return 0;
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

  return Math.max(1, score);
}

function PasswordStrength({ strength }) {
  const { t } = useLocale();
  const label = strength === 0 ? t.auth.strengthEmpty : t.auth.strengthLevels[strength - 1];

  return (
    <div className="mt-1 flex items-center justify-between gap-3">
      <span className="text-xs leading-4 text-muted">{label}</span>
      <div
        role="meter"
        aria-label={t.auth.strengthLabel}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={strength}
        aria-valuetext={label}
        className="flex items-center gap-1"
      >
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={`h-1.5 w-7 rounded-full transition-colors ${
              step <= strength ? STRENGTH_TONES[strength - 1] : 'bg-line'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function AuthPage({ mode }) {
  const { t } = useLocale();
  const idPrefix = useId();
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [notice, setNotice] = useState(false);

  const isSignUp = mode === 'signup';
  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const fullNameId = `${idPrefix}-full-name`;
  const companyNameId = `${idPrefix}-company-name`;
  const emailId = `${idPrefix}-email`;
  const passwordId = `${idPrefix}-password`;
  const termsId = `${idPrefix}-terms`;

  function handleSubmit(event) {
    event.preventDefault();
    setNotice(true);
  }

  function handleGoogle() {
    setNotice(true);
  }

  // The email carries over between modes; the password and messages do not.
  useEffect(() => {
    setPassword('');
    setShowPassword(false);
    setNotice(false);
  }, [mode]);

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold leading-8 tracking-tight text-ink">
        {isSignUp ? t.auth.titleSignUp : t.auth.titleSignIn}
      </h1>
      <p className="mt-1 text-sm leading-5 text-muted">
        {isSignUp ? t.auth.subtitleSignUp : t.auth.subtitleSignIn}
      </p>

      <form className="mt-2.5" onSubmit={handleSubmit}>
        {GOOGLE_SIGN_IN_ENABLED ? (
          <>
            <button
              type="button"
              onClick={handleGoogle}
              className="flex h-11 w-full items-center justify-center gap-2.5 rounded-base border border-line bg-elevated px-4 text-sm font-medium text-ink transition-colors hover:border-gold"
            >
              <GoogleIcon />
              <span>{t.auth.continueWithGoogle}</span>
            </button>

            <div className="my-2 flex items-center gap-3 text-xs leading-4 text-muted">
              <span className="h-px flex-1 bg-line" />
              <span>{t.auth.divider}</span>
              <span className="h-px flex-1 bg-line" />
            </div>
          </>
        ) : null}

        <div className="flex flex-col gap-2">
          {isSignUp ? (
            // Share one row to save vertical space in the 600px height budget.
            <div className="grid grid-cols-2 gap-3">
              <Field id={fullNameId} label={t.auth.fullName}>
                <input
                  id={fullNameId}
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder={t.auth.fullNamePlaceholder}
                  className={inputClass}
                />
              </Field>

              <Field id={companyNameId} label={t.auth.companyName}>
                <input
                  id={companyNameId}
                  name="companyName"
                  type="text"
                  autoComplete="organization"
                  required
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  placeholder={t.auth.companyNamePlaceholder}
                  className={inputClass}
                />
              </Field>
            </div>
          ) : null}

          <Field id={emailId} label={t.auth.email}>
            <input
              id={emailId}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              dir="ltr"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className={inputClass}
            />
          </Field>

          <Field id={passwordId} label={t.auth.password}>
            <div className="relative" dir="ltr">
              <input
                id={passwordId}
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                required
                minLength={isSignUp ? 8 : undefined}
                dir="ltr"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`${inputClass} pe-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                aria-pressed={showPassword}
                className="absolute end-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-base text-muted transition-colors hover:text-ink"
              >
                {showPassword ? (
                  <EyeOffIcon className="size-[18px]" />
                ) : (
                  <EyeIcon className="size-[18px]" />
                )}
              </button>
            </div>
            {isSignUp ? (
              <PasswordStrength strength={strength} />
            ) : (
              <a
                href="#/reset-password"
                className="mt-1 inline-block text-[13px] leading-5 text-gold underline-offset-4 hover:underline"
              >
                {t.auth.forgotPassword}
              </a>
            )}
          </Field>
        </div>

        {isSignUp ? (
          <label
            htmlFor={termsId}
            className="mt-2 flex cursor-pointer items-start gap-2.5 text-start text-[13px] leading-5 text-muted"
          >
            <input
              id={termsId}
              name="terms"
              type="checkbox"
              checked={termsAccepted}
              onChange={(event) => setTermsAccepted(event.target.checked)}
              required
              className="mt-0.5 size-4 shrink-0 accent-gold"
            />
            <span>{t.auth.terms}</span>
          </label>
        ) : null}

        <button
          type="submit"
          disabled={isSignUp && !termsAccepted}
          className="mt-2 flex h-11 w-full items-center justify-center rounded-base bg-gold px-4 text-sm font-semibold text-gold-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isSignUp ? t.auth.submitSignUp : t.auth.submitSignIn}
        </button>

        {notice ? (
          <p role="status" className="mt-2 text-start text-[13px] leading-5 text-muted">
            {/* Developers get the real reason; visitors get a neutral message. */}
            {import.meta.env.DEV ? t.auth.notWired : t.auth.unavailable}
          </p>
        ) : null}
      </form>

      <p className="mt-2.5 text-center text-[13px] leading-5 text-muted">
        {isSignUp ? t.auth.haveAccount : t.auth.noAccount}{' '}
        <a
          href={isSignUp ? '#/signin' : '#/signup'}
          className="font-medium text-gold underline-offset-4 hover:underline"
        >
          {isSignUp ? t.auth.switchToSignIn : t.auth.switchToSignUp}
        </a>
      </p>

      {/* A shortcut past sign-in, so it must not ship. */}
      {import.meta.env.DEV ? (
        <div className="mt-0.5 text-center">
          <a
            href="#/app"
            className="inline-flex items-center gap-1.5 text-[13px] leading-5 text-muted underline-offset-4 transition-colors hover:text-gold hover:underline"
          >
            <span>{t.auth.previewShell}</span>
            <ArrowForwardIcon className="size-3.5" />
          </a>
        </div>
      ) : null}
    </AuthLayout>
  );
}
