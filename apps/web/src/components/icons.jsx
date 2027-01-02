import { useLocale } from '../context/LocaleContext.jsx';

function Svg({ children, className = '', directional = false, ...props }) {
  const { dir } = useLocale();
  // Directional glyphs (arrows, chevrons) flip horizontally in RTL.
  const mirror = directional && dir === 'rtl' ? '-scale-x-100' : '';

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`size-5 shrink-0 ${mirror} ${className}`.trim()}
      {...props}
    >
      {children}
    </svg>
  );
}

export function BrandMark({ className = 'size-6' }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      {/* A winding path between two points: first message to handover. */}
      <path
        d="M10 22h8a4 4 0 0 0 0-8h-8a4 4 0 0 1 0-8h8"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <circle cx="7" cy="22" r="3" fill="currentColor" />
      <circle cx="21" cy="6" r="3" fill="currentColor" />
    </svg>
  );
}

export function InboxIcon(props) {
  return (
    <Svg {...props}>
      <path d="M4 13.5 6.6 6.4A2 2 0 0 1 8.5 5h7a2 2 0 0 1 1.9 1.4L20 13.5v4.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4.5Z" />
      <path d="M4 13.5h4.2l1.3 2.3h5l1.3-2.3H20" />
    </Svg>
  );
}

export function FlowIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="6" cy="5.5" r="2.25" />
      <circle cx="18" cy="12" r="2.25" />
      <circle cx="6" cy="18.5" r="2.25" />
      <path d="M8.2 6.2 15.8 11M8.2 17.8 15.8 13" />
    </Svg>
  );
}

export function ChannelsIcon(props) {
  return (
    <Svg {...props}>
      <path d="M10.5 13.5a4 4 0 0 0 5.66 0l2.83-2.83a4 4 0 0 0-5.66-5.66l-1.3 1.3" />
      <path d="M13.5 10.5a4 4 0 0 0-5.66 0l-2.83 2.83a4 4 0 0 0 5.66 5.66l1.3-1.3" />
    </Svg>
  );
}

export function CustomersIcon(props) {
  return (
    <Svg {...props}>
      <path d="M15.5 19.5V18a3.5 3.5 0 0 0-3.5-3.5H7A3.5 3.5 0 0 0 3.5 18v1.5" />
      <circle cx="9.5" cy="7.5" r="3.25" />
      <path d="M20.5 19.5V18a3.5 3.5 0 0 0-2.5-3.35" />
      <path d="M15 4.35a3.25 3.25 0 0 1 0 6.3" />
    </Svg>
  );
}

export function AgentsIcon(props) {
  return (
    <Svg {...props}>
      <path d="M4.5 13v-1a7.5 7.5 0 0 1 15 0v1" />
      <rect x="3.25" y="12.75" width="3.5" height="6" rx="1.5" />
      <rect x="17.25" y="12.75" width="3.5" height="6" rx="1.5" />
      <path d="M19 18.75a3 3 0 0 1-3 3h-3.25" />
    </Svg>
  );
}

export function SettingsIcon(props) {
  return (
    <Svg {...props}>
      <path d="M4 7h9M17.5 7H20M4 17h2.5M11 17h9" />
      <circle cx="15.25" cy="7" r="2.25" />
      <circle cx="8.75" cy="17" r="2.25" />
    </Svg>
  );
}

export function SunIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.75v2M12 19.25v2M4.75 12h-2M21.25 12h-2M5.46 5.46l1.42 1.42M17.12 17.12l1.42 1.42M18.54 5.46l-1.42 1.42M6.88 17.12l-1.42 1.42" />
    </Svg>
  );
}

export function MoonIcon(props) {
  return (
    <Svg {...props}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </Svg>
  );
}

export function GlobeIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.5 3.8 5.6 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.6-3.8-9S9.5 5.5 12 3Z" />
    </Svg>
  );
}

export function ChevronDownIcon(props) {
  return (
    <Svg {...props}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  );
}

export function ArrowForwardIcon(props) {
  return (
    <Svg directional {...props}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </Svg>
  );
}

