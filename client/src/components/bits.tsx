import { Minus, Plus, Star, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import Produce, { type ArtKey } from '../art/Produce';
import { artFor, hasPhoto } from '../lib/cropBook';
import { rupees } from '../lib/money';
import type { Rating } from '../lib/types';

/** The listing's photo, or a drawing when there is none or it fails to load. */
export function CropPicture({ crop, className = '' }: { crop: { name: string; type?: string; image?: string }; className?: string }) {
  const [broken, setBroken] = useState<string>();
  const photo = hasPhoto(crop.image) && broken !== crop.image;
  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden bg-tint ${className}`}>
      {photo ? (
        <img src={crop.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" onError={() => setBroken(crop.image)} />
      ) : (
        <Produce art={artFor(crop.name, crop.type)} className="h-[74%] w-[74%]" />
      )}
    </div>
  );
}

type StepperProps = { units: number; onChange: (units: number) => void; name: string; max?: number };

export function Stepper({ units, onChange, name, max = 99 }: StepperProps) {
  const button = 'flex h-11 w-10 items-center justify-center hover:bg-black/10 disabled:opacity-40';
  return (
    <div className="inline-flex items-center overflow-hidden rounded-full bg-brand text-on-brand" role="group" aria-label={`How many ${name}`}>
      <button type="button" className={button} onClick={() => onChange(units - 1)} aria-label={units === 1 ? `Remove ${name}` : `One less ${name}`}>
        {units === 1 ? <Trash2 size={16} /> : <Minus size={16} />}
      </button>
      <span className="num min-w-6 text-center text-lg leading-none" aria-live="polite">{units}</span>
      <button type="button" className={button} disabled={units >= max} onClick={() => onChange(units + 1)} aria-label={`One more ${name}`}>
        <Plus size={16} />
      </button>
    </div>
  );
}

export function Stars({ rating }: { rating: Rating }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <Star size={15} className="fill-[#f5b301] text-[#f5b301]" aria-hidden="true" />
      <span className="sr-only">Rated</span>
      <span className="num text-ink">{rating.average.toFixed(1)}</span> ({rating.count})
    </span>
  );
}

export function StarInput({ value, onChange, name }: { value: number; onChange: (value: number) => void; name: string }) {
  return (
    <fieldset className="-ml-1.5 flex">
      <legend className="sr-only">Stars for {name}</legend>
      {[1, 2, 3, 4, 5].map((star) => (
        <label key={star} className="cursor-pointer rounded-md p-2 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand">
          <input type="radio" name={`stars-${name}`} value={star} checked={value === star} onChange={() => onChange(star)} className="sr-only" />
          <Star size={26} className={star <= value ? 'fill-[#f5b301] text-[#f5b301]' : 'text-muted'} aria-hidden="true" />
          <span className="sr-only">{star === 1 ? '1 star' : `${star} stars`}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** The rows that add up to the total. */
export function BillRows({ bill }: { bill: { subtotal: number; tax: number; deliveryFee: number; total: number } }) {
  const row = 'flex items-baseline justify-between gap-4';
  return (
    <dl className="space-y-1.5">
      <div className={row}><dt className="text-muted">Items</dt><dd className="num">{rupees(bill.subtotal)}</dd></div>
      <div className={row}><dt className="text-muted">Tax, 18%</dt><dd className="num">{rupees(bill.tax)}</dd></div>
      <div className={row}><dt className="text-muted">Delivery</dt><dd className="num">{bill.deliveryFee ? rupees(bill.deliveryFee) : 'Free'}</dd></div>
      <div className={`${row} border-t border-line pt-2.5 font-semibold`}>
        <dt>Total</dt><dd className="num text-xl">{rupees(bill.total)}</dd>
      </div>
    </dl>
  );
}

export function Empty({ art, title, children }: { art: ArtKey; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-14 text-center">
      <Produce art={art} className="h-24 w-24" />
      <h2 className="title mt-3 text-2xl">{title}</h2>
      {children && <div className="mt-1.5 max-w-md text-muted">{children}</div>}
    </div>
  );
}
