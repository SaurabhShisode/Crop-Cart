import { Check, Search } from 'lucide-react';
import { useId, useMemo, useRef, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { api, messageOf } from '../lib/api';
import { matchIngredients } from '../lib/cropBook';
import { DISHES } from '../lib/dishes';
import { rupees } from '../lib/money';
import { useShop } from '../lib/shop';
import { CropPicture } from './bits';

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Name a dish and put everything that goes in it in the cart. */
export default function DishFinder() {
  const { crops, state, add, setCartOpen } = useShop();
  const [dish, setDish] = useState<{ name: string; needs: string[] }>(DISHES[0]);
  const [typed, setTyped] = useState('');
  const [skipped, setSkipped] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const latest = useRef(0);
  const id = useId();

  const matches = useMemo(() => matchIngredients(dish.needs, crops), [dish, crops]);
  const waiting = state === 'loading' && crops.length === 0;
  const chosen = matches.filter((match) => match.crop && !skipped.has(match.crop._id));
  const cost = chosen.reduce((sum, match) => sum + match.crop!.price, 0);

  const show = (name: string, needs: string[]) => {
    latest.current += 1;
    setBusy(false);
    setDish({ name, needs });
    setSkipped(new Set());
    setProblem('');
  };

  const search = async (event: FormEvent) => {
    event.preventDefault();
    const name = typed.trim();
    if (name.length < 3) return setProblem('Type the name of a dish');
    const known = DISHES.find((item) => same(item.name, name));
    if (known) return show(known.name, known.needs);

    const mine = ++latest.current;
    setBusy(true);
    setProblem('');
    try {
      const { allIngredientsFromAI: needs } = await api<{ allIngredientsFromAI: string[] }>('/recipes/ingredients-from-meal', { body: { mealName: name } });
      if (mine !== latest.current) return;
      if (needs.length === 0) setProblem(`No ingredients found for “${name}”. Try another name for it.`);
      else show(name, needs);
    } catch (error) {
      if (mine === latest.current) setProblem(messageOf(error));
    } finally {
      if (mine === latest.current) setBusy(false);
    }
  };

  const toggle = (cropId: string) =>
    setSkipped((current) => {
      const next = new Set(current);
      if (!next.delete(cropId)) next.add(cropId);
      return next;
    });

  const addAll = () => {
    chosen.forEach((match) => add(match.crop!));
    toast.success(`${chosen.length} ${chosen.length === 1 ? 'item' : 'items'} for ${dish.name} added`);
    setCartOpen(true);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {DISHES.map((item) => (
            <button key={item.name} type="button" className="chip" aria-pressed={same(item.name, dish.name)} onClick={() => show(item.name, item.needs)}>{item.name}</button>
          ))}
        </div>
        <form onSubmit={search} className="relative w-full sm:w-64">
          <label htmlFor={id} className="sr-only">Another dish</label>
          <input id={id} className="field rounded-full pl-4 pr-12" placeholder={busy ? 'Looking it up…' : 'Or type any dish'} value={typed} maxLength={60} onChange={(event) => setTyped(event.target.value)} />
          <button type="submit" className="btn-icon absolute right-0 top-0 text-brand" disabled={busy} aria-label="Find this dish"><Search size={20} /></button>
        </form>
      </div>
      {problem && <p className="mt-2 font-medium text-warn" role="alert">{problem}</p>}

      <ul key={dish.name} className="mt-7 grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
        {matches.map(({ ingredient, crop }, index) => {
          const on = !!crop && !skipped.has(crop._id);
          const picture = 'aspect-square w-full rounded-full transition';
          return (
            <li key={ingredient} className="fade-in text-center leading-tight" style={{ animationDelay: `${index * 40}ms` }}>
              {crop ? (
                <label className="group relative block cursor-pointer">
                  <input type="checkbox" className="peer sr-only" checked={on} onChange={() => toggle(crop._id)} />
                  <span className="relative mx-auto block max-w-[5.25rem] sm:max-w-32">
                    <CropPicture crop={crop} className={`${picture} ring-brand ring-offset-4 ring-offset-paper group-hover:scale-[1.03] ${on ? 'ring-[3px]' : 'opacity-50 grayscale'} group-has-[:focus-visible]:ring-4 group-has-[:focus-visible]:ring-ink`} />
                    {on && <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-brand text-on-brand sm:right-1 sm:top-0"><Check size={17} strokeWidth={3.5} aria-hidden="true" /></span>}
                  </span>
                  <span className="mt-3 block font-semibold">{crop.name.replace(/\s*\(.*\)/, '')}</span>
                  <span className="mt-0.5 block text-[15px] text-muted"><b className="num text-ink">{rupees(crop.price)}</b> {crop.quantity.replace(/\s*\(.*\)/, '')}</span>
                </label>
              ) : (
                <>
                  <CropPicture crop={{ name: ingredient }} className={`${picture} mx-auto max-w-[5.25rem] !bg-line/50 sm:max-w-32 ${waiting ? 'animate-pulse' : 'opacity-50 grayscale'}`} />
                  <span className="mt-3 block font-semibold text-muted first-letter:uppercase">{ingredient}</span>
                  {!waiting && <span className="mt-0.5 block text-[15px] text-muted">Not on sale today</span>}
                </>
              )}
            </li>
          );
        })}
      </ul>
      <button type="button" className="btn-main mt-8 min-h-12 px-6 text-lg" disabled={chosen.length === 0} onClick={addAll}>
        {chosen.length ? `Add ${chosen.length === matches.length ? 'all' : ''} ${chosen.length} for ${rupees(cost)}`.replace('  ', ' ') : waiting ? 'Fetching prices…' : 'Nothing to add'}
      </button>
    </div>
  );
}
