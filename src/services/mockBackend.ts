import {
  createSeedState,
  DEFAULT_HERO_SLIDES,
  ORIGINAL_LOWER_WEAR_PATH,
  ORIGINAL_UPPER_WEAR_PATH,
  SAMPLE_DEMO_REVIEWS,
  STORE_STORAGE_KEY,
} from '../data/seedData';
import type {
  Address,
  ApparelSize,
  ApparelType,
  CampaignSettings,
  CartItem,
  ComputedCartReward,
  Coupon,
  Customer,
  CustomerRewardRecord,
  HeroSlide,
  HomepageBanner,
  Order,
  OrderLineItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductVariant,
  Review,
  RewardAllocationRecord,
  StoreState,
} from '../types/store';
import { generateId } from '../utils/format';

export const ORDER_FLOW_STEPS: OrderStatus[] = [
  'Order placed',
  'Processing',
  'Shipped',
  'Out for delivery',
  'Delivered',
];

export function loadStoreState(): StoreState {
  try {
    const raw = window.localStorage.getItem(STORE_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      saveStoreState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as StoreState;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.products)) {
      const seed = createSeedState();
      saveStoreState(seed);
      return seed;
    }
    // Backfill newly attached official apparel photography, hero slides, sample reviews & payment flags
    let patched = false;
    if (parsed.apparel?.upper_wear && !parsed.apparel.upper_wear.image) {
      parsed.apparel.upper_wear.image = ORIGINAL_UPPER_WEAR_PATH;
      patched = true;
    }
    if (parsed.apparel?.lower_wear && !parsed.apparel.lower_wear.image) {
      parsed.apparel.lower_wear.image = ORIGINAL_LOWER_WEAR_PATH;
      patched = true;
    }
    if (!parsed.heroSlides || parsed.heroSlides.length === 0) {
      parsed.heroSlides = DEFAULT_HERO_SLIDES.map((s) => ({ ...s }));
      patched = true;
    }
    if (!parsed.sampleReviewsBackfilled && (!parsed.reviews || parsed.reviews.length === 0)) {
      parsed.reviews = SAMPLE_DEMO_REVIEWS.map((r) => ({ ...r }));
      parsed.sampleReviewsBackfilled = true;
      patched = true;
    }
    if (parsed.settings) {
      if (parsed.settings.upiEnabled === undefined) {
        parsed.settings.upiEnabled = true;
        patched = true;
      }
      if (parsed.settings.cardEnabled === undefined) {
        parsed.settings.cardEnabled = true;
        patched = true;
      }
      if (parsed.settings.netbankingEnabled === undefined) {
        parsed.settings.netbankingEnabled = true;
        patched = true;
      }
      if (parsed.settings.gstPercent === undefined) {
        parsed.settings.gstPercent = 18;
        patched = true;
      }
      if (parsed.settings.gatewayFeePercent === undefined) {
        parsed.settings.gatewayFeePercent = 2;
        patched = true;
      }
    }
    if (patched) {
      saveStoreState(parsed);
    }
    return parsed;
  } catch {
    return createSeedState();
  }
}

export function saveStoreState(state: StoreState): StoreState {
  const next: StoreState = {
    ...state,
    adminLastSyncedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Handle quota exceeded gracefully if very large image data URLs are uploaded
  }
  return next;
}

export function resetStoreState(): StoreState {
  const fresh = createSeedState();
  return saveStoreState(fresh);
}

export function findProductAndVariant(
  state: StoreState,
  variantId: string
): { product: Product; variant: ProductVariant } | null {
  for (const product of state.products) {
    const variant = product.variants.find((v) => v.id === variantId);
    if (variant) return { product, variant };
  }
  return null;
}

