import { FileDown } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { TYPES } from '../lib/cropBook';
import { rupees } from '../lib/money';
import { MONTHS } from '../lib/season';
import type { Analytics, FarmerOrder } from '../lib/types';

const compact = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });
const round = (value: number) => rupees(Math.round(value));

/** A clean number at or above the highest bar. */
function ceiling(value: number) {
  if (value <= 0) return 100;
  const step = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 4, 5, 10].map((times) => times * step).find((top) => top >= value)!;
}

type Bar = { label: string; full: string; earned: number; orders: number };

function Bars({ bars, title }: { bars: Bar[]; title: string }) {
  const [at, setAt] = useState<number | null>(null);
  const top = ceiling(Math.max(...bars.map((bar) => bar.earned)));
  const current = at === null ? null : bars[at];
  return (
    <figure>
      <figcaption className="min-h-7 text-muted" aria-live="polite">{current ? <><b className="font-semibold text-ink">{current.full}: {rupees(current.earned)}</b> from {current.orders} {current.orders === 1 ? 'order' : 'orders'}</> : title}</figcaption>
      <div className="mt-2 flex">
        <div className="flex h-52 flex-col justify-between pr-3 text-right text-sm leading-none text-muted tabular-nums" aria-hidden="true">
          {[1, 0.5, 0].map((part) => <span key={part} className="-translate-y-1/2 last:translate-y-1/2 first:translate-y-0">{top * part >= 10_000 ? `₹${compact.format(top * part)}` : round(top * part)}</span>)}
        </div>
        <div className="relative flex h-52 min-w-0 flex-1 border-b border-line">
          {[0, 50].map((line) => <span key={line} className="absolute inset-x-0 border-t border-line" style={{ top: `${line}%` }} aria-hidden="true" />)}
          {bars.map((bar, index) => (
            <button
              key={bar.full}
              type="button"
              className="group relative flex h-full min-w-0 flex-1 items-end justify-center px-px focus-visible:outline-offset-0"
              aria-label={`${bar.full}: ${rupees(bar.earned)} from ${bar.orders} orders`}
              onPointerEnter={() => setAt(index)}
              onPointerLeave={() => setAt(null)}
              onFocus={() => setAt(index)}
              onBlur={() => setAt(null)}
            >
              {bar.earned > 0 && <span className={`block w-full max-w-6 rounded-t bg-mark transition-opacity ${at !== null && at !== index ? 'opacity-40' : ''}`} style={{ height: `max(3px, ${(bar.earned / top) * 100}%)` }} />}
            </button>
          ))}
        </div>
      </div>
      <div className="flex" aria-hidden="true">
        <span className="invisible h-0 pr-3 text-sm">{top >= 10_000 ? `₹${compact.format(top)}` : round(top)}</span>
        <div className="flex min-w-0 flex-1 pt-1.5 text-center text-sm text-muted">{bars.map((bar) => <span key={bar.full} className="min-w-0 flex-1"><span className="sm:hidden">{bars.length > 7 ? bar.label[0] : bar.label}</span><span className="max-sm:hidden">{bar.label}</span></span>)}</div>
      </div>
    </figure>
  );
}

/** One row per name, as long as its share of the largest. */
function Shares({ title, rows }: { title: string; rows: { name: string; earned: number; note?: string }[] }) {
  const top = Math.max(...rows.map((row) => row.earned), 1);
  return (
    <section>
      <h3 className="title text-xl">{title}</h3>
      <ul className="mt-3 space-y-3.5">
        {rows.map((row) => (
          <li key={row.name}>
            <p className="flex justify-between gap-4"><span className="min-w-0 truncate font-medium">{row.name}{row.note && <span className="font-normal text-muted"> {row.note}</span>}</span><span className="num">{rupees(row.earned)}</span></p>
            <span className="mt-1 block h-2 rounded-r bg-mark" style={{ width: `max(4px, ${(row.earned / top) * 100}%)` }} aria-hidden="true" />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Money({ money, orders, name }: { money: Analytics; orders: FarmerOrder[]; name: string }) {
  const [week, setWeek] = useState(false);
  const [busy, setBusy] = useState(false);
  const change = money.lastMonthEarnings > 0 ? Math.round(((money.currentMonthEarnings - money.lastMonthEarnings) / money.lastMonthEarnings) * 100) : null;
  const month = new Date().getMonth();
  const bars: Bar[] = week
    ? money.weeklyLabels.map((day, index) => {
        const date = new Date(`${day}T00:00:00`);
        return { label: date.toLocaleDateString('en-IN', { weekday: 'short' }), full: date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }), earned: money.weeklyEarnings[index], orders: money.weeklyOrders[index] };
      })
    : MONTHS.map((full, index) => ({ label: full.slice(0, 3), full, earned: money.monthlyEarnings[index], orders: money.monthlyOrders[index] }));
  const byType = Object.entries(money.revenueByType).map(([type, earned]) => ({ name: TYPES[type] ?? 'Crops no longer listed', earned })).sort((a, b) => b.earned - a.earned);

  return (
    <div className="space-y-12">
      <section className="flex flex-wrap items-end gap-x-14 gap-y-6" aria-label="Your earnings">
        <div>
          <p className="text-lg text-muted">Earned in {MONTHS[month]}</p>
          <p className="title text-6xl">{round(money.currentMonthEarnings)}</p>
          <p className="mt-1 text-muted">from {money.currentMonthOrders} {money.currentMonthOrders === 1 ? 'order' : 'orders'}{change !== null && <>, {change === 0 ? 'the same as' : <><b className={`font-semibold ${change > 0 ? 'text-brand' : 'text-warn'}`}>{Math.abs(change)}% {change > 0 ? 'more' : 'less'}</b> than</>} {MONTHS[(month + 11) % 12]}</>}</p>
        </div>
        <div><p className="text-muted">{MONTHS[(month + 11) % 12]}</p><p className="title text-3xl">{round(money.lastMonthEarnings)}</p></div>
        <div><p className="text-muted">Since you started</p><p className="title text-3xl">{round(money.lifetimeEarnings)}</p></div>
        <button
          type="button"
          className="btn-soft sm:ml-auto"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await (await import('../lib/pdf')).saveFarmReport(name, money, orders);
            } catch {
              toast.error('The report could not be made. Please try again.');
            }
            setBusy(false);
          }}
        >
          <FileDown size={18} aria-hidden="true" />{busy ? 'Making it…' : 'Report as PDF'}
        </button>
      </section>
      <section aria-labelledby="over-time">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="over-time" className="title text-2xl">Earnings</h2>
          <div className="flex gap-2" role="group" aria-label="Period">
            <button type="button" className="chip" aria-pressed={!week} onClick={() => setWeek(false)}>This year</button>
            <button type="button" className="chip" aria-pressed={week} onClick={() => setWeek(true)}>Last 7 days</button>
          </div>
        </div>
        <Bars bars={bars} title={week ? 'Rupees earned each day' : 'Rupees earned each month'} />
      </section>
      {money.topCrops.length > 0 && (
        <div className="grid gap-x-14 gap-y-10 md:grid-cols-2">
          <Shares title="Top crops" rows={[...money.topCrops].sort((a, b) => b.earnings - a.earnings).map((crop) => ({ name: crop.cropName, earned: crop.earnings, note: `${crop.totalSold} sold` }))} />
          <Shares title="By kind" rows={byType} />
        </div>
      )}
      <p className="text-muted">What customers paid for your crops. Tax and delivery are not in here, and neither are cancelled orders.</p>
    </div>
  );
}
