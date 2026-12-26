import { lazy, Suspense, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Empty } from '../components/bits';
import { CropGrid } from '../components/CropCard';
import DishFinder from '../components/DishFinder';
import Page from '../components/Page';
import PlacePicker from '../components/PlacePicker';
import Tabs from '../components/Tabs';
import { CropSearch } from '../components/TopBar';
import { Waking } from '../components/Waking';
import { isInSeason, isSoldOut, searchCrops, TYPES, typeRank } from '../lib/cropBook';
import { deliversTo, kmTo, NEARBY_KM, usePlace } from '../lib/place';
import { useShop } from '../lib/shop';
import type { Crop } from '../lib/types';

const FarmMap = lazy(() => import('../components/FarmMap'));

type View = 'list' | 'dish' | 'map';
const SORTS: Record<string, string> = { type: 'By type', price: 'Cheapest first', rating: 'Best rated', near: 'Nearest first' };

const dropped = (crop: Crop) => !!crop.previousPrice && crop.previousPrice.price > crop.price;

export default function Home() {
  const { crops, state } = useShop();
  const place = usePlace();
  const [params, setParams] = useSearchParams();
  const view = (['dish', 'map'].includes(params.get('view') ?? '') ? params.get('view') : 'list') as View;
  const q = params.get('q') ?? '';
  const type = params.get('type') ?? '';
  const canMeasure = place?.lat !== undefined;
  const sort = params.get('sort') === 'near' && !canMeasure ? 'type' : SORTS[params.get('sort') ?? ''] ? params.get('sort')! : 'type';

  const set = (name: string, value: string | null) =>
    setParams(
      (current) => {
        if (value) current.set(name, value);
        else current.delete(name);
        return current;
      },
      { replace: true }
    );

  // The ticks that apply here. Distance needs a spot on the map, a pincode only says who delivers.
  const ticks = useMemo(
    () => [
      { name: 'season', label: 'In season now', test: (crop: Crop) => isInSeason(crop.name) },
      { name: 'dropped', label: 'Price went down', test: dropped },
      { name: 'stock', label: 'In stock', test: (crop: Crop) => !isSoldOut(crop) },
      ...(place?.pincode ? [{ name: 'pin', label: `Delivers to ${place.pincode}`, test: (crop: Crop) => deliversTo(crop, place.pincode!) }] : []),
      ...(canMeasure ? [{ name: 'near', label: `Within ${NEARBY_KM} km`, test: (crop: Crop) => (kmTo(place, crop) ?? Infinity) <= NEARBY_KM }] : []),
    ],
    [place, canMeasure]
  );

  const ticked = ticks.filter((tick) => params.has(tick.name));
  const found = searchCrops(crops, q).filter((crop) => ticked.every((tick) => tick.test(crop)));
  const shown = found
    .filter((crop) => !type || crop.type === type)
    .sort((a, b) => {
      const soldOut = Number(isSoldOut(a)) - Number(isSoldOut(b));
      if (sort === 'price') return soldOut || a.price - b.price;
      if (sort === 'rating') return soldOut || (b.rating?.average ?? 0) - (a.rating?.average ?? 0) || (b.rating?.count ?? 0) - (a.rating?.count ?? 0);
      if (sort === 'near') return soldOut || (kmTo(place, a) ?? Infinity) - (kmTo(place, b) ?? Infinity);
      return typeRank(a.type) - typeRank(b.type) || soldOut || a.name.localeCompare(b.name);
    });
  const groups = sort === 'type' ? [...new Set(shown.map((crop) => crop.type))].map((name) => ({ name, crops: shown.filter((crop) => crop.type === name) })) : [{ name: '', crops: shown }];
  const types = [...new Set(crops.map((crop) => crop.type))].sort((a, b) => typeRank(a) - typeRank(b));
  const filtered = !!(q || type || ticked.length);

  const filterButton = 'chip justify-between lg:w-full lg:border-transparent lg:text-lg';

  return (
    <Page title="Shop">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h1 className="title-1">Shop</h1>
        <div className="max-sm:w-full"><PlacePicker /></div>
      </div>
      <div className="mt-4">
        <Tabs<View> label="View" value={view} onChange={(next) => set('view', next === 'list' ? null : next)} tabs={[{ value: 'list', label: 'Everything' }, { value: 'dish', label: 'By dish' }, { value: 'map', label: 'Map' }]} />
      </div>

      {view === 'dish' ? (
        <div className="mt-6">
          <Waking className="mb-4 text-muted" />
          <DishFinder />
        </div>
      ) : (
        <div className="mt-5 grid gap-x-10 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <aside aria-label="Filters" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <CropSearch className="mb-3 md:hidden" />
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-col lg:gap-0.5 lg:px-0">
              <button type="button" className={filterButton} aria-pressed={!type} onClick={() => set('type', null)}>All <span className="text-[15px] opacity-70">{found.length}</span></button>
              {types.map((name) => (
                <button key={name} type="button" className={filterButton} aria-pressed={type === name} onClick={() => set('type', type === name ? null : name)}>
                  {TYPES[name] ?? name} <span className="text-[15px] opacity-70">{found.filter((crop) => crop.type === name).length}</span>
                </button>
              ))}
              <span className="my-2 shrink-0 border-l border-line lg:my-3 lg:border-l-0 lg:border-t" aria-hidden="true" />
              {ticks.map((tick) => (
                <button key={tick.name} type="button" className={filterButton} aria-pressed={params.has(tick.name)} onClick={() => set(tick.name, params.has(tick.name) ? null : '1')}>{tick.label}</button>
              ))}
            </div>
          </aside>

          <div className="mt-4 min-w-0 lg:mt-0">
            <div className="flex min-h-11 items-center justify-between gap-4 border-b border-line pb-2">
              <p className="text-muted" role="status">
                {crops.length > 0 && <><span className="num text-ink">{shown.length}</span> {shown.length === 1 ? 'crop' : 'crops'}{q && <> for “{q}”</>}</>}
                {crops.length > 0 && filtered && <button type="button" className="link ml-3" onClick={() => setParams(view === 'map' ? { view } : {}, { replace: true })}>Clear</button>}
              </p>
              {view === 'list' && (
                <select className="field w-auto cursor-pointer" aria-label="Sort" value={sort} onChange={(event) => set('sort', event.target.value === 'type' ? null : event.target.value)}>
                  {Object.entries(SORTS).map(([value, label]) => (value !== 'near' || canMeasure) && <option key={value} value={value}>{label}</option>)}
                </select>
              )}
            </div>
            <Waking className="py-4 text-muted" />

            {view === 'map' ? (
              <div className="mt-4"><Suspense fallback={<div className="skeleton h-[28rem] rounded-xl" />}><FarmMap crops={shown} /></Suspense></div>
            ) : crops.length === 0 && state === 'loading' ? (
              <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 xl:grid-cols-4" aria-hidden="true">
                {Array.from({ length: 8 }, (_, index) => <div key={index}><div className="skeleton aspect-square rounded-2xl" /><div className="skeleton mt-3 h-5 w-2/3" /><div className="skeleton mt-2 h-7 w-1/3" /></div>)}
              </div>
            ) : shown.length === 0 && state !== 'failed' ? (
              <Empty art="crate" title={filtered ? 'Nothing matches' : 'Nothing is on sale yet'}>
                {filtered && <p>{q ? `Nobody sells “${q}” with these filters today.` : 'No crop fits all of these filters today.'}</p>}
                {filtered && <button type="button" className="btn-soft mt-4" onClick={() => setParams({}, { replace: true })}>Show everything</button>}
              </Empty>
            ) : (
              groups.map((group) => (
                <section key={group.name} aria-label={TYPES[group.name] ?? group.name ?? 'Crops'}>
                  {group.name && <h2 className="title mt-9 text-2xl first-letter:uppercase">{TYPES[group.name] ?? group.name}</h2>}
                  <div className="mt-4"><CropGrid crops={group.crops} /></div>
                </section>
              ))
            )}
          </div>
        </div>
      )}
    </Page>
  );
}
