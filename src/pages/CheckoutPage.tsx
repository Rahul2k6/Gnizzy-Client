import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  CreditCard,
  Gift,
  Landmark,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { findProductAndVariant } from '../services/mockBackend';
import type { ApparelSize, PaymentMethod } from '../types/store';
import { formatINR, getOrdinalLabel } from '../utils/format';
import { ApparelMedia, ProductMedia } from '../components/common/ProductMedia';

type Step = 1 | 2 | 3;

export const CheckoutPage: React.FC = () => {
  const {
    state,
    activeCustomer,
    cartRewards,
    cartTotals,
    navigate,
    submitOrder,
    lastOrderConfirmation,
    setLastOrderConfirmation,
    chooseTenthRewardSize,
  } = useStore();

  const defaultAddr = activeCustomer?.addresses.find((a) => a.isDefault) || activeCustomer?.addresses[0];

  const [step, setStep] = useState<Step>(1);
  const [fullName, setFullName] = useState(defaultAddr?.fullName || activeCustomer?.fullName || '');
  const [phone, setPhone] = useState(defaultAddr?.phone || activeCustomer?.phone || '');
  const [email, setEmail] = useState(defaultAddr?.email || activeCustomer?.email || '');
  const [addressLine, setAddressLine] = useState(defaultAddr?.addressLine || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [stateName, setStateName] = useState(defaultAddr?.state || '');
  const [pinCode, setPinCode] = useState(defaultAddr?.pinCode || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [formError, setFormError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  // Order Confirmation View
  if (lastOrderConfirmation && state.cart.length === 0) {
    const order = state.orders.find((o) => o.id === lastOrderConfirmation.id) || lastOrderConfirmation;
    const tenthReward = order.rewards.find((r) => r.campaignType === 'tenth_customer');
    const upperRewards = order.rewards.filter((r) => r.campaignType === 'dual_combo');
    const lowerWear = state.apparel.lower_wear;

    return (
      <div className="min-h-[75vh] bg-[#F5F4F0] py-12 sm:py-16 px-4">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 sm:p-10 text-center">
            <CheckCircle2 className="w-12 h-12 text-[#326D63] mx-auto mb-4" strokeWidth={1.5} />
            <p className="text-xs tracking-[0.16em] uppercase text-[#326D63] font-medium">
              Order Confirmed (Simulated)
            </p>
            <h1 className="mt-2 font-serif text-[36px] sm:text-[44px] leading-tight font-medium text-[#172824]">
              Thank you, {order.customerName.split(' ')[0]}.
            </h1>
            <p className="mt-2 text-sm text-[#5B5C57]">
              Order ID:{' '}
              <span className="font-price font-semibold text-[#172824]">{order.orderNumber}</span> ·
              Payment:{' '}
              <span className="font-medium text-[#172824]">{order.paymentStatus}</span> · Status:{' '}
              <span className="font-medium text-[#326D63]">{order.orderStatus}</span>
            </p>
          </div>

          {/* Tasteful confirmed 10th-Customer reward card — rendered ONLY when confirmed post-payment! */}
          {tenthReward && (
            <div className="bg-[#172824] text-[#F5F4F0] border border-[#D5AF76]/55 rounded-xl p-6 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
                <div className="w-24 h-24 rounded-lg overflow-hidden border border-[#D5AF76]/35 shrink-0">
                  <ApparelMedia
                    type="lower_wear"
                    image={lowerWear.image}
                    alt={lowerWear.name}
                    darkBackdrop
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#D5AF76] font-medium">
                    <Gift className="w-4 h-4" strokeWidth={1.6} />
                    Eligibility Confirmed Post-Payment
                  </p>
                  <h2 className="font-serif text-3xl text-[#FAFAFA] leading-tight">
                    {order.eligibleNewCustomerCountAtOrder
                      ? `${getOrdinalLabel(order.eligibleNewCustomerCountAtOrder)} Eligible Customer Reward`
                      : state.settings.tenthCustomerTitle}
                  </h2>
                  <p className="text-sm text-[#F5F4F0]/78 leading-relaxed">
                    Your confirmed first paid order qualified for one complimentary{' '}
                    <strong className="font-medium text-[#FAFAFA]">{lowerWear.name}</strong> at ₹0.
                    {tenthReward.status === 'Out of stock — pending'
                      ? ' Lower wear inventory is currently depleted and has been flagged in the Admin Portal.'
                      : ' Please select your preferred size below.'}
                  </p>
                </div>
              </div>

              {tenthReward.status !== 'Out of stock — pending' && (
                <div className="border-t border-white/15 pt-4 flex flex-wrap items-center gap-2.5">
                  <span className="text-xs text-[#F5F4F0]/80 mr-1">
                    {tenthReward.size === 'Pending selection'
                      ? 'Choose size:'
                      : `Selected size (${tenthReward.size}):`}
                  </span>
                  {lowerWear.availableSizes.map((sz: ApparelSize) => {
                    const count = lowerWear.sizes[sz] || 0;
                    const active = tenthReward.size === sz;
                    const disabled = !active && count <= 0;
                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={disabled}
                        onClick={() => chooseTenthRewardSize(order.id, sz)}
                        className={`min-w-[44px] h-9 px-3 rounded-full text-xs font-price border transition-colors ${
                          active
                            ? 'bg-[#D5AF76] text-[#172824] border-[#D5AF76] font-semibold'
                            : disabled
                            ? 'border-white/15 text-white/30 line-through cursor-not-allowed'
                            : 'border-white/30 text-[#F5F4F0] hover:border-[#D5AF76]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Receipt Summary */}
          <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl font-medium text-[#172824] border-b border-[#DEDEDA] pb-3">
              Order Summary
            </h2>
            <div className="divide-y divide-[#ECEAE3]">
              {order.items.map((item) => (
                <div key={item.variantId} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-sm text-[#172824]">{item.productName}</p>
                    <p className="text-xs text-[#6E6D67]">
                      {item.weight} · Qty {item.quantity} · SKU {item.sku}
                    </p>
                  </div>
                  <p className="font-price text-sm font-medium text-[#172824]">
                    {formatINR(item.lineTotal)}
                  </p>
                </div>
              ))}
              {upperRewards.map((r) => (
                <div key={r.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-sm text-[#8E6F3F]">
                      {r.itemName} (Complimentary with Dual Combo)
                    </p>
                    <p className="text-xs text-[#6E6D67]">
                      Size {r.size} · Qty {r.quantity}
                    </p>
                  </div>
                  <p className="font-price text-sm font-semibold text-[#8E6F3F]">₹0</p>
                </div>
              ))}
            </div>

            <div className="border-t border-[#DEDEDA] pt-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5B5C57]">
                <span>Subtotal</span>
                <span className="font-price">{formatINR(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5B5C57]">
                <span>Shipping</span>
                <span className="font-price">
                  {order.shippingCost === 0 ? 'Free' : formatINR(order.shippingCost)}
                </span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-[#326D63]">
                  <span>Discount ({order.couponCode})</span>
                  <span className="font-price">-{formatINR(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-medium text-base text-[#172824] pt-2 border-t border-[#DEDEDA]">
                <span>Total</span>
                <span className="font-price font-semibold">{formatINR(order.total)}</span>
              </div>
            </div>

            <div className="text-xs text-[#5B5C57] bg-[#F5F4F0] rounded-lg p-4 border border-[#DEDEDA]">
              <p className="font-medium text-[#172824] mb-1">Delivery Address</p>
              <p>
                {order.shippingAddress.fullName} · {order.shippingAddress.phone}
              </p>
              <p>
                {order.shippingAddress.addressLine}, {order.shippingAddress.city},{' '}
                {order.shippingAddress.state} — {order.shippingAddress.pinCode}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('account', { accountTab: 'orders' })}
                className="h-11 px-7 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium"
              >
                Track Order in Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setLastOrderConfirmation(null);
                  navigate('shop');
                }}
                className="h-11 px-7 rounded-full border border-[#20372F] text-[#172824] text-sm font-medium"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (state.cart.length === 0) {
    return (
      <div className="min-h-[65vh] bg-[#F5F4F0] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-10 text-center">
          <h1 className="font-serif text-3xl text-[#172824]">Your bag is empty</h1>
          <p className="mt-2 text-sm text-[#5B5C57]">Add a product before proceeding to checkout.</p>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="mt-6 h-11 px-7 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium"
          >
            Go to Shop
          </button>
        </div>
      </div>
    );
  }

  const validateAddressAndNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !fullName.trim() ||
      phone.replace(/\D/g, '').length < 10 ||
      !email.includes('@') ||
      !addressLine.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      pinCode.replace(/\D/g, '').length < 5
    ) {
      setFormError('Please fill in all required shipping details including a valid 10-digit mobile number and email.');
      return;
    }
    setFormError(null);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSimulatedPayment = (outcome: 'success' | 'failure') => {
    setFormError(null);
    setProcessing(true);
    window.setTimeout(() => {
      const result = submitOrder({
        address: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          addressLine: addressLine.trim(),
          city: city.trim(),
          state: stateName.trim(),
          pinCode: pinCode.trim(),
        },
        paymentMethod,
        simulateOutcome: outcome,
      });
      setProcessing(false);
      if (!result.success) {
        setFormError(result.error || 'Could not complete checkout.');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 550);
  };

  const fillNewCustomerExample = () => {
    const suffix = Math.floor(100 + Math.random() * 899);
    setFullName('Neha Kapoor');
    setPhone(`98490${suffix}21`);
    setEmail(`neha.${suffix}@gnizzy-demo.in`);
    setAddressLine('17 Road No. 36, Jubilee Hills');
    setCity('Hyderabad');
    setStateName('Telangana');
    setPinCode('500033');
    setFormError(null);
  };

  const paymentOptions: {
    id: PaymentMethod;
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    disabled?: boolean;
  }[] = [
    {
      id: 'upi',
      label: 'UPI (GPay / PhonePe / Paytm)',
      desc:
        (state.settings.upiEnabled ?? true)
          ? 'Simulated instant payment confirmation'
          : 'Currently disabled in Admin Payments',
      icon: Smartphone,
      disabled: !(state.settings.upiEnabled ?? true),
    },
    {
      id: 'card',
      label: 'Credit or Debit Card',
      desc:
        (state.settings.cardEnabled ?? true)
          ? 'No actual card credentials collected'
          : 'Currently disabled in Admin Payments',
      icon: CreditCard,
      disabled: !(state.settings.cardEnabled ?? true),
    },
    {
      id: 'netbanking',
      label: 'Net Banking',
      desc:
        (state.settings.netbankingEnabled ?? true)
          ? 'Simulated bank approval step'
          : 'Currently disabled in Admin Payments',
      icon: Landmark,
      disabled: !(state.settings.netbankingEnabled ?? true),
    },
    {
      id: 'cod',
      label: 'Cash on Delivery',
      desc: state.settings.codEnabled
        ? 'Pay on delivery (does not trigger paid-order reward counter until confirmed)'
        : 'Currently disabled in Admin Settings',
      icon: Wallet,
      disabled: !state.settings.codEnabled,
    },
  ];

  return (
    <div className="min-h-[75vh] bg-[#F5F4F0] py-10 sm:py-14 pb-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="font-serif text-[36px] sm:text-[44px] leading-tight font-medium text-[#172824]">
            Checkout
          </h1>
          {/* 3-step indicator */}
          <div className="mt-5 flex items-center gap-3 sm:gap-5 max-w-lg">
            {[
              { n: 1 as Step, label: 'Address' },
              { n: 2 as Step, label: 'Payment' },
              { n: 3 as Step, label: 'Review' },
            ].map((s, idx) => {
              const done = step > s.n;
              const active = step === s.n;
              return (
                <React.Fragment key={s.n}>
                  <button
                    type="button"
                    onClick={() => {
                      if (s.n < step) setStep(s.n);
                    }}
                    className={`flex items-center gap-2 text-xs sm:text-sm whitespace-nowrap ${
                      active
                        ? 'text-[#172824] font-semibold'
                        : done
                        ? 'text-[#326D63]'
                        : 'text-[#A6A5A0]'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-price border ${
                        active
                          ? 'bg-[#20372F] text-[#FAFAFA] border-[#20372F]'
                          : done
                          ? 'bg-[#326D63] text-[#FAFAFA] border-[#326D63]'
                          : 'border-[#DEDEDA] text-[#6E6D67]'
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" strokeWidth={2.2} /> : s.n}
                    </span>
                    {s.label}
                  </button>
                  {idx < 2 && <div className="flex-1 h-px bg-[#DEDEDA]" />}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Step Panel */}
          <div className="lg:col-span-7 bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 sm:p-8">
            {formError && (
              <div className="mb-5 p-4 rounded-lg bg-[#FDF2F2] border border-[#E5B8B8] flex items-start gap-2.5 text-sm text-[#7A2727]">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" strokeWidth={1.7} />
                <span>{formError}</span>
              </div>
            )}

            {step === 1 && (
              <form onSubmit={validateAddressAndNext} className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DEDEDA]">
                  <h2 className="font-serif text-2xl font-medium text-[#172824]">
                    Shipping Address
                  </h2>
                  <button
                    type="button"
                    onClick={fillNewCustomerExample}
                    className="text-xs text-[#326D63] underline hover:text-[#172824]"
                  >
                    Fill new customer sample
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#5B5C57] mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full name"
                      className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm focus:outline-none focus:border-[#20372F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5B5C57] mb-1.5">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm font-price focus:outline-none focus:border-[#20372F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5B5C57] mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm focus:outline-none focus:border-[#20372F]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#5B5C57] mb-1.5">Street Address *</label>
                    <input
                      type="text"
                      required
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      placeholder="House / flat number, street, landmark"
                      className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm focus:outline-none focus:border-[#20372F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5B5C57] mb-1.5">City *</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm focus:outline-none focus:border-[#20372F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5B5C57] mb-1.5">State *</label>
                    <input
                      type="text"
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="State"
                      className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm focus:outline-none focus:border-[#20372F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5B5C57] mb-1.5">PIN Code *</label>
                    <input
                      type="text"
                      required
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      placeholder="e.g. 500081"
                      className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm font-price focus:outline-none focus:border-[#20372F]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto h-12 px-10 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium tracking-[0.04em] hover:bg-[#172824] transition-colors"
                >
                  Continue to Payment
                </button>
              </form>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="pb-3 border-b border-[#DEDEDA]">
                  <h2 className="font-serif text-2xl font-medium text-[#172824]">
                    Simulated Payment Method
                  </h2>
                  <p className="text-xs text-[#6E6D67] mt-1">
                    Demonstration mode — no real bank or card credentials are collected.
                  </p>
                </div>

                <div className="space-y-3">
                  {paymentOptions.map((opt) => {
                    const Icon = opt.icon;
                    const active = paymentMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={opt.disabled}
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`w-full flex items-start gap-3.5 p-4 rounded-xl border text-left transition-colors ${
                          active
                            ? 'border-[#20372F] bg-[#F5F4F0]'
                            : opt.disabled
                            ? 'border-[#DEDEDA] opacity-50 cursor-not-allowed'
                            : 'border-[#DEDEDA] hover:border-[#20372F]/50'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full border mt-0.5 flex items-center justify-center shrink-0 ${
                            active ? 'border-[#20372F]' : 'border-[#A6A5A0]'
                          }`}
                        >
                          {active && <span className="w-2.5 h-2.5 rounded-full bg-[#20372F]" />}
                        </div>
                        <Icon className="w-5 h-5 text-[#20372F] mt-0.5 shrink-0" strokeWidth={1.6} />
                        <div>
                          <p className="text-sm font-medium text-[#172824]">{opt.label}</p>
                          <p className="text-xs text-[#6E6D67] mt-0.5">{opt.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="h-12 px-7 rounded-full border border-[#DEDEDA] text-sm text-[#172824]"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="h-12 px-10 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium tracking-[0.04em] hover:bg-[#172824]"
                  >
                    Review Order
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="pb-3 border-b border-[#DEDEDA]">
                  <h2 className="font-serif text-2xl font-medium text-[#172824]">
                    Review &amp; Confirm
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA]">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs uppercase tracking-[0.1em] text-[#6E6D67]">
                        Deliver To
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-xs text-[#326D63] underline"
                      >
                        Change
                      </button>
                    </div>
                    <p className="font-medium text-[#172824]">{fullName}</p>
                    <p className="text-[#5B5C57] text-xs mt-1 leading-relaxed">
                      {addressLine}, {city}, {stateName} — {pinCode}
                    </p>
                    <p className="text-[#5B5C57] text-xs mt-1 font-price">
                      {phone} · {email}
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA]">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs uppercase tracking-[0.1em] text-[#6E6D67]">
                        Payment Method
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-xs text-[#326D63] underline"
                      >
                        Change
                      </button>
                    </div>
                    <p className="font-medium text-[#172824] uppercase">{paymentMethod}</p>
                    <p className="text-xs text-[#6E6D67] mt-1">
                      Demo simulation — choose success or failure below to verify order &amp; reward
                      handling.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA] text-xs text-[#5B5C57] flex items-start gap-2.5 leading-relaxed">
                  <ShieldCheck className="w-4 h-4 text-[#326D63] shrink-0 mt-0.5" strokeWidth={1.6} />
                  <span>
                    Campaign terms: {state.settings.tenthCustomerTerms} Eligibility is never
                    promised before payment confirmation.
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() => handleSimulatedPayment('success')}
                    className="flex-1 h-12 px-7 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium tracking-[0.04em] hover:bg-[#172824] disabled:opacity-60"
                  >
                    {processing
                      ? 'Confirming...'
                      : paymentMethod === 'cod'
                      ? `Place COD Order (${formatINR(cartTotals.total)})`
                      : `Simulate Payment Success (${formatINR(cartTotals.total)})`}
                  </button>
                  {paymentMethod !== 'cod' && (
                    <button
                      type="button"
                      disabled={processing}
                      onClick={() => handleSimulatedPayment('failure')}
                      className="h-12 px-6 rounded-full border border-[#8C3636]/50 text-[#7A2727] text-xs font-medium hover:bg-[#FDF2F2] disabled:opacity-50"
                    >
                      Simulate Failure
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-5 lg:sticky lg:top-28">
            <h2 className="font-serif text-2xl font-medium text-[#172824] border-b border-[#DEDEDA] pb-3">
              Order Summary
            </h2>
            <div className="space-y-3">
              {state.cart.map((item) => {
                const found = findProductAndVariant(state, item.variantId);
                if (!found) return null;
                return (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-lg overflow-hidden border border-[#DEDEDA] shrink-0">
                      <ProductMedia
                        flavour={found.product.flavour}
                        weight={found.variant.weight}
                        image={found.variant.image || found.product.image}
                        alt={found.product.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#172824] truncate">
                        {found.product.shortName}
                      </p>
                      <p className="text-xs text-[#6E6D67]">
                        {found.variant.weight} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-price text-sm font-medium text-[#172824] shrink-0">
                      {formatINR(found.variant.price * item.quantity)}
                    </p>
                  </div>
                );
              })}
              {cartRewards.map((r) => (
                <div
                  key={r.key}
                  className="flex items-center gap-3 p-2.5 rounded-lg bg-[#172824] text-[#F5F4F0]"
                >
                  <div className="w-11 h-11 rounded overflow-hidden shrink-0 border border-[#D5AF76]/30">
                    <ApparelMedia
                      type="upper_wear"
                      image={state.apparel.upper_wear.image}
                      alt={r.name}
                      darkBackdrop
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-[#D5AF76] truncate">{r.name}</p>
                    <p className="text-[11px] text-[#F5F4F0]/70">
                      Size {r.selectedSize} × {r.quantity} · Complimentary
                    </p>
                  </div>
                  <p className="font-price text-xs font-semibold text-[#D5AF76]">₹0</p>
                </div>
              ))}
            </div>

            <div className="border-t border-[#DEDEDA] pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#5B5C57]">
                <span>Subtotal</span>
                <span className="font-price">{formatINR(cartTotals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5B5C57]">
                <span>Shipping</span>
                <span className="font-price">
                  {cartTotals.shippingCost === 0 ? 'Free' : formatINR(cartTotals.shippingCost)}
                </span>
              </div>
              {cartTotals.discountAmount > 0 && (
                <div className="flex justify-between text-[#326D63]">
                  <span>Discount</span>
                  <span className="font-price">-{formatINR(cartTotals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline border-t border-[#DEDEDA] pt-3 mt-2">
                <span className="font-medium text-[#172824]">Total</span>
                <span className="font-price text-xl font-semibold text-[#172824]">
                  {formatINR(cartTotals.total)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
