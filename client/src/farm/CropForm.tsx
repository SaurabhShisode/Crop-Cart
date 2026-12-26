import { ImagePlus, LocateFixed } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { CropPicture } from '../components/bits';
import Dialog from '../components/Dialog';
import { api, messageOf } from '../lib/api';
import { TYPES } from '../lib/cropBook';
import { findPlace, MAPS_FAILED } from '../lib/maps';
import { askBrowserForPlace } from '../lib/place';
import type { Crop } from '../lib/types';
import { uploadPhoto } from '../lib/upload';

const AVAILABILITY = ['Available now', 'Limited stock', 'Pre-order'];

type Props = { crop: Crop | null; /** Where the farmer's other crops are, offered for a new one. */ usual?: Crop['location']; pincodes?: string[]; onClose: () => void; onSaved: (crop: Crop) => void };

/** Adds a crop, or changes one. */
export default function CropForm({ crop, usual, pincodes = [], onClose, onSaved }: Props) {
  const [form, setForm] = useState({
    name: crop?.name ?? '',
    type: crop?.type ?? 'vegetable',
    price: crop ? String(crop.price) : '',
    quantity: crop?.quantity ?? '1 kg',
    stock: crop?.stock != null ? String(crop.stock) : '',
    availability: crop?.availability ?? AVAILABILITY[0],
    pincodes: (crop?.regionPincodes ?? pincodes).join(', '),
    area: '',
  });
  const [spot, setSpot] = useState(crop?.location ?? usual);
  const [photo, setPhoto] = useState<{ file: File; preview: string } | null>(null);
  const [busy, setBusy] = useState('');
  const [problem, setProblem] = useState('');
  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.preview)), [photo]);

  const change = (field: keyof typeof form) => (event: { target: { value: string } }) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setProblem('');
    const codes = form.pincodes.split(/[\s,]+/).filter(Boolean);
    if (codes.some((code) => !/^\d{6}$/.test(code))) return setProblem('Each pincode has 6 digits. Put a comma between them.');
    setBusy('Saving…');
    try {
      let location = spot;
      if (form.area.trim()) {
        const found = await findPlace(`${form.area.trim()}, India`);
        location = { latitude: found.lat, longitude: found.lng };
      }
      if (!location) throw new Error('Say where the farm is, so customers can see how far it is');
      const image = photo ? await uploadPhoto(photo.file) : crop?.image;
      const body = {
        name: form.name.trim(),
        type: form.type,
        price: Number(form.price),
        quantity: form.quantity.trim(),
        stock: form.stock === '' ? null : Number(form.stock),
        availability: form.availability,
        regionPincodes: codes,
        location,
        ...(image && { image }),
      };
      onSaved(await api<Crop>(crop ? `/farmer/crops/${crop._id}` : '/farmer/crops', { method: crop ? 'PUT' : 'POST', body }));
    } catch (error) {
      const text = messageOf(error, (error as Error).message);
      setProblem(text === MAPS_FAILED ? 'The place could not be looked up right now. Stand on the farm and press “I am there” instead.' : text);
      setBusy('');
    }
  };

  return (
    <Dialog open onClose={onClose} title={crop ? `Change ${crop.name}` : 'Add a crop'}>
      <form onSubmit={submit} className="grid gap-4 overflow-y-auto p-5 sm:grid-cols-2">
        <label className="flex cursor-pointer items-center gap-4 rounded-xl sm:col-span-2 [&:has(:focus-visible)]:outline [&:has(:focus-visible)]:outline-2 [&:has(:focus-visible)]:outline-brand">
          {photo ? <img src={photo.preview} alt="" className="h-24 w-24 rounded-2xl object-cover" /> : <CropPicture crop={{ name: form.name || 'crate', type: form.type, image: crop?.image }} className="h-24 w-24 rounded-2xl" />}
          <span className="btn-soft pointer-events-none"><ImagePlus size={18} aria-hidden="true" />{photo || crop?.image ? 'Change photo' : 'Add a photo'}</span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) setPhoto({ file, preview: URL.createObjectURL(file) });
            }}
          />
        </label>
        <div>
          <label htmlFor="crop-name" className="label">Name</label>
          <input id="crop-name" className="field" placeholder="Tomato" maxLength={80} required value={form.name} onChange={change('name')} />
        </div>
        <div>
          <label htmlFor="crop-type" className="label">Kind</label>
          <select id="crop-type" className="field" value={form.type} onChange={change('type')}>
            {Object.entries({ ...TYPES, ...(TYPES[form.type] ? {} : { [form.type]: form.type }) }).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="crop-price" className="label">Price in ₹</label>
          <input id="crop-price" type="number" inputMode="decimal" className="field" min={0.01} max={1000000} step={0.01} required value={form.price} onChange={change('price')} />
        </div>
        <div>
          <label htmlFor="crop-unit" className="label">For how much</label>
          <input id="crop-unit" className="field" placeholder="1 kg, 1 bunch, 500 gm" maxLength={40} required value={form.quantity} onChange={change('quantity')} />
        </div>
        <div>
          <label htmlFor="crop-stock" className="label">How many you have</label>
          <input id="crop-stock" type="number" inputMode="numeric" className="field" min={0} max={1000000} step={1} placeholder="Not counted" value={form.stock} onChange={change('stock')} aria-describedby="stock-help" />
          <p id="stock-help" className="mt-1 text-[15px] text-muted">Leave empty to sell without counting</p>
        </div>
        <div>
          <label htmlFor="crop-when" className="label">Availability</label>
          <select id="crop-when" className="field" value={form.availability} onChange={change('availability')}>
            {[...new Set([...AVAILABILITY, form.availability])].map((value) => <option key={value}>{value}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="crop-pincodes" className="label">Pincodes you deliver to</label>
          <input id="crop-pincodes" className="field" inputMode="numeric" placeholder="425401, 411001" required value={form.pincodes} onChange={change('pincodes')} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="crop-area" className="label">Where the farm is</label>
          <div className="flex gap-2">
            <input id="crop-area" className="field" placeholder={spot ? 'Saved. Type here to change it' : 'Village, taluka or pincode'} maxLength={120} value={form.area} onChange={change('area')} />
            <button
              type="button"
              className="btn-soft"
              onClick={() =>
                askBrowserForPlace().then(
                  ({ lat, lng }) => {
                    setSpot({ latitude: lat, longitude: lng });
                    setForm((current) => ({ ...current, area: '' }));
                    setProblem('');
                  },
                  (error: Error) => setProblem(error.message)
                )
              }
            >
              <LocateFixed size={18} aria-hidden="true" />I am there
            </button>
          </div>
        </div>
        {problem && <p className="rounded-xl bg-warn/10 px-4 py-2.5 font-medium text-warn sm:col-span-2" role="alert">{problem}</p>}
        <div className="flex justify-end gap-3 sm:col-span-2">
          <button type="button" className="btn-quiet" onClick={onClose}>Close</button>
          <button type="submit" className="btn-main" disabled={!!busy}>{busy || (crop ? 'Save' : 'Put it on sale')}</button>
        </div>
      </form>
    </Dialog>
  );
}
