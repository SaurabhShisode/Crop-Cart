import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router-dom';
import { Empty } from '../components/bits';
import NeedsLogin from '../components/NeedsLogin';
import Page from '../components/Page';
import Tabs from '../components/Tabs';
import Money from '../farm/Money';
import MyCrops from '../farm/MyCrops';
import Today from '../farm/Today';
import { api, messageOf } from '../lib/api';
import { useShop } from '../lib/shop';
import type { Analytics, Crop, FarmerOrder, User } from '../lib/types';
import { useRefresh } from '../lib/useRefresh';

type Tab = 'today' | 'crops' | 'money';

function Desk({ user }: { user: User }) {
  const { reload } = useShop();
  const [params, setParams] = useSearchParams();
  const tab = (['crops', 'money'].includes(params.get('tab') ?? '') ? params.get('tab') : 'today') as Tab;
  const [orders, setOrders] = useState<FarmerOrder[] | null>(null);
  const [crops, setCrops] = useState<Crop[] | null>(null);
  const [money, setMoney] = useState<Analytics | null>(null);
  const [problem, setProblem] = useState('');
  const known = useRef<Set<string> | null>(null);

  const refresh = async () => {
    try {
      const [nextOrders, nextCrops, nextMoney] = await Promise.all([api<FarmerOrder[]>('/farmer/orders'), api<Crop[]>('/farmer/crops'), api<Analytics>('/farmer/analytics')]);
      const fresh = known.current ? nextOrders.filter((order) => !known.current!.has(order._id)).length : 0;
      if (fresh > 0) toast.success(fresh === 1 ? 'A new order came in' : `${fresh} new orders came in`, { duration: 6000 });
      known.current = new Set(nextOrders.map((order) => order._id));
      setOrders(nextOrders.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      setCrops(nextCrops);
      setMoney(nextMoney);
      setProblem('');
    } catch (error) {
      setProblem(messageOf(error));
    }
  };
  useRefresh(refresh);

  const waiting = orders?.filter((order) => order.status === 'placed').length ?? 0;
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h1 className="title-1">My farm</h1>
        <Link to={`/farmer/${user.id}`} className="link">See your shop page</Link>
      </div>
      <div className="mb-8 mt-3">
        <Tabs<Tab> label="My farm" value={tab} onChange={(next) => setParams(next === 'today' ? {} : { tab: next }, { replace: true })} tabs={[{ value: 'today', label: waiting ? `Orders (${waiting} to pack)` : 'Orders' }, { value: 'crops', label: 'Crops' }, { value: 'money', label: 'Earnings' }]} />
      </div>
      {!orders || !crops || !money ? (
        problem ? (
          <Empty art="crate" title="Your farm could not be loaded"><p>{problem}</p><button type="button" className="btn-main mt-5" onClick={refresh}>Try again</button></Empty>
        ) : (
          <div className="space-y-5" role="status" aria-label="Loading your farm"><div className="skeleton h-40 rounded-3xl" /><div className="skeleton h-64 rounded-3xl" /></div>
        )
      ) : (
        <>
          {problem && <p className="mb-6 rounded-xl bg-warn/10 px-4 py-2.5 font-medium text-warn" role="alert">{problem}</p>}
          {tab === 'today' && <Today orders={orders} crops={crops} onMoved={(moved) => setOrders(orders.map((order) => (order._id === moved._id ? moved : order)))} />}
          {tab === 'crops' && (
            <MyCrops
              crops={crops}
              onChange={(next) => {
                setCrops(next);
                void reload();
              }}
            />
          )}
          {tab === 'money' && <Money money={money} orders={orders} name={user.name} />}
        </>
      )}
    </>
  );
}

export default function Farm() {
  return <NeedsLogin role="farmer">{(user) => <Page title="My farm"><Desk key={user.id} user={user} /></Page>}</NeedsLogin>;
}
