import { useEffect, useMemo, useRef, useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { useLocale } from '../context/LocaleContext.jsx';
import { useFlowBuilder } from '../flow-builder/useFlowBuilder.js';
import { validateFlow } from '../flow-builder/validation.js';
import FlowToolbar from '../flow-builder/FlowToolbar.jsx';
import FlowCanvas from '../flow-builder/FlowCanvas.jsx';
import { FlowErrorState, FlowSkeleton } from '../flow-builder/FlowStates.jsx';
import NodeInspector from '../flow-builder/NodeInspector.jsx';
import TestChatModal from '../flow-builder/TestChatModal.jsx';
import ValidationPanel from '../flow-builder/ValidationPanel.jsx';

function FlowWorkspace() {
  const { t } = useLocale();
  const flow = useFlowBuilder();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [validationOpen, setValidationOpen] = useState(false);
  const [focusRequest, setFocusRequest] = useState(null);
  const focusCounterRef = useRef(0);

  const issues = useMemo(() => validateFlow(flow.nodes, flow.edges), [flow.nodes, flow.edges]);
  const selectedNode = useMemo(
    () => flow.nodes.find((node) => node.selected) ?? null,
    [flow.nodes],
  );
  const graph = useMemo(() => ({ nodes: flow.nodes, edges: flow.edges }), [flow.nodes, flow.edges]);

  useEffect(() => {
    if (issues.length === 0) {
      setValidationOpen(false);
    }
  }, [issues.length]);

  async function handleSaveDraft() {
    await flow.saveDraft();
  }

  async function handlePublish() {
    if (issues.length > 0) {
      setValidationOpen(true);
      return;
    }

    await flow.publishFlow();
  }

  function handleFocusNode(nodeId) {
    flow.selectNode(nodeId);
    focusCounterRef.current += 1;
    setFocusRequest({ nodeId, token: focusCounterRef.current });
  }

  const showValidation = validationOpen && issues.length > 0;
  // Nodes are outlined while the issue list is open.
  const invalidNodeIds = useMemo(
    () => new Set(showValidation ? issues.map((issue) => issue.nodeId).filter(Boolean) : []),
    [issues, showValidation],
  );

  // The canvas mounts only with data, so its initial fitView sees every node.
  if (flow.status === 'loading') {
    return <FlowSkeleton />;
  }

  if (flow.status === 'error') {
    return <FlowErrorState onRetry={flow.retry} />;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-canvas">
      <FlowToolbar
        name={flow.name}
        published={flow.published}
        dirty={flow.dirty}
        busy={flow.busy}
        feedback={flow.feedback}
        issueCount={issues.length}
        validationOpen={showValidation}
        onTestChat={() => setPreviewOpen(true)}
        onSaveDraft={handleSaveDraft}
        onPublish={handlePublish}
        onToggleValidation={() => setValidationOpen((open) => !open)}
        onDismissFeedback={flow.dismissFeedback}
      />

      {showValidation ? (
        <ValidationPanel
          issues={issues}
          nodes={flow.nodes}
          onFocusNode={handleFocusNode}
          onClose={() => setValidationOpen(false)}
        />
      ) : null}

      <div className="relative flex min-h-0 flex-1">
        <FlowCanvas
          nodes={flow.nodes}
          edges={flow.edges}
          onNodesChange={flow.onNodesChange}
          onEdgesChange={flow.onEdgesChange}
          onConnect={flow.connect}
          onAddNode={flow.addNode}
          focusRequest={focusRequest}
          invalidNodeIds={invalidNodeIds}
          sidePanelOpen={Boolean(selectedNode)}
        />

        {selectedNode ? (
          <div
            data-flow-drawer
            className="absolute inset-x-0 bottom-0 z-30 flex h-3/5 border-t border-line shadow-2xl sm:inset-x-auto sm:inset-y-0 sm:end-0 sm:h-auto sm:w-[320px] sm:border-t-0"
          >
            <NodeInspector
              node={selectedNode}
              onChange={flow.updateNodeData}
              onRemoveButton={flow.removeReplyButton}
              onDelete={flow.deleteNode}
              onClose={() => flow.selectNode(null)}
            />
          </div>
        ) : null}
      </div>

      {previewOpen ? (
        <TestChatModal graph={graph} onClose={() => setPreviewOpen(false)} />
      ) : null}
    </div>
  );
}

export default function FlowPage() {
  return (
    <ReactFlowProvider>
      <FlowWorkspace />
    </ReactFlowProvider>
  );
}
