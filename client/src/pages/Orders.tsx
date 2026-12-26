import { FileDown } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';
import { CropPicture, Empty, StarInput } from '../components/bits';
import Confirm from '../components/Confirm';
import NeedsLogin from '../components/NeedsLogin';
import Page from '../components/Page';
import { api, messageOf } from '../lib/api';
import { sayDay, sayTime } from '../lib/dates';
import { rupees } from '../lib/money';
import { useShop } from '../lib/shop';
import type { Order, OrderItem, OrderStep, User } from '../lib/types';
import { useRefresh } from '../lib/useRefresh';

const STEPS: { step: OrderStep; label: string }[] = [
  { step: 'placed', label: 'Placed' },
  { step: 'packed', label: 'Packed' },
  { step: 'on_the_way', label: 'On the way' },
  { step: 'delivered', label: 'Delivered' },
];
const stepLabel = (step: OrderStep) => STEPS.find((item) => item.step === step)!.label;

/** The cart rolls along as the farmer moves the order on. */
function Track({ status }: { status: OrderStep }) {
  const at = STEPS.findIndex((item) => item.step === status);
  return (
    <div className="pt-9" role="img" aria-label={`${stepLabel(status)}, step ${at + 1} of 4`}>
      <div className="relative mx-[12.5%] h-2 rounded-full bg-line">
        <div className="absolute inset-y-0 left-0 rounded-full bg-mark transition-[width] duration-700" style={{ width: `${(at / 3) * 100}%` }} />
        {STEPS.map((item, index) => <span key={item.step} className={`absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] ${index <= at ? 'border-mark bg-card' : 'border-line bg-card'}`} style={{ left: `${(index / 3) * 100}%` }} />)}
        <img src={logo} alt="" className="absolute bottom-1.5 h-9 w-9 -translate-x-1/2 transition-[left] duration-700 dark:brightness-150" style={{ left: `${(at / 3) * 100}%` }} />
      </div>
      <div className="mt-3 grid grid-cols-4 text-center text-[15px]" aria-hidden="true">
        {STEPS.map((item, index) => <span key={item.step} className={index === at ? 'font-semibold' : 'text-muted'}>{item.label}</span>)}
      </div>
    </div>
  );
}

type Review = { crop: string; rating: number; text: string };

function Rate({ item, review, onSaved }: { item: OrderItem; review?: Review; onSaved: (review: Review) => void }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [text, setText] = useState(review?.text ?? '');
  const [busy, setBusy] = useState(false);
  if (!open) return <button type="button" className="link min-h-11 shrink-0" onClick={() => setOpen(true)}>{review ? `You gave ${review.rating}★` : 'Rate it'}</button>;
  return (
    <form
      className="basis-full rounded-xl bg-sunk p-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!rating) return toast.error('Choose 1 to 5 stars');
        setBusy(true);
        try {
          onSaved(await api<Review>(`/crops/${item.cropId}/reviews`, { body: { rating, text } }));
          toast.success(`Thank you for rating ${item.name}`);
          setOpen(false);
        } catch (error) {
          toast.error(messageOf(error));
        }
        setBusy(false);
      }}
    >
      <StarInput name={item.name} value={rating} onChange={setRating} />
      <label className="sr-only" htmlFor={`text-${item.cropId}`}>How was it?</label>
      <textarea id={`text-${item.cropId}`} className="field mt-1" rows={2} maxLength={500} placeholder="How was it? (if you like)" value={text} onChange={(event) => setText(event.target.value)} />
      <div className="mt-3 flex gap-2"><button type="submit" className="btn-main" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button><button type="button" className="btn-quiet" onClick={() => setOpen(false)}>Close</button></div>
    </form>
  );
}

