import { useState } from 'react';
import { useLocale } from '../../context/LocaleContext.jsx';
import { EyeIcon, EyeOffIcon } from '../icons.jsx';
import { inputClass } from './AuthLayout.jsx';

export default function PasswordInput(props) {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOffIcon : EyeIcon;

  return (
    // Passwords are typed left to right, so the toggle stays on the right too.
    <div className="relative" dir="ltr">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        dir="ltr"
        className={`${inputClass} pe-11`}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? t.auth.hidePassword : t.auth.showPassword}
        aria-pressed={visible}
        className="absolute end-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-base text-muted transition-colors hover:text-ink"
      >
        <Icon className="size-[18px]" />
      </button>
    </div>
  );
}
