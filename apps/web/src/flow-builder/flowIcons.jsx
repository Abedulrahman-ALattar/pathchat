function Icon({ children, className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`size-5 shrink-0 ${className}`.trim()}
    >
      {children}
    </svg>
  );
}

export function TriggerIcon(props) {
  return (
    <Icon {...props}>
      <path d="M13 2.75 5.5 13.25H11l-1 8 7.5-10.5H12l1-8Z" />
    </Icon>
  );
}

export function ConditionIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="5" cy="12" r="2" />
      <circle cx="18.5" cy="6" r="2" />
      <circle cx="18.5" cy="18" r="2" />
      <path d="M7 11.2 16.6 6.7M7 12.8l9.6 4.5" />
    </Icon>
  );
}

export function PlayIcon(props) {
  return (
    <Icon {...props}>
      <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
    </Icon>
  );
}

export function SaveIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 4v10" />
      <path d="m8 10 4 4 4-4" />
      <path d="M5 19h14" />
    </Icon>
  );
}

export function PublishIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 16V6" />
      <path d="m8 10 4-4 4 4" />
      <path d="M5 19h14" />
    </Icon>
  );
}

export function PlusIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  );
}

export function TrashIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 7h16" />
      <path d="M9 7V4.75h6V7" />
      <path d="m6.5 7 .8 12h9.4l.8-12" />
      <path d="M10 11v4.5M14 11v4.5" />
    </Icon>
  );
}
