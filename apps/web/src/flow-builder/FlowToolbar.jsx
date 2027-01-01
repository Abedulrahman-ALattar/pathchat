import { useLocale } from '../context/LocaleContext.jsx';
import { formatTemplate } from './model.js';
import { AlertIcon, CheckIcon, FlowIcon, XIcon } from '../components/icons.jsx';
import { PlayIcon, PublishIcon, SaveIcon } from './flowIcons.jsx';

const SECONDARY_ACTION =
  'inline-flex h-9 items-center justify-center gap-1.5 rounded-base border border-line bg-surface px-3 text-[13px] font-medium text-ink transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-45';
const PRIMARY_ACTION =
  'inline-flex h-9 min-w-20 items-center justify-center gap-1.5 rounded-base bg-gold px-3.5 text-[13px] font-semibold text-gold-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45';

export default function FlowToolbar({
  name,
  published,
  dirty,
  busy,
  feedback,
  issueCount,
  validationOpen,
  onTestChat,
  onSaveDraft,
  onPublish,
  onToggleValidation,
  onDismissFeedback,
}) {
  const { t } = useLocale();
  const saving = busy === 'saving';
  const publishing = busy === 'publishing';
  const locked = Boolean(busy);

  return (
    <div className="shrink-0 border-b border-line bg-surface">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-base border border-gold/25 bg-gold/10 text-gold"
          >
            <FlowIcon className="size-4" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold leading-5 text-ink">{name}</h1>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-px text-[10.5px] font-medium leading-4 ${
                  published
                    ? 'border-online/30 bg-online/10 text-online'
                    : 'border-line bg-elevated text-muted'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${published ? 'bg-online' : 'bg-muted'}`}
                />
                {published
                  ? t.flow.toolbar.published
                  : t.flow.toolbar.draft}
              </span>
              {dirty ? (
                <span className="text-[11px] leading-4 text-waiting">
                  {t.flow.feedback.unsaved}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="ms-auto flex flex-wrap items-center justify-end gap-2">
          {issueCount > 0 ? (
            <button
              type="button"
              onClick={onToggleValidation}
              aria-expanded={validationOpen}
              className={`inline-flex h-9 items-center gap-1.5 rounded-base border px-2.5 text-[12px] font-medium transition-colors ${
                validationOpen
                  ? 'border-waiting/40 bg-waiting/10 text-waiting'
                  : 'border-line bg-surface text-muted hover:border-waiting/40 hover:text-waiting'
              }`}
            >
              <AlertIcon className="size-4 shrink-0" />
              <span>{formatTemplate(t.flow.toolbar.issues, { count: issueCount })}</span>
            </button>
          ) : null}

          <button
            type="button"
            data-test-chat-trigger
            onClick={onTestChat}
            className={SECONDARY_ACTION}
          >
            <PlayIcon className="size-4 shrink-0" />
            <span>{t.flow.toolbar.testChat}</span>
          </button>

          <button
            type="button"
            onClick={onSaveDraft}
            disabled={locked}
            aria-busy={saving || undefined}
            className={SECONDARY_ACTION}
          >
            <SaveIcon className="size-4 shrink-0" />
            <span>{saving ? t.flow.toolbar.saving : t.flow.toolbar.saveDraft}</span>
          </button>

          <button
            type="button"
            onClick={onPublish}
            disabled={locked}
            aria-busy={publishing || undefined}
            className={PRIMARY_ACTION}
          >
            <PublishIcon className="size-4 shrink-0" />
            <span>{publishing ? t.flow.toolbar.publishing : t.flow.toolbar.publish}</span>
          </button>
        </div>
      </header>

      {feedback ? (
        <div
          role="status"
          className={`flex items-center gap-2 border-t px-3 py-1.5 text-[12px] leading-5 sm:px-4 ${
            feedback.tone === 'success'
              ? 'border-online/25 bg-online/10 text-online'
              : 'border-error/25 bg-error/10 text-error'
          }`}
        >
          {feedback.tone === 'success' ? (
            <CheckIcon className="size-4 shrink-0" />
          ) : (
            <AlertIcon className="size-4 shrink-0" />
          )}
          <p className="min-w-0 flex-1">{t.flow.feedback[feedback.key]}</p>
          {onDismissFeedback ? (
            <button
              type="button"
              onClick={onDismissFeedback}
              aria-label={t.flow.validation.dismiss}
              className="inline-flex size-6 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-surface/60"
            >
              <XIcon className="size-3.5" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
