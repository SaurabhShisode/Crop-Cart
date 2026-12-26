import { useEffect, useState } from 'react';
import { useShop } from '../lib/shop';

/** The free server sleeps when nobody is shopping, so the first visit of the day can wait up to a minute. */
export function Waking({ className = '' }: { className?: string }) {
  const { state, problem, reload } = useShop();
  const [slow, setSlow] = useState(false);
  const [trying, setTrying] = useState(false);
  useEffect(() => {
    if (state !== 'loading') return;
    const timer = setTimeout(() => setSlow(true), 3500);
    return () => clearTimeout(timer);
  }, [state]);

  if (state === 'failed') {
    return (
      <div className={`flex flex-wrap items-center gap-3 ${className}`} role="alert">
        <p>{problem}</p>
        <button
          type="button"
          className="btn-soft"
          disabled={trying}
          onClick={async () => {
            setTrying(true);
            await reload();
            setTrying(false);
          }}
        >
          {trying ? 'Trying…' : 'Try again'}
        </button>
      </div>
    );
  }
  if (state === 'loading' && slow) {
    return <p className={className} role="status">The server is starting up. The first visit after a quiet spell can take up to a minute.</p>;
  }
  return null;
}
