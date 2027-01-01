// Pre-publish checks: one trigger, every node reachable from it, required
// outputs connected, and no cycles.

import { getSourceHandles, HANDLE_IDS } from './model.js';

// A message without reply buttons may end the flow; every other output must
// lead somewhere.
function findUnconnectedOutputs(nodes, edges) {
  const ids = new Set(nodes.map((node) => node.id));
  const connected = new Set(
    edges
      .filter((edge) => ids.has(edge.target))
      .map((edge) => `${edge.source}:${edge.sourceHandle ?? HANDLE_IDS.OUT}`),
  );

  return nodes.flatMap((node) =>
    getSourceHandles(node)
      .filter((handle) => !(node.type === 'message' && handle === HANDLE_IDS.OUT))
      .filter((handle) => !connected.has(`${node.id}:${handle}`))
      .map((handle) => ({ code: 'unconnectedOutput', nodeId: node.id, handle })),
  );
}

function buildAdjacency(nodes, edges) {
  const ids = new Set(nodes.map((node) => node.id));
  const outgoing = new Map(nodes.map((node) => [node.id, []]));

  for (const edge of edges) {
    if (ids.has(edge.source) && ids.has(edge.target)) {
      outgoing.get(edge.source).push(edge.target);
    }
  }

  return outgoing;
}

function collectReachable(startIds, outgoing) {
  const reachable = new Set();
  const queue = [...startIds];

  while (queue.length > 0) {
    const id = queue.shift();

    if (reachable.has(id) || !outgoing.has(id)) {
      continue;
    }

    reachable.add(id);

    for (const next of outgoing.get(id)) {
      if (!reachable.has(next)) {
        queue.push(next);
      }
    }
  }

  return reachable;
}

function findCycleNodeIds(nodes, outgoing) {
  const state = new Map(); // 0 = unvisited, 1 = visiting, 2 = done
  const stack = [];
  const inCycle = new Set();

  function visit(id) {
    state.set(id, 1);
    stack.push(id);

    for (const next of outgoing.get(id) ?? []) {
      const nextState = state.get(next) ?? 0;

      if (nextState === 0) {
        visit(next);
      } else if (nextState === 1) {
        const start = stack.indexOf(next);

        for (let index = start; index < stack.length; index += 1) {
          inCycle.add(stack[index]);
        }
      }
    }

    stack.pop();
    state.set(id, 2);
  }

  for (const node of nodes) {
    if ((state.get(node.id) ?? 0) === 0) {
      visit(node.id);
    }
  }

  return inCycle;
}

export function validateFlow(nodes = [], edges = []) {
  const issues = [];
  const triggers = nodes.filter((node) => node.type === 'trigger');

  if (triggers.length === 0) {
    issues.push({ code: 'missingTrigger' });
  } else if (triggers.length > 1) {
    issues.push({
      code: 'multipleTriggers',
      count: triggers.length,
      nodeId: triggers[1].id,
    });
  }

  const outgoing = buildAdjacency(nodes, edges);

  if (triggers.length > 0) {
    const reachable = collectReachable(
      triggers.map((node) => node.id),
      outgoing,
    );

    for (const node of nodes) {
      if (!reachable.has(node.id)) {
        issues.push({ code: 'disconnectedNode', nodeId: node.id });
      }
    }
  }

  issues.push(...findUnconnectedOutputs(nodes, edges));

  const cycleNodeIds = findCycleNodeIds(nodes, outgoing);

  if (cycleNodeIds.size > 0) {
    const nodeIds = nodes.map((node) => node.id).filter((id) => cycleNodeIds.has(id));
    issues.push({ code: 'cycle', nodeId: nodeIds[0] ?? null, nodeIds });
  }

  return issues;
}
