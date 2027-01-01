import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { useLocale } from '../../../context/LocaleContext.jsx';
import { HANDLE_IDS, MAX_REPLY_BUTTONS } from '../../../flow-builder/model.js';
import { MessageIcon } from '../../icons.jsx';
import NodeShell from './NodeShell.jsx';

function MessageNode({ data, selected }) {
  const { t } = useLocale();
  const text = String(data?.text ?? '').trim();
  const buttons = (Array.isArray(data?.buttons) ? data.buttons : [])
    .map((button) => String(button ?? '').trim())
    .filter(Boolean)
    .slice(0, MAX_REPLY_BUTTONS);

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
          <div className="mt-2 flex flex-wrap gap-1.5">
            {buttons.map((label, index) => (
              <span
                key={`${index}-${label}`}
                className="max-w-full truncate rounded-md border border-line bg-elevated px-2 py-0.5 text-[11px] font-medium leading-5 text-ink"
              >
                {label}
              </span>
            ))}
          </div>
        ) : null}
      </NodeShell>
      <Handle type="target" position={Position.Left} id={HANDLE_IDS.IN} />
      <Handle type="source" position={Position.Right} id={HANDLE_IDS.OUT} />
    </>
  );
}

export default memo(MessageNode);
