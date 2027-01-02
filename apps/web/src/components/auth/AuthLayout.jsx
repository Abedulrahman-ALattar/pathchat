import BrandLockup from '../BrandLockup.jsx';
import LangToggle from '../LangToggle.jsx';
import ThemeToggle from '../ThemeToggle.jsx';
import { AgentsIcon, AlertIcon, BotIcon, UserIcon } from '../icons.jsx';
import { useLocale } from '../../context/LocaleContext.jsx';

// 44px controls are part of the compact vertical budget that fits 1366x600.
export const inputClass =
  'h-11 w-full rounded-base border border-line-input aria-invalid:border-error bg-elevated px-3 text-sm text-ink placeholder:text-muted transition-colors focus:border-gold';

// One look for every link between the signed-out pages. 600 is the heaviest
// weight the app font loads.
export const AUTH_LINK = 'font-semibold text-gold underline-offset-4 hover:underline';

export const SUBMIT_BUTTON =
  'flex h-11 w-full items-center justify-center gap-2 rounded-base bg-gold px-4 text-sm font-semibold text-gold-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 mt-2';

export function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
    />
  );
}

const STEP_ICONS = {
  customer: UserIcon,
  bot: BotIcon,
  agent: AgentsIcon,
};

const STEP_TONES = {
  customer: 'text-ink',
  bot: 'text-bot',
  agent: 'text-agent',
};

// Pressing a link or button must not blur the focused field first: its error
// would appear, shift the layout, and the click would land on nothing.
function keepFocus(event) {
  if (event.target.closest('a, button, label, input[type="checkbox"]')) {
    event.preventDefault();
  }
}

export function FieldError({ id, children }) {
  return children ? (
    <p id={`${id}-error`} role="alert" className="mt-1 text-start text-xs leading-5 text-error">
      {children}
    </p>
  ) : null;
}

// For a problem with the whole request rather than with one field.
export function FormAlert({ children }) {
  return children ? (
    <p
      role="alert"
      className="mt-3 flex items-start gap-2 rounded-base border border-error/30 bg-error/10 px-3 py-2 text-start text-[13px] leading-5 text-error"
    >
      <AlertIcon className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  ) : null;
}

// `footer` goes below the error, so the message stays next to its control.
export function Field({ id, label, error, footer, children }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-start text-[13px] font-medium leading-5 text-ink">
        {label}
      </label>
      {children}
      <FieldError id={id}>{error}</FieldError>
      {footer}
    </div>
  );
}

function BrandPanel() {
  const { t } = useLocale();
  const steps = t.auth.brand.steps;

  return (
    <section className="relative hidden flex-col justify-between border-s border-line bg-surface px-10 py-6 lg:flex lg:min-h-dvh xl:px-14 xl:py-7">
      <BrandLockup />

      <div className="my-3 w-full max-w-lg">
        <p className="text-balance text-2xl font-semibold leading-[1.35] tracking-tight text-ink xl:text-[28px]">
          {t.auth.brand.headline}
        </p>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">{t.auth.brand.body}</p>

        {/* Handover path geometry: the 2px line sits at start-[19px], centring it
            under the 40px icons (20px). Top segments extend 12px back across the
            list gap so the segments join into one continuous line through all
            three role icons in both RTL and LTR. */}
        <ol aria-label={t.auth.brand.stepsLabel} className="relative mt-5 flex flex-col gap-3">
          {steps.map((step, index) => {
            const StepIcon = STEP_ICONS[step.key];
            const isFirst = index === 0;
            const isLast = index === steps.length - 1;

            return (
              <li key={step.key} className="relative flex items-center gap-3">
                {!isFirst ? (
                  <span
                    aria-hidden="true"
                    className="absolute start-[19px] -top-3 bottom-1/2 w-0.5 bg-gold"
                  />
                ) : null}
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className="absolute start-[19px] top-1/2 bottom-0 w-0.5 bg-gold"
                  />
                ) : null}
                <span
                  className={`relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-surface ${STEP_TONES[step.key]}`}
                >
                  <StepIcon className="size-[18px]" />
                </span>
                <article className="min-w-0 flex-1 rounded-base border border-line bg-elevated px-3.5 py-2.5">
                  <h2 className="text-sm font-medium leading-5 text-ink">{step.title}</h2>
                  <p className="mt-0.5 text-[13px] leading-5 text-muted">{step.body}</p>
                </article>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="border-t border-line pt-3.5 text-[13px] leading-5 text-muted">
        {t.brand.tagline}
      </p>
    </section>
  );
}

// Shared two-column frame for the signed-out pages.
export default function AuthLayout({ children }) {
  return (
    <div className="min-h-dvh bg-canvas text-ink lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
      {/* Form column sits on the inline start: right in RTL, left in LTR.
          Spacing is tuned so sign-up fits 1366x600 without scrolling; the page
          grows and scrolls normally instead of clipping on shorter viewports. */}
      <section className="flex min-h-dvh flex-col bg-canvas">
        <div className="flex items-center justify-between gap-3 px-5 py-3 sm:px-8 lg:h-12 lg:justify-end lg:px-8 lg:py-0 xl:px-12">
          <div className="lg:hidden">
            <BrandLockup compact />
          </div>
          <div className="flex items-center gap-2">
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-6 pt-1 sm:px-8 lg:px-8 lg:py-2 xl:px-12">
          <div className="w-full max-w-[400px]" onMouseDown={keepFocus}>
            {children}
          </div>
        </div>
      </section>

      <BrandPanel />
    </div>
  );
}
