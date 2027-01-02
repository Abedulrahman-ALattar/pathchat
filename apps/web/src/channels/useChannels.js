import { useCallback, useEffect, useRef, useState } from 'react';
import { createChannelsAdapter } from './channelAdapter.js';
import { readChannelsPreview, sortChannels } from './model.js';

export function useChannels() {
  const [adapter] = useState(() => createChannelsAdapter({ mode: readChannelsPreview() }));
  const [status, setStatus] = useState('loading');
  const [channels, setChannels] = useState([]);
  const [testingIds, setTestingIds] = useState(() => new Set());
  const [testFeedback, setTestFeedback] = useState({});
  const [notice, setNotice] = useState(null);
  const mountedRef = useRef(true);

  const load = useCallback(
    async ({ retry = false } = {}) => {
      setStatus('loading');
      setNotice(null);
      setTestFeedback({});
      setTestingIds(new Set());

      try {
        const data = await adapter.fetchChannels({ retry });

        if (!mountedRef.current) {
          return;
        }

        setChannels(sortChannels(data));
        setStatus('ready');
      } catch {
        if (mountedRef.current) {
          setStatus('error');
        }
      }
    },
    [adapter],
  );

  useEffect(() => {
    mountedRef.current = true;
    load();

    return () => {
      mountedRef.current = false;
    };
  }, [load]);

  const retry = useCallback(() => {
    load({ retry: true });
  }, [load]);

  const replaceChannel = useCallback((updated) => {
    setChannels((current) =>
      sortChannels(
        current.some((channel) => channel.id === updated.id)
          ? current.map((channel) => (channel.id === updated.id ? updated : channel))
          : [...current, updated],
      ),
    );
  }, []);

  const clearTestFeedback = useCallback((id) => {
    setTestFeedback((current) => {
      if (!(id in current)) {
        return current;
      }

      const next = { ...current };
      delete next[id];
      return next;
    });
  }, []);

  const connectChannel = useCallback(
    async (type, credentials) => {
      setNotice(null);

      try {
        const updated = await adapter.connect(type, credentials);

        if (mountedRef.current) {
          clearTestFeedback(updated.id);
          replaceChannel(updated);
          setNotice({ tone: 'success', key: 'connected' });
        }

        return { ok: true, reason: null, channel: updated };
      } catch (error) {
        const failedChannel = error?.channel ?? null;
        const reason = error?.reason ?? 'connectionFailed';

        if (mountedRef.current && failedChannel) {
          clearTestFeedback(failedChannel.id);
          replaceChannel(failedChannel);
        }

        return { ok: false, reason, channel: failedChannel };
      }
    },
    [adapter, clearTestFeedback, replaceChannel],
  );

  const testChannel = useCallback(
    async (id) => {
      setTestingIds((current) => {
        const next = new Set(current);
        next.add(id);
        return next;
      });
      setNotice(null);

      try {
        const result = await adapter.testConnection(id);

        if (mountedRef.current) {
          replaceChannel(result.channel);
          setTestFeedback((current) => ({
            ...current,
            [id]: {
              tone: result.ok ? 'success' : 'error',
              reason: result.reason,
            },
          }));
        }

        return result;
      } catch {
        if (mountedRef.current) {
          setTestFeedback((current) => ({
            ...current,
            [id]: { tone: 'error', reason: 'connectionFailed' },
          }));
        }

        return { ok: false, reason: 'connectionFailed', channel: null };
      } finally {
        if (mountedRef.current) {
          setTestingIds((current) => {
            if (!current.has(id)) {
              return current;
            }

            const next = new Set(current);
            next.delete(id);
            return next;
          });
        }
      }
    },
    [adapter, replaceChannel],
  );

  const disconnectChannel = useCallback(
    async (id) => {
      clearTestFeedback(id);
      setNotice(null);

      try {
        const updated = await adapter.disconnect(id);

        if (mountedRef.current) {
          replaceChannel(updated);
          setNotice({ tone: 'success', key: 'disconnected' });
        }

        return { ok: true, channel: updated };
      } catch {
        return { ok: false, channel: null };
      }
    },
    [adapter, clearTestFeedback, replaceChannel],
  );

  const fetchTemplates = useCallback(() => adapter.fetchTemplates(), [adapter]);
  const syncTemplates = useCallback(() => adapter.syncTemplates(), [adapter]);

  const dismissNotice = useCallback(() => {
    setNotice(null);
  }, []);

  return {
    status,
    channels,
    retry,
    connectChannel,
    testChannel,
    disconnectChannel,
    fetchTemplates,
    syncTemplates,
    testingIds,
    testFeedback,
    notice,
    dismissNotice,
  };
}
