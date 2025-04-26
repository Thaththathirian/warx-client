import { useState, useEffect, useCallback } from 'react';

export const useResizeObserver = () => {
  const [dimensions, setDimensions] = useState<DOMRectReadOnly | null>(null);
  const [node, setNode] = useState<Element | null>(null);

  const ref = useCallback((node: Element | null) => {
    setNode(node);
  }, []);

  useEffect(() => {
    if (!node) return;

    const observer = new ResizeObserver((entries) => {
      if (entries[0]) {
        setDimensions(entries[0].contentRect);
      }
    });

    observer.observe(node);

    return () => {
      observer.unobserve(node);
    };
  }, [node]);

  return [ref, dimensions] as const;
};