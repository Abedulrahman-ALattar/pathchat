import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Background,
  ConnectionLineType,
  Controls,
  MarkerType,
  Panel,
  ReactFlow,
  useNodesInitialized,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import '../styles/flow-builder.css';
import { useLocale } from '../context/LocaleContext.jsx';
import { canConnect, HANDLE_IDS } from './model.js';
import NodePalette from './NodePalette.jsx';
import { FLOW_NODE_COMPONENTS } from './nodes/index.js';

const NODE_WIDTH = 236;
// React Flow reads a bare number here as pixels, not a ratio. The margins keep
// nodes clear of the palette (top), the hint (bottom) and the controls (sides).
const FIT_VIEW_OPTIONS = Object.freeze({
  padding: Object.freeze({ top: '64px', bottom: '48px', x: '56px' }),
  maxZoom: 1,
});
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
  sidePanelOpen = false,
  invalidNodeIds,
}) {
  const { t, dir } = useLocale();
  const [hintStart, hintEnd] = t.flow.palette.hint.split('{key}');
  const reactFlow = useReactFlow();
  const canvasRef = useRef(null);
  const selectedNodeId = nodes.find((node) => node.selected)?.id ?? null;
  const nodesInitialized = useNodesInitialized();
  const fittedRef = useRef(false);

  // Fit once, after every node has a size. The built-in `fitView` prop runs on the
  // first measurement, which can be a single node and zooms in on it alone.
  useEffect(() => {
    if (nodesInitialized && !fittedRef.current) {
      fittedRef.current = true;
      reactFlow.fitView(FIT_VIEW_OPTIONS);
    }
  }, [nodesInitialized, reactFlow]);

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

  // The inspector covers part of the canvas (the end side, or the bottom on
  // narrow screens), so pan the selected node into the part that stays visible.
  useEffect(() => {
    if (!sidePanelOpen || !selectedNodeId) {
      return;
    }

    const container = canvasRef.current;
    const drawer = container?.parentElement?.querySelector('[data-flow-drawer]');
    const nodeElement = container?.querySelector(
      `.react-flow__node[data-id="${selectedNodeId}"]`,
    );

    if (!drawer || !nodeElement) {
      return;
    }

    const box = container.getBoundingClientRect();
    const cover = drawer.getBoundingClientRect();
    const node = nodeElement.getBoundingClientRect();
    const overlaps =
      node.right > cover.left &&
      node.left < cover.right &&
      node.bottom > cover.top &&
      node.top < cover.bottom;

    if (!overlaps) {
      return;
    }

    const visible = { left: box.left, right: box.right, top: box.top, bottom: box.bottom };

    if (cover.width >= box.width) {
      visible.bottom = cover.top;
    } else if (dir === 'rtl') {
      visible.left = cover.right;
    } else {
      visible.right = cover.left;
    }

    const { x, y, zoom } = reactFlow.getViewport();
    reactFlow.setViewport(
      {
        x: x + (visible.left + visible.right) / 2 - (node.left + node.right) / 2,
        y: y + (visible.top + visible.bottom) / 2 - (node.top + node.bottom) / 2,
        zoom,
      },
      { duration: 220 },
    );
  }, [dir, reactFlow, selectedNodeId, sidePanelOpen]);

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

  const displayNodes = useMemo(
    () =>
      nodes.map((node) =>
        invalidNodeIds?.has(node.id) ? { ...node, className: 'flow-node--invalid' } : node,
      ),
    [invalidNodeIds, nodes],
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
        nodes={displayNodes}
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
        minZoom={0.35}
        maxZoom={1.6}
        nodesConnectable
        edgesReconnectable={false}
        deleteKeyCode={['Backspace', 'Delete']}
        attributionPosition={dir === 'rtl' ? 'bottom-left' : 'bottom-right'}
      >
        <Background color="var(--border-subtle)" gap={22} size={1} />
        {/* Controls sit on the start side, away from the inspector. */}
        <Controls
          position={dir === 'rtl' ? 'bottom-right' : 'bottom-left'}
          showInteractive={false}
          fitViewOptions={FIT_VIEW_OPTIONS}
        />

        <Panel
          position={dir === 'rtl' ? 'top-right' : 'top-left'}
          className={`max-w-[calc(100%-30px)] ${
            sidePanelOpen ? 'sm:max-w-[calc(100%-350px)]' : ''
          }`}
        >
          <NodePalette onAddNode={handleAddNode} />
        </Panel>

        <Panel position="bottom-center" className={sidePanelOpen ? 'hidden' : 'hidden sm:block'}>
          {/* React Flow forces ltr on the canvas, so restore the locale direction. */}
          <p
            dir={dir}
            className="rounded-full border border-line bg-surface/90 px-3 py-1 text-[11px] leading-4 text-muted backdrop-blur-sm"
          >
            {hintStart}
            <kbd dir="ltr">Delete</kbd>
            {hintEnd}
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
