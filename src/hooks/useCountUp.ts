import { useEffect, useRef, useState } from "react";

const reduceMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Eases a number from its previous value to `target`. Returns null once settled. */
export function useCountUp(target: number, ms = 700): number | null {
  const from = useRef(0);
  const [value, setValue] = useState<number | null>(null);

  useEffect(() => {
    if (reduceMotion() || from.current === target) {
      from.current = target;
      setValue(null);
      return;
    }
    const start = performance.now();
    const origin = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - t, 3);
      if (t < 1) {
        setValue(origin + (target - origin) * eased);
        raf = requestAnimationFrame(tick);
      } else {
        from.current = target;
        setValue(null);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);

  return value;
}
