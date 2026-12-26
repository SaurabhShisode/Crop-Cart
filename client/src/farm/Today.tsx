import { Mail, MapPin, Phone } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { CropPicture, Empty } from '../components/bits';
import { api, messageOf } from '../lib/api';
import { sayDay, sayTime } from '../lib/dates';
import { rupees } from '../lib/money';
import type { Crop, FarmerOrder, OrderStep } from '../lib/types';

const NEXT: Partial<Record<OrderStep, { to: OrderStep; action: string }>> = {
  placed: { to: 'packed', action: 'Mark as packed' },
  packed: { to: 'on_the_way', action: 'Mark as sent out' },
  on_the_way: { to: 'delivered', action: 'Mark as delivered' },
};
const GROUPS: { step: OrderStep; title: string }[] = [
  { step: 'placed', title: 'To pack' },
  { step: 'packed', title: 'Packed, ready to go' },
  { step: 'on_the_way', title: 'On the way' },
];

const earned = (order: FarmerOrder) => order.items.reduce((sum, item) => sum + item.price * item.quantityInCart, 0);

/** Everything that still has to be picked, added up across the orders nobody has packed yet. */
function PickingList({ orders, crops }: { orders: FarmerOrder[]; crops: Crop[] }) {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const list = new Map<string, { id: string; name: string; unit: string; units: number; orders: number }>();
  for (const order of orders) {
    for (const item of order.items) {
      if (item.status !== 'placed') continue;
      const line = list.get(item.cropId) ?? { id: item.cropId, name: item.name, unit: item.quantity, units: 0, orders: 0 };
      line.units += item.quantityInCart;
      line.orders += 1;
      list.set(item.cropId, line);
    }
  }
  if (list.size === 0) return null;
  return (
    <section className="rounded-3xl bg-tint p-5 sm:p-7" aria-labelledby="pick">
      <h2 id="pick" className="title text-2xl">To pick</h2>
      <ul className="mt-3 grid gap-x-10 sm:grid-cols-2">
        {[...list.values()].sort((a, b) => a.name.localeCompare(b.name)).map((line) => {
          const done = picked.has(`${line.id}:${line.units}`);
          return (
            <li key={line.id} className="border-b border-ink/10">
              <label className={`flex min-h-16 cursor-pointer items-center gap-3 py-2 ${done ? 'opacity-50' : ''}`}>
                <input
                  type="checkbox"
                  className="h-6 w-6 shrink-0 accent-brand"
                  checked={done}
                  onChange={() =>
                    setPicked((current) => {
                      const next = new Set(current);
                      if (!next.delete(`${line.id}:${line.units}`)) next.add(`${line.id}:${line.units}`);
                      return next;
                    })
                  }
                />
                <CropPicture crop={{ name: line.name, ...crops.find((crop) => crop._id === line.id) }} className="h-11 w-11 rounded-xl" />
                <span className="min-w-0 flex-1 leading-snug"><span className={`block font-semibold ${done ? 'line-through' : ''}`}>{line.name}</span><span className="text-[15px] text-muted">for {line.orders} {line.orders === 1 ? 'order' : 'orders'}</span></span>
                <span className="text-right leading-tight"><b className="title text-2xl tabular-nums">{line.units}</b> × {line.unit}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function OrderCard({ order, onMoved }: { order: FarmerOrder; onMoved: (order: FarmerOrder) => void }) {
  const [busy, setBusy] = useState(false);
  const next = NEXT[order.status as OrderStep];
  return (
    <li className="panel flex flex-col p-5">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="title text-xl">{order.name}</h3>
        <span className="title text-xl">{rupees(earned(order))}</span>
      </div>
      <p className="text-[15px] text-muted">Order {order._id.slice(-6)}, {sayDay(order.createdAt)} at {sayTime(order.createdAt)}</p>
      <ul className="mt-3 border-y border-line py-2">
        {order.items.map((item) => <li key={item.cropId} className="flex justify-between gap-4 py-0.5"><span className="font-medium">{item.name}</span><span className="whitespace-nowrap"><b className="num">{item.quantityInCart}</b> × {item.quantity}</span></li>)}
      </ul>
      {order.note && <p className="mt-3 break-words rounded-xl bg-[#ffdb4d]/30 px-3 py-2">“{order.note}”</p>}
      <div className="mt-3 space-y-1 text-[15px]">
        <p className="flex gap-2"><MapPin size={17} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" /><a className="break-words hover:underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address)}`} target="_blank" rel="noreferrer">{order.address}</a></p>
        <p className="flex flex-wrap gap-x-5">
          <a className="inline-flex min-h-9 items-center gap-2 hover:underline" href={`tel:${order.phone.replace(/[^\d+]/g, '')}`}><Phone size={17} className="text-muted" aria-hidden="true" />{order.phone}</a>
          <a className="inline-flex min-h-9 items-center gap-2 break-all hover:underline" href={`mailto:${order.email}`}><Mail size={17} className="shrink-0 text-muted" aria-hidden="true" />{order.email}</a>
        </p>
      </div>
      {next && (
        <button
          type="button"
          className="btn-main mt-4 self-start"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              onMoved(await api<FarmerOrder>(`/farmer/orders/${order._id}/status`, { method: 'PUT', body: { status: next.to } }));
            } catch (error) {
              toast.error(messageOf(error));
            }
            setBusy(false);
          }}
        >
          {busy ? 'Saving…' : next.action}
        </button>
      )}
    </li>
  );
}

export default function Today({ orders, crops, onMoved }: { orders: FarmerOrder[]; crops: Crop[]; onMoved: (order: FarmerOrder) => void }) {
  const [shown, setShown] = useState(10);
  const open = orders.filter((order) => order.status !== 'delivered' && order.status !== 'cancelled');
  const done = orders.filter((order) => order.status === 'delivered' || order.status === 'cancelled');
  return (
    <div className="space-y-12">
      {open.length === 0 && <Empty art="crate" title="Nothing to pack"><p>New orders show up here by themselves.</p></Empty>}
      <PickingList orders={open} crops={crops} />
      {GROUPS.map(({ step, title }) => {
        const list = open.filter((order) => order.status === step);
        return list.length > 0 && (
          <section key={step} aria-labelledby={step}>
            <h2 id={step} className="title mb-4 text-2xl">{title} <span className="text-muted">{list.length}</span></h2>
            <ul className="grid gap-5 md:grid-cols-2">{list.map((order) => <OrderCard key={order._id} order={order} onMoved={onMoved} />)}</ul>
          </section>
        );
      })}
      {done.length > 0 && (
        <section aria-labelledby="done">
          <h2 id="done" className="title mb-2 text-2xl">Finished</h2>
          <ul>
            {done.slice(0, shown).map((order) => (
              <li key={order._id} className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-line py-3">
                <span className="min-w-0"><b className="font-semibold">{order.name}</b> <span className="text-muted">{order.items.map((item) => `${item.quantityInCart} × ${item.name}`).join(', ')}</span></span>
                <span className="text-muted">{sayDay(order.createdAt)} {order.status === 'cancelled' ? <span className="tag-warn ml-2">Cancelled</span> : <b className="num ml-2 text-ink">{rupees(earned(order))}</b>}</span>
              </li>
            ))}
          </ul>
          {done.length > shown && <button type="button" className="btn-soft mt-4" onClick={() => setShown(shown + 20)}>Show more</button>}
        </section>
      )}
    </div>
  );
}
