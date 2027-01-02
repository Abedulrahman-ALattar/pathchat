import { useId, useRef, useState } from 'react';
import { checkCredential } from '../../channels/validation.js';
import { CALLBACK_URL_PLACEHOLDER, createVerifyToken } from '../../channels/webhook.js';
import { useLocale } from '../../context/LocaleContext.jsx';
import { ChannelsIcon, TelegramIcon, WhatsAppIcon, XIcon } from '../icons.jsx';
import CopyField from './CopyField.jsx';
import ModalShell from './ModalShell.jsx';
import SetupSteps from './SetupSteps.jsx';

const INPUT_CLASS =
  'h-10 w-full rounded-base border border-line-input bg-surface px-3 text-sm text-ink placeholder:text-muted transition-colors focus:border-gold';
const PRIMARY_ACTION =
  'inline-flex h-10 min-w-24 items-center justify-center gap-2 rounded-base bg-gold px-4 text-sm font-semibold text-gold-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45';
const SECONDARY_ACTION =
  'inline-flex h-10 items-center justify-center rounded-base border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-45';

const CHANNEL_ICONS = {
  whatsapp: WhatsAppIcon,
  telegram: TelegramIcon,
};

const FIELDS_BY_TYPE = {
  whatsapp: ['wabaId', 'phoneNumberId', 'accessToken'],
  telegram: ['botToken'],
};

