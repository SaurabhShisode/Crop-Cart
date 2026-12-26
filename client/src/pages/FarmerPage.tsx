import { MapPin, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CropPicture, Empty } from '../components/bits';
import { CropGrid } from '../components/CropCard';
import Page from '../components/Page';
import { api, ApiError, messageOf } from '../lib/api';
import { isSoldOut, typeRank } from '../lib/cropBook';
import { sayMonth } from '../lib/dates';
import { kmTo, sayKm, usePlace } from '../lib/place';
import { useShop } from '../lib/shop';
import type { FarmerShop } from '../lib/types';

export default function FarmerPage() {
  const { id = '' } = useParams();
  const { crops } = useShop();
  const place = usePlace();
  const [shop, setShop] = useState<FarmerShop | null>(null);
  const [problem, setProblem] = useState<{ gone: boolean; text: string } | null>(null);
  useEffect(() => {
    const request = new AbortController();
    setShop(null);
    setProblem(null);
    api<FarmerShop>(`/farmers/${encodeURIComponent(id)}`, { signal: request.signal }).then(setShop, (error) => {
      if (!request.signal.aborted) setProblem({ gone: error instanceof ApiError && error.status === 404, text: messageOf(error) });
    });
    return () => request.abort();
  }, [id]);

  // What the price list already knows, until the farmer's own page has arrived.
  const known = crops.filter((crop) => crop.farmer === id);
  const list = [...(shop?.crops ?? known)].sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)) || typeRank(a.type) - typeRank(b.type) || a.name.localeCompare(b.name));
  const name = shop?.name ?? known[0]?.farmerName ?? '';
  const distances = list.map((crop) => kmTo(place, crop)).filter((km) => km !== null);

  if (problem && (problem.gone || !name)) {
    return (
      <Page title="Farmer">
        <Empty art="crate" title={problem.gone ? 'This farmer is not on CropCart' : 'This page could not be loaded'}>
          <p>{problem.gone ? 'They may have stopped selling.' : problem.text}</p>
          <Link to="/home" className="btn-main mt-5">See what is on sale</Link>
        </Empty>
      </Page>
    );
  }
  return (
    <Page title={name || 'Farmer'}>
      <div className="overflow-hidden rounded-3xl bg-field text-white">
        <div className="grid h-32 grid-cols-4 gap-0.5 sm:h-44 sm:grid-cols-6" aria-hidden="true">
          {list.slice(0, 6).map((crop, index) => <CropPicture key={crop._id} crop={crop} className={index > 3 ? 'max-sm:hidden' : ''} />)}
        </div>
        <div className="px-5 py-6 sm:px-8">
          <h1 className="title-1">{name || <span className="skeleton block h-11 w-56 opacity-30" />}</h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-lg text-[#d9eeda]">
            <span>{list.length} {list.length === 1 ? 'crop' : 'crops'} on sale</span>
            {shop?.rating && <span className="inline-flex items-center gap-1.5"><Star size={18} className="fill-[#ffdb4d] text-[#ffdb4d]" aria-hidden="true" />{shop.rating.average.toFixed(1)} from {shop.rating.count} {shop.rating.count === 1 ? 'rating' : 'ratings'}</span>}
            {distances.length > 0 && <span className="inline-flex items-center gap-1"><MapPin size={18} aria-hidden="true" />{sayKm(Math.min(...distances))} away</span>}
            {shop?.since && <span>Selling here since {sayMonth(shop.since)}</span>}
          </p>
        </div>
      </div>
      <div className="mt-10">
        {list.length > 0 ? <CropGrid crops={list} showFarmer={false} /> : shop ? <Empty art="crate" title="Nothing on sale right now" /> : null}
      </div>
    </Page>
  );
}
