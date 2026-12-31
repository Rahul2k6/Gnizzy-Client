import React, { useEffect, useMemo, useState } from 'react';
import {
  Gift,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Trash2,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ORDER_FLOW_STEPS } from '../services/mockBackend';
import type { ApparelSize } from '../types/store';
import { formatINR, formatShortDate } from '../utils/format';
import { ProductCard } from '../components/store/ProductCard';

const ACCOUNT_TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'orders', label: 'Orders', icon: Package },
  { key: 'wishlist', label: 'Wishlist', icon: Heart },
  { key: 'addresses', label: 'Addresses', icon: MapPin },
  { key: 'rewards', label: 'Rewards', icon: Gift },
  { key: 'profile', label: 'Profile Settings', icon: User },
];

export const AccountPage: React.FC = () => {
  const {
    state,
    activeCustomer,
    accountTab,
    setAccountTab,
    wishlistIds,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    saveAddress,
    deleteAddress,
    updateProfile,
    chooseTenthRewardSize,
    navigate,
  } = useStore();

  // Auth form states
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loginEmail, setLoginEmail] = useState('rahul@gnizzy-demo.in');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Address form states
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');

  // Profile form state
  const [profName, setProfName] = useState(activeCustomer?.fullName || '');
  const [profPhone, setProfPhone] = useState(activeCustomer?.phone || '');

  useEffect(() => {
    setProfName(activeCustomer?.fullName || '');
    setProfPhone(activeCustomer?.phone || '');
  }, [activeCustomer?.id, activeCustomer?.fullName, activeCustomer?.phone]);

  const customerOrders = useMemo(
    () =>
      activeCustomer
        ? state.orders.filter((o) => o.customerId === activeCustomer.id)
        : [],
    [state.orders, activeCustomer]
  );

  const activeOrdersCount = customerOrders.filter(
    (o) => !['Delivered', 'Cancelled', 'Refunded'].includes(o.orderStatus)
  ).length;

  const customerRewards = useMemo(
    () => customerOrders.flatMap((o) => o.rewards),
    [customerOrders]
  );

  const wishlistProducts = useMemo(
    () => state.products.filter((p) => wishlistIds.includes(p.id) && p.active),
    [state.products, wishlistIds]
  );

  const monthlyPurchaseBars = useMemo(() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const totals = months.map((_, i) => {
      const targetMonth = (new Date().getMonth() - (5 - i) + 12) % 12;
      return customerOrders
        .filter((o) => new Date(o.createdAt).getMonth() === targetMonth && o.orderStatus !== 'Cancelled')
        .reduce((sum, o) => sum + o.total, 0);
    });
    const maxVal = Math.max(...totals, 1500);
    return months.map((label, i) => ({
      label,
      value: totals[i],
      pct: totals[i] > 0 ? Math.max(12, Math.round((totals[i] / maxVal) * 100)) : 4,
    }));
  }, [customerOrders]);

  if (!activeCustomer) {
    return (
      <div className="min-h-[75vh] bg-[#F5F4F0] flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-8 space-y-6">
          <div className="text-center">
            <p className="text-[11px] tracking-[0.16em] uppercase text-[#326D63] font-medium">
              Customer Portal (Demo)
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium text-[#172824]">
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </h1>
            <p className="mt-2 text-xs text-[#6E6D67]">
              Local browser session — no real password or server authentication.
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-full bg-[#F5F4F0] border border-[#DEDEDA]">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError(null);
              }}
              className={`h-9 rounded-full text-xs font-medium transition-colors ${
                authMode === 'login'
                  ? 'bg-[#20372F] text-[#FAFAFA]'
                  : 'text-[#5B5C57]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError(null);
              }}
              className={`h-9 rounded-full text-xs font-medium transition-colors ${
                authMode === 'register'
                  ? 'bg-[#20372F] text-[#FAFAFA]'
                  : 'text-[#5B5C57]'
              }`}
            >
              Create Account
            </button>
          </div>

          {authError && (
            <p className="text-xs text-[#8C3636] bg-[#FDF2F2] border border-[#E5B8B8] rounded-lg p-3">
              {authError}
            </p>
          )}

          {authMode === 'login' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = loginCustomer(loginEmail);
                if (!res.ok) setAuthError(res.error || 'Could not sign in.');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs text-[#5B5C57] mb-1.5">Demo Email</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm focus:outline-none focus:border-[#20372F]"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium"
              >
                Continue to Dashboard
              </button>
              <p className="text-[11px] text-[#6E6D67] text-center">
                Pre-seeded demo buyer: <span className="font-price">rahul@gnizzy-demo.in</span>
              </p>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = registerCustomer(regName, regEmail, regPhone);
                if (!res.ok) setAuthError(res.error || 'Could not register.');
              }}
              className="space-y-4"
            >
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Full name"
                className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
              />
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="Email address"
                className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
              />
              <input
                type="tel"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="Mobile number"
                className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm font-price"
              />
              <button
                type="submit"
                className="w-full h-11 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium"
              >
                Create Demo Account
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] bg-[#F5F4F0] py-10 sm:py-12 pb-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-[36px] sm:text-[42px] leading-tight font-medium text-[#172824]">
              Hello, {activeCustomer.fullName.split(' ')[0]}
            </h1>
            <p className="text-sm text-[#6E6D67]">
              Manage your orders, tracking, wishlist, addresses, and rewards.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="self-start sm:self-auto text-xs tracking-[0.06em] uppercase text-[#20372F] border border-[#DEDEDA] bg-[#FAFAFA] rounded-full px-4 py-2 hover:border-[#20372F]"
          >
            Open Admin Portal (Demo)
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-3">
            <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
              {ACCOUNT_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = accountTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setAccountTab(tab.key)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#20372F] text-[#FAFAFA] font-medium'
                        : 'text-[#292B29] hover:bg-[#ECEAE3]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={logoutCustomer}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm text-[#7A2727] hover:bg-[#FDF2F2] whitespace-nowrap shrink-0 lg:mt-2 lg:border-t lg:border-[#ECEAE3] lg:pt-3"
              >
                <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                <span>Logout</span>
              </button>
            </nav>
          </aside>

          {/* Main Content Panel */}
          <div className="lg:col-span-9 space-y-6">
            {accountTab === 'dashboard' && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Orders', value: customerOrders.length },
                    { label: 'Active Orders', value: activeOrdersCount },
                    { label: 'Wishlist', value: wishlistProducts.length },
                    { label: 'Rewards Earned', value: customerRewards.length },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-5"
                    >
                      <p className="text-xs text-[#6E6D67]">{kpi.label}</p>
                      <p className="mt-1 font-price text-3xl font-semibold text-[#172824]">
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Purchase Overview Chart */}
                <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6">
                  <h2 className="font-serif text-2xl font-medium text-[#172824] mb-5">
                    Purchase Overview
                  </h2>
                  <div className="grid grid-cols-6 gap-3 sm:gap-5 items-end h-44 pt-4">
                    {monthlyPurchaseBars.map((bar) => (
                      <div key={bar.label} className="flex flex-col items-center h-full justify-end gap-2">
                        <span className="font-price text-[10px] text-[#6E6D67]">
                          {bar.value > 0 ? formatINR(bar.value) : '—'}
                        </span>
                        <div className="w-full max-w-[44px] h-28 flex items-end bg-[#F5F4F0] rounded-t-md overflow-hidden">
                          <div
                            className="w-full bg-[#20372F] rounded-t-md transition-all"
                            style={{ height: `${bar.pct}%` }}
                          />
                        </div>
                        <span className="text-xs text-[#5B5C57]">{bar.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-serif text-2xl font-medium text-[#172824]">
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setAccountTab('orders')}
                      className="text-xs text-[#326D63] underline"
                    >
                      View all
                    </button>
                  </div>
                  {customerOrders.length === 0 ? (
                    <p className="text-sm text-[#6E6D67]">No orders placed yet.</p>
                  ) : (
                    <div className="divide-y divide-[#ECEAE3]">
                      {customerOrders.slice(0, 4).map((o) => (
                        <div
                          key={o.id}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                        >
                          <div>
                            <p className="font-price font-medium text-[#172824]">
                              {o.orderNumber}
                            </p>
                            <p className="text-xs text-[#6E6D67]">
                              {o.items.map((i) => `${i.productName} (${i.weight})`).join(', ')}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="font-price font-semibold text-[#172824]">
                              {formatINR(o.total)}
                            </span>
                            <span className="text-xs text-[#326D63] font-medium">
                              {o.orderStatus}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {accountTab === 'orders' && (
              <div className="space-y-4">
                <h2 className="font-serif text-3xl font-medium text-[#172824]">
                  Orders &amp; Live Tracking
                </h2>
                {customerOrders.length === 0 ? (
                  <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-10 text-center">
                    <p className="text-sm text-[#6E6D67]">You have no orders yet.</p>
                    <button
                      type="button"
                      onClick={() => navigate('shop')}
                      className="mt-4 h-10 px-6 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium"
                    >
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  customerOrders.map((order) => {
                    const isCancelled =
                      order.orderStatus === 'Cancelled' || order.orderStatus === 'Refunded';
                    const currentStepIdx = ORDER_FLOW_STEPS.indexOf(order.orderStatus);

                    return (
                      <article
                        key={order.id}
                        className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-5 sm:p-6 space-y-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#DEDEDA]">
                          <div>
                            <p className="font-price text-base font-semibold text-[#172824]">
                              {order.orderNumber}
                            </p>
                            <p className="text-xs text-[#6E6D67]">
                              Placed {formatShortDate(order.createdAt)} · {order.paymentStatus} (
                              {order.paymentMethod.toUpperCase()})
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-price text-lg font-semibold text-[#172824]">
                              {formatINR(order.total)}
                            </p>
                            <p
                              className={`text-xs font-medium ${
                                isCancelled ? 'text-[#8C3636]' : 'text-[#326D63]'
                              }`}
                            >
                              {order.orderStatus}
                            </p>
                          </div>
                        </div>

                        {/* Order tracking timeline (synced immediately with Admin Portal updates) */}
                        {!isCancelled ? (
                          <div className="overflow-x-auto no-scrollbar pb-1">
                            <div className="min-w-[520px] grid grid-cols-5 gap-2">
                              {ORDER_FLOW_STEPS.map((st, idx) => {
                                const reached = currentStepIdx >= idx;
                                return (
                                  <div key={st} className="space-y-2">
                                    <div className="flex items-center">
                                      <div
                                        className={`w-3.5 h-3.5 rounded-full shrink-0 border ${
                                          reached
                                            ? 'bg-[#20372F] border-[#20372F]'
                                            : 'bg-[#FAFAFA] border-[#DEDEDA]'
                                        }`}
                                      />
                                      {idx < ORDER_FLOW_STEPS.length - 1 && (
                                        <div
                                          className={`flex-1 h-[2px] ${
                                            currentStepIdx > idx ? 'bg-[#20372F]' : 'bg-[#DEDEDA]'
                                          }`}
                                        />
                                      )}
                                    </div>
                                    <p
                                      className={`text-[11px] leading-tight pr-2 ${
                                        reached ? 'text-[#172824] font-medium' : 'text-[#A6A5A0]'
                                      }`}
                                    >
                                      {st}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-[#8C3636] bg-[#FDF2F2] border border-[#E5B8B8] rounded-lg px-4 py-2.5">
                            Order status: {order.orderStatus}. Inventory adjustments are handled
                            without duplicate restoration.
                          </p>
                        )}

                        <div className="space-y-2 text-sm">
                          {order.items.map((item) => (
                            <div
                              key={`${order.id}-${item.variantId}`}
                              className="flex items-center justify-between gap-3"
                            >
                              <span className="text-[#292B29]">
                                {item.productName} — {item.weight} × {item.quantity}
                              </span>
                              <span className="font-price text-[#172824]">
                                {formatINR(item.lineTotal)}
                              </span>
                            </div>
                          ))}
                          {order.rewards.map((r) => (
                            <div
                              key={r.id}
                              className="flex flex-wrap items-center justify-between gap-2 text-[#8E6F3F] pt-1"
                            >
                              <span>
                                Reward: {r.itemName} (Size: {r.size}) × {r.quantity}
                              </span>
                              <span className="font-price font-semibold">₹0</span>
                            </div>
                          ))}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            )}

            {accountTab === 'wishlist' && (
              <div className="space-y-4">
                <h2 className="font-serif text-3xl font-medium text-[#172824]">Wishlist</h2>
                {wishlistProducts.length === 0 ? (
                  <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-10 text-center">
                    <p className="text-sm text-[#6E6D67]">Your wishlist is empty.</p>
                    <button
                      type="button"
                      onClick={() => navigate('shop')}
                      className="mt-4 h-10 px-6 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium"
                    >
                      Explore Products
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {wishlistProducts.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {accountTab === 'addresses' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-3xl font-medium text-[#172824]">
                    Saved Addresses
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddrForm((v) => !v)}
                    className="h-10 px-5 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium"
                  >
                    {showAddrForm ? 'Cancel' : 'Add Address'}
                  </button>
                </div>

                {showAddrForm && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveAddress({
                        label: addrLabel || 'Home',
                        fullName: addrName,
                        phone: addrPhone,
                        email: activeCustomer.email,
                        addressLine: addrLine,
                        city: addrCity,
                        state: addrState,
                        pinCode: addrPin,
                        isDefault: activeCustomer.addresses.length === 0,
                      });
                      setShowAddrForm(false);
                      setAddrName('');
                      setAddrPhone('');
                      setAddrLine('');
                      setAddrCity('');
                      setAddrState('');
                      setAddrPin('');
                    }}
                    className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <input
                      type="text"
                      required
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="Label (Home / Gym / Office)"
                      className="h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={addrName}
                      onChange={(e) => setAddrName(e.target.value)}
                      placeholder="Full name"
                      className="h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
                    />
                    <input
                      type="tel"
                      required
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      placeholder="Mobile number"
                      className="h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm font-price"
                    />
                    <input
                      type="text"
                      required
                      value={addrPin}
                      onChange={(e) => setAddrPin(e.target.value)}
                      placeholder="PIN code"
                      className="h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm font-price"
                    />
                    <input
                      type="text"
                      required
                      value={addrLine}
                      onChange={(e) => setAddrLine(e.target.value)}
                      placeholder="Street address"
                      className="sm:col-span-2 h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="City"
                      className="h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
                      placeholder="State"
                      className="h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 h-11 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium"
                    >
                      Save Address
                    </button>
                  </form>
                )}

                {activeCustomer.addresses.length === 0 ? (
                  <p className="text-sm text-[#6E6D67]">No saved addresses yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeCustomer.addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-xs uppercase tracking-[0.12em] text-[#326D63] font-medium">
                              {addr.label} {addr.isDefault ? '· Default' : ''}
                            </span>
                            <button
                              type="button"
                              onClick={() => deleteAddress(addr.id)}
                              aria-label="Delete address"
                              className="text-[#6E6D67] hover:text-[#8C3636]"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                            </button>
                          </div>
                          <p className="font-medium text-[#172824]">{addr.fullName}</p>
                          <p className="text-[#5B5C57] text-xs leading-relaxed">
                            {addr.addressLine}, {addr.city}, {addr.state} — {addr.pinCode}
                          </p>
                          <p className="font-price text-xs text-[#6E6D67]">{addr.phone}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {accountTab === 'rewards' && (
              <div className="space-y-5">
                <h2 className="font-serif text-3xl font-medium text-[#172824]">Rewards</h2>

                <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-5 text-xs text-[#5B5C57] leading-relaxed">
                  <p className="font-medium text-[#172824] mb-1">
                    {state.settings.tenthCustomerTitle} — Campaign Terms
                  </p>
                  <p>{state.settings.tenthCustomerTerms}</p>
                </div>

                {customerRewards.length === 0 ? (
                  <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-10 text-center">
                    <p className="text-sm text-[#6E6D67]">
                      No rewards allocated to this account yet. Purchase an eligible Dual Combo to
                      receive a complimentary gym upper wear.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {customerRewards.map((r) => (
                      <div
                        key={r.id}
                        className="bg-[#172824] text-[#F5F4F0] border border-[#D5AF76]/35 rounded-xl p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-[11px] tracking-[0.12em] uppercase text-[#D5AF76]">
                              {r.campaignType === 'dual_combo'
                                ? 'Dual Combo Complimentary Reward'
                                : '10th Customer Milestone Reward'}
                            </p>
                            <h3 className="font-serif text-2xl text-[#FAFAFA]">{r.itemName}</h3>
                            <p className="text-xs text-[#F5F4F0]/70 font-price">
                              Order {r.orderNumber} · Size: {r.size} · Status: {r.status}
                            </p>
                          </div>
                          <span className="font-price text-lg font-semibold text-[#D5AF76]">
                            ₹0
                          </span>
                        </div>
                        {r.campaignType === 'tenth_customer' &&
                          r.status !== 'Out of stock — pending' && (
                            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                              <span className="text-xs text-[#F5F4F0]/75">Select/Update Size:</span>
                              {state.apparel.lower_wear.availableSizes.map((sz: ApparelSize) => {
                                const avail = state.apparel.lower_wear.sizes[sz] || 0;
                                const active = r.size === sz;
                                return (
                                  <button
                                    key={sz}
                                    type="button"
                                    disabled={!active && avail <= 0}
                                    onClick={() => chooseTenthRewardSize(r.orderId, sz)}
                                    className={`min-w-[40px] h-8 px-2.5 rounded-full text-xs font-price border ${
                                      active
                                        ? 'bg-[#D5AF76] text-[#172824] border-[#D5AF76] font-semibold'
                                        : 'border-white/25 text-[#F5F4F0] disabled:opacity-30'
                                    }`}
                                  >
                                    {sz}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {accountTab === 'profile' && (
              <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 max-w-xl space-y-5">
                <h2 className="font-serif text-3xl font-medium text-[#172824]">
                  Profile Settings
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateProfile({ fullName: profName, phone: profPhone });
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs text-[#5B5C57] mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={profName}
                      onChange={(e) => setProfName(e.target.value)}
                      className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5B5C57] mb-1.5">Email Address</label>
                    <input
                      type="email"
                      disabled
                      value={activeCustomer.email}
                      className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#ECEAE3] text-sm text-[#6E6D67]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5B5C57] mb-1.5">Mobile Number</label>
                    <input
                      type="tel"
                      value={profPhone}
                      onChange={(e) => setProfPhone(e.target.value)}
                      className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm font-price"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-11 px-8 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium"
                  >
                    Save Changes
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
