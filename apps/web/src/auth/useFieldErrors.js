import { useCallback, useState } from 'react';
import { useLocale } from '../context/LocaleContext.jsx';

// Errors are derived from the current values, so they clear as soon as a field is
// fixed. A field shows its error once it was left or the form was submitted.
export function useFieldErrors(problems, idPrefix) {
  const { t } = useLocale();
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const errorFor = (name) =>
    problems[name] && (submitted || touched[name]) ? t.auth.errors[problems[name]] : null;

  return {
    errorFor,
    // Spread onto the control: its id, blur tracking, and the link to its message.
    fieldProps(name) {
      const error = errorFor(name);

      return {
        id: `${idPrefix}-${name}`,
        onBlur: () => setTouched((current) => ({ ...current, [name]: true })),
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? `${idPrefix}-${name}-error` : undefined,
      };
    },
    // Marks everything and focuses the first problem. True when nothing is wrong.
    // `problems` must list the fields in the order they appear on screen.
    validateAll() {
      setSubmitted(true);
      const first = Object.keys(problems).find((name) => problems[name]);

      if (first) {
        document.getElementById(`${idPrefix}-${first}`)?.focus();
      }

      return !first;
    },
    reset: useCallback(() => {
      setTouched({});
      setSubmitted(false);
    }, []),
  };
}