export function computeCartRewards(state: StoreState): ComputedCartReward[] {
  if (!state.settings.dualComboEnabled || !state.apparel.upper_wear.enabled) {
    return [];
  }
  const upperWear = state.apparel.upper_wear;
  const rows: ComputedCartReward[] = [];

  for (const item of state.cart) {
    const found = findProductAndVariant(state, item.variantId);
    if (!found) continue;
    const { product, variant } = found;
    if (!product.isCombo && !variant.includesUpperWearReward) continue;

    const firstAvailableSize =
      upperWear.availableSizes.find((s) => (upperWear.sizes[s] || 0) > 0) || 'L';
    const selectedSize =
      item.selectedUpperWearSize && upperWear.availableSizes.includes(item.selectedUpperWearSize)
        ? item.selectedUpperWearSize
        : firstAvailableSize;
    const availableForSize = upperWear.sizes[selectedSize] || 0;

    rows.push({
      key: `rwd-${item.id}`,
      sourceCartItemId: item.id,
      sourceProductName: `${product.shortName} (${variant.weight})`,
      apparelType: 'upper_wear',
      name: upperWear.name,
      label: state.settings.dualComboLabel || 'Complimentary with Dual Combo.',
      quantity: item.quantity,
      selectedSize,
      price: 0,
      inStock: availableForSize >= item.quantity,
      availableForSize,
    });
  }

  return rows;
}

export interface CartTotals {
  subtotal: number;
  compareAtTotal: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  itemCount: number;
  comboRewardCount: number;
  appliedCoupon: Coupon | null;
  couponError: string | null;
}

export function computeCartTotals(state: StoreState): CartTotals {
  let subtotal = 0;
  let compareAtTotal = 0;
  let itemCount = 0;
  let comboRewardCount = 0;

  for (const item of state.cart) {
    const found = findProductAndVariant(state, item.variantId);
    if (!found) continue;
    subtotal += found.variant.price * item.quantity;
    compareAtTotal += Math.max(found.variant.compareAtPrice, found.variant.price) * item.quantity;
    itemCount += item.quantity;
    if (
      state.settings.dualComboEnabled &&
      state.apparel.upper_wear.enabled &&
      (found.product.isCombo || found.variant.includesUpperWearReward)
    ) {
      comboRewardCount += item.quantity;
    }
  }

  let appliedCoupon: Coupon | null = null;
  let discountAmount = 0;
  let couponError: string | null = null;

  if (state.appliedCouponCode) {
    const foundCoupon = state.coupons.find(
      (c) => c.code.toUpperCase() === state.appliedCouponCode?.toUpperCase()
    );
    if (!foundCoupon || !foundCoupon.active) {
      couponError = 'This coupon code is inactive or invalid.';
    } else if (subtotal < foundCoupon.minOrderValue) {
      couponError = `Minimum order value of ₹${foundCoupon.minOrderValue.toLocaleString('en-IN')} required for ${foundCoupon.code}.`;
    } else {
      appliedCoupon = foundCoupon;
      discountAmount =
        foundCoupon.type === 'percent'
          ? Math.round((subtotal * foundCoupon.value) / 100)
          : Math.min(foundCoupon.value, subtotal);
    }
  }

  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingCost =
    subtotal === 0
      ? 0
      : afterDiscount >= state.settings.freeShippingThreshold
      ? 0
      : state.settings.standardShippingFee;

  return {
    subtotal,
    compareAtTotal,
    discountAmount,
    shippingCost,
    total: afterDiscount + shippingCost,
    itemCount,
    comboRewardCount,
    appliedCoupon,
    couponError,
  };
}

