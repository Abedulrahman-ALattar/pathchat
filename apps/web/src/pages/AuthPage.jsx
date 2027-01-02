import { useEffect, useId, useRef, useState } from 'react';
import { GoogleIcon } from '../components/icons.jsx';
import AuthLayout, {
  AUTH_LINK,
  Field,
  FieldError,
  FormAlert,
  inputClass,
  Spinner,
  SUBMIT_BUTTON,
} from '../components/auth/AuthLayout.jsx';
import Checkbox from '../components/auth/Checkbox.jsx';
import PasswordInput from '../components/auth/PasswordInput.jsx';
import PasswordStrength from '../components/auth/PasswordStrength.jsx';
import TermsText from '../components/auth/TermsText.jsx';
import { signIn, signUp } from '../auth/authAdapter.js';
import { useFieldErrors } from '../auth/useFieldErrors.js';
import { checkEmail, checkNewPassword, checkRequired } from '../auth/validation.js';
import { useLocale } from '../context/LocaleContext.jsx';

// Set when an email link could not be used.
function hasBadLink() {
  return window.location.hash.includes('link=invalid');
}

// Turn on once Google sign-in is actually connected.
const GOOGLE_SIGN_IN_ENABLED = false;

export default function AuthPage({ mode }) {
  const { t, locale } = useLocale();
  const idPrefix = useId();
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  // A key of t.auth.errors.
  const [failure, setFailure] = useState(() => (hasBadLink() ? 'linkInvalid' : null));
  // The address waiting for confirmation, once sign-up succeeded.
  const [confirmEmail, setConfirmEmail] = useState(null);
  const [sending, setSending] = useState(false);
  // A ref, because a second submit can arrive before `sending` has rendered.
  // It also lets a mode switch discard the answer to the form that was left.
  const requestRef = useRef(null);

  const isSignUp = mode === 'signup';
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

    setFailure(null);

    if (!errors.validateAll()) {
      return;
    }

    const request = Symbol('auth');
    requestRef.current = request;
    setSending(true);

    let needsConfirmation = false;
    let problem = null;

    try {
      if (isSignUp) {
        ({ needsConfirmation } = await signUp({
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          companyName: companyName.trim(),
          locale,
        }));
      } else {
        await signIn({ email: email.trim(), password });
      }
      // A successful sign-in needs nothing more: the router opens the app.
    } catch (error) {
      problem = error.key ?? 'generic';
    }

    if (requestRef.current === request) {
      requestRef.current = null;
      setSending(false);
      setFailure(problem);

      if (needsConfirmation) {
        setConfirmEmail(email.trim());
      }
    }
  }

  function handleGoogle() {
    setFailure('generic');
  }

  // The email carries over between modes; the password and messages do not.
  const previousMode = useRef(mode);
  useEffect(() => {
    if (previousMode.current === mode) {
      return;
    }

    previousMode.current = mode;
    setPassword('');
    setFailure(null);
    setConfirmEmail(null);
    resetErrors();
    requestRef.current = null;
    setSending(false);
  }, [mode, resetErrors]);

  if (confirmEmail) {
    return (
      <AuthLayout>
        <h1 className="text-2xl font-semibold leading-8 tracking-tight text-ink">
          {t.auth.confirm.title}
        </h1>
        <p role="status" className="mt-2 text-sm leading-6 text-muted">
          {t.auth.confirm.body}
        </p>
        <p className="mt-1 break-all text-start text-sm font-semibold text-ink">
          <bdi dir="ltr">{confirmEmail}</bdi>
        </p>
        <a href="#/signin" className={`${SUBMIT_BUTTON} mt-4`}>
          {t.auth.reset.back}
        </a>
      </AuthLayout>
    );
  }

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
                footer={
                  isSignUp ? (
                    <PasswordStrength password={password} />
                  ) : (
                    <a
                      href="#/reset-password"
                      className={`mt-1 inline-block text-[13px] leading-5 ${AUTH_LINK}`}
                    >
                      {t.auth.forgotPassword}
                    </a>
                  )
                }
              >
            <PasswordInput
              // Remounting on a mode switch hides a revealed password again.
              key={mode}
              {...errors.fieldProps('password')}
              name="password"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
        </div>

        {isSignUp ? (
          <label
            htmlFor={`${idPrefix}-terms`}
            className="mt-2 flex cursor-pointer items-start gap-2.5 text-start text-[13px] leading-5 text-muted"
          >
            <Checkbox
              {...errors.fieldProps('terms')}
              name="terms"
              checked={termsAccepted}
              onChange={(event) => setTermsAccepted(event.target.checked)}
            />
            <TermsText />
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

        <FormAlert>{failure ? t.auth.errors[failure] : null}</FormAlert>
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
    </AuthLayout>
  );
}
