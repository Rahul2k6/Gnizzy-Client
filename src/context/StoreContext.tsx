import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  addOrUpdateCartItem,
  addReview,
  computeCartRewards,
  computeCartTotals,
  deleteReview,
  findProductAndVariant,
  getActiveWishlist,
  loadStoreState,
  placeSimulatedOrder,
  replyToReview,
  resetStoreState,
  saveStoreState,
  selectTenthRewardSize,
  toggleWishlist,
  updateApparelItem,
  updateBanners,
  updateCartItemQty,
  updateCartRewardSize,
  updateHeroSlides,
  updateOrderPaymentStatusAdmin,
  updateOrderStatusAdmin,
  updateReviewStatus,
  updateSettings,
  upsertCoupon,
  upsertProduct,
  type CartTotals,
  type PlaceOrderInput,
  type PlaceOrderResult,
} from '../services/mockBackend';
import type {
  Address,
  ApparelSize,
  ApparelType,
  AppRoute,
  CampaignSettings,
  ComputedCartReward,
  Coupon,
  Customer,
  HeroSlide,
  HomepageBanner,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  Review,
  StoreState,
} from '../types/store';
import { generateId } from '../utils/format';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

interface NavigateOptions {
  productSlug?: string;
  shopCategory?: string;
  accountTab?: string;
  adminTab?: string;
}

interface StoreContextValue {
  state: StoreState;
  route: AppRoute;
  productSlug: string | null;
  shopInitialCategory: string;
  accountTab: string;
  adminTab: string;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  navigate: (nextRoute: AppRoute, options?: NavigateOptions) => void;
  setAccountTab: (tab: string) => void;
  setAdminTab: (tab: string) => void;
  toasts: ToastMessage[];
  pushToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  // Derived
  activeCustomer: Customer | null;
  wishlistIds: string[];
  cartRewards: ComputedCartReward[];
  cartTotals: CartTotals;
  lastOrderConfirmation: Order | null;
  setLastOrderConfirmation: (order: Order | null) => void;
  // Cart & wishlist actions
  addToCart: (
    productId: string,
    variantId: string,
    quantity?: number,
    selectedUpperWearSize?: ApparelSize
  ) => void;
  setCartQty: (cartItemId: string, qty: number) => void;
  setCartRewardSize: (cartItemId: string, size: ApparelSize) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  toggleWishlistItem: (productId: string) => void;
  // Account & auth (simulated)
  loginCustomer: (email: string) => { ok: boolean; error?: string };
  registerCustomer: (name: string, email: string, phone: string) => { ok: boolean; error?: string };
  logoutCustomer: () => void;
  saveAddress: (addr: Omit<Address, 'id'> & { id?: string }) => void;
  deleteAddress: (addressId: string) => void;
  updateProfile: (patch: { fullName: string; phone: string }) => void;
  // Checkout & rewards
  submitOrder: (input: PlaceOrderInput) => PlaceOrderResult;
  chooseTenthRewardSize: (orderId: string, size: ApparelSize) => { success: boolean; error?: string };
  // Reviews, newsletter, support
  submitReview: (input: { productId: string; rating: number; title: string; body: string }) => void;
  subscribeNewsletter: (email: string) => { ok: boolean; message: string };
  submitSupportInquiry: (input: { name: string; email: string; subject: string; message: string }) => void;
  // Admin mutations
  adminSaveProduct: (product: Product) => void;
  adminDeleteProduct: (productId: string) => void;
  adminUpdateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  adminUpdatePaymentStatus: (orderId: string, paymentStatus: PaymentStatus, note?: string) => void;
  adminUpdateApparel: (type: ApparelType, patch: Partial<StoreState['apparel'][ApparelType]>) => void;
  adminSaveCoupon: (coupon: Coupon) => void;
  adminDeleteCoupon: (couponId: string) => void;
  adminAddReview: (input: Omit<Review, 'id' | 'createdAt'>) => void;
  adminUpdateReviewStatus: (reviewId: string, status: Review['status']) => void;
  adminReplyReview: (reviewId: string, reply: string) => void;
  adminDeleteReview: (reviewId: string) => void;
  adminUpdateHeroSlides: (slides: HeroSlide[]) => void;
  adminUpdateBanners: (banners: HomepageBanner) => void;
  adminUpdateSettings: (settings: Partial<CampaignSettings>) => void;
  adminResolveInquiry: (inquiryId: string) => void;
  adminResetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StoreState>(() => loadStoreState());
  const [route, setRoute] = useState<AppRoute>('home');
  const [productSlug, setProductSlug] = useState<string | null>(null);
  const [shopInitialCategory, setShopInitialCategory] = useState<string>('all');
  const [accountTab, setAccountTab] = useState<string>('dashboard');
  const [adminTab, setAdminTab] = useState<string>('dashboard');
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [lastOrderConfirmation, setLastOrderConfirmation] = useState<Order | null>(null);

