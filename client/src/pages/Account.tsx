import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import NeedsLogin from '../components/NeedsLogin';
import Page from '../components/Page';
import { sayMonth } from '../lib/dates';
import { useSession } from '../lib/session';
import { load, save } from '../lib/storage';
import type { User } from '../lib/types';

function Details({ user }: { user: User }) {
  const key = `cropcartDetails_${user.id}`;
  const [saved, setSaved] = useState(() => ({ phone: '', address: '', ...load<{ phone?: string; address?: string }>(key, {}) }));
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        save(key, { phone: saved.phone.trim(), address: saved.address.trim() });
        toast.success('Saved');
      }}
    >
      <div>
        <label htmlFor="phone" className="label">Phone</label>
        <input id="phone" type="tel" className="field" autoComplete="tel" maxLength={20} value={saved.phone} onChange={(event) => setSaved({ ...saved, phone: event.target.value })} />
      </div>
      <div>
        <label htmlFor="address" className="label">Address with pincode</label>
        <textarea id="address" rows={3} className="field" autoComplete="street-address" maxLength={500} value={saved.address} onChange={(event) => setSaved({ ...saved, address: event.target.value })} />
      </div>
      <button type="submit" className="btn-main justify-self-start">Save</button>
    </form>
  );
}

export default function Account() {
  const { signOut } = useSession();
  const navigate = useNavigate();
  return (
    <NeedsLogin>
      {(user) => {
        const links = [
          { to: '/myorders', title: 'Your orders', text: 'Follow, cancel, rate or order again' },
          ...(user.role === 'farmer' ? [{ to: '/farmer-dashboard', title: 'My farm', text: 'Orders to pack, your crops and your earnings' }, { to: `/farmer/${user.id}`, title: 'Your shop page', text: 'What customers see' }] : []),
        ];
        return (
          <Page title="Account">
            <div className="rounded-3xl bg-field px-6 py-8 text-white sm:px-8">
              <h1 className="title-1 break-words">{user.name}</h1>
              <p className="mt-1 break-words text-lg text-[#d9eeda]">{user.email}</p>
              <p className="text-[#d9eeda]">{user.role === 'farmer' ? 'Farmer' : 'Customer'}{user.createdAt && ` since ${sayMonth(user.createdAt)}`}</p>
            </div>
            <div className="mt-10 grid gap-x-14 gap-y-10 md:grid-cols-2">
              <section>
                <ul className="border-t border-line">
                  {links.map((link) => (
                    <li key={link.to} className="border-b border-line">
                      <Link to={link.to} className="group flex items-center justify-between gap-4 py-4"><span><span className="block text-lg font-semibold group-hover:text-brand">{link.title}</span><span className="text-muted">{link.text}</span></span><ChevronRight className="shrink-0 text-brand" aria-hidden="true" /></Link>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="btn-soft mt-6"
                  onClick={() => {
                    signOut();
                    navigate('/');
                    toast.success('You are logged out');
                  }}
                >
                  Log out
                </button>
              </section>
              <section aria-labelledby="delivery">
                <h2 id="delivery" className="title text-2xl">Delivery details</h2>
                <p className="mb-4 mt-1 text-muted">Filled in for you at checkout. They stay in this browser.</p>
                <Details key={user.id} user={user} />
              </section>
            </div>
          </Page>
        );
      }}
    </NeedsLogin>
  );
}