export function validateCartInventory(state: StoreState): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (state.cart.length === 0) {
    return { valid: false, errors: ['Your shopping bag is empty.'] };
  }

  for (const item of state.cart) {
    const found = findProductAndVariant(state, item.variantId);
    if (!found || !found.product.active || !found.variant.active) {
      errors.push('An item in your bag is no longer available.');
      continue;
    }
    if (found.variant.stock < item.quantity) {
      errors.push(
        `Only ${found.variant.stock} unit(s) left for ${found.product.shortName} (${found.variant.weight}).`
      );
    }
  }

  const rewards = computeCartRewards(state);
  const sizeDemand: Partial<Record<ApparelSize, number>> = {};
  for (const r of rewards) {
    sizeDemand[r.selectedSize] = (sizeDemand[r.selectedSize] || 0) + r.quantity;
  }

  for (const [sizeKey, qty] of Object.entries(sizeDemand)) {
    const size = sizeKey as ApparelSize;
    const avail = state.apparel.upper_wear.sizes[size] || 0;
    if (avail < (qty || 0)) {
      errors.push(
        `Complimentary ${state.apparel.upper_wear.name} size ${size} has only ${avail} piece(s) remaining. Please pick another size.`
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

export interface PlaceOrderInput {
  address: Omit<Address, 'id' | 'isDefault' | 'label'>;
  paymentMethod: PaymentMethod;
  simulateOutcome: 'success' | 'failure';
}

export interface PlaceOrderResult {
  success: boolean;
  error?: string;
  order?: Order;
  tenthCustomerRewardGranted?: boolean;
  tenthCustomerInventoryException?: boolean;
  nextState: StoreState;
}

/**
 * Authoritative checkout simulator.
 * - Evaluates stock for products and Dual Combo complimentary upper wear.
 * - On simulated payment failure, leaves cart intact and NEVER increments the 10th-customer counter.
 * - On success (or COD order creation), persists customer, decrements stock, allocates Dual Combo upper wear,
 *   and if payment is confirmed ("Paid") and customer is distinct & new, increments the authoritative counter
 *   and evaluates the 10th-customer lower wear reward atomically without duplicate allocation.
 */
export function placeSimulatedOrder(
  currentState: StoreState,
  input: PlaceOrderInput
): PlaceOrderResult {
  const inventoryCheck = validateCartInventory(currentState);
  if (!inventoryCheck.valid) {
    return {
      success: false,
      error: inventoryCheck.errors[0],
      nextState: currentState,
    };
  }

  if (input.paymentMethod === 'cod' && !currentState.settings.codEnabled) {
    return {
      success: false,
      error: 'Cash on Delivery is currently disabled by store administration.',
      nextState: currentState,
    };
  }

  if (input.simulateOutcome === 'failure') {
    return {
      success: false,
      error:
        'Simulated payment declined. No amount was charged, your bag is preserved, and the 10th-customer reward counter was NOT incremented.',
      nextState: currentState,
    };
  }

  const now = new Date().toISOString();
  const totals = computeCartTotals(currentState);
  const computedRewards = computeCartRewards(currentState);

  const normalizedEmail = input.address.email.trim().toLowerCase();
  const normalizedPhone = input.address.phone.replace(/\D/g, '').slice(-10);

  // Clone mutable slices safely
  const nextCustomers = currentState.customers.map((c) => ({
    ...c,
    addresses: [...c.addresses],
    wishlistProductIds: [...c.wishlistProductIds],
    completedPaidOrderIds: [...c.completedPaidOrderIds],
  }));

  let customer = nextCustomers.find(
    (c) =>
      c.email.toLowerCase() === normalizedEmail ||
      (normalizedPhone.length === 10 && c.phone.replace(/\D/g, '').slice(-10) === normalizedPhone)
  );

  if (!customer) {
    customer = {
      id: generateId('CUS'),
      fullName: input.address.fullName.trim(),
      email: normalizedEmail,
      phone: input.address.phone.trim(),
      createdAt: now,
      addresses: [
        {
          id: generateId('ADDR'),
          label: 'Primary',
          fullName: input.address.fullName.trim(),
          phone: input.address.phone.trim(),
          email: normalizedEmail,
          addressLine: input.address.addressLine.trim(),
          city: input.address.city.trim(),
          state: input.address.state.trim(),
          pinCode: input.address.pinCode.trim(),
          isDefault: true,
        },
      ],
      wishlistProductIds: [...currentState.guestWishlistIds],
      completedPaidOrderIds: [],
    };
    nextCustomers.unshift(customer);
  } else if (customer.addresses.length === 0) {
    customer.addresses.push({
      id: generateId('ADDR'),
      label: 'Primary',
      fullName: input.address.fullName.trim(),
      phone: input.address.phone.trim(),
      email: normalizedEmail,
      addressLine: input.address.addressLine.trim(),
      city: input.address.city.trim(),
      state: input.address.state.trim(),
      pinCode: input.address.pinCode.trim(),
      isDefault: true,
    });
  }

  const orderSeq = 1011 + currentState.orders.filter((o) => !o.isDemoSeed).length;
  const orderNumber = `GNZ-${orderSeq}`;
  const orderId = generateId('ORD');

  const nextProducts = currentState.products.map((p) => ({
    ...p,
    variants: p.variants.map((v) => ({ ...v })),
  }));

  const nextApparel: StoreState['apparel'] = {
    upper_wear: {
      ...currentState.apparel.upper_wear,
      sizes: { ...currentState.apparel.upper_wear.sizes },
    },
    lower_wear: {
      ...currentState.apparel.lower_wear,
      sizes: { ...currentState.apparel.lower_wear.sizes },
    },
  };

  const lineItems: OrderLineItem[] = [];
  for (const cartItem of currentState.cart) {
    const product = nextProducts.find((p) => p.id === cartItem.productId);
    const variant = product?.variants.find((v) => v.id === cartItem.variantId);
    if (!product || !variant) continue;

    variant.stock = Math.max(0, variant.stock - cartItem.quantity);
    lineItems.push({
      productId: product.id,
      variantId: variant.id,
      productName: product.name,
      sku: variant.sku,
      flavour: variant.flavour,
      weight: variant.weight,
      unitPrice: variant.price,
      compareAtPrice: variant.compareAtPrice,
      quantity: cartItem.quantity,
      lineTotal: variant.price * cartItem.quantity,
      image: variant.image || product.image,
      isCombo: product.isCombo,
    });
  }

  const orderRewards: CustomerRewardRecord[] = [];
  const nextAllocations: RewardAllocationRecord[] = [...currentState.rewardAllocations];

  // Allocate Dual Combo complimentary upper wear
  for (const reward of computedRewards) {
    nextApparel.upper_wear.sizes[reward.selectedSize] = Math.max(
      0,
      (nextApparel.upper_wear.sizes[reward.selectedSize] || 0) - reward.quantity
    );
    const rec: CustomerRewardRecord = {
      id: generateId('RWD'),
      orderId,
      orderNumber,
      campaignType: 'dual_combo',
      apparelType: 'upper_wear',
      itemName: nextApparel.upper_wear.name,
      size: reward.selectedSize,
      quantity: reward.quantity,
      grantedAt: now,
      status: 'Allocated',
    };
    orderRewards.push(rec);
    nextAllocations.unshift({
      ...rec,
      customerId: customer.id,
      customerName: customer.fullName,
      customerEmail: customer.email,
      createdAt: now,
    });
  }

  const isPaid = input.paymentMethod !== 'cod';
  const nextSettings: CampaignSettings = { ...currentState.settings };
  let qualifiedForTenthReward = false;
  let tenthCustomerInventoryException = false;
  let eligibleSeqNumber: number | undefined;

  // Authoritative 10th-Customer Reward evaluation: ONLY after successful paid order for distinct first-time customers
  if (
    isPaid &&
    customer.completedPaidOrderIds.length === 0 &&
    !customer.tenthCustomerRewardedOrderId
  ) {
    nextSettings.currentEligibleNewCustomerCounter += 1;
    eligibleSeqNumber = nextSettings.currentEligibleNewCustomerCounter;
    customer.completedPaidOrderIds.push(orderId);

    const interval = Math.max(1, nextSettings.tenthCustomerInterval || 10);
    if (
      nextSettings.tenthCustomerEnabled &&
      nextApparel.lower_wear.enabled &&
      eligibleSeqNumber % interval === 0
    ) {
      qualifiedForTenthReward = true;
      customer.tenthCustomerRewardedOrderId = orderId;

      const availableLowerSizes = nextApparel.lower_wear.availableSizes.filter(
        (s) => (nextApparel.lower_wear.sizes[s] || 0) > 0
      );
      const hasStock = availableLowerSizes.length > 0;
      if (!hasStock) {
        tenthCustomerInventoryException = true;
      }

      const rewardRec: CustomerRewardRecord = {
        id: generateId('RWD'),
        orderId,
        orderNumber,
        campaignType: 'tenth_customer',
        apparelType: 'lower_wear',
        itemName: nextApparel.lower_wear.name,
        size: 'Pending selection',
        quantity: 1,
        grantedAt: now,
        status: hasStock ? 'Allocated' : 'Out of stock — pending',
      };
      orderRewards.push(rewardRec);
      nextAllocations.unshift({
        ...rewardRec,
        customerId: customer.id,
        customerName: customer.fullName,
        customerEmail: customer.email,
        sequenceNumber: eligibleSeqNumber,
        exceptionNote: hasStock
          ? undefined
          : 'No lower wear stock remaining at confirmation. Admin follow-up required.',
        createdAt: now,
      });
    }
  } else if (isPaid) {
    // Repeat paid customer — track order ID without incrementing distinct new customer counter
    customer.completedPaidOrderIds.push(orderId);
  }

  const nextCoupons = currentState.coupons.map((c) =>
    totals.appliedCoupon && c.id === totals.appliedCoupon.id
      ? { ...c, usageCount: c.usageCount + 1 }
      : c
  );

  const newOrder: Order = {
    id: orderId,
    orderNumber,
    customerId: customer.id,
    customerName: customer.fullName,
    customerEmail: customer.email,
    customerPhone: customer.phone,
    shippingAddress: { ...input.address, email: normalizedEmail },
    items: lineItems,
    rewards: orderRewards,
    subtotal: totals.subtotal,
    shippingCost: totals.shippingCost,
    discountAmount: totals.discountAmount,
    couponCode: totals.appliedCoupon?.code,
    total: totals.total,
    paymentMethod: input.paymentMethod,
    paymentStatus: isPaid ? 'Paid' : 'Pending COD',
    orderStatus: 'Order placed',
    timeline: [
      {
        status: 'Order placed',
        timestamp: now,
        note: isPaid
          ? 'Simulated payment confirmed. Order recorded in demo store.'
          : 'Order placed with Cash on Delivery (pending payment confirmation).',
      },
    ],
    eligibleNewCustomerCountAtOrder: eligibleSeqNumber,
    qualifiedForTenthReward,
    createdAt: now,
    updatedAt: now,
  };

  const nextState = saveStoreState({
    ...currentState,
    products: nextProducts,
    apparel: nextApparel,
    customers: nextCustomers,
    orders: [newOrder, ...currentState.orders],
    rewardAllocations: nextAllocations,
    coupons: nextCoupons,
    settings: nextSettings,
    cart: [],
    appliedCouponCode: null,
    activeCustomerId: customer.id,
  });

  return {
    success: true,
    order: newOrder,
    tenthCustomerRewardGranted: qualifiedForTenthReward,
    tenthCustomerInventoryException,
    nextState,
  };
}

export function selectTenthRewardSize(
  currentState: StoreState,
  orderId: string,
  size: ApparelSize
): { success: boolean; error?: string; nextState: StoreState } {
  const lowerStock = currentState.apparel.lower_wear.sizes[size] || 0;
  if (lowerStock <= 0) {
    return {
      success: false,
      error: `Size ${size} is currently out of stock.`,
      nextState: currentState,
    };
  }

  const targetOrder = currentState.orders.find((o) => o.id === orderId);
  if (!targetOrder) {
    return { success: false, error: 'Order not found.', nextState: currentState };
  }

  const reward = targetOrder.rewards.find((r) => r.campaignType === 'tenth_customer');
  if (!reward) {
    return { success: false, error: 'No 10th-customer reward found on this order.', nextState: currentState };
  }

  const previousSize = reward.size !== 'Pending selection' ? reward.size : null;
  if (previousSize === size) {
    return { success: true, nextState: currentState };
  }

  const nextApparelSizes = { ...currentState.apparel.lower_wear.sizes };
  if (previousSize) {
    nextApparelSizes[previousSize] = (nextApparelSizes[previousSize] || 0) + 1;
  }
  nextApparelSizes[size] = Math.max(0, (nextApparelSizes[size] || 0) - 1);

  const nextOrders = currentState.orders.map((o) =>
    o.id === orderId
      ? {
          ...o,
          rewards: o.rewards.map((r) =>
            r.id === reward.id ? { ...r, size, status: 'Allocated' as const } : r
          ),
          updatedAt: new Date().toISOString(),
        }
      : o
  );

  const nextAllocations = currentState.rewardAllocations.map((a) =>
    a.id === reward.id
      ? { ...a, size, status: 'Allocated' as const, exceptionNote: undefined }
      : a
  );

  return {
    success: true,
    nextState: saveStoreState({
      ...currentState,
      apparel: {
        ...currentState.apparel,
        lower_wear: { ...currentState.apparel.lower_wear, sizes: nextApparelSizes },
      },
      orders: nextOrders,
      rewardAllocations: nextAllocations,
    }),
  };
}

export function updateOrderStatusAdmin(
  currentState: StoreState,
  orderId: string,
  newStatus: OrderStatus,
  note?: string
): StoreState {
  const now = new Date().toISOString();
  const target = currentState.orders.find((o) => o.id === orderId);
  if (!target || target.orderStatus === newStatus) return currentState;

  const isCancelOrRefund = newStatus === 'Cancelled' || newStatus === 'Refunded';
  const shouldRestoreInventory = isCancelOrRefund && !target.inventoryRestoredOnCancel;

  const nextProducts = currentState.products.map((p) => ({
    ...p,
    variants: p.variants.map((v) => ({ ...v })),
  }));
  const nextApparel: StoreState['apparel'] = {
    upper_wear: {
      ...currentState.apparel.upper_wear,
      sizes: { ...currentState.apparel.upper_wear.sizes },
    },
    lower_wear: {
      ...currentState.apparel.lower_wear,
      sizes: { ...currentState.apparel.lower_wear.sizes },
    },
  };

  if (shouldRestoreInventory) {
    for (const item of target.items) {
      const product = nextProducts.find((p) => p.id === item.productId);
      const variant = product?.variants.find((v) => v.id === item.variantId);
      if (variant) variant.stock += item.quantity;
    }
    for (const r of target.rewards) {
      if (r.size !== 'Pending selection' && r.status === 'Allocated') {
        nextApparel[r.apparelType].sizes[r.size] =
          (nextApparel[r.apparelType].sizes[r.size] || 0) + r.quantity;
      }
    }
  }

  const nextOrders = currentState.orders.map((o) => {
    if (o.id !== orderId) return o;
    const rewardStatus =
      newStatus === 'Delivered'
        ? ('Delivered' as const)
        : isCancelOrRefund
        ? ('Cancelled' as const)
        : undefined;

    return {
      ...o,
      orderStatus: newStatus,
      paymentStatus:
        newStatus === 'Refunded'
          ? ('Refunded' as const)
          : newStatus === 'Delivered' && o.paymentMethod === 'cod'
          ? ('Paid' as const)
          : o.paymentStatus,
      inventoryRestoredOnCancel: o.inventoryRestoredOnCancel || shouldRestoreInventory,
      rewards: rewardStatus
        ? o.rewards.map((r) => ({ ...r, status: rewardStatus }))
        : o.rewards,
      timeline: [
        ...o.timeline,
        {
          status: newStatus,
          timestamp: now,
          note:
            note ||
            (newStatus === 'Cancelled'
              ? 'Order cancelled by admin; stock restored once.'
              : newStatus === 'Refunded'
              ? 'Simulated refund issued by admin.'
              : `Order moved to ${newStatus}.`),
        },
      ],
      updatedAt: now,
    };
  });

  const nextAllocations = currentState.rewardAllocations.map((a) => {
    if (a.orderId !== orderId) return a;
    if (newStatus === 'Delivered') return { ...a, status: 'Delivered' as const };
    if (isCancelOrRefund) return { ...a, status: 'Cancelled' as const };
    return a;
  });

  return saveStoreState({
    ...currentState,
    products: nextProducts,
    apparel: nextApparel,
    orders: nextOrders,
    rewardAllocations: nextAllocations,
  });
}

export function addOrUpdateCartItem(
  state: StoreState,
  productId: string,
  variantId: string,
  quantity: number,
  selectedUpperWearSize?: ApparelSize
): StoreState {
  const existing = state.cart.find((c) => c.variantId === variantId);
  let nextCart: CartItem[];
  if (existing) {
    nextCart = state.cart.map((c) =>
      c.variantId === variantId
        ? {
            ...c,
            quantity: c.quantity + quantity,
            selectedUpperWearSize: selectedUpperWearSize || c.selectedUpperWearSize,
          }
        : c
    );
  } else {
    nextCart = [
      ...state.cart,
      {
        id: generateId('CI'),
        productId,
        variantId,
        quantity,
        selectedUpperWearSize,
      },
    ];
  }
  return saveStoreState({ ...state, cart: nextCart });
}

export function updateCartItemQty(state: StoreState, cartItemId: string, qty: number): StoreState {
  const nextCart =
    qty <= 0
      ? state.cart.filter((c) => c.id !== cartItemId)
      : state.cart.map((c) => (c.id === cartItemId ? { ...c, quantity: qty } : c));
  return saveStoreState({ ...state, cart: nextCart });
}

export function updateCartRewardSize(
  state: StoreState,
  cartItemId: string,
  size: ApparelSize
): StoreState {
  const nextCart = state.cart.map((c) =>
    c.id === cartItemId ? { ...c, selectedUpperWearSize: size } : c
  );
  return saveStoreState({ ...state, cart: nextCart });
}

export function toggleWishlist(state: StoreState, productId: string): StoreState {
  if (state.activeCustomerId) {
    const nextCustomers = state.customers.map((c) => {
      if (c.id !== state.activeCustomerId) return c;
      const exists = c.wishlistProductIds.includes(productId);
      return {
        ...c,
        wishlistProductIds: exists
          ? c.wishlistProductIds.filter((id) => id !== productId)
          : [...c.wishlistProductIds, productId],
      };
    });
    return saveStoreState({ ...state, customers: nextCustomers });
  }
  const exists = state.guestWishlistIds.includes(productId);
  return saveStoreState({
    ...state,
    guestWishlistIds: exists
      ? state.guestWishlistIds.filter((id) => id !== productId)
      : [...state.guestWishlistIds, productId],
  });
}

export function getActiveWishlist(state: StoreState): string[] {
  if (state.activeCustomerId) {
    const c = state.customers.find((cust) => cust.id === state.activeCustomerId);
    if (c) return c.wishlistProductIds;
  }
  return state.guestWishlistIds;
}

export function updateBanners(state: StoreState, banners: HomepageBanner): StoreState {
  return saveStoreState({ ...state, banners });
}

export function updateSettings(state: StoreState, settings: Partial<CampaignSettings>): StoreState {
  return saveStoreState({ ...state, settings: { ...state.settings, ...settings } });
}

export function upsertProduct(state: StoreState, product: Product): StoreState {
  const exists = state.products.some((p) => p.id === product.id);
  const nextProducts = exists
    ? state.products.map((p) => (p.id === product.id ? product : p))
    : [...state.products, product];
  return saveStoreState({ ...state, products: nextProducts });
}

export function updateApparelItem(
  state: StoreState,
  type: ApparelType,
  patch: Partial<StoreState['apparel'][ApparelType]>
): StoreState {
  return saveStoreState({
    ...state,
    apparel: {
      ...state.apparel,
      [type]: {
        ...state.apparel[type],
        ...patch,
      },
    },
  });
}

export function upsertCoupon(state: StoreState, coupon: Coupon): StoreState {
  const exists = state.coupons.some((c) => c.id === coupon.id);
  const nextCoupons = exists
    ? state.coupons.map((c) => (c.id === coupon.id ? coupon : c))
    : [coupon, ...state.coupons];
  return saveStoreState({ ...state, coupons: nextCoupons });
}

export function addReview(state: StoreState, review: Omit<Review, 'id' | 'createdAt'>): StoreState {
  const newReview: Review = {
    ...review,
    id: generateId('REV'),
    createdAt: new Date().toISOString(),
  };
  return saveStoreState({ ...state, reviews: [newReview, ...state.reviews] });
}

export function updateReviewStatus(
  state: StoreState,
  reviewId: string,
  status: Review['status']
): StoreState {
  return saveStoreState({
    ...state,
    reviews: state.reviews.map((r) => (r.id === reviewId ? { ...r, status } : r)),
  });
}

export function replyToReview(state: StoreState, reviewId: string, reply: string): StoreState {
  return saveStoreState({
    ...state,
    reviews: state.reviews.map((r) =>
      r.id === reviewId ? { ...r, adminReply: reply.trim() || undefined } : r
    ),
  });
}

export function deleteReview(state: StoreState, reviewId: string): StoreState {
  return saveStoreState({
    ...state,
    reviews: state.reviews.filter((r) => r.id !== reviewId),
    sampleReviewsBackfilled: true,
  });
}

export function updateHeroSlides(state: StoreState, slides: HeroSlide[]): StoreState {
  return saveStoreState({ ...state, heroSlides: slides });
}

export function updateOrderPaymentStatusAdmin(
  currentState: StoreState,
  orderId: string,
  newPaymentStatus: PaymentStatus,
  note?: string
): StoreState {
  const now = new Date().toISOString();
  const target = currentState.orders.find((o) => o.id === orderId);
  if (!target) return currentState;

  if (newPaymentStatus === 'Refunded' && target.orderStatus !== 'Refunded') {
    return updateOrderStatusAdmin(
      currentState,
      orderId,
      'Refunded',
      note || 'Refund issued directly from Payments ledger; stock restored once.'
    );
  }

  const nextOrders = currentState.orders.map((o) => {
    if (o.id !== orderId) return o;
    const feePct = (currentState.settings.gatewayFeePercent ?? 2) / 100;
    const computedFee =
      newPaymentStatus === 'Paid' && o.paymentMethod !== 'cod'
        ? Math.round(o.total * feePct)
        : o.gatewayFee;
    return {
      ...o,
      paymentStatus: newPaymentStatus,
      gatewayFee: computedFee,
      paymentReference:
        o.paymentReference ||
        `PAY-${o.orderNumber.replace(/[^A-Z0-9]/gi, '')}-${o.paymentMethod.toUpperCase()}`,
      timeline: [
        ...o.timeline,
        {
          status: o.orderStatus,
          timestamp: now,
          note: note || `Payment status updated to ${newPaymentStatus} via Payments ledger.`,
        },
      ],
      updatedAt: now,
    };
  });

  return saveStoreState({ ...currentState, orders: nextOrders });
}
