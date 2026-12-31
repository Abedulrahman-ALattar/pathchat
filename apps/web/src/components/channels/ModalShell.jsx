import { useEffect, useRef } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function ModalShell({
  labelledBy,
  describedBy,
  onClose,
  closeDisabled = false,
  fallbackFocusSelector = null,
  panelClassName = '',
  children,
}) {
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const closeDisabledRef = useRef(closeDisabled);
  const fallbackFocusSelectorRef = useRef(fallbackFocusSelector);
  onCloseRef.current = onClose;
  closeDisabledRef.current = closeDisabled;
  fallbackFocusSelectorRef.current = fallbackFocusSelector;

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const panel = panelRef.current;
    const focusTarget =
      panel?.querySelector('[data-autofocus]') ??
      panel?.querySelector(FOCUSABLE) ??
      panel;
    focusTarget?.focus({ preventScroll: true });

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !closeDisabledRef.current) {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (event.key !== 'Tab' || !panel) {
        return;
      }

      const items = [...panel.querySelectorAll(FOCUSABLE)].filter(
        (element) => element.getClientRects().length > 0,
      );

      if (items.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];

      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === panel)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;

      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
        return;
      }

      // The triggering action may disappear after a state change (Connect ->
      // Test/Retry, Disconnect -> Connect). Fall back to the card's action.
      const fallbackSelector = fallbackFocusSelectorRef.current;
      const fallback = fallbackSelector
        ? document.querySelector(fallbackSelector)
        : null;

      if (fallback instanceof HTMLElement && fallback.isConnected) {
        fallback.focus({ preventScroll: true });
      }
    };
  }, []);

  function handleBackdropMouseDown(event) {
    if (event.target !== event.currentTarget || closeDisabledRef.current) {
      return;
    }

    onCloseRef.current?.();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-overlay sm:items-center sm:p-4"
      onMouseDown={handleBackdropMouseDown}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
        className={`flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-line bg-elevated shadow-2xl outline-none sm:max-h-[min(90dvh,600px)] sm:max-w-md sm:rounded-base ${panelClassName}`.trim()}
      >
        <div
          aria-hidden="true"
          className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-line sm:hidden"
        />
        {children}
      </div>
    </div>
  );
}
