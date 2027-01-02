import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowForwardIcon,
  EyeIcon,
  EyeOffIcon,
  GoogleIcon,
} from '../components/icons.jsx';
import AuthLayout, {
  AUTH_LINK,
  Field,
  FieldError,
  inputClass,
  Spinner,
  SUBMIT_BUTTON,
} from '../components/auth/AuthLayout.jsx';
import { createAuthAdapter } from '../auth/authAdapter.js';
import { useFieldErrors } from '../auth/useFieldErrors.js';
import { checkEmail, checkNewPassword, checkRequired } from '../auth/validation.js';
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
  const [sending, setSending] = useState(false);
  const [adapter] = useState(() => createAuthAdapter());
  // A ref, because a second submit can arrive before `sending` has rendered.
  // It also lets a mode switch discard the answer to the form that was left.
  const requestRef = useRef(null);

  const isSignUp = mode === 'signup';
  const strength = useMemo(() => getPasswordStrength(password), [password]);
  // Listed in screen order: submit focuses the first one with a problem.
  const problems = {
    ...(isSignUp
      ? {
          fullName: checkRequired(fullName, 'nameRequired'),
          companyName: checkRequired(companyName, 'companyRequired'),
        }
      : {}),
    email: checkEmail(email),
    password: isSignUp
      ? checkNewPassword(password)
      : password
        ? null
        : 'passwordRequired',
    ...(isSignUp ? { terms: termsAccepted ? null : 'termsRequired' } : {}),
  };
  const errors = useFieldErrors(problems, idPrefix);
  const resetErrors = errors.reset;

  async function handleSubmit(event) {
    event.preventDefault();

    if (requestRef.current) {
      return;
    }

    setNotice(false);

    if (!errors.validateAll()) {
      return;
    }

    const request = Symbol('auth');
    requestRef.current = request;
    setSending(true);
    await (isSignUp ? adapter.signUp() : adapter.signIn());

    if (requestRef.current === request) {
      requestRef.current = null;
      setSending(false);
      setNotice(true);
    }
  }

  function handleGoogle() {
    setNotice(true);
  }

  // The email carries over between modes; the password and messages do not.
  useEffect(() => {
    setPassword('');
    setShowPassword(false);
    setNotice(false);
    resetErrors();
    requestRef.current = null;
    setSending(false);
  }, [mode, resetErrors]);

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold leading-8 tracking-tight text-ink">
        {isSignUp ? t.auth.titleSignUp : t.auth.titleSignIn}
      </h1>
      <p className="mt-1 text-sm leading-5 text-muted">
        {isSignUp ? t.auth.subtitleSignUp : t.auth.subtitleSignIn}
      </p>

      {/* noValidate so messages follow the app language, not the browser. */}
      <form className="mt-2.5" onSubmit={handleSubmit} noValidate>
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
              <Field
                id={`${idPrefix}-fullName`}
                label={t.auth.fullName}
                error={errors.errorFor('fullName')}
              >
                <input
                  {...errors.fieldProps('fullName')}
                  name="fullName"
                  type="text"
                  autoComplete="name"
                                    value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder={t.auth.fullNamePlaceholder}
                  className={inputClass}
                />
              </Field>

              <Field
                id={`${idPrefix}-companyName`}
                label={t.auth.companyName}
                error={errors.errorFor('companyName')}
              >
                <input
                  {...errors.fieldProps('companyName')}
                  name="companyName"
                  type="text"
                  autoComplete="organization"
                                    value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  placeholder={t.auth.companyNamePlaceholder}
                  className={inputClass}
                />
              </Field>
            </div>
          ) : null}

          <Field
                id={`${idPrefix}-email`}
                label={t.auth.email}
                error={errors.errorFor('email')}
              >
            <input
              {...errors.fieldProps('email')}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
                            dir="ltr"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className={inputClass}
            />
          </Field>

          <Field
                id={`${idPrefix}-password`}
                label={t.auth.password}
                error={errors.errorFor('password')}
              >
            <div className="relative" dir="ltr">
              <input
                {...errors.fieldProps('password')}
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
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
                className={`mt-1 inline-block text-[13px] leading-5 ${AUTH_LINK}`}
              >
                {t.auth.forgotPassword}
              </a>
            )}
          </Field>
        </div>

        {isSignUp ? (
          <label
            htmlFor={`${idPrefix}-terms`}
            className="mt-2 flex cursor-pointer items-start gap-2.5 text-start text-[13px] leading-5 text-muted"
          >
            <input
              {...errors.fieldProps('terms')}
              name="terms"
              type="checkbox"
              checked={termsAccepted}
              onChange={(event) => setTermsAccepted(event.target.checked)}
                            className="mt-0.5 size-4 shrink-0 accent-gold"
            />
            <span>{t.auth.terms}</span>
          </label>
        ) : null}
        <FieldError id={`${idPrefix}-terms`}>{errors.errorFor('terms')}</FieldError>

        <button
          type="submit"
          disabled={sending}
          aria-busy={sending || undefined}
          className={SUBMIT_BUTTON}
        >
          {sending ? <Spinner /> : null}
          {sending ? t.auth.working : isSignUp ? t.auth.submitSignUp : t.auth.submitSignIn}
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
          className={AUTH_LINK}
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
