import { LocateFixed, MapPin, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { findPlace, MAPS_FAILED } from '../lib/maps';
import { askBrowserForPlace, setPlace, usePlace } from '../lib/place';

/** Where the customer is, by pincode, by area name or from the browser. */
export default function PlacePicker() {
  const place = usePlace();
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setProblem('');
    try {
      await work();
      setTyped('');
    } catch (error) {
      const { message } = error as Error;
      setProblem(message === MAPS_FAILED ? 'Area names cannot be looked up right now. A pincode or “Locate me” still works.' : message);
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = typed.trim();
    if (/^\d{6}$/.test(text)) {
      // The pincode alone is enough to know who delivers there. The distance is a bonus.
      setPlace({ label: text, pincode: text });
      setTyped('');
      setProblem('');
      findPlace(`${text}, India`).then((spot) => setPlace({ label: text, pincode: text, ...spot }), () => {});
    } else if (/^\d+$/.test(text) || text.length < 3) {
      setProblem('Type a 6-digit pincode or the name of your area');
    } else {
      void run(async () => setPlace({ label: text, ...(await findPlace(`${text}, India`)) }));
    }
  };

  if (place) {
    return (
      <p className="flex min-h-11 items-center gap-1.5">
        <MapPin size={18} className="shrink-0 text-brand" aria-hidden="true" />
        <span className="truncate">Delivering to <b className="font-semibold">{place.label}</b></span>
        <button type="button" className="btn-icon" onClick={() => setPlace(null)} aria-label="Change where to deliver"><X size={18} /></button>
      </p>
    );
  }
  return (
    <div>
      <form onSubmit={submit} className="flex gap-2">
        <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-none">
          <MapPin size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input className="field pl-10" aria-label="Your pincode or area" placeholder="Pincode or area" autoComplete="postal-code" value={typed} maxLength={80} onChange={(event) => setTyped(event.target.value)} />
        </div>
        <button type="submit" className="btn-soft" disabled={busy}>{busy ? 'Finding…' : 'Set'}</button>
        <button type="button" className="btn-soft px-0 max-sm:w-11 sm:px-4" disabled={busy} onClick={() => run(async () => setPlace({ label: 'your location', ...(await askBrowserForPlace()) }))}>
          <LocateFixed size={18} aria-hidden="true" /><span className="sr-only sm:not-sr-only">Locate me</span>
        </button>
      </form>
      {problem && <p className="mt-1.5 text-[15px] font-medium text-warn" role="alert">{problem}</p>}
    </div>
  );
}
