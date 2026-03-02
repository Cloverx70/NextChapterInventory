import { useEffect, useRef } from "react";

export function useInfiniteScrollInContainer(
  containerRef: React.RefObject<HTMLElement>,
  onReachEnd: () => void,
  enabled: boolean,
) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const rootEl = containerRef.current;
    const sentinel = sentinelRef.current;
    if (!rootEl || !sentinel) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) onReachEnd();
      },
      { root: rootEl, rootMargin: "250px" },
    );

    obs.observe(sentinel);
    return () => obs.disconnect();
  }, [enabled, onReachEnd, containerRef]);

  return sentinelRef;
}
