import { CheckIcon } from '../icons.jsx';

// Drawn from the theme tokens: a native box keeps the browser's own colours
// while unchecked. The input stays real, so keyboard and forms work as usual.
export default function Checkbox(props) {
  return (
    <span className="relative mt-0.5 inline-flex size-4 shrink-0">
      <input
        {...props}
        type="checkbox"
        className="peer size-4 cursor-pointer appearance-none rounded border border-muted bg-elevated transition-colors checked:border-gold checked:bg-gold aria-invalid:border-error"
      />
      <CheckIcon className="pointer-events-none absolute inset-0 size-4 text-gold-ink opacity-0 peer-checked:opacity-100" />
    </span>
  );
}
