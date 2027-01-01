// Pure test-chat engine. It walks the current draft graph and stops whenever
// the customer has to choose a reply (message buttons or condition branches).

import { buttonHandleId, formatTemplate, HANDLE_IDS } from './model.js';

const MAX_STEPS = 40;

const DEFAULT_FALLBACKS = Object.freeze({
  triggerText: '',
  conditionText: '',
  messageText: '',
  buttonText: '',
});

function createEmptyRun() {
  return {
    status: 'ready',
    messages: [],
    choices: [],
    pendingNodeId: null,
    visitedNodeIds: [],
    fallbacks: DEFAULT_FALLBACKS,
    nextId: 1,
    steps: 0,
  };
}

function addMessage(run, message) {
  const id = `m${run.nextId}`;
  run.nextId += 1;
  run.messages.push({ id, ...message });
}

function endRun(run, event) {
  addMessage(run, { role: 'event', event });
  run.status = 'ended';
  run.choices = [];
  run.pendingNodeId = null;
  return run;
}

function followEdge(graph, run, sourceId, handle) {
  const edge = graph.edges.find(
    (item) => item.source === sourceId && (item.sourceHandle ?? HANDLE_IDS.OUT) === handle,
  );

  if (!edge) {
    return endRun(run, 'ended');
  }

  const target = graph.nodes.find((node) => node.id === edge.target);

  if (!target) {
    return endRun(run, 'ended');
  }

  if (run.visitedNodeIds.includes(target.id) || run.steps >= MAX_STEPS) {
    return endRun(run, 'loop');
  }

  run.visitedNodeIds.push(target.id);
  run.steps += 1;
  return enterNode(graph, run, target);
}

function enterNode(graph, run, node) {
  const data = node.data ?? {};

  if (node.type === 'message') {
    const text = String(data.text ?? '').trim();
    const buttons = Array.isArray(data.buttons) ? data.buttons : [];

    addMessage(run, { role: 'bot', text: text || graph.fallbacks.messageText });

    if (buttons.length > 0) {
      run.status = 'awaiting';
      run.pendingNodeId = node.id;
      run.choices = buttons.map((button, index) => ({
        id: buttonHandleId(index),
        label:
          String(button ?? '').trim() ||
          formatTemplate(graph.fallbacks.buttonText, { number: index + 1 }),
        handle: buttonHandleId(index),
      }));
      return run;
    }

    return followEdge(graph, run, node.id, HANDLE_IDS.OUT);
  }

  if (node.type === 'condition') {
    const question = String(data.question ?? '').trim();
    addMessage(run, { role: 'bot', text: question || graph.fallbacks.conditionText });
    run.status = 'awaiting';
    run.pendingNodeId = node.id;
    run.choices = [
      { id: 'yes', labelKey: 'yes', handle: HANDLE_IDS.YES },
      { id: 'no', labelKey: 'no', handle: HANDLE_IDS.NO },
    ];
    return run;
  }

  if (node.type === 'handover') {
    addMessage(run, {
      role: 'event',
      event: 'handover',
      note: String(data.note ?? '').trim(),
    });
    run.status = 'ended';
    run.choices = [];
    run.pendingNodeId = null;
    return run;
  }

  return endRun(run, 'ended');
}

export function createPreviewRun(graph, fallbacks = {}) {
  const resolvedFallbacks = { ...DEFAULT_FALLBACKS, ...fallbacks };
  const safeGraph = {
    nodes: Array.isArray(graph?.nodes) ? graph.nodes : [],
    edges: Array.isArray(graph?.edges) ? graph.edges : [],
    fallbacks: resolvedFallbacks,
  };
  const run = { ...createEmptyRun(), fallbacks: resolvedFallbacks };
  const trigger = safeGraph.nodes.find((node) => node.type === 'trigger');

  if (!trigger) {
    return { ...run, status: 'no-trigger' };
  }

  const startText = String(trigger.data?.keyword ?? '').trim() || safeGraph.fallbacks.triggerText;
  run.visitedNodeIds = [trigger.id];

  if (startText) {
    addMessage(run, { role: 'customer', text: startText });
  }

  return followEdge(safeGraph, run, trigger.id, HANDLE_IDS.OUT);
}

export function choosePreviewOption(graph, run, choiceId, choiceLabel) {
  if (!run || run.status !== 'awaiting' || !run.pendingNodeId) {
    return run;
  }

  const choice = run.choices.find((item) => item.id === choiceId);

  if (!choice) {
    return run;
  }

  const safeGraph = {
    nodes: Array.isArray(graph?.nodes) ? graph.nodes : [],
    edges: Array.isArray(graph?.edges) ? graph.edges : [],
    fallbacks: { ...DEFAULT_FALLBACKS, ...(run.fallbacks ?? {}) },
  };
  const next = {
    ...run,
    messages: [...run.messages],
    choices: [],
    visitedNodeIds: [...run.visitedNodeIds],
    status: 'ready',
  };
  const sourceId = run.pendingNodeId;
  const label = choiceLabel ?? choice.label ?? '';

  next.pendingNodeId = null;
  next.messages.push({ id: `m${next.nextId}`, role: 'customer', text: label });
  next.nextId += 1;

  return followEdge(safeGraph, next, sourceId, choice.handle);
}
