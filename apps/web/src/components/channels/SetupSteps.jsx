import { useLocale } from '../../context/LocaleContext.jsx';

// Numbered provider instructions shown above the credential fields.
export default function SetupSteps({ steps }) {
  const { t } = useLocale();

  return (
    <ol className="space-y-2.5">
      {steps.map((step, index) => (
        <li key={step.title} className="flex gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-5 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-[11px] font-semibold leading-none text-gold"
          >
            {index + 1}
          </span>
          <div className="min-w-0 text-[13px] leading-5">
            <p className="font-medium text-ink">{step.title}</p>
            <p className="text-muted">{step.body}</p>
            {step.href ? (
              <a
                href={step.href}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-gold underline-offset-4 hover:underline"
              >
                {step.linkLabel}
                <span className="sr-only"> {t.channels.connect.opensInNewTab}</span>
              </a>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
