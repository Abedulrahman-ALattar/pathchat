import { useId, useMemo, useState } from 'react';
import BrandLockup from '../components/BrandLockup.jsx';
import LangToggle from '../components/LangToggle.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import {
  AgentsIcon,
  ArrowForwardIcon,
  BotIcon,
  BrandMark,
  EyeIcon,
  EyeOffIcon,
  GoogleIcon,
  UserIcon,
} from '../components/icons.jsx';
import { useLocale } from '../context/LocaleContext.jsx';

// 44px controls are part of the compact vertical budget that fits 1366x600.
const inputClass =
  'h-11 w-full rounded-base border border-line-input bg-elevated px-3 text-sm text-ink placeholder:text-muted transition-colors focus:border-gold';

const STEP_ICONS = {
  customer: UserIcon,
  bot: BotIcon,
  agent: AgentsIcon,
};

const STEP_TONES = {
  customer: 'text-ink',
  bot: 'text-bot',
  agent: 'text-agent',
};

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

function Field({ id, label, children }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-start text-[13px] font-medium leading-5 text-ink">
        {label}
      </label>
      {children}
    </div>
  );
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

function BrandPanel() {
  const { t } = useLocale();
  const steps = t.auth.brand.steps;

  return (
    <section className="relative hidden flex-col justify-between border-s border-line bg-surface px-10 py-6 lg:flex lg:min-h-dvh xl:px-14 xl:py-7">
      <BrandLockup />

      <div className="my-3 w-full max-w-lg">
        <p className="text-balance text-2xl font-semibold leading-[1.35] tracking-tight text-ink xl:text-[28px]">
          {t.auth.brand.headline}
        </p>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">{t.auth.brand.body}</p>

        {/* Handover path geometry: the 2px line sits at start-[19px], centring it
            under the 40px icons (20px). Top segments extend 12px back across the
            list gap so the segments join into one continuous line through all
            three role icons in both RTL and LTR. */}
        <ol aria-label={t.auth.brand.stepsLabel} className="relative mt-5 flex flex-col gap-3">
          {steps.map((step, index) => {
            const StepIcon = STEP_ICONS[step.key];
            const isFirst = index === 0;
            const isLast = index === steps.length - 1;

            return (
              <li key={step.key} className="relative flex items-center gap-3">
                {!isFirst ? (
                  <span
                    aria-hidden="true"
                    className="absolute start-[19px] -top-3 bottom-1/2 w-0.5 bg-gold"
                  />
                ) : null}
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className="absolute start-[19px] top-1/2 bottom-0 w-0.5 bg-gold"
                  />
                ) : null}
                <span
                  className={`relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-surface ${STEP_TONES[step.key]}`}
                >
                  <StepIcon className="size-[18px]" />
                </span>
                <article className="min-w-0 flex-1 rounded-base border border-line bg-elevated px-3.5 py-2.5">
                  <h2 className="text-sm font-medium leading-5 text-ink">{step.title}</h2>
                  <p className="mt-0.5 text-[13px] leading-5 text-muted">{step.body}</p>
                </article>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="border-t border-line pt-3.5 text-[13px] leading-5 text-muted">
        {t.brand.tagline}
      </p>
    </section>
  );
}

export default function AuthPage() {
  const { t } = useLocale();
  const idPrefix = useId();
  const [mode, setMode] = useState('signup');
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

  function switchMode(nextMode) {
    setMode(nextMode);
    setNotice(false);
    setShowPassword(false);
  }

  return (
    <div className="min-h-dvh bg-canvas text-ink lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
      {/* Form column sits on the inline start: right in RTL, left in LTR.
          Spacing is tuned so sign-up fits 1366x600 without scrolling; the page
          grows and scrolls normally instead of clipping on shorter viewports. */}
      <section className="flex min-h-dvh flex-col bg-canvas">
        <div className="flex items-center justify-between gap-3 px-5 py-3 sm:px-8 lg:h-12 lg:justify-end lg:px-8 lg:py-0 xl:px-12">
          <div className="lg:hidden">
            <BrandLockup compact />
          </div>
          <div className="flex items-center gap-2">
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-6 pt-1 sm:px-8 lg:px-8 lg:py-2 xl:px-12">
          <div className="w-full max-w-[400px]">
            <h1 className="text-2xl font-semibold leading-8 tracking-tight text-ink">
              {isSignUp ? t.auth.titleSignUp : t.auth.titleSignIn}
            </h1>
            <p className="mt-1 text-sm leading-5 text-muted">
              {isSignUp ? t.auth.subtitleSignUp : t.auth.subtitleSignIn}
            </p>

            <form className="mt-2.5" onSubmit={handleSubmit}>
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
                  {isSignUp ? <PasswordStrength strength={strength} /> : null}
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
                  {t.auth.notWired}
                </p>
              ) : null}
            </form>

            <p className="mt-2.5 text-center text-[13px] leading-5 text-muted">
              {isSignUp ? t.auth.haveAccount : t.auth.noAccount}{' '}
              <button
                type="button"
                onClick={() => switchMode(isSignUp ? 'signin' : 'signup')}
                className="font-medium text-gold underline-offset-4 hover:underline"
              >
                {isSignUp ? t.auth.switchToSignIn : t.auth.switchToSignUp}
              </button>
            </p>

            <div className="mt-0.5 text-center">
              <a
                href="#/app"
                className="inline-flex items-center gap-1.5 text-[13px] leading-5 text-muted underline-offset-4 transition-colors hover:text-gold hover:underline"
              >
                <span>{t.auth.previewShell}</span>
                <ArrowForwardIcon className="size-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <BrandPanel />
    </div>
  );
}
