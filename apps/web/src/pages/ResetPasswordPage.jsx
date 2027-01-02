import { useId, useRef, useState } from 'react';
import { createAuthAdapter, readResetPreview } from '../auth/authAdapter.js';
import AuthLayout, { Field, inputClass } from '../components/auth/AuthLayout.jsx';
import { AlertIcon, CheckIcon } from '../components/icons.jsx';
import { useLocale } from '../context/LocaleContext.jsx';

// Deliberately loose: the server has the final say on whether an address works.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LINK = 'font-medium text-gold underline-offset-4 hover:underline';

export default function ResetPasswordPage() {
  const { t } = useLocale();
  const id = useId();
  const emailId = `${id}-email`;
  const errorId = `${id}-email-error`;
  const inputRef = useRef(null);
  const [adapter] = useState(() => createAuthAdapter({ mode: readResetPreview() }));
  const [email, setEmail] = useState('');
  const [invalid, setInvalid] = useState(null);
  const [status, setStatus] = useState('idle');
  const copy = t.auth.reset;
  const sending = status === 'sending';

  async function handleSubmit(event) {
    event.preventDefault();

    if (sending) {
      return;
    }

    const value = email.trim();
    const problem = !value ? 'required' : !EMAIL_PATTERN.test(value) ? 'invalid' : null;
    setInvalid(problem);

    if (problem) {
      setStatus('idle');
      inputRef.current?.focus();
      return;
    }

    setStatus('sending');

    try {
      await adapter.requestPasswordReset(value);
      setStatus('sent');
    } catch {
      setStatus('error');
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
          <Field id={emailId} label={t.auth.email}>
            <input
              ref={inputRef}
              id={emailId}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              dir="ltr"
              autoFocus
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setInvalid(null);
              }}
              placeholder={t.auth.emailPlaceholder}
              aria-invalid={invalid ? true : undefined}
              aria-describedby={invalid ? errorId : undefined}
              className={`${inputClass} ${invalid ? 'border-error/70' : ''}`}
            />
            {invalid ? (
              <p id={errorId} role="alert" className="mt-1 text-xs leading-5 text-error">
                {copy.validation[invalid]}
              </p>
            ) : null}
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
            className="mt-3 flex h-11 w-full items-center justify-center rounded-base bg-gold px-4 text-sm font-semibold text-gold-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {sending ? copy.sending : copy.submit}
          </button>
        </form>
      )}

      <p className="mt-3 text-center text-[13px] leading-5">
        <a href="#/signin" className={LINK}>
          {copy.back}
        </a>
      </p>
    </AuthLayout>
  );
}
