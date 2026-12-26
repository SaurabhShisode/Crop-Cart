import { MapPin, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { bookFor, isInSeason, isSoldOut } from '../lib/cropBook';
import { rupees } from '../lib/money';
import { kmTo, sayKm, usePlace } from '../lib/place';
import { MAX_UNITS, useShop } from '../lib/shop';
import type { Crop } from '../lib/types';
import { CropPicture, Stars, Stepper } from './bits';

/** One short note at most, the most useful first. */
function noteFor(crop: Crop) {
  if (isSoldOut(crop)) return null;
  if (crop.stock != null && crop.stock <= 5) return `Only ${crop.stock} left`;
  if (crop.previousPrice && crop.previousPrice.price > crop.price) return `${rupees(crop.previousPrice.price - crop.price)} less`;
  if (!/^available( now)?$/i.test(crop.availability.trim())) return crop.availability;
  return isInSeason(crop.name) ? 'In season' : null;
}

export function AddButton({ crop, main = false }: { crop: Crop; main?: boolean }) {
  const { unitsOf, setUnits, add } = useShop();
  const units = unitsOf(crop._id);
  if (isSoldOut(crop) && units === 0) return <span className="flex min-h-11 items-center font-medium text-muted">Sold out</span>;
  if (units > 0) {
    return <Stepper units={units} name={crop.name} max={Math.min(MAX_UNITS, crop.stock ?? MAX_UNITS)} onChange={(next) => setUnits(crop, next)} />;
  }
  return (
    <button type="button" className={main ? 'btn-main min-h-12 px-7 text-lg' : 'btn border-2 border-brand pl-3 pr-3.5 text-brand hover:bg-brand hover:text-on-brand'} onClick={() => add(crop)} aria-label={`Add ${crop.name} to your cart`}>
      <Plus size={18} strokeWidth={2.75} aria-hidden="true" />{main ? 'Add to cart' : 'Add'}
    </button>
  );
}

/** Today's price, with the old one crossed out when it came down. */
export function Price({ crop, className = 'text-2xl' }: { crop: Crop; className?: string }) {
  const before = crop.previousPrice?.price ?? 0;
  return (
    <span className="inline-flex items-baseline gap-1.5 leading-none">
      <span className={`title tabular-nums ${className}`}>{rupees(crop.price)}</span>
      {before > crop.price && <s className="text-muted"><span className="sr-only">Was </span>{rupees(before)}</s>}
    </span>
  );
}

export default function CropCard({ crop, showFarmer = true }: { crop: Crop; showFarmer?: boolean }) {
  const place = usePlace();
  const km = kmTo(place, crop);
  const note = noteFor(crop);
  const hindi = bookFor(crop.name)?.hi;
  return (
    <article className={`group relative flex h-full flex-col ${isSoldOut(crop) ? 'opacity-60' : ''}`}>
      <CropPicture crop={crop} className="aspect-square rounded-2xl [&>*]:transition-transform [&>*]:duration-300 group-hover:[&>*]:scale-105" />
      {note && <span className="price-card absolute left-2.5 top-2.5 px-2 pb-1 pt-1.5 text-[15px]">{note}</span>}
      <div className="flex flex-1 flex-col pt-2.5">
        <h3 className="text-lg font-semibold leading-tight">
          <Link to={`/crop/${crop._id}`} className="after:absolute after:inset-0 after:rounded-2xl">{crop.name}</Link>
          {hindi && <span lang="hi" className="font-normal text-muted"> {hindi}</span>}
        </h3>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-[15px] leading-snug text-muted">
          {showFarmer && crop.farmerName && <span>{crop.farmerName}</span>}
          {km !== null && <span className="inline-flex items-center gap-0.5 whitespace-nowrap"><MapPin size={14} aria-hidden="true" />{sayKm(km)}</span>}
          {crop.rating && <Stars rating={crop.rating} />}
        </p>
        <p className="mt-auto pt-2 text-[15px] leading-none text-muted">{crop.quantity}</p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Price crop={crop} />
          <div className="relative z-10"><AddButton crop={crop} /></div>
        </div>
      </div>
    </article>
  );
}

export const CropGrid = ({ crops, showFarmer, className = 'sm:grid-cols-3 xl:grid-cols-4' }: { crops: Crop[]; showFarmer?: boolean; className?: string }) => (
  <ul className={`grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 ${className}`}>
    {crops.map((crop) => <li key={crop._id}><CropCard crop={crop} showFarmer={showFarmer} /></li>)}
  </ul>
);
