import { useLocale } from '../context/LocaleContext.jsx';
import { formatTemplate } from './model.js';
import { AlertIcon, XIcon } from '../components/icons.jsx';

function outputName(node, handle, t) {
  if (node.type === 'condition') {
    return t.flow.branches[handle];
  }

  const match = /^button-(\d+)$/.exec(handle);

  if (!match) {
    return t.flow.nodeTypes[node.type];
  }

  const index = Number(match[1]);
  return (
    String(node.data.buttons[index] ?? '').trim() ||
    formatTemplate(t.flow.inspector.fields.buttonLabel, { number: index + 1 })
  );
}

function issueText(issue, node, t) {
  switch (issue.code) {
    case 'unconnectedOutput':
      return formatTemplate(t.flow.validation.unconnectedOutput, {
        output: outputName(node, issue.handle, t),
      });
    case 'missingTrigger':
      return t.flow.validation.missingTrigger;
    case 'multipleTriggers':
      return formatTemplate(t.flow.validation.multipleTriggers, { count: issue.count });
    case 'disconnectedNode':
      return t.flow.validation.disconnectedNode;
    case 'cycle':
      return t.flow.validation.cycle;
    default:
      return '';
  }
}

export default function ValidationPanel({ issues, nodes, onFocusNode, onClose }) {
  const { t } = useLocale();
  const nodeById = new Map(nodes.map((node) => [node.id, node]));

  return (
    <section
      aria-label={t.flow.validation.title}
      className="max-h-36 shrink-0 overflow-y-auto border-b border-line bg-surface px-3 py-2 sm:px-4"
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[12px] font-semibold leading-5 text-error">
            <AlertIcon className="size-4 shrink-0" />
            {t.flow.validation.title}
          </p>
          <ul className="mt-1 flex flex-col gap-1">
            {issues.map((issue, index) => {
              const node = issue.nodeId ? nodeById.get(issue.nodeId) : null;
              const nodeLabel = node ? t.flow.nodeTypes[node.type] : null;

              return (
                <li
                  key={`${issue.code}-${issue.nodeId ?? index}-${issue.handle ?? ''}`}
                  className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] leading-5 text-ink"
                >
                  <span>
                    {issueText(issue, node, t)}
                    {nodeLabel ? (
                      <span className="text-muted"> · {nodeLabel}</span>
                    ) : null}
                  </span>
                  {node ? (
                    <button
                      type="button"
                      onClick={() => onFocusNode(node.id)}
                      className="rounded-md px-1.5 text-[12px] font-medium text-gold underline-offset-2 hover:underline"
                    >
                      {t.flow.validation.focusNode}
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.flow.validation.dismiss}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-elevated hover:text-ink"
        >
          <XIcon className="size-3.5" />
        </button>
      </div>
    </section>
  );
}
