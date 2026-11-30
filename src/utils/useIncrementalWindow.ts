import { useEffect, useRef, useState } from 'react';
import type React from 'react';

export function useIncrementalWindow(
  totalItems: number,
  resetKey: string,
  pageSize = 40,
  rootRef?: React.RefObject<HTMLElement | null>
) {
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisibleCount(pageSize);
  }, [resetKey, pageSize]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || visibleCount >= totalItems) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((prev) => Math.min(totalItems, prev + pageSize));
        }
      },
      {
        root: rootRef?.current ?? null,
        rootMargin: '320px',
      }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visibleCount, totalItems, pageSize, rootRef]);

  const loadMore = () => {
    setVisibleCount((prev) => Math.min(totalItems, prev + pageSize));
  };

  const ensureVisible = (index: number) => {
    setVisibleCount((prev) => Math.max(prev, index + 12));
  };

  return {
    visibleCount,
    hasMore: visibleCount < totalItems,
    remainingCount: Math.max(0, totalItems - visibleCount),
    loadMore,
    ensureVisible,
    sentinelRef,
  };
}
