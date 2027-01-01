import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { useLocale } from '../../../context/LocaleContext.jsx';
import { HANDLE_IDS } from '../../../flow-builder/model.js';
import { AgentsIcon } from '../../icons.jsx';
import NodeShell from './NodeShell.jsx';

function HandoverNode({ data, selected }) {
  const { t } = useLocale();
  const note = String(data?.note ?? '').trim();

  return (
    <>
      <NodeShell
        nodeType="handover"
        selected={selected}
        icon={AgentsIcon}
        title={t.flow.nodeTypes.handover}
      >
        {note ? (
          <p className="line-clamp-2 break-words text-ink">{note}</p>
        ) : (
          <p>{t.flow.nodes.handoverEmpty}</p>
        )}
      </NodeShell>
      <Handle type="target" position={Position.Left} id={HANDLE_IDS.IN} />
    </>
  );
}

export default memo(HandoverNode);
