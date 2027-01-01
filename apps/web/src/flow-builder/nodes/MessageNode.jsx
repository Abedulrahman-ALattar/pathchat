import { memo, useEffect } from 'react';
import { Handle, Position, useUpdateNodeInternals } from '@xyflow/react';
import { useLocale } from '../../context/LocaleContext.jsx';
import { buttonHandleId, formatTemplate, HANDLE_IDS } from '../model.js';
import { MessageIcon } from '../../components/icons.jsx';
import NodeShell from './NodeShell.jsx';

function MessageNode({ id, data, selected }) {
  const { t } = useLocale();
  const text = String(data?.text ?? '').trim();
  const buttons = Array.isArray(data?.buttons) ? data.buttons : [];
  const updateNodeInternals = useUpdateNodeInternals();

  // React Flow has to re-measure when outputs are added or removed.
  useEffect(() => {
    updateNodeInternals(id);
  }, [buttons.length, id, updateNodeInternals]);

  return (
    <>
      <NodeShell
        nodeType="message"
        selected={selected}
        icon={MessageIcon}
        title={t.flow.nodeTypes.message}
      >
        {text ? (
          <p className="line-clamp-2 break-words text-ink">{text}</p>
        ) : (
          <p>{t.flow.nodes.messageEmpty}</p>
        )}
        {buttons.length > 0 ? (
          <ul className="mt-2 flex flex-col gap-1.5">
            {buttons.map((button, index) => (
              // The row spans the node so its handle sits on the node edge.
              <li key={index} className="relative -mx-3.5 px-3.5">
                <span className="block truncate rounded-md border border-line bg-elevated px-2 py-0.5 text-[11px] font-medium leading-5 text-ink">
                  {String(button).trim() ||
                    formatTemplate(t.flow.inspector.fields.buttonLabel, { number: index + 1 })}
                </span>
                <Handle type="source" position={Position.Right} id={buttonHandleId(index)} />
              </li>
            ))}
          </ul>
        ) : null}
      </NodeShell>
      <Handle type="target" position={Position.Left} id={HANDLE_IDS.IN} />
      {buttons.length === 0 ? (
        <Handle type="source" position={Position.Right} id={HANDLE_IDS.OUT} />
      ) : null}
    </>
  );
}

export default memo(MessageNode);
