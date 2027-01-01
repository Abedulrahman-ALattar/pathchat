import { useId } from 'react';
import { useLocale } from '../context/LocaleContext.jsx';
import { formatTemplate, MAX_REPLY_BUTTONS } from './model.js';
import { AgentsIcon, MessageIcon, XIcon } from '../components/icons.jsx';
import { ConditionIcon, PlusIcon, TrashIcon, TriggerIcon } from './flowIcons.jsx';

const FIELD_CLASS =
  'w-full rounded-base border border-line-input bg-surface px-3 text-sm text-ink placeholder:text-muted transition-colors focus:border-gold';
const TYPE_ICONS = {
  trigger: TriggerIcon,
  message: MessageIcon,
  condition: ConditionIcon,
  handover: AgentsIcon,
};
const TYPE_ACCENTS = {
  trigger: 'border-gold/25 bg-gold/10 text-gold',
  message: 'border-bot/25 bg-bot/10 text-bot',
  condition: 'border-agent/25 bg-agent/10 text-agent',
  handover: 'border-waiting/25 bg-waiting/10 text-waiting',
};

export default function NodeInspector({ node, onChange, onDelete, onClose }) {
  const { t } = useLocale();
  const idPrefix = useId();
  const Icon = TYPE_ICONS[node.type] ?? MessageIcon;
  const accent = TYPE_ACCENTS[node.type] ?? TYPE_ACCENTS.message;
  const data = node.data ?? {};
  const fieldId = (name) => `${idPrefix}-${name}`;

  function update(patch) {
    onChange(node.id, patch);
  }

  return (
    <aside
      aria-label={t.flow.inspector.title}
      className="flex w-full flex-col border-line bg-surface lg:h-full lg:w-[320px] lg:shrink-0 lg:border-s"
    >
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-line px-3.5">
        <span
          aria-hidden="true"
          className={`flex size-7 shrink-0 items-center justify-center rounded-base border ${accent}`}
        >
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10.5px] font-medium uppercase leading-4 tracking-wide text-muted">
            {t.flow.inspector.title}
          </p>
          <p className="truncate text-[13px] font-semibold leading-5 text-ink">
            {t.flow.nodeTypes[node.type]}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.flow.inspector.close}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-base text-muted transition-colors hover:bg-elevated hover:text-ink"
        >
          <XIcon className="size-4" />
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3.5 py-4">
        {node.type === 'trigger' ? (
          <div>
            <label
              htmlFor={fieldId('keyword')}
              className="block text-[12px] font-medium leading-5 text-ink"
            >
              {t.flow.inspector.fields.keyword}
            </label>
            <input
              id={fieldId('keyword')}
              type="text"
              dir="auto"
              value={data.keyword ?? ''}
              onChange={(event) => update({ keyword: event.target.value })}
              placeholder={t.flow.inspector.fields.keywordPlaceholder}
              className={`mt-1.5 h-10 ${FIELD_CLASS}`}
            />
            <p className="mt-1.5 text-[11.5px] leading-5 text-muted">
              {t.flow.inspector.fields.keywordHint}
            </p>
          </div>
        ) : null}

        {node.type === 'message' ? (
          <>
            <div>
              <label
                htmlFor={fieldId('text')}
                className="block text-[12px] font-medium leading-5 text-ink"
              >
                {t.flow.inspector.fields.messageText}
              </label>
              <textarea
                id={fieldId('text')}
                rows={3}
                dir="auto"
                value={data.text ?? ''}
                onChange={(event) => update({ text: event.target.value })}
                placeholder={t.flow.inspector.fields.messageTextPlaceholder}
                className={`mt-1.5 resize-y py-2 ${FIELD_CLASS}`}
              />
            </div>

            <div>
              <p className="text-[12px] font-medium leading-5 text-ink">
                {t.flow.inspector.fields.replyButtons}
              </p>
              <p className="mt-0.5 text-[11.5px] leading-5 text-muted">
                {t.flow.inspector.fields.replyButtonsHint}
              </p>

              <ul className="mt-2 flex flex-col gap-2">
                {(Array.isArray(data.buttons) ? data.buttons : []).map((button, index) => (
                  <li key={index} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      dir="auto"
                      value={button}
                      aria-label={formatTemplate(t.flow.inspector.fields.buttonLabel, {
                        number: index + 1,
                      })}
                      placeholder={t.flow.inspector.fields.buttonPlaceholder}
                      onChange={(event) => {
                        const next = [...data.buttons];
                        next[index] = event.target.value;
                        update({ buttons: next });
                      }}
                      className={`h-9 min-w-0 flex-1 ${FIELD_CLASS}`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        update({ buttons: data.buttons.filter((_, item) => item !== index) })
                      }
                      aria-label={formatTemplate(t.flow.inspector.fields.removeButton, {
                        number: index + 1,
                      })}
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-base border border-line text-muted transition-colors hover:border-error/40 hover:text-error"
                    >
                      <XIcon className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

              {(Array.isArray(data.buttons) ? data.buttons.length : 0) < MAX_REPLY_BUTTONS ? (
                <button
                  type="button"
                  onClick={() => update({ buttons: [...(data.buttons ?? []), ''] })}
                  className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-base border border-dashed border-line px-3 text-[12px] font-medium text-ink transition-colors hover:border-gold hover:text-gold"
                >
                  <PlusIcon className="size-4" />
                  {t.flow.inspector.fields.addButton}
                </button>
              ) : null}
            </div>
          </>
        ) : null}

        {node.type === 'condition' ? (
          <div>
            <label
              htmlFor={fieldId('question')}
              className="block text-[12px] font-medium leading-5 text-ink"
            >
              {t.flow.inspector.fields.conditionQuestion}
            </label>
            <textarea
              id={fieldId('question')}
              rows={3}
              dir="auto"
              value={data.question ?? ''}
              onChange={(event) => update({ question: event.target.value })}
              placeholder={t.flow.inspector.fields.conditionQuestionPlaceholder}
              className={`mt-1.5 resize-y py-2 ${FIELD_CLASS}`}
            />
            <p className="mt-1.5 text-[11.5px] leading-5 text-muted">
              {t.flow.inspector.fields.conditionHint}
            </p>
          </div>
        ) : null}

        {node.type === 'handover' ? (
          <div>
            <label
              htmlFor={fieldId('note')}
              className="block text-[12px] font-medium leading-5 text-ink"
            >
              {t.flow.inspector.fields.handoverNote}
            </label>
            <textarea
              id={fieldId('note')}
              rows={3}
              dir="auto"
              value={data.note ?? ''}
              onChange={(event) => update({ note: event.target.value })}
              placeholder={t.flow.inspector.fields.handoverNotePlaceholder}
              className={`mt-1.5 resize-y py-2 ${FIELD_CLASS}`}
            />
            <p className="mt-1.5 text-[11.5px] leading-5 text-muted">
              {t.flow.inspector.fields.handoverHint}
            </p>
          </div>
        ) : null}
      </div>

      <div className="shrink-0 border-t border-line px-3.5 py-3">
        <button
          type="button"
          onClick={() => onDelete(node.id)}
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-base border border-error/30 px-3 text-[13px] font-medium text-error transition-colors hover:bg-error/10"
        >
          <TrashIcon className="size-4" />
          {t.flow.inspector.deleteNode}
        </button>
      </div>
    </aside>
  );
}
