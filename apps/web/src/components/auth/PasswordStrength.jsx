import { useLocale } from '../../context/LocaleContext.jsx';
import { MIN_PASSWORD_LENGTH } from '../../auth/validation.js';

const TONES = ['bg-waiting', 'bg-gold', 'bg-gold', 'bg-agent'];

function getStrength(password) {
  if (!password) {
    return 0;
  }

  let score = 0;
  if (password.length >= MIN_PASSWORD_LENGTH) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

  return Math.max(1, score);
}

// The rule stays visible while typing; the meter sits under it.
export default function PasswordStrength({ password }) {
  const { t } = useLocale();
  const strength = getStrength(password);
  const level = strength === 0 ? '' : t.auth.strengthLevels[strength - 1];

  return (
    <div className="mt-1">
      <div className="flex items-center justify-between gap-3 text-xs leading-4 text-muted">
        <span>{t.auth.passwordRule}</span>
        <span>{level}</span>
      </div>
      {/* No direction of its own: the grid follows the page, so it fills from
          the right in Arabic and from the left in English. */}
      <div
        role="meter"
        aria-label={t.auth.strengthLabel}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={strength}
        aria-valuetext={level || t.auth.passwordRule}
        className="mt-1 grid grid-cols-4 gap-1"
      >
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              step <= strength ? TONES[strength - 1] : 'bg-line'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
