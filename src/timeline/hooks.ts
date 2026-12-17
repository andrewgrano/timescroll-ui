import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

/** React 18 warns about useLayoutEffect when it renders on a server. */
export const useBrowserLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Keeps track of the size of an element. Starts with a guess, for rendering on a server. */
export const useSize = (ref: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ width: 800, height: 600, isMeasured: false });

  useBrowserLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const { paddingTop, paddingBottom } = getComputedStyle(element);
      const width = element.offsetWidth;
      const height =
        element.clientHeight -
        (parseFloat(paddingTop) || 0) -
        (parseFloat(paddingBottom) || 0);
      // A hidden element has no size. Keep the last one until it shows again.
      if (width <= 0 || height <= 0) return;
      setSize((size) =>
        size.isMeasured && size.width === width && size.height === height
          ? size
          : { width, height, isMeasured: true },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
};

const readDuration = (element: HTMLElement | null) => {
  if (!element) return 0;
  const value = getComputedStyle(element).getPropertyValue('--ts-duration-slow').trim();
  // Build tools can shorten 320ms to .32s.
  return (parseFloat(value) || 0) * (value.endsWith('ms') ? 1 : 1000);
};

/**
 * Moves from one zoom to the next over `--ts-duration-slow`, which is 0 when someone prefers
 * reduced motion. CSS can't do this, because the scroll position has to move along with it.
 */
export const useSmoothZoom = (zoom: number, ref: RefObject<HTMLElement | null>) => {
  const [current, setCurrent] = useState(zoom);
  const latest = useRef(zoom);

  useEffect(() => {
    const from = latest.current;
    if (from === zoom) return;
    const duration = readDuration(ref.current);
    const startTime = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = duration
        ? Math.min(1, Math.max(0, now - startTime) / duration)
        : 1;
      const eased = 1 - (1 - progress) ** 3;
      // Multiplying by equal steps makes zooming feel even.
      latest.current = progress === 1 ? zoom : from * (zoom / from) ** eased;
      setCurrent(latest.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [zoom, ref]);

  return current;
};
