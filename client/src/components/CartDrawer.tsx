import { useNavigate } from 'react-router-dom';
import { FREE_DELIVERY_ABOVE, rupees } from '../lib/money';
import { MAX_UNITS, useShop } from '../lib/shop';
import { BillRows, CropPicture, Empty, Stepper } from './bits';
import Dialog from './Dialog';

export default function CartDrawer() {
  const { lines, units, bill, gone, clearGone, setUnits, cartOpen, setCartOpen, state } = useShop();
  const navigate = useNavigate();
  const close = () => setCartOpen(false);
  const go = (path: string) => {
    close();
    navigate(path);
  };
  const more = FREE_DELIVERY_ABOVE - bill.subtotal;

  return (
    <Dialog side open={cartOpen} onClose={close} title="Your cart">
      {gone.length > 0 && (
        <p className="border-b border-line bg-sunk px-5 py-3">
          {gone.join(', ')} {gone.length === 1 ? 'is' : 'are'} no longer sold.{' '}
          <button type="button" className="link" onClick={clearGone}>Remove</button>
        </p>
      )}
      {lines.length === 0 ? (
        <div className="flex-1 overflow-y-auto">
          <Empty art="crate" title="Your cart is empty">
            <p>{state === 'loading' ? 'Fetching today’s prices…' : 'What you add is kept here, even before you log in.'}</p>
            <button type="button" className="btn-main mt-5" onClick={() => go('/home')}>Go to the shop</button>
          </Empty>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
            {lines.map(({ crop, units: count }) => (
              <li key={crop._id} className="flex items-center gap-3 py-3">
                <CropPicture crop={crop} className="h-14 w-14 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{crop.name}</p>
                  <p className="text-[15px] text-muted">{crop.quantity} for {rupees(crop.price)}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Stepper units={count} name={crop.name} max={Math.min(MAX_UNITS, crop.stock ?? MAX_UNITS)} onChange={(next) => setUnits(crop, next)} />
                  <span className="num">{rupees(crop.price * count)}</span>
                </div>
              </li>
            ))}
          </ul>
          <footer className="border-t border-line px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
            {more >= 0 && <p className="mb-3 text-[15px] text-muted">Delivery is free above {rupees(FREE_DELIVERY_ABOVE)}, {rupees(more || 1)} to go.</p>}
            <BillRows bill={bill} />
            <button type="button" className="btn-main mt-4 w-full" onClick={() => go('/checkout')}>
              Check out {units} {units === 1 ? 'item' : 'items'}
            </button>
          </footer>
        </>
      )}
    </Dialog>
  );
}
