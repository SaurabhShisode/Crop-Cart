import { useEffect, useRef, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { BillRows, CropPicture, Empty, Stepper } from '../components/bits';
import Page from '../components/Page';
import { Waking } from '../components/Waking';
import { api, ApiError, messageOf } from '../lib/api';
import { deliversTo, usePlace } from '../lib/place';
import { findPlace, minutesByRoad } from '../lib/maps';
import { FREE_DELIVERY_ABOVE, rupees } from '../lib/money';
import { useSession } from '../lib/session';
import { MAX_UNITS, useShop } from '../lib/shop';
import { load, save } from '../lib/storage';
import type { Order, User } from '../lib/types';

type Details = { name: string; email: string; phone: string; address: string };
const detailsKey = (user: User) => `cropcartDetails_${user.id}`;

export default function Checkout() {
  const { user } = useSession();
  return <Page title="Checkout"><h1 className="title-1 mb-6">Checkout</h1>{user ? <Form key={user.id} user={user} /> : <Guest />}</Page>;
}

function Guest() {
  const { units } = useShop();
  return (
    <div className="max-w-lg rounded-3xl bg-tint p-6 sm:p-8">
      <h2 className="title text-2xl">Log in to place your order</h2>
      <p className="mt-2 text-lg">{units > 0 ? 'Your cart comes with you.' : 'It lets you follow the order and cancel it if you need to.'}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link to="/login?next=/checkout" className="btn-main">Log in</Link>
        <Link to="/register?next=/checkout" className="btn-soft">Create an account</Link>
      </div>
    </div>
  );
}

function Form({ user }: { user: User }) {
  const { lines, units, bill, gone, clearGone, setUnits, clear, reload, state } = useShop();
  const place = usePlace();
  const navigate = useNavigate();
  const [details, setDetails] = useState<Details>(() => ({ phone: '', address: '', ...load<Partial<Details>>(detailsKey(user), {}), name: user.name, email: user.email }));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [minutes, setMinutes] = useState<number | null>(null);
  const measured = useRef('');
  const problemRef = useRef<HTMLParagraphElement>(null);

  const short = lines.filter(({ crop, units: count }) => crop.stock != null && count > crop.stock);
  const away = place?.pincode ? lines.filter(({ crop }) => !deliversTo(crop, place.pincode!)) : [];
  const blocked = short.length > 0 || gone.length > 0;

  // How long the road takes from the farthest farm. It is only a help, so when Google has no answer nothing is shown.
  const measure = async () => {
    const address = details.address.trim();
    const farms = [...new Map(lines.filter(({ crop }) => crop.location).map(({ crop }) => [`${crop.location!.latitude},${crop.location!.longitude}`, { lat: crop.location!.latitude, lng: crop.location!.longitude }])).values()].slice(0, 5);
    const key = JSON.stringify([address, farms]);
    if (address.length < 8 || farms.length === 0 || measured.current === key) return;
    measured.current = key;
    setMinutes(null);
    try {
      const home = await findPlace(address);
      const times = await Promise.all(farms.map((farm) => minutesByRoad(farm, home)));
      if (measured.current === key) setMinutes(times.every((time) => time !== null) ? Math.max(...(times as number[])) : null);
    } catch {
      // The order works without it.
    }
  };
  const first = useRef(true);
  useEffect(() => {
    // A remembered address can be measured as soon as the crops are there.
    if (!first.current || lines.length === 0) return;
    first.current = false;
    void measure();
  });

  const change = (field: keyof Details) => (event: { target: { value: string } }) => setDetails((current) => ({ ...current, [field]: event.target.value }));
  const fail = (text: string) => {
    setProblem(text);
    requestAnimationFrame(() => problemRef.current?.scrollIntoView({ block: 'center' }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || blocked || lines.length === 0) return;
    if (details.phone.replace(/\D/g, '').length < 10) return fail('Enter a phone number with at least 10 digits, so the farmer can reach you');
    setBusy(true);
    setProblem('');
    try {
      await api<{ order: Order }>('/orders', {
        body: {
          ...details,
          note: note.trim(),
          total: bill.total,
          ...(minutes && { deliveryTime: minutes }),
          items: lines.map(({ crop, units: count }) => ({ cropId: crop._id, quantityInCart: count })),
        },
      });
      save(detailsKey(user), { phone: details.phone, address: details.address });
      clear();
      void reload();
      toast.success('Order placed');
      navigate('/myorders', { replace: true });
    } catch (error) {
      // Prices or stock moved: fetch today's list, and the summary shows what is different.
      if (error instanceof ApiError && error.status === 409) await reload();
      fail(messageOf(error));
      setBusy(false);
    }
  };

  if (lines.length === 0 && gone.length === 0) {
    return state === 'ready' || units === 0 ? (
      <Empty art="crate" title="Your cart is empty">
        <Waking className="mb-3" />
        <Link to="/home" className="btn-main mt-3">Go to the shop</Link>
      </Empty>
    ) : <Waking />;
  }

  return (
    <form onSubmit={submit} className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_25rem]">
      <div className="grid gap-5 sm:grid-cols-2">
        <h2 className="title text-2xl sm:col-span-2">Where should it go?</h2>
        <div>
          <label htmlFor="name" className="label">Name</label>
          <input id="name" className="field" autoComplete="name" maxLength={100} required value={details.name} onChange={change('name')} />
        </div>
        <div>
          <label htmlFor="phone" className="label">Phone</label>
          <input id="phone" type="tel" inputMode="tel" className="field" autoComplete="tel" maxLength={20} required value={details.phone} onChange={change('phone')} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="email" className="label">Email for order updates</label>
          <input id="email" type="email" className="field" autoComplete="email" maxLength={200} required value={details.email} onChange={change('email')} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="address" className="label">Address with pincode</label>
          <textarea id="address" rows={3} className="field" autoComplete="street-address" maxLength={500} required value={details.address} onChange={change('address')} onBlur={measure} aria-describedby={minutes ? 'road' : undefined} />
          {minutes && <p id="road" className="mt-1.5 text-muted">About {minutes < 90 ? `${minutes} minutes` : `${Math.round(minutes / 60)} hours`} by road from the farm.</p>}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="note" className="label">Note for the farmer <span className="font-normal text-muted">(if you like)</span></label>
          <input id="note" className="field" maxLength={300} placeholder="Green tomatoes are fine" value={note} onChange={(event) => setNote(event.target.value)} />
        </div>
      </div>

      <aside className="rounded-3xl bg-sunk p-5 sm:p-6 lg:sticky lg:top-24" aria-label="Your order">
        <h2 className="title text-2xl">Your order</h2>
        <ul className="mt-2 divide-y divide-line">
          {lines.map(({ crop, units: count }) => (
            <li key={crop._id} className="py-3">
              <div className="flex items-center gap-3">
                <CropPicture crop={crop} className="h-14 w-14 rounded-xl" />
                <div className="min-w-0 flex-1 leading-snug">
                  <p className="truncate font-semibold">{crop.name}</p>
                  <p className="text-[15px] text-muted">{crop.quantity}</p>
                  <p className="num">{rupees(crop.price * count)}</p>
                </div>
                <Stepper units={count} name={crop.name} max={Math.min(MAX_UNITS, crop.stock ?? MAX_UNITS)} onChange={(next) => setUnits(crop, next)} />
              </div>
              {crop.stock != null && count > crop.stock && (
                <p className="mt-2 text-[15px] font-medium text-warn">
                  {crop.stock ? `Only ${crop.stock} left. ` : 'Just sold out. '}
                  <button type="button" className="underline underline-offset-4" onClick={() => setUnits(crop, crop.stock!)}>{crop.stock ? `Take ${crop.stock}` : 'Remove it'}</button>
                </p>
              )}
            </li>
          ))}
        </ul>
        {gone.length > 0 && <p className="mb-3 font-medium text-warn">{gone.join(', ')} {gone.length === 1 ? 'is' : 'are'} no longer sold. <button type="button" className="underline underline-offset-4" onClick={clearGone}>Remove</button></p>}
        {away.length > 0 && <p className="mb-3 text-[15px] text-muted">{away.map(({ crop }) => crop.name).join(', ')}: the farmer has not listed {place!.pincode} as a place they deliver to.</p>}
        <div className="border-t border-line pt-4"><BillRows bill={bill} /></div>
        {bill.deliveryFee > 0 && <p className="mt-2 text-[15px] text-muted">Delivery is free above {rupees(FREE_DELIVERY_ABOVE)}.</p>}
        {problem && <p ref={problemRef} className="mt-4 rounded-xl bg-warn/10 px-4 py-2.5 font-medium text-warn" role="alert">{problem}</p>}
        <button type="submit" className="btn-main mt-5 min-h-12 w-full text-lg" disabled={busy || blocked || lines.length === 0}>{busy ? 'Placing your order…' : `Place order for ${rupees(bill.total)}`}</button>
        <p className="mt-3 text-center text-[15px] text-muted">You pay when it arrives.</p>
      </aside>
    </form>
  );
}
