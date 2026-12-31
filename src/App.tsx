import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { SearchOverlay } from './components/common/SearchOverlay';
import { ToastHost } from './components/common/ToastHost';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';
import { AboutPage, PolicyPage, SupportPage } from './pages/StaticInfoPages';
import { AdminPortal } from './pages/AdminPortal';

const AppRouter: React.FC = () => {
  const { route } = useStore();

  if (route === 'admin') {
    return (
      <>
        <AdminPortal />
        <ToastHost />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F4F0] text-[#292B29]">
      <Header />
      <main className="flex-1 w-full">
        {route === 'home' && <HomePage />}
        {(route === 'shop' || route === 'combos') && <ShopPage />}
        {route === 'product' && <ProductDetailPage />}
        {route === 'cart' && <CartPage />}
        {route === 'checkout' && <CheckoutPage />}
        {route === 'account' && <AccountPage />}
        {route === 'about' && <AboutPage />}
        {route === 'support' && <SupportPage />}
        {route === 'privacy' && <PolicyPage kind="privacy" />}
        {route === 'terms' && <PolicyPage kind="terms" />}
        {route === 'shipping' && <PolicyPage kind="shipping" />}
      </main>
      <Footer />
      <MobileBottomNav />
      <SearchOverlay />
      <ToastHost />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
