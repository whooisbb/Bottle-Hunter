import { useEffect, useRef, useState } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Animates a number towards its new value with an ease-out curve.
 * Starts from 0 on mount so the point balance feels alive on first load.
 *
 * Uses timers instead of requestAnimationFrame so the animation still runs
 * in embedded/webview browsers where paint frames can be throttled.
 */
export const useAnimatedNumber = (target: number, duration = 900): number => {
  const [display, setDisplay] = useState(0);
  const displayRef = useRef(0);

  useEffect(() => {
    const from = displayRef.current;
    if (from === target) return;

    const update = (value: number) => {
      displayRef.current = value;
      setDisplay(value);
    };

    if (prefersReducedMotion()) {
      update(target);
      return;
    }

    const start = Date.now();
    let timer = 0;

    const tick = () => {
      const progress = Math.min((Date.now() - start) / Math.max(duration, 16), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      update(Math.round(from + (target - from) * eased));

      if (progress >= 1) {
        window.clearInterval(timer);
      }
    };

    timer = window.setInterval(tick, 32);
    tick();

    return () => window.clearInterval(timer);
  }, [target, duration]);

  return display;
};