export default function ConnectChannelModal({ channelType, onClose, onConnect }) {
  const { t } = useLocale();
  const idPrefix = useId();
  const [values, setValues] = useState({
    wabaId: '',
    phoneNumberId: '',
    accessToken: '',
    botToken: '',
  });
  const [attempted, setAttempted] = useState(false);
  const [verifyToken] = useState(createVerifyToken);
  const [formError, setFormError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // A ref, because a second submit can arrive before `submitting` has rendered.
  const pendingRef = useRef(false);

  const fields = FIELDS_BY_TYPE[channelType] ?? [];
  const Icon = CHANNEL_ICONS[channelType] ?? ChannelsIcon;
  const titleId = `${idPrefix}-title`;
  const descriptionId = `${idPrefix}-description`;
  const fieldId = (name) => `${idPrefix}-${name}`;

  const fieldMeta = {
    wabaId: {
      label: t.channels.connect.fields.wabaId,
      placeholder: t.channels.connect.fields.wabaIdPlaceholder,
      hint: t.channels.connect.hints.wabaId,
      type: 'text',
      inputMode: 'numeric',
    },
    phoneNumberId: {
      label: t.channels.connect.fields.phoneNumberId,
      placeholder: t.channels.connect.fields.phoneNumberIdPlaceholder,
      hint: t.channels.connect.hints.phoneNumberId,
      type: 'text',
      inputMode: 'numeric',
    },
    accessToken: {
      label: t.channels.connect.fields.accessToken,
      placeholder: t.channels.connect.fields.accessTokenPlaceholder,
      hint: t.channels.connect.hints.accessToken,
      type: 'password',
      inputMode: undefined,
    },
    botToken: {
      label: t.channels.connect.fields.botToken,
      placeholder: t.channels.connect.fields.botTokenPlaceholder,
      hint: t.channels.connect.hints.botToken,
      type: 'password',
      inputMode: undefined,
    },
  };

  // Derived from the values, so an error clears as soon as the field is fixed.
  const problems = Object.fromEntries(
    fields.map((name) => [name, checkCredential(name, values[name])]),
  );
  const steps = t.channels.connect.steps[channelType];

  function updateValue(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setFormError(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (pendingRef.current) {
      return;
    }

    setAttempted(true);
    const firstInvalid = fields.find((name) => problems[name]);

    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    pendingRef.current = true;
    setSubmitting(true);
    setFormError(false);

    const credentials =
      channelType === 'telegram'
        ? { botToken: values.botToken.trim() }
        : {
            wabaId: values.wabaId.trim(),
            phoneNumberId: values.phoneNumberId.trim(),
            accessToken: values.accessToken.trim(),
            verifyToken,
          };
    const result = await onConnect(channelType, credentials);

    if (result?.ok || result?.channel) {
      return;
    }

    pendingRef.current = false;
    setSubmitting(false);
    setFormError(true);
  }

  function handleClose() {
    if (!submitting) {
      onClose();
    }
  }

  return (
    <ModalShell
      labelledBy={titleId}
      describedBy={descriptionId}
      onClose={handleClose}
      closeDisabled={submitting}
      fallbackFocusSelector={`[data-channel="${channelType}"] button`}
    >
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-4 pb-4 pt-3 sm:px-5 sm:pt-4">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-base border border-line bg-surface text-ink"
          >
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-semibold leading-6 text-ink">
              {t.channels.connect.title[channelType]}
            </h2>
            <p id={descriptionId} className="mt-0.5 text-[13px] leading-5 text-muted">
              {t.channels.connect.description[channelType]}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleClose}
          disabled={submitting}
          aria-label={t.channels.actions.close}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-base text-muted transition-colors hover:bg-surface hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
        >
          <XIcon className="size-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
          {steps ? <SetupSteps steps={steps} /> : null}

          {fields.map((name) => {
            const meta = fieldMeta[name];
            const inputId = fieldId(name);
            const hintId = `${inputId}-hint`;
            const errorId = `${inputId}-error`;
            const hasError = attempted && Boolean(problems[name]);
            const describedBy = hasError ? `${hintId} ${errorId}` : hintId;

            return (
              <div key={name} className="min-w-0">
                <label
                  htmlFor={inputId}
                  className="mb-1 block text-start text-[13px] font-medium leading-5 text-ink"
                >
                  {meta.label}
                </label>
                <input
                  id={inputId}
                  name={name}
                  type={meta.type}
                  inputMode={meta.inputMode}
                  dir="ltr"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={values[name]}
                  onChange={(event) => updateValue(name, event.target.value)}
                  placeholder={meta.placeholder}
                  aria-invalid={hasError || undefined}
                  aria-describedby={describedBy}
                  className={`${INPUT_CLASS} ${hasError ? 'border-error/70' : ''}`.trim()}
                />
                <p id={hintId} className="mt-1 text-xs leading-5 text-muted">
                  {meta.hint}
                </p>
                {hasError ? (
                  <p id={errorId} role="alert" className="mt-0.5 text-xs leading-5 text-error">
                    {t.channels.connect.validation[problems[name]]}
                  </p>
                ) : null}
              </div>
            );
          })}

          {channelType === 'whatsapp' ? (
            <>
              <CopyField
                label={t.channels.connect.fields.callbackUrl}
                value={CALLBACK_URL_PLACEHOLDER}
                badge={t.channels.connect.fields.placeholderBadge}
              />
              <CopyField
                label={t.channels.connect.fields.verifyToken}
                value={verifyToken}
                hint={t.channels.connect.hints.verifyToken}
                secret
              />
            </>
          ) : null}

          <p className="text-xs leading-5 text-muted">{t.channels.connect.hints.privacy}</p>

          {import.meta.env.DEV ? (
            <p className="rounded-base border border-dashed border-gold/40 bg-gold/10 px-3 py-2 text-xs leading-5 text-gold">
              {t.channels.demoNote}
            </p>
          ) : null}

          {formError ? (
            <p role="alert" className="text-[13px] leading-5 text-error">
              {t.channels.feedback.actionFailed}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className={SECONDARY_ACTION}
          >
            {t.channels.actions.cancel}
          </button>
          <button type="submit" disabled={submitting} className={PRIMARY_ACTION}>
            {submitting
              ? t.channels.actions.connecting
              : channelType === 'telegram'
                ? t.channels.actions.connectTelegram
                : t.channels.actions.connectWhatsapp}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
