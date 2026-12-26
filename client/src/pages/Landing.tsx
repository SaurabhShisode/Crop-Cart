import { useForm, ValidationError } from '@formspree/react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import farmer from '../assets/farmer.webp';
import { CropPicture, Stars } from '../components/bits';
import { CropGrid } from '../components/CropCard';
import DishFinder from '../components/DishFinder';
import Footer from '../components/Footer';
import TopBar from '../components/TopBar';
import { Waking } from '../components/Waking';
import { bookFor, isInSeason, isSoldOut, TYPES, typeRank } from '../lib/cropBook';
import { rupees } from '../lib/money';
import { STALL, TYPE_PICTURES } from '../lib/pictures';
import { MONTHS } from '../lib/season';
import { useShop } from '../lib/shop';
import type { Crop } from '../lib/types';

const cheapestLike = (crops: Crop[], name: string) =>
  crops.filter((crop) => bookFor(crop.name) === bookFor(name) && !isSoldOut(crop)).sort((a, b) => a.price - b.price)[0];

const shortUnit = (crop: Crop) => crop.quantity.replace(/^1 /, '').replace(/\s*\(.*\)/, '');

/** One crate on the stall. Tapping it puts one in the cart. */
function Crate({ name, image }: { name: string; image: string }) {
  const { crops, addByName, unitsOf } = useShop();
  const crop = useMemo(() => cheapestLike(crops, name), [crops, name]);
  const units = crop ? unitsOf(crop._id) : 0;
  return (
    <button
      type="button"
      onClick={() => addByName(name)}
      aria-label={crop ? `Add ${name}, ${rupees(crop.price)} for ${crop.quantity}` : `Add ${name}`}
      className="group relative rounded-lg bg-[#b9783f] p-[5px] shadow-[inset_0_0_0_2px_#8f5a2c,0_10px_18px_-6px_rgb(0_0_0/0.5)] transition-transform duration-200 hover:-translate-y-1.5 focus-visible:outline-[#ffdb4d]"
    >
      <CropPicture crop={{ name, image: crop?.image || image }} className="aspect-square rounded shadow-[inset_0_0_14px_rgb(0_0_0/0.6)]" />
      <span className="pointer-events-none absolute inset-[5px] rounded shadow-[inset_0_6px_14px_rgb(0_0_0/0.5)]" aria-hidden="true" />
      <span className="price-card absolute -bottom-1.5 left-2 px-2 pb-1 pt-1.5 text-left shadow-[0_3px_6px_rgb(0_0_0/0.35)] sm:left-3 sm:px-2.5">
        <span className="block text-sm font-semibold sm:text-base sm:leading-none">{name}</span>
        {crop && <span className="mt-0.5 block text-lg leading-none sm:text-xl sm:leading-none">{rupees(crop.price)}<small className="whitespace-nowrap text-sm font-semibold"> / {shortUnit(crop)}</small></span>}
      </span>
      <span className={`absolute right-3 top-3 flex h-8 min-w-8 items-center justify-center rounded-full px-1 font-bold transition-opacity ${units ? 'bg-brand text-on-brand' : 'bg-white text-[#0f763c] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`} aria-hidden="true">
        {units ? <span className="flex items-center pl-0.5 pr-1 text-base tabular-nums"><Check size={15} strokeWidth={3.5} />{units}</span> : <Plus size={18} strokeWidth={3} />}
      </span>
    </button>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-field text-white" aria-labelledby="top">
      {/* The first column is the page margin, so the text starts under the logo at any width and the stall gets the rest. */}
      <div className="grid lg:min-h-[36rem] lg:grid-cols-[max(0px,calc(50%-36rem))_33rem_minmax(0,1fr)]">
        <div className="self-center px-4 pb-8 pt-10 sm:px-6 lg:col-start-2 lg:py-16">
          <h1 id="top" className="title text-[2.7rem] sm:text-6xl xl:text-[4.4rem]">Fresh from the farm, at the farmer’s price</h1>
          <p className="mt-4 max-w-md text-xl leading-normal text-[#d9eeda]">Vegetables, milk, grains and spices from the people who grow them.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/home" className="btn min-h-12 bg-white px-6 text-lg text-[#0b5730] hover:bg-[#ffdb4d]">Start shopping</Link>
            <Link to="/farmer-register" className="btn min-h-12 border-2 border-white/60 px-6 text-lg text-white hover:border-white hover:bg-white/10">Sell your crops</Link>
          </div>
        </div>
        {/* The stall runs off the edges, so it looks like there is more of it. */}
        <div className="relative max-lg:h-[25rem] max-sm:h-[21.5rem]">
          <div className="absolute left-1/2 top-3 grid w-[116%] -translate-x-1/2 -rotate-3 grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 lg:-top-6 lg:left-4 lg:w-[116%] lg:translate-x-0 lg:grid-cols-3 xl:grid-cols-4 min-[2560px]:grid-cols-5">
            {STALL.map((item) => <Crate key={item.name} {...item} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

function Aisles() {
  const { crops } = useShop();
  const types = crops.length ? [...new Set(crops.map((crop) => crop.type))].sort((a, b) => typeRank(a) - typeRank(b)) : Object.keys(TYPE_PICTURES);
  return (
    <nav className="wrap mt-10 sm:mt-14" aria-label="Kinds of food">
      <ul className="no-scrollbar -mx-4 flex gap-5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:justify-between sm:gap-6 sm:px-0">
        {types.map((type) => (
          <li key={type}>
            <Link to={`/home?type=${type}`} className="group flex w-24 flex-col items-center text-center sm:w-36">
              <CropPicture crop={{ name: type, type, image: TYPE_PICTURES[type] ?? crops.find((crop) => crop.type === type)?.image }} className="aspect-square w-full rounded-full ring-1 ring-inset ring-line [&>img]:mix-blend-multiply dark:[&>img]:mix-blend-normal [&>*]:transition-transform [&>*]:duration-300 group-hover:[&>*]:scale-110" />
              <span className="mt-2.5 text-base font-semibold leading-tight group-hover:text-brand sm:text-lg sm:leading-tight">{TYPES[type] ?? type}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const More = ({ to, children }: { to: string; children: string }) => (
  <Link to={to} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand hover:underline hover:underline-offset-4">{children}<ArrowRight size={18} aria-hidden="true" /></Link>
);

function InSeason() {
  const { crops, state } = useShop();
  const list = useMemo(() => {
    // One of each kind, at its cheapest.
    const kinds = new Set<unknown>();
    const fresh = crops
      .filter((crop) => !isSoldOut(crop))
      .sort((a, b) => a.price - b.price)
      .filter((crop) => {
        const kind = bookFor(crop.name) ?? crop.name;
        return !kinds.has(kind) && kinds.add(kind);
      })
      .sort((a, b) => typeRank(a.type) - typeRank(b.type));
    const inSeason = fresh.filter((crop) => isInSeason(crop.name));
    // A thin month is filled up with what else is on sale.
    return [...inSeason, ...fresh.filter((crop) => !inSeason.includes(crop))].slice(0, 8);
  }, [crops]);
  return (
    <section className="wrap mt-16 sm:mt-20" aria-labelledby="season">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 id="season" className="title-2">Fresh this {MONTHS[new Date().getMonth()]}</h2>
        <More to="/home">See everything</More>
      </div>
      <Waking className="mb-5 text-muted" />
      {list.length === 0 && state === 'loading' ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => <div key={index}><div className="skeleton aspect-square rounded-2xl" /><div className="skeleton mt-3 h-5 w-2/3" /><div className="skeleton mt-2 h-7 w-1/3" /></div>)}
        </div>
      ) : (
        <CropGrid crops={list} className="sm:grid-cols-3 lg:grid-cols-4" />
      )}
    </section>
  );
}

function Cook() {
  return (
    <section className="mt-20 bg-sunk py-14 [--paper:var(--sunk)] sm:mt-24 sm:py-20" aria-labelledby="cook">
      <div className="wrap">
        <h2 id="cook" className="title-2">What are you cooking?</h2>
        <p className="mb-6 mt-2 max-w-xl text-lg text-muted">Pick a dish and get everything that goes in it, in one go.</p>
        <DishFinder />
      </div>
    </section>
  );
}

function Farmers() {
  const { crops } = useShop();
  const farms = useMemo(() => {
    const map = new Map<string, Crop[]>();
    for (const crop of crops) map.set(crop.farmer, [...(map.get(crop.farmer) ?? []), crop]);
    return [...map.values()].sort((a, b) => b.length - a.length).slice(0, 3);
  }, [crops]);
  if (farms.length === 0) return null;
  return (
    <section className="wrap mt-20 sm:mt-24" aria-labelledby="farmers">
      <h2 id="farmers" className="title-2">Who grows it</h2>
      <ul className={`mt-6 grid gap-6 ${farms.length > 2 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {farms.map((list) => {
          const rated = list.filter((crop) => crop.rating);
          const count = rated.reduce((sum, crop) => sum + crop.rating!.count, 0);
          const average = count ? rated.reduce((sum, crop) => sum + crop.rating!.average * crop.rating!.count, 0) / count : 0;
          return (
            <li key={list[0].farmer}>
              <Link to={`/farmer/${list[0].farmer}`} className="group block overflow-hidden rounded-2xl border border-line bg-card transition-colors hover:border-brand">
                <div className="grid grid-cols-3 gap-0.5">
                  {list.slice(0, 3).map((crop) => <CropPicture key={crop._id} crop={crop} className="aspect-[4/3]" />)}
                </div>
                <div className="flex items-center justify-between gap-4 px-5 py-4">
                  <div>
                    <h3 className="title text-2xl">{list[0].farmerName ?? 'A farmer'}</h3>
                    <p className="flex flex-wrap gap-x-3 text-muted">{list.length} {list.length === 1 ? 'crop' : 'crops'} on sale{count > 0 && <Stars rating={{ average, count }} />}</p>
                  </div>
                  <ArrowRight size={22} className="shrink-0 text-brand transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Sell() {
  return (
    <section className="mt-20 bg-[#f8e2b8] text-[#1d3323] sm:mt-24" aria-labelledby="sell">
      <div className="mx-auto grid max-w-[90rem] items-stretch lg:grid-cols-2 min-[1441px]:max-w-6xl min-[1441px]:px-6">
        <img src={farmer} alt="A farmer handing a crate of tomatoes to a customer at a market stall" width={900} height={900} loading="lazy" className="h-72 w-full object-cover object-[50%_60%] sm:h-96 lg:h-full lg:max-h-[34rem]" />
        <div className="self-center px-4 py-12 sm:px-6 lg:px-16">
          <h2 id="sell" className="title-2">Grow something? Sell it here.</h2>
          <ul className="mt-5 max-w-lg space-y-3 text-lg leading-snug">
            {[
              'You set the price and keep all of it. Tax and delivery are paid by the customer.',
              'One picking list each morning, added up across every order.',
              'Enter your stock, and selling stops by itself when it runs out.',
            ].map((text) => (
              <li key={text} className="flex gap-3"><Check size={22} strokeWidth={3} className="mt-0.5 shrink-0 text-[#0f763c]" aria-hidden="true" />{text}</li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/farmer-register" className="btn min-h-12 bg-[#0b5730] px-6 text-lg text-white hover:bg-[#0f763c]">Start selling</Link>
            <Link to="/farmer-login" className="btn min-h-12 border-2 border-[#0b5730] px-6 text-lg text-[#0b5730] hover:bg-[#0b5730] hover:text-white">Log in</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const QUESTIONS = [
  ['How do I pay?', 'When your order arrives. CropCart takes no payment online.'],
  ['What does delivery cost?', '₹50, or nothing when the items come to more than ₹299. The 18% tax is shown before you order, so the total you see is the total you pay.'],
  ['Where is my order?', 'Under Orders. The farmer marks it packed, on the way and delivered, and each step shows there.'],
  ['Can I cancel?', 'Yes, until a farmer has packed it.'],
  ['Who sets the prices?', 'Each farmer sets their own. If a price changes while something is in your cart, you are told before the order goes through.'],
  ['Something arrived bad. What now?', 'Rate it under Orders so others know, and write to us with your order number.'],
];

function Help() {
  const [state, handleSubmit] = useForm('movwjepn');
  return (
    <div className="wrap mt-20 grid gap-x-16 gap-y-16 sm:mt-24 lg:grid-cols-[1.1fr_1fr]">
      <section id="questions" aria-labelledby="questions-title">
        <h2 id="questions-title" className="title-2">Good to know</h2>
        <div className="mt-4">
          {QUESTIONS.map(([question, answer]) => (
            <details key={question} className="group border-b border-line">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-2 text-lg font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
                {question}<Plus size={22} className="shrink-0 text-brand transition-transform group-open:rotate-45" aria-hidden="true" />
              </summary>
              <p className="max-w-prose pb-4 text-lg text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section id="contact-us" aria-labelledby="contact-title">
        <h2 id="contact-title" className="title-2">Write to us</h2>
        {state.succeeded ? (
          <p className="mt-5 rounded-2xl bg-tint p-5 text-lg font-medium" role="status">Your message is sent. The reply will come by email.</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="label">Name</label>
              <input id="name" name="name" className="field" autoComplete="name" required />
            </div>
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" name="email" type="email" className="field" autoComplete="email" required />
              <ValidationError prefix="Email" field="email" errors={state.errors} className="mt-1 text-warn" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="message" className="label">Message</label>
              <textarea id="message" name="message" rows={4} className="field" placeholder="Include your order number if it is about an order" required />
              <ValidationError prefix="Message" field="message" errors={state.errors} className="mt-1 text-warn" />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className="btn-main" disabled={state.submitting}>{state.submitting ? 'Sending…' : 'Send message'}</button>
              <ValidationError errors={state.errors} className="mt-2 text-warn" />
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

export default function Landing() {
  const { hash } = useLocation();
  useEffect(() => {
    document.title = 'CropCart | Fresh from the farm';
  }, []);
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <TopBar />
      <main id="main">
        <Hero />
        <Aisles />
        <InSeason />
        <Cook />
        <Farmers />
        <Sell />
        <Help />
      </main>
      <Footer />
    </>
  );
}