export function EyeIcon(props) {
  return (
    <Svg {...props}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  );
}

export function EyeOffIcon(props) {
  return (
    <Svg {...props}>
      <path d="m3 3 18 18" />
      <path d="M10.6 6.1A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a16.6 16.6 0 0 1-3.2 4" />
      <path d="M6.3 7.8A16 16 0 0 0 2.5 12s3.5 6 9.5 6a9.4 9.4 0 0 0 4-.9" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </Svg>
  );
}

export function UserIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </Svg>
  );
}

export function BotIcon(props) {
  return (
    <Svg {...props}>
      <rect x="4" y="8" width="16" height="11.5" rx="3" />
      <path d="M12 8V5.25" />
      <circle cx="12" cy="4" r="1.25" />
      <path d="M9 13h.01M15 13h.01" />
      <path d="M9.5 16.25h5" />
    </Svg>
  );
}

export function WorkspaceIcon(props) {
  return (
    <Svg {...props}>
      <path d="M4 20V6.5A1.5 1.5 0 0 1 5.5 5h8A1.5 1.5 0 0 1 15 6.5V20" />
      <path d="M15 10h3.5A1.5 1.5 0 0 1 20 11.5V20" />
      <path d="M2.5 20h19" />
      <path d="M7.5 9h4M7.5 13h4" />
    </Svg>
  );
}

export function WhatsAppIcon(props) {
  return (
    <Svg {...props}>
      <path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4.5 19.5l1.4-4.4A7.5 7.5 0 1 1 20 11.5Z" />
      <path d="M10 9.2c0 2.8 2.2 5 5 5l.7-1.3-1.6-.8-.9.5a3.4 3.4 0 0 1-1.6-1.6l.4-.9-.7-1.6L10 9.2Z" />
    </Svg>
  );
}

export function TelegramIcon(props) {
  return (
    <Svg {...props}>
      <path d="M21 3 3 10.5l6.3 2.3L12 19l3.2-5.3L21 3Z" />
      <path d="m9.3 12.8 11.7-9.8" />
    </Svg>
  );
}

export function SearchIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </Svg>
  );
}

export function BackIcon(props) {
  return (
    <Svg directional {...props}>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </Svg>
  );
}

export function SendIcon(props) {
  return (
    <Svg directional {...props}>
      <path d="M21 3 3 10.8l6.6 2.7L12.4 20 21 3Z" />
      <path d="m9.6 13.5 11.4-10.5" />
    </Svg>
  );
}

export function XIcon(props) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function RetryIcon(props) {
  return (
    <Svg {...props}>
      <path d="M20 11a8 8 0 1 0-2.4 6" />
      <path d="M20 5v6h-6" />
    </Svg>
  );
}

export function AlertIcon(props) {
  return (
    <Svg {...props}>
      <path d="M12 3.5 2.8 19.5h18.4L12 3.5Z" />
      <path d="M12 9.5v4.5M12 17h.01" />
    </Svg>
  );
}

export function MessageIcon(props) {
  return (
    <Svg {...props}>
      <path d="M20.5 11.5a8 8 0 0 1-11.6 7.1L4 20l1.5-4.7A8 8 0 1 1 20.5 11.5Z" />
      <path d="M8.5 10.5h7M8.5 14h4.5" />
    </Svg>
  );
}

export function CheckIcon(props) {
  return (
    <Svg {...props}>
      <path d="m5 12.5 4.2 4.2L19 7" />
    </Svg>
  );
}

export function ActivityIcon(props) {
  return (
    <Svg {...props}>
      <path d="M3 12h4l2.2-5.5 4.2 11L15.5 12H21" />
    </Svg>
  );
}

export function PowerIcon(props) {
  return (
    <Svg {...props}>
      <path d="M12 3v8" />
      <path d="M6.7 6.7a7.5 7.5 0 1 0 10.6 0" />
    </Svg>
  );
}

export function GoogleIcon({ className = 'size-[18px]' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48Z" />
    </svg>
  );
}

export function SignOutIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4" />
      <path d="M15 8l4 4-4 4M19 12H9" />
    </svg>
  );
}
