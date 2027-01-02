import { useId, useRef, useState } from 'react';
import { createAuthAdapter, readResetPreview } from '../auth/authAdapter.js';
import { useFieldErrors } from '../auth/useFieldErrors.js';
import { checkEmail } from '../auth/validation.js';
import AuthLayout, {
  AUTH_LINK,
  Field,
  inputClass,
  Spinner,
  SUBMIT_BUTTON,
} from '../components/auth/AuthLayout.jsx';
import { AlertIcon, CheckIcon } from '../components/icons.jsx';
import { useLocale } from '../context/LocaleContext.jsx';

export default function ResetPasswordPage() {
  const { t } = useLocale();
  const id = useId();
  const [adapter] = useState(() => createAuthAdapter({ mode: readResetPreview() }));
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const copy = t.auth.reset;
  const sending = status === 'sending';
  // Guards against a second submit arriving before `sending` has rendered.
  const pendingRef = useRef(false);
  const errors = useFieldErrors({ email: checkEmail(email) }, id);

  async function handleSubmit(event) {
    event.preventDefault();

    if (pendingRef.current) {
      return;
    }

    if (!errors.validateAll()) {
      setStatus('idle');
      return;
    }

    pendingRef.current = true;
    setStatus('sending');

    try {
      await adapter.requestPasswordReset(email.trim());
      setStatus('sent');
    } catch {
      setStatus('error');
    } finally {
      pendingRef.current = false;
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold leading-8 tracking-tight text-ink">{copy.title}</h1>
      <p className="mt-1 text-sm leading-5 text-muted">{copy.subtitle}</p>

      {status === 'sent' ? (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-base border border-online/30 bg-online/10 px-3.5 py-3"
        >
          <CheckIcon className="mt-0.5 size-4 shrink-0 text-online" />
          <div className="min-w-0 text-sm leading-6">
            <p className="text-ink">{copy.sent}</p>
            {import.meta.env.DEV ? (
              <p className="mt-1 text-[13px] text-muted">{copy.notWired}</p>
            ) : null}
          </div>
        </div>
      ) : (
        // noValidate so the messages follow the app language, not the browser's.
        <form className="mt-4" onSubmit={handleSubmit} noValidate>
          <Field id={`${id}-email`} label={t.auth.email} error={errors.errorFor('email')}>
            <input
              {...errors.fieldProps('email')}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              dir="ltr"
              autoFocus
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className={inputClass}
            />
          </Field>

          {status === 'error' ? (
            <p
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-base border border-error/30 bg-error/10 px-3 py-2 text-[13px] leading-5 text-error"
            >
              <AlertIcon className="mt-0.5 size-4 shrink-0" />
              <span>{copy.failed}</span>
            </p>
          ) : null}

          <button
            type="submit"
            disabled={sending}
            aria-busy={sending || undefined}
            className={SUBMIT_BUTTON}
          >
            {sending ? <Spinner /> : null}
            {sending ? copy.sending : copy.submit}
          </button>
        </form>
      )}

      <p className="mt-3 text-center text-[13px] leading-5">
        <a href="#/signin" className={AUTH_LINK}>
          {copy.back}
        </a>
      </p>
    </AuthLayout>
  );
}
