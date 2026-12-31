import {
  AgentsIcon,
  ChannelsIcon,
  CustomersIcon,
  FlowIcon,
  InboxIcon,
  SettingsIcon,
} from './icons.jsx';

// Labels are resolved from i18n messages using each item's key.
export const NAV_ITEMS = [
  { key: 'inbox', Icon: InboxIcon },
  { key: 'flows', Icon: FlowIcon },
  { key: 'channels', Icon: ChannelsIcon },
  { key: 'customers', Icon: CustomersIcon },
  { key: 'agents', Icon: AgentsIcon },
  { key: 'settings', Icon: SettingsIcon },
];
