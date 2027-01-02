import { useId, useState } from 'react';
import { useLocale } from '../../context/LocaleContext.jsx';

// A read-only value to paste into the provider's dashboard. `secret` keeps it
// masked on screen; the copy button still copies the real value.
export default function CopyField({ label, value, secret = false, badge, hint }) {
  const { t } = useLocale();
  const id = useId();
  const [result, setResult] = useState(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setResult('copied');
    } catch {
      // Blocked by permissions or an insecure origin.
      setResult('copyFailed');
    }
  }

  return (
    <div className="min-w-0">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <label htmlFor={id} className="text-[13px] font-medium leading-5 text-ink">
          {label}
        </label>
        {badge ? (
          <span className="rounded-full border border-gold/40 bg-gold/10 px-2 text-[11px] font-medium leading-4 text-gold">
            {badge}
          </span>
        ) : null}
      </div>
      <div className="flex gap-2">
        <input
          id={id}
          type={secret ? 'password' : 'text'}
          readOnly
          dir="ltr"
          autoComplete="off"
          value={value}
          className="h-10 w-full min-w-0 rounded-base border border-dashed border-line bg-canvas px-3 text-[13px] text-muted"
        />
        <button
          type="button"
          onClick={copy}
          aria-label={`${t.channels.connect.copy.copy}: ${label}`}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-base border border-line bg-surface px-3 text-[13px] font-medium text-ink transition-colors hover:border-gold hover:text-gold"
        >
          {result === 'copied' ? t.channels.connect.copy.copied : t.channels.connect.copy.copy}
        </button>
      </div>
      {hint ? <p className="mt-1 text-xs leading-5 text-muted">{hint}</p> : null}
      <p role="status" className={result === 'copyFailed' ? 'text-xs leading-5 text-error' : 'sr-only'}>
        {result ? t.channels.connect.copy[result] : ''}
      </p>
    </div>
  );
}
