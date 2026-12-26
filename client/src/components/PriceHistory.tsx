import { useState } from 'react';
import { sayDay } from '../lib/dates';
import { rupees } from '../lib/money';
import type { CropPage } from '../lib/types';

/** What this crop has cost before. Each bar is one price, as tall as the price and labelled with when it applied. */
export default function PriceHistory({ crop }: { crop: CropPage }) {
  const [asTable, setAsTable] = useState(false);
  const past = crop.priceHistory.slice(-7);
  if (past.length === 0) return null;
  const from = [crop.priceHistory.length > past.length ? crop.priceHistory.at(-past.length - 1)!.at : crop.createdAt, ...past.map((entry) => entry.at)];
  const bars = [...past.map((entry) => entry.price), crop.price].map((price, index, all) => {
    const start = from[index];
    const now = index === all.length - 1;
    return { price, now, when: now ? `Since ${sayDay(start!)}` : `Until ${sayDay(from[index + 1]!)}` };
  });
  const top = Math.max(...bars.map((bar) => bar.price));

  return (
    <section aria-labelledby="price-history">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="price-history" className="title text-2xl">What it cost before</h2>
        <button type="button" className="link" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>{asTable ? 'Show bars' : 'Show as table'}</button>
      </div>
      {asTable ? (
        <table className="mt-3 w-full max-w-sm">
          <thead className="sr-only"><tr><th>When</th><th>Price</th></tr></thead>
          <tbody>{bars.map((bar, index) => <tr key={index} className="border-b border-line"><td className="py-2">{bar.when}</td><td className="num text-right">{rupees(bar.price)}</td></tr>)}</tbody>
        </table>
      ) : (
        <ol className="mt-4 flex items-end gap-3 border-b border-line sm:gap-5">
          {bars.map((bar, index) => (
            <li key={index} className="flex w-16 flex-col items-center gap-1.5 sm:w-20" title={`${rupees(bar.price)}, ${bar.when.toLowerCase()}`}>
              <span className="num">{rupees(bar.price)}</span>
              <span className={`w-6 rounded-t ${bar.now ? 'bg-mark' : 'bg-mark/35'}`} style={{ height: `${Math.max(6, (bar.price / top) * 110)}px` }} />
            </li>
          ))}
        </ol>
      )}
      {!asTable && (
        <div className="mt-1.5 flex gap-3 text-center text-sm leading-tight text-muted sm:gap-5" aria-hidden="true">
          {bars.map((bar, index) => <span key={index} className="w-16 sm:w-20">{bar.when}</span>)}
        </div>
      )}
    </section>
  );
}