function OrderCard({ order, reviews, onReview, onChange }: { order: Order; reviews: Map<string, Review>; onReview: (review: Review) => void; onChange: (order: Order) => void }) {
  const { crops, add, setCartOpen } = useShop();
  const [cancelling, setCancelling] = useState(false);
  const [busy, setBusy] = useState(false);
  const mixed = order.status !== 'cancelled' && new Set(order.items.map((item) => item.status)).size > 1;

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
    } catch (error) {
      toast.error(messageOf(error));
    }
    setBusy(false);
  };
  const again = () => {
    const missing = order.items.filter((item) => {
      const crop = crops.find((other) => other._id === item.cropId);
      if (crop) add(crop, item.quantityInCart);
      return !crop;
    });
    if (missing.length) toast(`${missing.map((item) => item.name).join(', ')}: no longer sold`);
    if (missing.length < order.items.length) setCartOpen(true);
  };

  return (
    <li className="panel p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 className="title text-xl">{order.status === 'cancelled' ? 'Cancelled' : order.status === 'delivered' ? `Delivered${order.fulfilledAt ? ` ${sayDay(order.fulfilledAt)}` : ''}` : stepLabel(order.status)}</h3>
        <p className="text-muted">Order {order._id.slice(-6)}, {sayDay(order.createdAt)} at {sayTime(order.createdAt)}</p>
      </div>
      {order.status !== 'cancelled' && order.status !== 'delivered' && <Track status={order.status} />}
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {order.items.map((item) => (
          <li key={item.cropId} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
            <CropPicture crop={{ name: item.name, ...crops.find((crop) => crop._id === item.cropId) }} className="h-12 w-12 rounded-xl" />
            <span className="min-w-0 flex-1 leading-snug">
              <Link to={`/crop/${item.cropId}`} className="font-semibold hover:text-brand hover:underline">{item.name}</Link>
              <span className="block text-[15px] text-muted">{item.quantityInCart} × {item.quantity}{mixed && <span className="tag ml-2">{stepLabel(item.status)}</span>}</span>
            </span>
            {order.status === 'delivered' && <Rate item={item} review={reviews.get(item.cropId)} onSaved={onReview} />}
            <span className="num">{rupees(item.price * item.quantityInCart)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-muted"><b className="title text-xl text-ink">{rupees(order.total)}</b> with tax{order.deliveryFee ? ' and delivery' : ', free delivery'}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-quiet" onClick={() => run(async () => (await import('../lib/pdf')).saveInvoice(order))} disabled={busy}><FileDown size={18} aria-hidden="true" />Invoice</button>
          {order.items.every((item) => item.status === 'placed') && order.status === 'placed' && <button type="button" className="btn-quiet text-warn" onClick={() => setCancelling(true)}>Cancel order</button>}
          {order.status === 'on_the_way' && <button type="button" className="btn-main" disabled={busy} onClick={() => run(async () => onChange(await api<Order>(`/orders/${order._id}/fulfill`, { method: 'PATCH' })))}>I got it</button>}
          {(order.status === 'delivered' || order.status === 'cancelled') && <button type="button" className="btn-soft" onClick={again}>Order again</button>}
        </div>
      </div>
      <Confirm
        open={cancelling}
        title="Cancel this order?"
        text={`Order ${order._id.slice(-6)} for ${rupees(order.total)} will not be packed. This cannot be undone.`}
        action="Cancel the order"
        onClose={() => setCancelling(false)}
        onConfirm={() =>
          run(async () => {
            const { order: next } = await api<{ order: Order }>(`/orders/${order._id}`, { method: 'DELETE' }).finally(() => setCancelling(false));
            onChange(next);
            toast.success('Order cancelled');
          })
        }
      />
    </li>
  );
}

function List({ user }: { user: User }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [reviews, setReviews] = useState<Map<string, Review>>(new Map());
  const [problem, setProblem] = useState('');
  const [shown, setShown] = useState(10);
  const active = orders?.filter((order) => order.status !== 'delivered' && order.status !== 'cancelled') ?? [];
  const past = orders?.filter((order) => !active.includes(order)) ?? [];

  const fetchAll = () => {
    api<Order[]>(`/orders/user/${user.id}`).then(
      (list) => {
        setOrders(list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        setProblem('');
      },
      (error) => setProblem(messageOf(error))
    );
    api<Review[]>('/crops/reviews/mine').then((list) => setReviews(new Map(list.map((review) => [review.crop, review]))), () => {});
  };
  useRefresh(fetchAll, active.length > 0);

  const cards = (list: Order[]) => (
    <ul className="space-y-5">
      {list.map((order) => (
        <OrderCard
          key={order._id}
          order={order}
          reviews={reviews}
          onReview={(review) => setReviews((current) => new Map(current).set(review.crop, review))}
          onChange={(next) => setOrders((current) => current!.map((other) => (other._id === next._id ? next : other)))}
        />
      ))}
    </ul>
  );

  if (!orders) {
    return problem ? (
      <Empty art="crate" title="Your orders could not be loaded"><p>{problem}</p><button type="button" className="btn-main mt-5" onClick={fetchAll}>Try again</button></Empty>
    ) : (
      <div className="space-y-5" role="status" aria-label="Loading your orders"><div className="skeleton h-64 rounded-2xl" /><div className="skeleton h-40 rounded-2xl" /></div>
    );
  }
  if (orders.length === 0) {
    return <Empty art="crate" title="No orders yet"><p>Once you order, you can follow it here from the farm to your door.</p><Link to="/home" className="btn-main mt-5">Go to the shop</Link></Empty>;
  }
  return (
    <div className="space-y-12">
      {problem && <p className="rounded-xl bg-warn/10 px-4 py-2.5 font-medium text-warn" role="alert">{problem}</p>}
      {active.length > 0 && <section aria-label="Orders on their way">{cards(active)}</section>}
      {past.length > 0 && (
        <section aria-labelledby="past">
          <h2 id="past" className="title mb-4 text-2xl">Earlier orders</h2>
          {cards(past.slice(0, shown))}
          {past.length > shown && <button type="button" className="btn-soft mt-5" onClick={() => setShown(shown + 10)}>Show {Math.min(10, past.length - shown)} more</button>}
        </section>
      )}
    </div>
  );
}

export default function Orders() {
  return (
    <NeedsLogin>
      {(user) => <Page title="Orders"><div className="mx-auto max-w-3xl"><h1 className="title-1 mb-6">Your orders</h1><List key={user.id} user={user} /></div></Page>}
    </NeedsLogin>
  );
}
