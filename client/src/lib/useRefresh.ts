import { useEffect, useRef } from 'react';

/** Runs now, every minute while the page is in view, and when the person comes back to it. */
export function useRefresh(work: () => void, active = true) {
  const latest = useRef(work);
  useEffect(() => {
    latest.current = work;
  });
  useEffect(() => {
    latest.current();
  }, []);
  useEffect(() => {
    if (!active) return;
    const run = () => document.visibilityState === 'visible' && latest.current();
    const timer = setInterval(run, 60_000);
    document.addEventListener('visibilitychange', run);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', run);
    };
  }, [active]);
}
