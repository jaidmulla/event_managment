import { useEffect, useRef, useState } from "react";

export function useScrollDirection(threshold = 8) {
  const [hidden, setHidden] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const lastY = useRef(0);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    lastY.current = window.scrollY || 0;
    setAtTop(lastY.current < 24);

    const update = () => {
      rafId.current = null;
      const y = Math.max(0, window.scrollY || 0);
      const delta = y - lastY.current;

      setAtTop(y < 24);

      if (y <= 140) {
        setHidden(false);
      } else if (delta > threshold) {
        setHidden(true);
      } else if (delta < -threshold) {
        setHidden(false);
      }

      lastY.current = y;
    };

    const onScroll = () => {
      if (rafId.current === null) {
        rafId.current = window.requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId.current !== null) {
        window.cancelAnimationFrame(rafId.current);
      }
    };
  }, [threshold]);

  return { hidden, atTop };
}

export default useScrollDirection;
