import { useCallback, useEffect, useRef, useState } from 'react';
import { EdgeChangeset, NodeChangeset } from '@xyflow/react';
import { useLocale } from '../context/LocaleContext.jsx';
import { createFlowAdapter, readFlowPreview } from './flowAdapter.js';
import {
  createEdge,
  createNode,
  isFlowNodeType,
  moveOutEdgeToFirstButton,
  removeButtonEdges,
} from './model.js';

function listChanges(changes) {
  return Array.from(changes ?? []);
}

// React Flow v13 emits Changeset instances that apply themselves; the fallback
// keeps the builder working if a plain array of changes is passed in.
function applyChanges(changes, elements, ChangesetClass) {
  if (typeof changes?.applyTo === 'function') {
    return changes.applyTo(elements);
  }

  return new ChangesetClass(listChanges(changes)).applyTo(elements);
}

export function useFlowBuilder() {
  const { locale } = useLocale();
  const [adapter] = useState(() => createFlowAdapter({ locale, mode: readFlowPreview() }));
  const [status, setStatus] = useState('loading');
  const [record, setRecord] = useState({
    name: '',
    published: false,
    publishedAt: null,
    updatedAt: null,
  });
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const revisionRef = useRef(0);
  const busyRef = useRef(false);

  const load = useCallback(
    async ({ retry = false, isCurrent = () => true } = {}) => {
      setStatus('loading');

      try {
        const { graph, ...loaded } = await adapter.fetchFlow({ retry });

        if (!isCurrent()) {
          return;
        }

        setRecord({
          name: loaded.name,
          published: loaded.published,
          publishedAt: loaded.publishedAt,
          updatedAt: loaded.updatedAt,
        });
        setNodes(graph.nodes);
        setEdges(graph.edges);
        setStatus('ready');
      } catch {
        if (isCurrent()) {
          setStatus('error');
        }
      }
    },
    [adapter],
  );

  useEffect(() => {
    // Ignore the result if the page was left before the flow arrived.
    let active = true;
    load({ isCurrent: () => active });

    return () => {
      active = false;
    };
  }, [load]);

  const retry = useCallback(() => {
    load({ retry: true });
  }, [load]);

  const markEdited = useCallback(() => {
    revisionRef.current += 1;
    setDirty(true);
    setFeedback(null);
  }, []);

  const onNodesChange = useCallback(
    (changes) => {
      const removedIds = new Set();
      let edited = false;

      for (const change of listChanges(changes)) {
        if (change.type === 'remove') {
          removedIds.add(change.id);
          edited = true;
        } else if (change.type === 'position') {
          edited = true;
        }
      }

      setNodes((current) => applyChanges(changes, current, NodeChangeset));

      if (removedIds.size > 0) {
        setEdges((current) =>
          current.filter((edge) => !removedIds.has(edge.source) && !removedIds.has(edge.target)),
        );
      }

      if (edited) {
        markEdited();
      }
    },
    [markEdited],
  );

  const onEdgesChange = useCallback(
    (changes) => {
      const removed = listChanges(changes).some((change) => change.type === 'remove');
      setEdges((current) => applyChanges(changes, current, EdgeChangeset));

      if (removed) {
        markEdited();
      }
    },
    [markEdited],
  );

  const connect = useCallback(
    (connection) => {
      const edge = createEdge(connection, nodes);

      if (!edge) {
        return;
      }

      setEdges((current) => [
        ...current.filter(
          (item) =>
            !(item.source === edge.source && (item.sourceHandle ?? 'out') === edge.sourceHandle),
        ),
        edge,
      ]);
      markEdited();
    },
    [markEdited, nodes],
  );

  const addNode = useCallback(
    (type, position) => {
      if (!isFlowNodeType(type)) {
        return null;
      }

      const node = { ...createNode(type, nodes, position), selected: true };
      setNodes((current) => [
        ...current.map((item) => (item.selected ? { ...item, selected: false } : item)),
        node,
      ]);
      markEdited();
      return node;
    },
    [markEdited, nodes],
  );

  const updateNodeData = useCallback(
    (id, patch) => {
      const hadButtons = nodes.find((node) => node.id === id)?.data.buttons?.length > 0;

      if (!hadButtons && patch.buttons?.length > 0) {
        setEdges((current) => moveOutEdgeToFirstButton(current, id));
      }

      setNodes((current) =>
        current.map((node) =>
          node.id === id ? { ...node, data: { ...node.data, ...patch } } : node,
        ),
      );
      markEdited();
    },
    [markEdited, nodes],
  );

  const removeReplyButton = useCallback(
    (id, removedIndex) => {
      setNodes((current) =>
        current.map((node) =>
          node.id === id
            ? {
                ...node,
                data: {
                  ...node.data,
                  buttons: node.data.buttons.filter((_, index) => index !== removedIndex),
                },
              }
            : node,
        ),
      );
      setEdges((current) => removeButtonEdges(current, id, removedIndex));
      markEdited();
    },
    [markEdited],
  );

  const deleteNode = useCallback(
    (id) => {
      setNodes((current) => current.filter((node) => node.id !== id));
      setEdges((current) => current.filter((edge) => edge.source !== id && edge.target !== id));
      markEdited();
    },
    [markEdited],
  );

  const selectNode = useCallback((id) => {
    setNodes((current) =>
      current.map((node) => {
        const selected = node.id === id;
        return Boolean(node.selected) === selected ? node : { ...node, selected };
      }),
    );
  }, []);

  const dismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const saveDraft = useCallback(async () => {
    if (busyRef.current) {
      return { ok: false };
    }

    busyRef.current = true;
    setBusy('saving');
    setFeedback(null);
    const revision = revisionRef.current;

    try {
      const saved = await adapter.saveDraft({ name: record.name, graph: { nodes, edges } });
      setRecord((current) => ({ ...current, updatedAt: saved.updatedAt }));

      if (revisionRef.current === revision) {
        setDirty(false);
        setFeedback({ tone: 'success', key: 'draftSaved' });
      }

      return { ok: true };
    } catch {
      setFeedback({ tone: 'error', key: 'saveFailed' });
      return { ok: false };
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }, [adapter, edges, nodes, record.name]);

  const publishFlow = useCallback(async () => {
    if (busyRef.current) {
      return { ok: false };
    }

    busyRef.current = true;
    setBusy('publishing');
    setFeedback(null);
    const revision = revisionRef.current;

    try {
      const saved = await adapter.publish({ name: record.name, graph: { nodes, edges } });
      setRecord((current) => ({
        ...current,
        published: saved.published,
        publishedAt: saved.publishedAt,
        updatedAt: saved.updatedAt,
      }));

      if (revisionRef.current === revision) {
        setDirty(false);
        setFeedback({ tone: 'success', key: 'published' });
      }

      return { ok: true };
    } catch {
      setFeedback({ tone: 'error', key: 'publishFailed' });
      return { ok: false };
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }, [adapter, edges, nodes, record.name]);

  return {
    status,
    retry,
    name: record.name,
    published: record.published,
    nodes,
    edges,
    dirty,
    busy,
    feedback,
    onNodesChange,
    onEdgesChange,
    connect,
    addNode,
    updateNodeData,
    removeReplyButton,
    deleteNode,
    selectNode,
    dismissFeedback,
    saveDraft,
    publishFlow,
  };
}
