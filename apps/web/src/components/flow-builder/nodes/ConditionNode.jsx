import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { useLocale } from '../../../context/LocaleContext.jsx';
import { HANDLE_IDS } from '../../../flow-builder/model.js';
import { ConditionIcon } from '../flowIcons.jsx';
import NodeShell from './NodeShell.jsx';

function ConditionNode({ data, selected }) {
  const { t } = useLocale();
  const question = String(data?.question ?? '').trim();

  return (
    <>
      <NodeShell
        nodeType="condition"
        selected={selected}
        icon={ConditionIcon}
        title={t.flow.nodeTypes.condition}
        footer={
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-agent" />
              {t.flow.branches.yes}
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-agent" />
              {t.flow.branches.no}
            </span>
          </div>
        }
      >
        {question ? (
          <p className="line-clamp-2 break-words text-ink">{question}</p>
        ) : (
          <p>{t.flow.nodes.conditionEmpty}</p>
        )}
      </NodeShell>
      <Handle type="target" position={Position.Left} id={HANDLE_IDS.IN} />
      <Handle
        type="source"
        position={Position.Right}
        id={HANDLE_IDS.YES}
        style={{ top: 'auto', bottom: 30, transform: 'translate(50%, 0)' }}
      />
      <Handle
        type="source"
        position={Position.Right}
        id={HANDLE_IDS.NO}
        style={{ top: 'auto', bottom: 10, transform: 'translate(50%, 0)' }}
      />
    </>
  );
}

export default memo(ConditionNode);
