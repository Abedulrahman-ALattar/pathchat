import { createMockFlow } from './mockData.js';
import { normalizeGraph } from './model.js';

export const FLOW_PREVIEW_MODES = ['ready', 'loading', 'error'];

export function readFlowPreview(hash = window.location.hash) {
  const queryIndex = hash.indexOf('?');

  if (queryIndex === -1) {
    return 'ready';
  }

  const mode = new URLSearchParams(hash.slice(queryIndex + 1)).get('flow');
  return FLOW_PREVIEW_MODES.includes(mode) ? mode : 'ready';
}

const DELAYS = Object.freeze({
  fetchError: 100,
  fetchRetry: 280,
  saveDraft: 550,
  publish: 700,
});

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function cloneGraph(graph) {
  const normalized = normalizeGraph(graph);

  return {
    nodes: normalized.nodes.map((node) => ({
      ...node,
      position: { ...node.position },
      data: {
        ...node.data,
        ...(Array.isArray(node.data.buttons) ? { buttons: [...node.data.buttons] } : {}),
      },
    })),
    edges: normalized.edges.map((edge) => ({ ...edge })),
  };
}

function cloneFlow(flow) {
  return {
    ...flow,
    graph: cloneGraph(flow.graph),
  };
}

// Mock adapter mirroring the eventual flows API. The draft and published
// state live in memory only; a real adapter will replace this module.
export function createFlowAdapter({ locale = 'en', now = Date.now, mode = 'ready' } = {}) {
  let store = createMockFlow(locale, now());

  function snapshot() {
    return cloneFlow(store);
  }

  async function fetchFlow({ retry = false } = {}) {
    if (mode === 'loading') {
      return new Promise(() => {});
    }

    if (mode === 'error') {
      await wait(retry ? DELAYS.fetchRetry : DELAYS.fetchError);

      if (!retry) {
        throw new Error('FLOW_PREVIEW_ERROR');
      }
    }

    return snapshot();
  }

  async function saveDraft({ name, graph }) {
    await wait(DELAYS.saveDraft);
    store = {
      ...store,
      name: name ?? store.name,
      graph: cloneGraph(graph),
      updatedAt: new Date(now()).toISOString(),
    };
    return snapshot();
  }

  async function publish({ name, graph }) {
    await wait(DELAYS.publish);
    const timestamp = new Date(now()).toISOString();
    store = {
      ...store,
      name: name ?? store.name,
      graph: cloneGraph(graph),
      published: true,
      publishedAt: timestamp,
      updatedAt: timestamp,
    };
    return snapshot();
  }

  return {
    fetchFlow,
    saveDraft,
    publish,
  };
}
