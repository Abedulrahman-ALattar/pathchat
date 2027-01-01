// Flow graph primitives shared by the canvas, validation, preview, and adapter.

export const FLOW_NODE_TYPES = ['trigger', 'message', 'condition', 'handover'];

export const MAX_REPLY_BUTTONS = 3;

export const HANDLE_IDS = Object.freeze({
  IN: 'in',
  OUT: 'out',
  YES: 'yes',
  NO: 'no',
});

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

export function createNodeData(type) {
  switch (type) {
    case 'trigger':
      return { keyword: '' };
    case 'message':
      return { text: '', buttons: [] };
    case 'condition':
      return { question: '' };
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

export function resolveSourceHandle(type, handleId) {
  const rules = getNodeRules(type);

  if (!rules) {
    return null;
  }

  if (handleId == null) {
    return rules.sourceHandles.length === 1 ? rules.sourceHandles[0] : null;
  }

  return rules.sourceHandles.includes(handleId) ? handleId : null;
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

  const sourceHandle = resolveSourceHandle(sourceNode.type, connection.sourceHandle);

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
    id: `e-${normalized.source}-${normalized.sourceHandle}-${normalized.target}`,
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

    const id = `e-${normalized.source}-${normalized.sourceHandle}-${normalized.target}`;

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
