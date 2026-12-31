import { TelegramIcon, WhatsAppIcon } from '../icons.jsx';

export default function ChannelIcon({ channel, className = '' }) {
  const Icon = channel === 'telegram' ? TelegramIcon : WhatsAppIcon;
  return <Icon className={className} />;
}
