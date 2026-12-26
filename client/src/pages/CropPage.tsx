import { ChevronLeft, MapPin, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CropPicture, Empty, Stars } from '../components/bits';
import { AddButton, CropGrid, Price } from '../components/CropCard';
import Page from '../components/Page';
import PriceHistory from '../components/PriceHistory';
import { api, ApiError, messageOf } from '../lib/api';
import { bookFor, isSoldOut, TYPES } from '../lib/cropBook';
import { sayDay, sayMonth } from '../lib/dates';
import { deliversTo, kmTo, sayKm, usePlace } from '../lib/place';
import { MONTHS } from '../lib/season';
import { useShop } from '../lib/shop';
import type { CropPage as FullCrop } from '../lib/types';

/** "November to March", also when the harvest runs over new year. */
function sayMonths(months: number[]) {
  const starts = months.filter((month) => !months.includes(((month + 10) % 12) + 1));
  if (starts.length === 0) return 'all year';
  return starts
    .map((start) => {
      let end = start;
      while (months.includes((end % 12) + 1)) end = (end % 12) + 1;
      return start === end ? MONTHS[start - 1] : `${MONTHS[start - 1]} to ${MONTHS[end - 1]}`;
    })
    .join(', and ');
}

export default function CropPage() {
  const { id = '' } = useParams();
  const { crops } = useShop();
  const place = usePlace();
  const [full, setFull] = useState<FullCrop | null>(null);
  const [problem, setProblem] = useState<{ gone: boolean; text: string } | null>(null);

  useEffect(() => {
    const request = new AbortController();
    setFull(null);
    setProblem(null);
    api<FullCrop>(`/crops/${encodeURIComponent(id)}`, { signal: request.signal }).then(setFull, (error) => {
      if (!request.signal.aborted) setProblem({ gone: error instanceof ApiError && error.status === 404, text: messageOf(error) });
    });
    return () => request.abort();
  }, [id]);

  // The price list already has most of it, so the page is there at once and the rest joins later.
  const listed = crops.find((crop) => crop._id === id);
  const crop = listed ?? full;
  const back = <Link to="/home" className="-ml-1 mb-4 inline-flex min-h-11 items-center gap-1 font-semibold text-brand hover:underline"><ChevronLeft size={20} aria-hidden="true" />Shop</Link>;

  if (!crop || problem?.gone) {
    return (
      <Page title="Crop">
        {back}
        {problem ? (
          <Empty art="crate" title={problem.gone ? 'This crop is no longer sold' : 'This page could not be loaded'}>
            <p>{problem.gone ? 'The farmer has taken it off the shop.' : problem.text}</p>
            <Link to="/home" className="btn-main mt-5">See what is on sale</Link>
          </Empty>
        ) : (
          <div className="grid gap-10 md:grid-cols-2" role="status" aria-label="Loading"><div className="skeleton aspect-[5/4] rounded-3xl" /><div className="space-y-4"><div className="skeleton h-12 w-2/3" /><div className="skeleton h-6 w-1/3" /><div className="skeleton h-12 w-1/2" /></div></div>
        )}
      </Page>
    );
  }

  const book = bookFor(crop.name);
  const km = kmTo(place, crop);
  const others = crops.filter((other) => other._id !== crop._id && (book ? bookFor(other.name) === book : other.name === crop.name));
  const more = crops.filter((other) => other._id !== crop._id && other.farmer === crop.farmer && !others.includes(other) && !isSoldOut(other)).slice(0, 4);
  const facts: [string, string][] = [
    ['Sold as', crop.quantity],
    ['Kind', TYPES[crop.type] ?? crop.type],
    ['Availability', isSoldOut(crop) ? 'Sold out' : crop.stock != null ? `${crop.stock} left` : crop.availability],
    ...(book?.months ? ([['Usual harvest', sayMonths(book.months)]] as [string, string][]) : []),
    ...(crop.regionPincodes.length ? ([['Delivers to', crop.regionPincodes.join(', ')]] as [string, string][]) : []),
  ];

  return (
    <Page title={crop.name}>
      {back}
      <div className="grid gap-x-12 gap-y-7 md:grid-cols-2">
        <CropPicture crop={crop} className="aspect-[5/4] self-start rounded-3xl" />
        <div>
          <h1 className="title-1">{crop.name}</h1>
          {book && <p lang="hi" className="mt-1 text-2xl text-muted">{book.hi}</p>}
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-lg text-muted">
            {crop.farmerName && <span>From <Link to={`/farmer/${crop.farmer}`} className="link">{crop.farmerName}</Link></span>}
            {km !== null && <span className="inline-flex items-center gap-1"><MapPin size={17} aria-hidden="true" />{sayKm(km)} away</span>}
            {crop.rating && <Stars rating={crop.rating} />}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
            <p><Price crop={crop} className="text-5xl" /><span className="mt-1 block text-muted">for {crop.quantity}</span></p>
            <AddButton crop={crop} main />
          </div>
          {place?.pincode && !deliversTo(crop, place.pincode) && <p className="mt-4 rounded-xl bg-warn/10 px-4 py-2.5 font-medium text-warn">This farmer has not listed {place.pincode} as a place they deliver to.</p>}
          <dl className="mt-7 border-t border-line">
            {facts.map(([name, value]) => (
              <div key={name} className="flex gap-4 border-b border-line py-2.5"><dt className="w-32 shrink-0 text-muted">{name}</dt><dd className="min-w-0 break-words font-medium">{value}</dd></div>
            ))}
          </dl>
        </div>
      </div>

      {full && (full.priceHistory.length > 0 || full.reviews.length > 0 || full.farmerInfo) && (
        <div className="mt-14 grid gap-x-12 gap-y-12 md:grid-cols-2">
          <div className="space-y-12">
            <PriceHistory crop={full} />
            {full.farmerInfo && (
              <section aria-labelledby="farmer">
                <h2 id="farmer" className="title text-2xl">Who grows it</h2>
                <Link to={`/farmer/${full.farmerInfo.id}`} className="panel mt-4 block px-5 py-4 transition-colors hover:border-brand">
                  <span className="title block text-xl">{full.farmerInfo.name}</span>
                  <span className="text-muted">{full.farmerInfo.crops} {full.farmerInfo.crops === 1 ? 'crop' : 'crops'} on sale{full.farmerInfo.since && `, selling here since ${sayMonth(full.farmerInfo.since)}`}</span>
                </Link>
              </section>
            )}
          </div>
          <section aria-labelledby="reviews">
            <h2 id="reviews" className="title text-2xl">What buyers say</h2>
            {full.reviews.length === 0 ? (
              <p className="mt-3 text-muted">No ratings yet. You can rate it under Orders once it has reached you.</p>
            ) : (
              <ul className="mt-2">
                {full.reviews.map((review) => (
                  <li key={review._id} className="border-b border-line py-4">
                    <p className="flex items-center gap-2">
                      <span className="flex" role="img" aria-label={`${review.rating} of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={17} className={star <= review.rating ? 'fill-[#f5b301] text-[#f5b301]' : 'text-line'} />)}</span>
                      <b className="font-semibold">{review.by}</b> <span className="text-muted">{sayDay(review.at)}</span>
                    </p>
                    {review.text && <p className="mt-1.5 break-words">{review.text}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
      {others.length > 0 && <section className="mt-16" aria-labelledby="others"><h2 id="others" className="title-2 mb-6">From other farmers</h2><CropGrid crops={others} /></section>}
      {more.length > 0 && <section className="mt-16" aria-labelledby="more"><h2 id="more" className="title-2 mb-6">{crop.farmerName ? `More from ${crop.farmerName}` : 'More from this farmer'}</h2><CropGrid crops={more} showFarmer={false} /></section>}
    </Page>
  );
}
