import { useLocale } from '../../context/LocaleContext.jsx';
import { AUTH_LINK } from './AuthLayout.jsx';

// The sentence is one translated string so each language controls word order.
export default function TermsText() {
  const { t } = useLocale();
  const links = {
    '{terms}': ['#/terms', t.auth.termsLink],
    '{privacy}': ['#/privacy', t.auth.privacyLink],
  };

  return (
    <span>
      {t.auth.terms.split(/(\{terms\}|\{privacy\})/).map((part) => {
        if (!links[part]) {
          return part;
        }

        const [href, label] = links[part];

        // A new tab, so reading the text does not throw away the filled form.
        return (
          <a key={part} href={href} target="_blank" rel="noreferrer" className={AUTH_LINK}>
            {label}
          </a>
        );
      })}
    </span>
  );
}
