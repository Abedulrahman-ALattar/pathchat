import { createMockFlow } from './mockData.js';
import { normalizeGraph } from './model.js';

const DELAYS = Object.freeze({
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
export function createFlowAdapter({ locale = 'en', now = Date.now } = {}) {
  let store = createMockFlow(locale, now());

  function snapshot() {
    return cloneFlow(store);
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
    getFlow: snapshot,
    saveDraft,
    publish,
  };
}
