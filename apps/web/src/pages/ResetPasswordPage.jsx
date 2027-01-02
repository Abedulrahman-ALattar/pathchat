import { useId, useRef, useState } from 'react';
import { createAuthAdapter, readResetPreview } from '../auth/authAdapter.js';
import { useCountdown } from '../auth/useCountdown.js';
import { useFieldErrors } from '../auth/useFieldErrors.js';
import { checkEmail } from '../auth/validation.js';
import AuthLayout, {
  AUTH_LINK,
  Field,
  inputClass,
  Spinner,
  SUBMIT_BUTTON,
} from '../components/auth/AuthLayout.jsx';
import { AlertIcon } from '../components/icons.jsx';
import { useLocale } from '../context/LocaleContext.jsx';

const RESEND_SECONDS = 60;

export default function ResetPasswordPage() {
  const { t } = useLocale();
  const id = useId();
  const [adapter] = useState(() => createAuthAdapter({ mode: readResetPreview() }));
  const [email, setEmail] = useState('');
  // The address the request went to; set once it succeeds.
  const [sentTo, setSentTo] = useState(null);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [secondsLeft, startCountdown] = useCountdown(RESEND_SECONDS);
  // Guards against a second submit arriving before `sending` has rendered.
  const pendingRef = useRef(false);
  const errors = useFieldErrors({ email: checkEmail(email) }, id);
  const copy = t.auth.reset;

  async function send(address) {
    if (pendingRef.current) {
      return;
    }

    pendingRef.current = true;
    setSending(true);
    setFailed(false);

    try {
      await adapter.requestPasswordReset(address);
      setSentTo(address);
      startCountdown();
    } catch {
      setFailed(true);
    } finally {
      pendingRef.current = false;
      setSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (errors.validateAll()) {
      send(email.trim());
    }
  }

  const failure = failed ? (
    <p
      role="alert"
      className="mt-3 flex items-start gap-2 rounded-base border border-error/30 bg-error/10 px-3 py-2 text-[13px] leading-5 text-error"
    >
      <AlertIcon className="mt-0.5 size-4 shrink-0" />
      <span>{copy.failed}</span>
    </p>
  ) : null;

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold leading-8 tracking-tight text-ink">
        {sentTo ? copy.checkTitle : copy.title}
      </h1>

      {sentTo ? (
        <>
          {/* Worded so it never says whether the account exists. */}
          <p role="status" className="mt-2 text-sm leading-6 text-muted">
            {copy.sent}
          </p>
          <p className="mt-1 break-all text-start text-sm font-semibold text-ink">
            <bdi dir="ltr">{sentTo}</bdi>
          </p>
          {import.meta.env.DEV ? (
            <p className="mt-2 text-[13px] leading-5 text-muted">{copy.notWired}</p>
          ) : null}
          {failure}
          <button
            type="button"
            onClick={() => send(sentTo)}
            disabled={sending || secondsLeft > 0}
            aria-busy={sending || undefined}
            className={`${SUBMIT_BUTTON} mt-4 tabular-nums`}
          >
            {sending ? <Spinner /> : null}
            {sending
              ? copy.sending
              : secondsLeft > 0
                ? copy.resendIn.replace('{seconds}', secondsLeft)
                : copy.resend}
          </button>
        </>
      ) : (
        <>
          <p className="mt-1 text-sm leading-5 text-muted">{copy.subtitle}</p>
          {/* noValidate so the messages follow the app language, not the browser's. */}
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
            {failure}
            <button
              type="submit"
              disabled={sending}
              aria-busy={sending || undefined}
              // Extra room so the input's focus ring does not crowd the button.
              className={`${SUBMIT_BUTTON} mt-4`}
            >
              {sending ? <Spinner /> : null}
              {sending ? copy.sending : copy.submit}
            </button>
          </form>
        </>
      )}

      <p className="mt-3 text-center text-[13px] leading-5">
        <a href="#/signin" className={AUTH_LINK}>
          {copy.back}
        </a>
      </p>
    </AuthLayout>
  );
}