  // Sync across tabs if user opens Admin and Storefront side by side
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'gnizzy_demo_store_v1' && e.newValue) {
        try {
          setState(JSON.parse(e.newValue));
        } catch {
          // ignore malformed sync
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((message: string, tone: ToastMessage['tone'] = 'info') => {
    const id = generateId('TST');
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, options?: NavigateOptions) => {
    if (options?.productSlug !== undefined) {
      setProductSlug(options.productSlug);
    }
    if (options?.shopCategory !== undefined) {
      setShopInitialCategory(options.shopCategory);
    } else if (nextRoute === 'combos') {
      setShopInitialCategory('combos');
    } else if (nextRoute === 'shop' && !options?.shopCategory) {
      setShopInitialCategory('all');
    }
    if (options?.accountTab) {
      setAccountTab(options.accountTab);
    }
    if (options?.adminTab) {
      setAdminTab(options.adminTab);
    }
    setRoute(nextRoute);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeCustomer = useMemo(
    () => state.customers.find((c) => c.id === state.activeCustomerId) || null,
    [state.customers, state.activeCustomerId]
  );

  const wishlistIds = useMemo(() => getActiveWishlist(state), [state]);
  const cartRewards = useMemo(() => computeCartRewards(state), [state]);
  const cartTotals = useMemo(() => computeCartTotals(state), [state]);

  const addToCart = useCallback(
    (
      productId: string,
      variantId: string,
      quantity = 1,
      selectedUpperWearSize?: ApparelSize
    ) => {
      const found = findProductAndVariant(state, variantId);
      if (!found || !found.product.active || !found.variant.active) {
        pushToast('This product variant is currently unavailable.', 'error');
        return;
      }
      const existingQty =
        state.cart.find((c) => c.variantId === variantId)?.quantity || 0;
      if (existingQty + quantity > found.variant.stock) {
        pushToast(
          `Only ${found.variant.stock} unit(s) available in stock for ${found.variant.sku}.`,
          'warning'
        );
        return;
      }
      const next = addOrUpdateCartItem(
        state,
        productId,
        variantId,
        quantity,
        selectedUpperWearSize
      );
      setState(next);
      if (found.product.isCombo && state.settings.dualComboEnabled && state.apparel.upper_wear.enabled) {
        pushToast(
          `Added ${found.product.shortName} (${found.variant.weight}) + complimentary gym upper wear (₹0).`,
          'success'
        );
      } else {
        pushToast(`Added ${found.product.shortName} (${found.variant.weight}) to your bag.`, 'success');
      }
    },
    [state, pushToast]
  );

  const setCartQty = useCallback(
    (cartItemId: string, qty: number) => {
      const item = state.cart.find((c) => c.id === cartItemId);
      if (!item) return;
      if (qty > 0) {
        const found = findProductAndVariant(state, item.variantId);
        if (found && qty > found.variant.stock) {
          pushToast(`Maximum ${found.variant.stock} unit(s) available for ${found.variant.sku}.`, 'warning');
          return;
        }
      }
      const next = updateCartItemQty(state, cartItemId, qty);
      setState(next);
      if (qty <= 0) {
        const found = findProductAndVariant(state, item.variantId);
        if (found?.product.isCombo) {
          pushToast('Dual Combo removed along with its complimentary gym upper wear.', 'info');
        } else {
          pushToast('Item removed from your bag.', 'info');
        }
      }
    },
    [state, pushToast]
  );

  const setCartRewardSize = useCallback(
    (cartItemId: string, size: ApparelSize) => {
      const avail = state.apparel.upper_wear.sizes[size] || 0;
      const item = state.cart.find((c) => c.id === cartItemId);
      if (item && avail < item.quantity) {
        pushToast(`Only ${avail} piece(s) of size ${size} left in stock.`, 'warning');
        return;
      }
      setState((prev) => updateCartRewardSize(prev, cartItemId, size));
      pushToast(`Complimentary upper wear size set to ${size}.`, 'info');
    },
    [state, pushToast]
  );

  const applyCoupon = useCallback(
    (code: string) => {
      const clean = code.trim().toUpperCase();
      if (!clean) return false;
      const coupon = state.coupons.find((c) => c.code.toUpperCase() === clean);
      if (!coupon || !coupon.active) {
        pushToast(`Coupon "${clean}" is not valid or inactive.`, 'error');
        return false;
      }
      if (cartTotals.subtotal < coupon.minOrderValue) {
        pushToast(
          `Add ₹${(coupon.minOrderValue - cartTotals.subtotal).toLocaleString('en-IN')} more to use ${coupon.code}.`,
          'warning'
        );
        return false;
      }
      setState((prev) => saveStoreState({ ...prev, appliedCouponCode: coupon.code }));
      pushToast(`Coupon ${coupon.code} applied.`, 'success');
      return true;
    },
    [state.coupons, cartTotals.subtotal, pushToast]
  );

  const removeCoupon = useCallback(() => {
    setState((prev) => saveStoreState({ ...prev, appliedCouponCode: null }));
    pushToast('Coupon removed.', 'info');
  }, [pushToast]);

  const toggleWishlistItem = useCallback(
    (productId: string) => {
      const currentlySaved = wishlistIds.includes(productId);
      setState((prev) => toggleWishlist(prev, productId));
      pushToast(currentlySaved ? 'Removed from wishlist.' : 'Saved to wishlist.', 'info');
    },
    [wishlistIds, pushToast]
  );

  const loginCustomer = useCallback(
    (email: string) => {
      const clean = email.trim().toLowerCase();
      const found = state.customers.find((c) => c.email.toLowerCase() === clean);
      if (!found) {
        return { ok: false, error: 'No demo account found with that email. You can create one below.' };
      }
      setState((prev) => saveStoreState({ ...prev, activeCustomerId: found.id }));
      pushToast(`Welcome back, ${found.fullName.split(' ')[0]}.`, 'success');
      return { ok: true };
    },
    [state.customers, pushToast]
  );

  const registerCustomer = useCallback(
    (name: string, email: string, phone: string) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!name.trim() || !cleanEmail.includes('@')) {
        return { ok: false, error: 'Please enter a valid name and email address.' };
      }
      const existing = state.customers.find((c) => c.email.toLowerCase() === cleanEmail);
      if (existing) {
        setState((prev) => saveStoreState({ ...prev, activeCustomerId: existing.id }));
        pushToast(`Signed in to existing demo account for ${existing.fullName}.`, 'info');
        return { ok: true };
      }
      const newCust: Customer = {
        id: generateId('CUS'),
        fullName: name.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        createdAt: new Date().toISOString(),
        addresses: [],
        wishlistProductIds: [...state.guestWishlistIds],
        completedPaidOrderIds: [],
      };
      setState((prev) =>
        saveStoreState({
          ...prev,
          customers: [newCust, ...prev.customers],
          activeCustomerId: newCust.id,
        })
      );
      pushToast(`Account created for ${newCust.fullName}.`, 'success');
      return { ok: true };
    },
    [state.customers, state.guestWishlistIds, pushToast]
  );

  const logoutCustomer = useCallback(() => {
    setState((prev) => saveStoreState({ ...prev, activeCustomerId: null }));
    pushToast('Signed out of your account.', 'info');
  }, [pushToast]);

  const saveAddress = useCallback(
    (addr: Omit<Address, 'id'> & { id?: string }) => {
      if (!state.activeCustomerId) return;
      setState((prev) => {
        const nextCustomers = prev.customers.map((c) => {
          if (c.id !== prev.activeCustomerId) return c;
          const id = addr.id || generateId('ADDR');
          const exists = c.addresses.some((a) => a.id === id);
          const updated: Address = { ...addr, id };
          let list = exists
            ? c.addresses.map((a) => (a.id === id ? updated : a))
            : [...c.addresses, updated];
          if (updated.isDefault || list.length === 1) {
            list = list.map((a) => ({ ...a, isDefault: a.id === id }));
          }
          return { ...c, addresses: list };
        });
        return saveStoreState({ ...prev, customers: nextCustomers });
      });
      pushToast('Address saved.', 'success');
    },
    [state.activeCustomerId, pushToast]
  );

  const deleteAddress = useCallback(
    (addressId: string) => {
      if (!state.activeCustomerId) return;
      setState((prev) => {
        const nextCustomers = prev.customers.map((c) =>
          c.id === prev.activeCustomerId
            ? { ...c, addresses: c.addresses.filter((a) => a.id !== addressId) }
            : c
        );
        return saveStoreState({ ...prev, customers: nextCustomers });
      });
      pushToast('Address removed.', 'info');
    },
    [state.activeCustomerId, pushToast]
  );

  const updateProfile = useCallback(
    (patch: { fullName: string; phone: string }) => {
      if (!state.activeCustomerId) return;
      setState((prev) => {
        const nextCustomers = prev.customers.map((c) =>
          c.id === prev.activeCustomerId
            ? { ...c, fullName: patch.fullName.trim(), phone: patch.phone.trim() }
            : c
        );
        return saveStoreState({ ...prev, customers: nextCustomers });
      });
      pushToast('Profile updated.', 'success');
    },
    [state.activeCustomerId, pushToast]
  );

  const submitOrder = useCallback(
    (input: PlaceOrderInput) => {
      const result = placeSimulatedOrder(state, input);
      if (result.success && result.order) {
        setState(result.nextState);
        setLastOrderConfirmation(result.order);
        pushToast(`Order ${result.order.orderNumber} confirmed.`, 'success');
      } else if (result.error) {
        pushToast(result.error, 'error');
      }
      return result;
    },
    [state, pushToast]
  );

  const chooseTenthRewardSize = useCallback(
    (orderId: string, size: ApparelSize) => {
      const res = selectTenthRewardSize(state, orderId, size);
      if (res.success) {
        setState(res.nextState);
        if (lastOrderConfirmation?.id === orderId) {
          const updated = res.nextState.orders.find((o) => o.id === orderId) || null;
          setLastOrderConfirmation(updated);
        }
        pushToast(`Complimentary lower wear size ${size} confirmed.`, 'success');
      } else if (res.error) {
        pushToast(res.error, 'warning');
      }
      return { success: res.success, error: res.error };
    },
    [state, lastOrderConfirmation, pushToast]
  );

  const submitReview = useCallback(
    (input: { productId: string; rating: number; title: string; body: string }) => {
      const product = state.products.find((p) => p.id === input.productId);
      if (!product) return;
      const verified = activeCustomer
        ? state.orders.some(
            (o) =>
              o.customerId === activeCustomer.id &&
              o.orderStatus !== 'Cancelled' &&
              o.items.some((i) => i.productId === product.id)
          )
        : false;
      const next = addReview(state, {
        productId: product.id,
        productName: product.name,
        customerId: activeCustomer?.id || 'GUEST',
        customerName: activeCustomer?.fullName || 'Store Visitor (Demo)',
        rating: input.rating,
        title: input.title.trim(),
        body: input.body.trim(),
        verifiedPurchase: verified,
        status: 'Pending',
      });
      setState(next);
      pushToast('Review submitted for moderation in the Admin Portal.', 'success');
    },
    [state, activeCustomer, pushToast]
  );

  const subscribeNewsletter = useCallback(
    (email: string) => {
      const clean = email.trim().toLowerCase();
      if (!clean || !clean.includes('@') || !clean.includes('.')) {
        return { ok: false, message: 'Please enter a valid email address.' };
      }
      if (state.newsletterSubscribers.some((s) => s.email === clean)) {
        return { ok: false, message: 'This email is already subscribed.' };
      }
      setState((prev) =>
        saveStoreState({
          ...prev,
          newsletterSubscribers: [
            { id: generateId('SUB'), email: clean, subscribedAt: new Date().toISOString() },
            ...prev.newsletterSubscribers,
          ],
        })
      );
      pushToast('Subscribed to GNIZZY updates.', 'success');
      return { ok: true, message: 'Thank you for joining the GNIZZY Fam.' };
    },
    [state.newsletterSubscribers, pushToast]
  );

  const submitSupportInquiry = useCallback(
    (input: { name: string; email: string; subject: string; message: string }) => {
      setState((prev) =>
        saveStoreState({
          ...prev,
          supportInquiries: [
            {
              id: generateId('INQ'),
              name: input.name.trim(),
              email: input.email.trim(),
              subject: input.subject.trim(),
              message: input.message.trim(),
              createdAt: new Date().toISOString(),
              status: 'Open',
            },
            ...prev.supportInquiries,
          ],
        })
      );
      pushToast('Support request logged in the demo store.', 'success');
    },
    [pushToast]
  );

  const adminSaveProduct = useCallback(
    (product: Product) => {
      setState((prev) => upsertProduct(prev, product));
      pushToast(`Saved ${product.shortName}.`, 'success');
    },
    [pushToast]
  );

  const adminDeleteProduct = useCallback(
    (productId: string) => {
      setState((prev) =>
        saveStoreState({
          ...prev,
          products: prev.products.filter((p) => p.id !== productId),
          cart: prev.cart.filter((c) => c.productId !== productId),
        })
      );
      pushToast('Product removed from catalogue.', 'info');
    },
    [pushToast]
  );

  const adminUpdateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, note?: string) => {
      setState((prev) => updateOrderStatusAdmin(prev, orderId, status, note));
      pushToast(`Order status updated to ${status}.`, 'success');
    },
    [pushToast]
  );

  const adminUpdatePaymentStatus = useCallback(
    (orderId: string, paymentStatus: PaymentStatus, note?: string) => {
      setState((prev) => updateOrderPaymentStatusAdmin(prev, orderId, paymentStatus, note));
      pushToast(`Payment marked as ${paymentStatus}.`, 'success');
    },
    [pushToast]
  );

  const adminUpdateApparel = useCallback(
    (type: ApparelType, patch: Partial<StoreState['apparel'][ApparelType]>) => {
      setState((prev) => updateApparelItem(prev, type, patch));
      pushToast('Apparel reward configuration saved.', 'success');
    },
    [pushToast]
  );

  const adminSaveCoupon = useCallback(
    (coupon: Coupon) => {
      setState((prev) => upsertCoupon(prev, coupon));
      pushToast(`Coupon ${coupon.code} saved.`, 'success');
    },
    [pushToast]
  );

  const adminDeleteCoupon = useCallback(
    (couponId: string) => {
      setState((prev) =>
        saveStoreState({ ...prev, coupons: prev.coupons.filter((c) => c.id !== couponId) })
      );
      pushToast('Coupon removed.', 'info');
    },
    [pushToast]
  );

  const adminAddReview = useCallback(
    (input: Omit<Review, 'id' | 'createdAt'>) => {
      setState((prev) => addReview(prev, input));
      pushToast('Review added to storefront.', 'success');
    },
    [pushToast]
  );

  const adminUpdateReviewStatus = useCallback(
    (reviewId: string, status: Review['status']) => {
      setState((prev) => updateReviewStatus(prev, reviewId, status));
      pushToast(`Review marked ${status}.`, 'info');
    },
    [pushToast]
  );

  const adminReplyReview = useCallback(
    (reviewId: string, reply: string) => {
      setState((prev) => replyToReview(prev, reviewId, reply));
      pushToast('Admin reply saved.', 'success');
    },
    [pushToast]
  );

  const adminDeleteReview = useCallback(
    (reviewId: string) => {
      setState((prev) => deleteReview(prev, reviewId));
      pushToast('Review deleted.', 'info');
    },
    [pushToast]
  );

  const adminUpdateHeroSlides = useCallback(
    (slides: HeroSlide[]) => {
      setState((prev) => updateHeroSlides(prev, slides));
      pushToast('Hero slideshow updated.', 'success');
    },
    [pushToast]
  );

  const adminUpdateBanners = useCallback(
    (banners: HomepageBanner) => {
      setState((prev) => updateBanners(prev, banners));
      pushToast('Storefront copy updated.', 'success');
    },
    [pushToast]
  );

  const adminUpdateSettings = useCallback(
    (settings: Partial<CampaignSettings>) => {
      setState((prev) => updateSettings(prev, settings));
      pushToast('Settings saved.', 'success');
    },
    [pushToast]
  );

  const adminResolveInquiry = useCallback(
    (inquiryId: string) => {
      setState((prev) =>
        saveStoreState({
          ...prev,
          supportInquiries: prev.supportInquiries.map((q) =>
            q.id === inquiryId ? { ...q, status: q.status === 'Open' ? 'Resolved' : 'Open' } : q
          ),
        })
      );
      pushToast('Inquiry status updated.', 'info');
    },
    [pushToast]
  );

  const adminResetDemoData = useCallback(() => {
    const fresh = resetStoreState();
    setState(fresh);
    setLastOrderConfirmation(null);
    pushToast('Demo store reset to initial seed state.', 'info');
  }, [pushToast]);

  const value: StoreContextValue = {
    state,
    route,
    productSlug,
    shopInitialCategory,
    accountTab,
    adminTab,
    searchOpen,
    setSearchOpen,
    navigate,
    setAccountTab,
    setAdminTab,
    toasts,
    pushToast,
    dismissToast,
    activeCustomer,
    wishlistIds,
    cartRewards,
    cartTotals,
    lastOrderConfirmation,
    setLastOrderConfirmation,
    addToCart,
    setCartQty,
    setCartRewardSize,
    applyCoupon,
    removeCoupon,
    toggleWishlistItem,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    saveAddress,
    deleteAddress,
    updateProfile,
    submitOrder,
    chooseTenthRewardSize,
    submitReview,
    subscribeNewsletter,
    submitSupportInquiry,
    adminSaveProduct,
    adminDeleteProduct,
    adminUpdateOrderStatus,
    adminUpdatePaymentStatus,
    adminUpdateApparel,
    adminSaveCoupon,
    adminDeleteCoupon,
    adminAddReview,
    adminUpdateReviewStatus,
    adminReplyReview,
    adminDeleteReview,
    adminUpdateHeroSlides,
    adminUpdateBanners,
    adminUpdateSettings,
    adminResolveInquiry,
    adminResetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
