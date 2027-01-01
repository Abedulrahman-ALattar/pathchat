// Flow graph primitives shared by the canvas, validation, preview, and adapter.

export const FLOW_NODE_TYPES = ['trigger', 'message', 'condition', 'handover'];

export const MAX_REPLY_BUTTONS = 3;

export const HANDLE_IDS = Object.freeze({
  IN: 'in',
  OUT: 'out',
  YES: 'yes',
  NO: 'no',
});

// A message with reply buttons has one output per button instead of `out`.
export function buttonHandleId(index) {
  return `button-${index}`;
}

// Structural rules per node type: whether it accepts an incoming edge and which
// outgoing handles it exposes. Handles are rendered by the node components.
export const NODE_RULES = Object.freeze({
  trigger: Object.freeze({ hasTarget: false, sourceHandles: Object.freeze([HANDLE_IDS.OUT]) }),
  message: Object.freeze({ hasTarget: true, sourceHandles: Object.freeze([HANDLE_IDS.OUT]) }),
  condition: Object.freeze({
    hasTarget: true,
    sourceHandles: Object.freeze([HANDLE_IDS.YES, HANDLE_IDS.NO]),
  }),
  handover: Object.freeze({ hasTarget: true, sourceHandles: Object.freeze([]) }),
});

export function isFlowNodeType(type) {
  return FLOW_NODE_TYPES.includes(type);
}

export function getNodeRules(type) {
  return NODE_RULES[type] ?? null;
}

export function getSourceHandles(node) {
  if (node?.type === 'message' && node.data?.buttons?.length > 0) {
    return node.data.buttons.map((_, index) => buttonHandleId(index));
  }

  return getNodeRules(node?.type)?.sourceHandles ?? [];
}

export function createNodeData(type) {
  switch (type) {
    case 'trigger':
      return { keyword: '' };
    case 'message':
      return { text: '', buttons: [] };
    case 'condition':
      // Automatic check; the customer is not asked anything.
      return { check: 'businessHours' };
    case 'handover':
      return { note: '' };
    default:
      return {};
  }
}

export function createNodeId(type, existingNodes = []) {
  const used = new Set(existingNodes.map((node) => node.id));
  let index = 1;

  while (used.has(`${type}-${index}`)) {
    index += 1;
  }

  return `${type}-${index}`;
}

export function createNode(type, existingNodes = [], position = { x: 0, y: 0 }) {
  return {
    id: createNodeId(type, existingNodes),
    type,
    position: { x: position.x, y: position.y },
    data: createNodeData(type),
  };
}

export function resolveSourceHandle(node, handleId) {
  const handles = getSourceHandles(node);

  if (handleId == null) {
    return handles.length === 1 ? handles[0] : null;
  }

  return handles.includes(handleId) ? handleId : null;
}

function edgeId(source, sourceHandle, target) {
  return `e-${source}-${sourceHandle}-${target}`;
}

function withSourceHandle(edge, sourceHandle) {
  return { ...edge, sourceHandle, id: edgeId(edge.source, sourceHandle, edge.target) };
}

// When a message gets its first button, its single link moves to that button.
export function moveOutEdgeToFirstButton(edges, nodeId) {
  return edges.map((edge) =>
    edge.source === nodeId && edge.sourceHandle === HANDLE_IDS.OUT
      ? withSourceHandle(edge, buttonHandleId(0))
      : edge,
  );
}

// Drops the removed button's link and shifts the later buttons' links up.
export function removeButtonEdges(edges, nodeId, removedIndex) {
  return edges.flatMap((edge) => {
    const match = edge.source === nodeId && /^button-(\d+)$/.exec(edge.sourceHandle);

    if (!match || Number(match[1]) < removedIndex) {
      return [edge];
    }

    const index = Number(match[1]);
    return index === removedIndex ? [] : [withSourceHandle(edge, buttonHandleId(index - 1))];
  });
}

// Validates a React Flow connection against the current nodes and returns the
// normalized source and target handle ids, or null when the link is not allowed.
export function normalizeConnection(connection, nodes = []) {
  if (!connection?.source || !connection?.target || connection.source === connection.target) {
    return null;
  }

  const sourceNode = nodes.find((node) => node.id === connection.source);
  const targetNode = nodes.find((node) => node.id === connection.target);

  if (!sourceNode || !targetNode) {
    return null;
  }

  const targetRules = getNodeRules(targetNode.type);

  if (!targetRules?.hasTarget) {
    return null;
  }

  if (connection.targetHandle != null && connection.targetHandle !== HANDLE_IDS.IN) {
    return null;
  }

  const sourceHandle = resolveSourceHandle(sourceNode, connection.sourceHandle);

  if (!sourceHandle) {
    return null;
  }

  return {
    source: sourceNode.id,
    sourceHandle,
    target: targetNode.id,
    targetHandle: HANDLE_IDS.IN,
  };
}

export function canConnect(connection, nodes = []) {
  return normalizeConnection(connection, nodes) !== null;
}

export function createEdge(connection, nodes = []) {
  const normalized = normalizeConnection(connection, nodes);

  if (!normalized) {
    return null;
  }

  return {
    id: edgeId(normalized.source, normalized.sourceHandle, normalized.target),
    ...normalized,
  };
}

// Keeps only well-formed nodes and edges that point at existing nodes with
// valid handles, so saved and loaded drafts always match the schema.
export function normalizeGraph(graph) {
  const rawNodes = Array.isArray(graph?.nodes) ? graph.nodes : [];
  const rawEdges = Array.isArray(graph?.edges) ? graph.edges : [];
  const nodes = [];
  const seenIds = new Set();

  for (const node of rawNodes) {
    if (
      !node ||
      typeof node.id !== 'string' ||
      seenIds.has(node.id) ||
      !isFlowNodeType(node.type) ||
      !Number.isFinite(node.position?.x) ||
      !Number.isFinite(node.position?.y)
    ) {
      continue;
    }

    seenIds.add(node.id);
    const data = { ...createNodeData(node.type), ...(node.data ?? {}) };

    if (node.type === 'message') {
      data.buttons = Array.isArray(data.buttons)
        ? data.buttons.map((button) => String(button ?? '')).slice(0, MAX_REPLY_BUTTONS)
        : [];
    }

    // Older drafts stored a customer question on conditions.
    if (node.type === 'condition') {
      delete data.question;
    }

    nodes.push({
      id: node.id,
      type: node.type,
      position: { x: node.position.x, y: node.position.y },
      data,
    });
  }

  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const edges = [];
  const seenEdgeIds = new Set();

  for (const edge of rawEdges) {
    if (!edge || typeof edge.source !== 'string' || typeof edge.target !== 'string') {
      continue;
    }

    const normalized = normalizeConnection(
      {
        source: edge.source,
        target: edge.target,
        sourceHandle: edge.sourceHandle ?? null,
        targetHandle: edge.targetHandle ?? null,
      },
      nodes,
    );

    if (!normalized || !nodeById.has(normalized.target)) {
      continue;
    }

    const id = edgeId(normalized.source, normalized.sourceHandle, normalized.target);

    if (seenEdgeIds.has(id)) {
      continue;
    }

    seenEdgeIds.add(id);
    edges.push({ id, ...normalized });
  }

  return { nodes, edges };
}

export function formatTemplate(template, values = {}) {
  return String(template ?? '').replace(/\{(\w+)\}/g, (match, key) =>
    key in values ? String(values[key]) : match,
  );
}
