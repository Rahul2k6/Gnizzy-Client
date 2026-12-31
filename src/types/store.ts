export type ApparelSize = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export type FlavourType = 'chocolate' | 'vanilla' | 'dual-combo';

export type ProductCategory = 'chocolate' | 'vanilla' | 'combos';

export type WeightOption = '450 g' | '1 kg' | '450 g + 450 g' | '1 kg + 1 kg';

export type ApparelType = 'upper_wear' | 'lower_wear';

export type OrderStatus =
  | 'Order placed'
  | 'Processing'
  | 'Shipped'
  | 'Out for delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Refunded';

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

export type PaymentStatus = 'Paid' | 'Pending COD' | 'Failed' | 'Refunded';

export type AppRoute =
  | 'home'
  | 'shop'
  | 'combos'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'account'
  | 'about'
  | 'support'
  | 'privacy'
  | 'terms'
  | 'shipping'
  | 'admin';

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  flavour: FlavourType;
  weight: string;
  price: number;
  compareAtPrice: number;
  stock: number;
  lowStockThreshold: number;
  image: string;
  active: boolean;
  includesUpperWearReward?: boolean;
  comboPairingLabel?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  flavour: FlavourType;
  tagline: string;
  description: string;
  verifiedHighlights: string[];
  ingredientsNote: string;
  nutritionNote: string;
  howToUse: string[];
  isCombo: boolean;
  featured: boolean;
  active: boolean;
  image: string;
  galleryImages: string[];
  variants: ProductVariant[];
}

export interface RewardApparelItem {
  id: string;
  type: ApparelType;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  enabled: boolean;
  sizes: Record<ApparelSize, number>;
  availableSizes: ApparelSize[];
}

export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  selectedUpperWearSize?: ApparelSize;
}

export interface ComputedCartReward {
  key: string;
  sourceCartItemId: string;
  sourceProductName: string;
  apparelType: 'upper_wear';
  name: string;
  label: string;
  quantity: number;
  selectedSize: ApparelSize;
  price: 0;
  inStock: boolean;
  availableForSize: number;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault?: boolean;
}

export interface CustomerRewardRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  campaignType: 'dual_combo' | 'tenth_customer';
  apparelType: ApparelType;
  itemName: string;
  size: ApparelSize | 'Pending selection';
  quantity: number;
  grantedAt: string;
  status: 'Allocated' | 'Delivered' | 'Cancelled' | 'Out of stock — pending';
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordDemo?: string;
  isDemoSeed?: boolean;
  createdAt: string;
  addresses: Address[];
  wishlistProductIds: string[];
  completedPaidOrderIds: string[];
  tenthCustomerRewardedOrderId?: string;
}

export interface OrderTimelineStep {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface OrderLineItem {
  productId: string;
  variantId: string;
  productName: string;
  sku: string;
  flavour: FlavourType;
  weight: string;
  unitPrice: number;
  compareAtPrice: number;
  quantity: number;
  lineTotal: number;
  image: string;
  isCombo: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Omit<Address, 'id' | 'isDefault' | 'label'>;
  items: OrderLineItem[];
  rewards: CustomerRewardRecord[];
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  couponCode?: string;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  gatewayFee?: number;
  orderStatus: OrderStatus;
  timeline: OrderTimelineStep[];
  eligibleNewCustomerCountAtOrder?: number;
  qualifiedForTenthReward: boolean;
  isDemoSeed?: boolean;
  inventoryRestoredOnCancel?: boolean;
  createdAt: string;
  updatedAt: string;
  adminNote?: string;
}

export interface RewardAllocationRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  campaignType: 'dual_combo' | 'tenth_customer';
  apparelType: ApparelType;
  itemName: string;
  size: ApparelSize | 'Pending selection';
  quantity: number;
  sequenceNumber?: number;
  status: 'Allocated' | 'Delivered' | 'Cancelled' | 'Out of stock — pending';
  exceptionNote?: string;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  type: 'percent' | 'flat';
  value: number;
  minOrderValue: number;
  active: boolean;
  usageCount: number;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  customerId: string;
  customerName: string;
  rating: number;
  title: string;
  body: string;
  verifiedPurchase: boolean;
  status: 'Pending' | 'Approved' | 'Hidden';
  adminReply?: string;
  isSampleDemo?: boolean;
  createdAt: string;
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  offerBadge?: string;
  ctaLabel: string;
  ctaRoute: AppRoute;
  ctaProductSlug?: string;
  secondaryCtaLabel?: string;
  secondaryCtaRoute?: AppRoute;
  mode: 'pose' | 'combo' | 'milestone' | 'vanilla';
  poseCenter: 'chocolate' | 'vanilla' | 'upper_wear' | 'lower_wear';
  enabled: boolean;
}

export interface HomepageBanner {
  announcementText: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  dualComboEyebrow: string;
  dualComboHeadline: string;
  dualComboSubheadline: string;
  philosophyHeadline: string;
  philosophyBody: string;
  newsletterHeadline: string;
  newsletterSubheadline: string;
}

export interface CampaignSettings {
  dualComboEnabled: boolean;
  dualComboLabel: string;
  tenthCustomerEnabled: boolean;
  tenthCustomerInterval: number;
  tenthCustomerTitle: string;
  tenthCustomerTerms: string;
  currentEligibleNewCustomerCounter: number;
  codEnabled: boolean;
  upiEnabled?: boolean;
  cardEnabled?: boolean;
  netbankingEnabled?: boolean;
  gstPercent?: number;
  gatewayFeePercent?: number;
  freeShippingThreshold: number;
  standardShippingFee: number;
  storeNotice: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
}

export interface SupportInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'Open' | 'Resolved';
}

export interface StoreState {
  version: number;
  products: Product[];
  apparel: Record<ApparelType, RewardApparelItem>;
  customers: Customer[];
  orders: Order[];
  rewardAllocations: RewardAllocationRecord[];
  coupons: Coupon[];
  reviews: Review[];
  sampleReviewsBackfilled?: boolean;
  heroSlides?: HeroSlide[];
  banners: HomepageBanner;
  settings: CampaignSettings;
  newsletterSubscribers: NewsletterSubscriber[];
  supportInquiries: SupportInquiry[];
  cart: CartItem[];
  appliedCouponCode: string | null;
  activeCustomerId: string | null;
  guestWishlistIds: string[];
  adminLastSyncedAt: string;
}
