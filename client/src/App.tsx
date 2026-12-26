import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import CartDrawer from './components/CartDrawer';
import Crash from './components/Crash';
import Landing from './pages/Landing';

const Home = lazy(() => import('./pages/Home'));
const CropPage = lazy(() => import('./pages/CropPage'));
const FarmerPage = lazy(() => import('./pages/FarmerPage'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Orders = lazy(() => import('./pages/Orders'));
const Account = lazy(() => import('./pages/Account'));
const Auth = lazy(() => import('./pages/Auth'));
const Farm = lazy(() => import('./pages/Farm'));
const NotFound = lazy(() => import('./pages/NotFound'));

function ScrollToTop() {
  const { pathname } = useLocation();
  // Newer browsers return a promise from scrollTo, which React would take for a clean-up function.
  useEffect(() => {
    void window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <ScrollToTop />
      <Crash key={pathname}>
        <Suspense fallback={<div className="min-h-dvh" />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/home" element={<Home />} />
            <Route path="/crop/:id" element={<CropPage />} />
            <Route path="/farmer/:id" element={<FarmerPage />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/myorders" element={<Orders />} />
            <Route path="/my-account" element={<Account />} />
            <Route path="/login" element={<Auth key="login" mode="login" role="user" />} />
            <Route path="/register" element={<Auth key="register" mode="register" role="user" />} />
            <Route path="/farmer-login" element={<Auth key="farmer-login" mode="login" role="farmer" />} />
            <Route path="/farmer-register" element={<Auth key="farmer-register" mode="register" role="farmer" />} />
            <Route path="/farmer-dashboard" element={<Farm />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Crash>
      <CartDrawer />
    </>
  );
}
