import { useId, useRef, useState } from 'react';
import { createAuthAdapter, readResetPreview } from '../auth/authAdapter.js';
import { useFieldErrors } from '../auth/useFieldErrors.js';
import { checkConfirmation, checkNewPassword } from '../auth/validation.js';
import AuthLayout, {
  AUTH_LINK,
  Field,
  Spinner,
  SUBMIT_BUTTON,
} from '../components/auth/AuthLayout.jsx';
import PasswordInput from '../components/auth/PasswordInput.jsx';
import PasswordStrength from '../components/auth/PasswordStrength.jsx';
import { useLocale } from '../context/LocaleContext.jsx';

// "?expired=1" previews a stale link until Supabase reports it for real.
function isExpiredLink() {
  const query = window.location.hash.split('?')[1] ?? '';
  return new URLSearchParams(query).get('expired') === '1';
}

function NewPasswordForm() {
  const { t } = useLocale();
  const id = useId();
  const [adapter] = useState(() => createAuthAdapter({ mode: readResetPreview() }));
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState(false);
  const pendingRef = useRef(false);
  const errors = useFieldErrors(
    {
      password: checkNewPassword(password),
      confirmation: checkConfirmation(confirmation, password),
    },
    id,
  );
  const copy = t.auth.newPassword;

  async function handleSubmit(event) {
    event.preventDefault();

    if (pendingRef.current) {
      return;
    }

    setNotice(false);

    if (!errors.validateAll()) {
      return;
    }

    pendingRef.current = true;
    setSending(true);

    try {
      await adapter.setNewPassword();
    } catch {
      // The notice below covers a failed save too: nothing is stored yet.
    } finally {
      pendingRef.current = false;
      setSending(false);
      setNotice(true);
    }
  }

  return (
    <>
      <p className="mt-1 text-sm leading-5 text-muted">{copy.subtitle}</p>
      <form className="mt-4 flex flex-col gap-2" onSubmit={handleSubmit} noValidate>
        <Field
          id={`${id}-password`}
          label={copy.password}
          error={errors.errorFor('password')}
          footer={<PasswordStrength password={password} />}
        >
          <PasswordInput
            {...errors.fieldProps('password')}
            name="password"
            autoComplete="new-password"
            autoFocus
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        <Field
          id={`${id}-confirmation`}
          label={copy.confirm}
          error={errors.errorFor('confirmation')}
        >
          <PasswordInput
            {...errors.fieldProps('confirmation')}
            name="confirmation"
            autoComplete="new-password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </Field>

        <button
          type="submit"
          disabled={sending}
          aria-busy={sending || undefined}
          className={SUBMIT_BUTTON}
        >
          {sending ? <Spinner /> : null}
          {sending ? t.auth.working : copy.submit}
        </button>

        {notice ? (
          <p role="status" className="text-start text-[13px] leading-5 text-muted">
            {import.meta.env.DEV ? t.auth.notWired : t.auth.unavailable}
          </p>
        ) : null}
      </form>
    </>
  );
}

export default function NewPasswordPage() {
  const { t } = useLocale();
  const [expired] = useState(isExpiredLink);
  const copy = t.auth.newPassword;

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold leading-8 tracking-tight text-ink">
        {expired ? copy.expiredTitle : copy.title}
      </h1>

      {expired ? (
        <>
          <p className="mt-2 text-sm leading-6 text-muted">{copy.expiredBody}</p>
          <a href="#/reset-password" className={`${SUBMIT_BUTTON} mt-4`}>
            {copy.requestNew}
          </a>
        </>
      ) : (
        <NewPasswordForm />
      )}

      <p className="mt-3 text-center text-[13px] leading-5">
        <a href="#/signin" className={AUTH_LINK}>
          {t.auth.reset.back}
        </a>
      </p>
    </AuthLayout>
  );
}
