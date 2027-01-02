import { useId, useRef, useState } from 'react';
import { setNewPassword } from '../auth/authAdapter.js';
import { useFieldErrors } from '../auth/useFieldErrors.js';
import { checkConfirmation, checkNewPassword } from '../auth/validation.js';
import AuthLayout, {
  AUTH_LINK,
  Field,
  FormAlert,
  Spinner,
  SUBMIT_BUTTON,
} from '../components/auth/AuthLayout.jsx';
import PasswordInput from '../components/auth/PasswordInput.jsx';
import PasswordStrength from '../components/auth/PasswordStrength.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLocale } from '../context/LocaleContext.jsx';

// Set by auth/redirect.js when the reset link could not be used.
function isExpiredLink() {
  const query = window.location.hash.split('?')[1] ?? '';
  return new URLSearchParams(query).get('expired') === '1';
}

function NewPasswordForm() {
  const { t } = useLocale();
  const id = useId();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [sending, setSending] = useState(false);
  // A key of t.auth.errors.
  const [failure, setFailure] = useState(null);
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

    setFailure(null);

    if (!errors.validateAll()) {
      return;
    }

    pendingRef.current = true;
    setSending(true);

    try {
      await setNewPassword(password);
      window.location.replace('#/app');
    } catch (error) {
      setFailure(error.key ?? 'generic');
    } finally {
      pendingRef.current = false;
      setSending(false);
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

        <FormAlert>{failure ? t.auth.errors[failure] : null}</FormAlert>
      </form>
    </>
  );
}

export default function NewPasswordPage() {
  const { t } = useLocale();
  const { status } = useAuth();
  const [badLink] = useState(isExpiredLink);
  // Without a session there is no account whose password could be changed.
  const expired = badLink || status === 'signedOut';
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
