import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { CropPicture, Empty } from '../components/bits';
import Confirm from '../components/Confirm';
import { api, messageOf } from '../lib/api';
import { isSoldOut, searchCrops } from '../lib/cropBook';
import type { Crop } from '../lib/types';
import CropForm from './CropForm';

/** Price and stock change most often, so they can be typed right in the list. */
function QuickField({ crop, field, onSaved }: { crop: Crop; field: 'price' | 'stock'; onSaved: (crop: Crop) => void }) {
  const current = crop[field] == null ? '' : String(crop[field]);
  const [value, setValue] = useState<string | null>(null);
  const save = async () => {
    const text = value?.trim();
    setValue(null);
    if (text === undefined || text === current) return;
    if (field === 'price' && !(Number(text) > 0)) return void toast.error('The price must be more than zero');
    if (field === 'stock' && text !== '' && !/^\d+$/.test(text)) return void toast.error('Stock is a whole number');
    try {
      onSaved(await api<Crop>(`/farmer/crops/${crop._id}`, { method: 'PUT', body: { [field]: text === '' ? null : Number(text) } }));
      toast.success(`${crop.name} updated`);
    } catch (error) {
      toast.error(messageOf(error));
    }
  };
  return (
    <label className="block">
      <span className="mb-0.5 block text-[15px] text-muted">{field === 'price' ? 'Price, ₹' : 'Stock'}</span>
      <input
        className="field w-24 tabular-nums"
        inputMode={field === 'price' ? 'decimal' : 'numeric'}
        aria-label={`${field === 'price' ? 'Price' : 'Stock'} of ${crop.name}`}
        placeholder={field === 'stock' ? 'No limit' : undefined}
        value={value ?? current}
        onChange={(event) => setValue(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur();
        }}
      />
    </label>
  );
}

export default function MyCrops({ crops, onChange }: { crops: Crop[]; onChange: (crops: Crop[]) => void }) {
  const [editing, setEditing] = useState<Crop | 'new' | null>(null);
  const [removing, setRemoving] = useState<Crop | null>(null);
  const [query, setQuery] = useState('');
  const list = searchCrops(crops, query).sort((a, b) => a.name.localeCompare(b.name));
  const saved = (crop: Crop) => onChange(crops.some((other) => other._id === crop._id) ? crops.map((other) => (other._id === crop._id ? crop : other)) : [...crops, crop]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input type="search" className="field max-w-xs rounded-full bg-sunk px-4" aria-label="Search your crops" placeholder="Search your crops" value={query} onChange={(event) => setQuery(event.target.value)} />
        <button type="button" className="btn-main" onClick={() => setEditing('new')}><Plus size={19} strokeWidth={2.75} aria-hidden="true" />Add a crop</button>
      </div>
      {list.length === 0 ? (
        <Empty art="crate" title={query ? 'Nothing matches' : 'Nothing on sale yet'}>{!query && <p>Add your first crop and it is in the shop straight away.</p>}</Empty>
      ) : (
        <ul className="mt-5 border-t border-line">
          {list.map((crop) => (
            <li key={crop._id} className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line py-4">
              <div className="flex min-w-0 flex-1 basis-60 items-center gap-4">
                <CropPicture crop={crop} className={`h-16 w-16 rounded-2xl ${isSoldOut(crop) ? 'opacity-50' : ''}`} />
                <div className="min-w-0 leading-snug">
                  <p className="text-lg font-semibold">{crop.name}</p>
                  <p className="text-muted">for {crop.quantity} {isSoldOut(crop) ? <span className="tag-warn ml-1">Sold out</span> : crop.stock != null && crop.stock <= 5 ? <span className="tag-warn ml-1">Running low</span> : !/^available/i.test(crop.availability) && <span className="tag ml-1">{crop.availability}</span>}</p>
                </div>
              </div>
              <div className="flex items-end gap-2">
                <QuickField crop={crop} field="price" onSaved={saved} />
                <QuickField crop={crop} field="stock" onSaved={saved} />
                <button type="button" className="btn-icon" onClick={() => setEditing(crop)} aria-label={`Change ${crop.name}`}><Pencil size={19} /></button>
                <button type="button" className="btn-icon text-warn" onClick={() => setRemoving(crop)} aria-label={`Take ${crop.name} off the shop`}><Trash2 size={19} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <CropForm
          crop={editing === 'new' ? null : editing}
          usual={crops.at(-1)?.location}
          pincodes={crops.at(-1)?.regionPincodes}
          onClose={() => setEditing(null)}
          onSaved={(crop) => {
            saved(crop);
            toast.success(editing === 'new' ? `${crop.name} is on sale` : `${crop.name} updated`);
            setEditing(null);
          }}
        />
      )}
      <Confirm
        open={!!removing}
        title={`Take ${removing?.name} off the shop?`}
        text="It is deleted with its price history. Orders you already have stay. If you only ran out, set the stock to 0 instead."
        action="Delete it"
        onClose={() => setRemoving(null)}
        onConfirm={async () => {
          try {
            await api(`/farmer/crops/${removing!._id}`, { method: 'DELETE' });
            onChange(crops.filter((crop) => crop._id !== removing!._id));
            toast.success(`${removing!.name} is off the shop`);
          } catch (error) {
            toast.error(messageOf(error));
          }
          setRemoving(null);
        }}
      />
    </div>
  );
}
