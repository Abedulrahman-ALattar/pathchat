import { useCallback, useEffect, useState } from 'react';

// Counts down to a fixed deadline rather than by ticks, so the time stays right
// after a background tab has had its timers slowed down.
export function useCountdown(seconds) {
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(0);
  const left = Math.max(0, Math.ceil((deadline - now) / 1000));

  useEffect(() => {
    if (!deadline) {
      return undefined;
    }

    const timer = setInterval(() => {
      setNow(Date.now());

      if (Date.now() >= deadline) {
        clearInterval(timer);
      }
    }, 250);

    return () => clearInterval(timer);
  }, [deadline]);

  const start = useCallback(() => {
    const current = Date.now();
    setNow(current);
    setDeadline(current + seconds * 1000);
  }, [seconds]);

  return [left, start];
}
