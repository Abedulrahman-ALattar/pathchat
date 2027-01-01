import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Background,
  ConnectionLineType,
  Controls,
  MarkerType,
  Panel,
  ReactFlow,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import '../styles/flow-builder.css';
import { useLocale } from '../context/LocaleContext.jsx';
import { canConnect, HANDLE_IDS } from './model.js';
import NodePalette from './NodePalette.jsx';
import { FLOW_NODE_COMPONENTS } from './nodes/index.js';

const NODE_WIDTH = 236;
const FIT_VIEW_OPTIONS = Object.freeze({ padding: 0.16, maxZoom: 1 });
const DEFAULT_EDGE_OPTIONS = Object.freeze({
  type: 'smoothstep',
  markerEnd: { type: MarkerType.ArrowClosed },
});
const CONNECTION_LINE_STYLE = Object.freeze({
  stroke: 'var(--accent-gold)',
  strokeWidth: 1.75,
});
const EDGE_LABEL_STYLE = Object.freeze({
  fill: 'var(--text-secondary)',
  fontSize: 11,
  fontWeight: 500,
});
const EDGE_LABEL_BG_STYLE = Object.freeze({
  fill: 'var(--bg-surface)',
  stroke: 'var(--border-subtle)',
  strokeWidth: 1,
});

export default function FlowCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onAddNode,
  focusRequest = null,
}) {
  const { t } = useLocale();
  const reactFlow = useReactFlow();
  const canvasRef = useRef(null);

  // Bring a node into view when the user jumps to it from the validation list.
  useEffect(() => {
    if (!focusRequest?.nodeId) {
      return;
    }

    reactFlow.fitView({
      nodes: [{ id: focusRequest.nodeId }],
      padding: 0.45,
      maxZoom: 1.1,
      duration: 250,
    });
  }, [focusRequest, reactFlow]);

  const isValidConnection = useCallback(
    (connection) => canConnect(connection, nodes),
    [nodes],
  );

  const handleAddNode = useCallback(
    (type) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      let position = { x: 0, y: 0 };

      if (rect) {
        const center = reactFlow.screenToFlowPosition({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        });
        const offset = (nodes.length % 5) * 22 - 44;
        position = {
          x: Math.round(center.x - NODE_WIDTH / 2 + offset),
          y: Math.round(center.y - 56 + offset),
        };
      }

      onAddNode(type, position);
    },
    [nodes.length, onAddNode, reactFlow],
  );

  const displayEdges = useMemo(() => {
    const nodeById = new Map(nodes.map((node) => [node.id, node]));

    return edges.map((edge) => {
      const source = nodeById.get(edge.source);
      const isBranch =
        source?.type === 'condition' &&
        (edge.sourceHandle === HANDLE_IDS.YES || edge.sourceHandle === HANDLE_IDS.NO);

      return {
        ...edge,
        type: 'smoothstep',
        markerEnd: { type: MarkerType.ArrowClosed },
        label: isBranch ? t.flow.branches[edge.sourceHandle] : undefined,
        labelStyle: EDGE_LABEL_STYLE,
        labelBgStyle: EDGE_LABEL_BG_STYLE,
        labelBgPadding: [6, 2],
        labelBgBorderRadius: 4,
        interactionWidth: 18,
      };
    });
  }, [edges, nodes, t]);

  return (
    <div ref={canvasRef} className="flow-canvas relative min-h-0 min-w-0 flex-1 bg-canvas">
      <ReactFlow
        nodes={nodes}
        edges={displayEdges}
        nodeTypes={FLOW_NODE_COMPONENTS}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        isValidConnection={isValidConnection}
        defaultEdgeOptions={DEFAULT_EDGE_OPTIONS}
        defaultMarkerColor="var(--accent-gold)"
        connectionLineType={ConnectionLineType.SmoothStep}
        connectionLineStyle={CONNECTION_LINE_STYLE}
        fitView
        fitViewOptions={FIT_VIEW_OPTIONS}
        minZoom={0.35}
        maxZoom={1.6}
        nodesConnectable
        edgesReconnectable={false}
        deleteKeyCode={['Backspace', 'Delete']}
      >
        <Background color="var(--border-subtle)" gap={22} size={1} />
        <Controls position="bottom-left" showInteractive={false} />

        <Panel position="top-left">
          <NodePalette onAddNode={handleAddNode} />
        </Panel>

        <Panel position="bottom-center" className="hidden sm:block">
          <p className="rounded-full border border-line bg-surface/90 px-3 py-1 text-[11px] leading-4 text-muted backdrop-blur-sm">
            {t.flow.palette.hint}
          </p>
        </Panel>

        {nodes.length === 0 ? (
          <Panel position="top-center" className="pointer-events-none">
            <div className="mt-16 w-64 rounded-base border border-dashed border-line bg-surface/90 px-4 py-5 text-center">
              <p className="text-sm font-medium text-ink">{t.flow.canvas.emptyTitle}</p>
              <p className="mt-1 text-xs leading-5 text-muted">{t.flow.canvas.emptyBody}</p>
            </div>
          </Panel>
        ) : null}
      </ReactFlow>
    </div>
  );
}
