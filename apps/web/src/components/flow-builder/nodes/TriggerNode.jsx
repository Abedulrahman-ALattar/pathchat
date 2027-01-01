import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { useLocale } from '../../../context/LocaleContext.jsx';
import { formatTemplate, HANDLE_IDS } from '../../../flow-builder/model.js';
import { TriggerIcon } from '../flowIcons.jsx';
import NodeShell from './NodeShell.jsx';

function TriggerNode({ data, selected }) {
  const { t } = useLocale();
  const keyword = String(data?.keyword ?? '').trim();

  return (
    <>
      <NodeShell
        nodeType="trigger"
        selected={selected}
        icon={TriggerIcon}
        title={t.flow.nodeTypes.trigger}
      >
        {keyword ? (
          <p className="break-words text-ink">
            {formatTemplate(t.flow.nodes.keywordSummary, { value: keyword })}
          </p>
        ) : (
          <p>{t.flow.nodes.keywordEmpty}</p>
        )}
      </NodeShell>
      <Handle type="source" position={Position.Right} id={HANDLE_IDS.OUT} />
    </>
  );
}

export default memo(TriggerNode);
