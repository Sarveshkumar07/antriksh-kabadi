import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Toasts from './components/Toasts.jsx';
import Listing from './pages/Listing.jsx';
import Bag from './pages/Bag.jsx';
import Coupons from './pages/Coupons.jsx';
import Checkout from './pages/Checkout.jsx';
import Success from './pages/Success.jsx';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
  window.scrollTo(0, 0);
}, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <ScrollTop />
      <Header />
      <main id="main" className="wrap">
        <Routes>
          <Route path="/" element={<Listing />} />
          <Route path="/bag" element={<Bag />} />
          <Route path="/coupons" element={<Coupons />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/success" element={<Success />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Toasts />
      <Footer />
    </>
  );
}
