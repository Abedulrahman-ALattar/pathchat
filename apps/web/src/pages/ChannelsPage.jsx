import { useState } from 'react';
import { useChannels } from '../channels/useChannels.js';
import { useLocale } from '../context/LocaleContext.jsx';
import { CheckIcon, XIcon } from '../components/icons.jsx';
import ChannelCard from '../components/channels/ChannelCard.jsx';
import {
  ChannelsEmptyState,
  ChannelsErrorState,
  ChannelsSkeleton,
} from '../components/channels/ChannelsStates.jsx';
import ConnectChannelModal from '../components/channels/ConnectChannelModal.jsx';
import DisconnectChannelModal from '../components/channels/DisconnectChannelModal.jsx';
import TemplatesSection from '../components/channels/TemplatesSection.jsx';

export default function ChannelsPage() {
  const { t } = useLocale();
  const channels = useChannels();
  const [connectType, setConnectType] = useState(null);
  const [disconnectTarget, setDisconnectTarget] = useState(null);

  async function handleConnect(type, credentials) {
    const result = await channels.connectChannel(type, credentials);

    if (result.ok || result.channel) {
      setConnectType(null);
    }

    return result;
  }

  async function handleDisconnect(id) {
    const result = await channels.disconnectChannel(id);

    if (result.ok) {
      setDisconnectTarget(null);
    }

    return result;
  }

  const isReady = channels.status === 'ready';
  const showEmpty = isReady && channels.channels.length === 0;
  const showGrid = isReady && channels.channels.length > 0;
  const showTemplates =
    isReady &&
    channels.channels.some(
      (channel) => channel.type === 'whatsapp' && channel.status === 'connected',
    );

  return (
    <div className="flex flex-1 flex-col bg-canvas">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <header className="shrink-0">
          <h1 className="text-xl font-semibold leading-7 tracking-tight text-ink sm:text-2xl">
            {t.channels.title}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            {t.channels.subtitle}
          </p>
        </header>

        {channels.notice ? (
          <div
            role="status"
            className={`mt-4 flex items-center gap-2 rounded-base border px-3 py-2 text-[13px] leading-5 ${
              channels.notice.tone === 'success'
                ? 'border-online/30 bg-online/10 text-online'
                : 'border-error/30 bg-error/10 text-error'
            }`}
          >
            <CheckIcon className="size-4 shrink-0" />
            <p className="min-w-0 flex-1">{t.channels.feedback[channels.notice.key]}</p>
            <button
              type="button"
              onClick={channels.dismissNotice}
              aria-label={t.channels.actions.dismiss}
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-surface/60"
            >
              <XIcon className="size-3.5" />
            </button>
          </div>
        ) : null}

        {channels.status === 'loading' ? <ChannelsSkeleton /> : null}

        {channels.status === 'error' ? (
          <ChannelsErrorState onRetry={channels.retry} />
        ) : null}

        {showEmpty ? <ChannelsEmptyState onConnect={setConnectType} /> : null}

        {showGrid ? (
          <section aria-label={t.channels.listLabel} className="mt-5">
            <div className="grid gap-4 lg:grid-cols-2">
              {channels.channels.map((channel) => (
                <ChannelCard
                  key={channel.id}
                  channel={channel}
                  testing={channels.testingIds.has(channel.id)}
                  testFeedback={channels.testFeedback[channel.id] ?? null}
                  onConnect={setConnectType}
                  onTest={channels.testChannel}
                  onDisconnect={setDisconnectTarget}
                />
              ))}
            </div>
          </section>
        ) : null}

        {showTemplates ? (
          <TemplatesSection
            fetchTemplates={channels.fetchTemplates}
            syncTemplates={channels.syncTemplates}
          />
        ) : null}
      </div>

      {connectType ? (
        <ConnectChannelModal
          channelType={connectType}
          onClose={() => setConnectType(null)}
          onConnect={handleConnect}
        />
      ) : null}

      {disconnectTarget ? (
        <DisconnectChannelModal
          channel={disconnectTarget}
          onClose={() => setDisconnectTarget(null)}
          onConfirm={handleDisconnect}
        />
      ) : null}
    </div>
  );
}
