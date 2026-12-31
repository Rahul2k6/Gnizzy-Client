import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Boxes,
  CreditCard,
  Gift,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Package,
  Plus,
  RotateCcw,
  Settings,
  ShoppingCart,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { APPAREL_SIZES, DEFAULT_HERO_SLIDES } from '../data/seedData';
import type {
  ApparelSize,
  ApparelType,
  Coupon,
  HeroSlide,
  OrderStatus,
  Product,
  ProductVariant,
} from '../types/store';
import { formatDateTime, formatINR, formatShortDate, generateId } from '../utils/format';
import { AdminAnalyticsPanel } from '../components/admin/AdminAnalyticsPanel';
import { AdminPaymentsPanel } from '../components/admin/AdminPaymentsPanel';
import { GnizzyLogo } from '../components/common/GnizzyLogo';
import { ApparelMedia, ProductMedia } from '../components/common/ProductMedia';

const ADMIN_NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'payments', label: 'Payments', icon: CreditCard },
  { key: 'orders', label: 'Orders', icon: ShoppingCart },
  { key: 'products', label: 'Products & Variants', icon: Package },
  { key: 'inventory', label: 'Inventory', icon: Boxes },
  { key: 'customers', label: 'Customers', icon: Users },
  { key: 'combos', label: 'Combo Management', icon: Layers },
  { key: 'rewards', label: 'Reward Campaigns', icon: Gift },
  { key: 'coupons', label: 'Coupons', icon: Tag },
  { key: 'reviews', label: 'Reviews', icon: MessageSquare },
  { key: 'banners', label: 'Slideshow & Banners', icon: ImageIcon },
  { key: 'settings', label: 'Settings', icon: Settings },
];

const ALL_ORDER_STATUSES: OrderStatus[] = [
  'Order placed',
  'Processing',
  'Shipped',
  'Out for delivery',
  'Delivered',
  'Cancelled',
  'Refunded',
];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export const AdminPortal: React.FC = () => {
  const {
    state,
    adminTab,
    setAdminTab,
    navigate,
    adminSaveProduct,
    adminUpdateOrderStatus,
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
    adminResetDemoData,
    pushToast,
  } = useStore();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | OrderStatus>('All');
  const [confirmReset, setConfirmReset] = useState(false);

  // Coupon form state
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDesc, setNewCouponDesc] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percent' | 'flat'>('percent');
  const [newCouponVal, setNewCouponVal] = useState(10);
  const [newCouponMin, setNewCouponMin] = useState(1500);

  // Banners & Hero Slideshow drafts
  const [bannerDraft, setBannerDraft] = useState(state.banners);
  const [slidesDraft, setSlidesDraft] = useState<HeroSlide[]>(
    state.heroSlides && state.heroSlides.length > 0 ? state.heroSlides : DEFAULT_HERO_SLIDES
  );

  // Reviews add & reply states
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [newRevProductId, setNewRevProductId] = useState('prod-chocolate');
  const [newRevAuthor, setNewRevAuthor] = useState('');
  const [newRevRating, setNewRevRating] = useState(5);
  const [newRevTitle, setNewRevTitle] = useState('');
  const [newRevBody, setNewRevBody] = useState('');

  // Computed Admin KPIs
  const metrics = useMemo(() => {
    const nonCancelled = state.orders.filter(
      (o) => o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Refunded'
    );
    const totalRevenue = nonCancelled.reduce((s, o) => s + o.total, 0);
    const totalOrders = state.orders.length;
    const avgOrderValue = nonCancelled.length > 0 ? Math.round(totalRevenue / nonCancelled.length) : 0;
    const activeOrders = state.orders.filter(
      (o) => !['Delivered', 'Cancelled', 'Refunded'].includes(o.orderStatus)
    ).length;
    const comboSales = nonCancelled.reduce(
      (s, o) => s + o.items.filter((i) => i.isCombo).reduce((a, b) => a + b.quantity, 0),
      0
    );
    const rewardsAllocated = state.rewardAllocations.filter((r) => r.status !== 'Cancelled').length;
    const lowStockVariants = state.products.flatMap((p) =>
      p.variants
        .filter((v) => v.active && v.stock <= v.lowStockThreshold)
        .map((v) => ({ product: p, variant: v }))
    );

    const flavourRevenue = { chocolate: 0, vanilla: 0, 'dual-combo': 0 };
    for (const o of nonCancelled) {
      for (const item of o.items) {
        flavourRevenue[item.flavour] += item.lineTotal;
      }
    }

    return {
      totalRevenue,
      totalOrders,
      avgOrderValue,
      totalCustomers: state.customers.length,
      activeOrders,
      comboSales,
      rewardsAllocated,
      lowStockVariants,
      flavourRevenue,
    };
  }, [state]);

  const filteredOrders = useMemo(
    () =>
      orderStatusFilter === 'All'
        ? state.orders
        : state.orders.filter((o) => o.orderStatus === orderStatusFilter),
    [state.orders, orderStatusFilter]
  );

  const handleProductImageUpload = async (
    product: Product,
    file: File | undefined,
    variantId?: string
  ) => {
    if (!file) return;
    if (file.size > 1_800_000) {
      pushToast('Please choose an image under 1.8 MB for local demo storage.', 'warning');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (variantId) {
        const next: Product = {
          ...product,
          variants: product.variants.map((v) =>
            v.id === variantId ? { ...v, image: dataUrl } : v
          ),
        };
        adminSaveProduct(next);
        if (editingProduct?.id === product.id) setEditingProduct(next);
      } else {
        const next: Product = {
          ...product,
          image: dataUrl,
          galleryImages: [dataUrl],
        };
        adminSaveProduct(next);
        if (editingProduct?.id === product.id) setEditingProduct(next);
      }
      pushToast('Product image updated across storefront.', 'success');
    } catch {
      pushToast('Could not read uploaded image.', 'error');
    }
  };

  const handleApparelImageUpload = async (type: ApparelType, file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_800_000) {
      pushToast('Please choose an image under 1.8 MB for local demo storage.', 'warning');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      adminUpdateApparel(type, { image: dataUrl });
    } catch {
      pushToast('Could not read uploaded image.', 'error');
    }
  };

  const startNewProduct = () => {
    const prodId = generateId('PRD');
    setEditingProduct({
      id: prodId,
      slug: `gnizzy-product-${Date.now().toString(36)}`,
      name: 'New Plant Protein Variant',
      shortName: 'New Plant Protein',
      category: 'chocolate',
      flavour: 'chocolate',
      tagline: 'Added via Admin Portal.',
      description: 'Edit product details, pricing, stock, and imagery from this panel.',
      verifiedHighlights: ['100% Plant-Based', 'High Protein'],
      ingredientsNote: 'Pending client label documentation.',
      nutritionNote: 'Pending verified nutrition table.',
      howToUse: ['Mix with chilled water or plant milk as directed on label.'],
      isCombo: false,
      featured: false,
      active: true,
      image: '',
      galleryImages: [],
      variants: [
        {
          id: generateId('VAR'),
          productId: prodId,
          sku: `GNZ-NEW-${Math.floor(100 + Math.random() * 899)}`,
          flavour: 'chocolate',
          weight: '450 g',
          price: 1299,
          compareAtPrice: 1599,
          stock: 10,
          lowStockThreshold: 4,
          image: '',
          active: true,
        },
      ],
    });
  };

  const updateVariantStockInline = (product: Product, variantId: string, stock: number) => {
    adminSaveProduct({
      ...product,
      variants: product.variants.map((v) =>
        v.id === variantId ? { ...v, stock: Math.max(0, stock) } : v
      ),
    });
  };

  const activeNavLabel = ADMIN_NAV.find((n) => n.key === adminTab)?.label || 'Dashboard';

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#172824] text-[#F5F4F0]">
      <div className="px-5 h-16 flex items-center justify-between border-b border-white/10">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex items-center focus:outline-none"
          aria-label="GNIZZY Storefront"
        >
          <GnizzyLogo variant="matte-white" heightClass="h-8" />
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1 text-[#F5F4F0]/75"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" strokeWidth={1.6} />
        </button>
      </div>

      <div className="px-5 py-3 border-b border-white/10 text-[11px] tracking-[0.14em] uppercase text-[#D5AF76]">
        Admin Portal · Demo
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = adminTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setAdminTab(item.key);
                setMobileNavOpen(false);
                if (item.key === 'banners') {
                  setBannerDraft(state.banners);
                  setSlidesDraft(
                    state.heroSlides && state.heroSlides.length > 0
                      ? state.heroSlides
                      : DEFAULT_HERO_SLIDES
                  );
                }
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] transition-colors text-left ${
                active
                  ? 'bg-[#20372F] text-[#D5AF76] font-medium border border-[#D5AF76]/25'
                  : 'text-[#F5F4F0]/78 hover:text-[#FAFAFA] hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-full border border-[#D5AF76]/45 text-xs text-[#F5F4F0] hover:bg-[#D5AF76]/15 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
          Back to Storefront
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#292B29] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen border-r border-[#172824]">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#172824]/60 flex"
          onClick={() => setMobileNavOpen(false)}
        >
          <div className="w-[260px] h-full" onClick={(e) => e.stopPropagation()}>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#FAFAFA] border-b border-[#DEDEDA] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#172824]"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" strokeWidth={1.6} />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] tracking-[0.12em] uppercase text-[#6E6D67] leading-none">
                GNIZZY Admin
              </p>
              <h1 className="font-serif text-2xl font-medium text-[#172824] truncate leading-tight">
                {activeNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-[11px] text-[#6E6D67]">
              Local demo store · Synced with storefront
            </span>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="h-9 px-4 rounded-full border border-[#20372F]/35 text-xs font-medium text-[#172824] hover:border-[#20372F] whitespace-nowrap"
            >
              View Store
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto space-y-6">
          {/* 1. DASHBOARD */}
          {adminTab === 'dashboard' && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Revenue', value: formatINR(metrics.totalRevenue) },
                  { label: 'Total Orders', value: String(metrics.totalOrders) },
                  { label: 'Average Order Value', value: formatINR(metrics.avgOrderValue) },
                  { label: 'Total Customers', value: String(metrics.totalCustomers) },
                  { label: 'Active Orders', value: String(metrics.activeOrders) },
                  { label: 'Combo Sales', value: `${metrics.comboSales} units` },
                  { label: 'Rewards Allocated', value: String(metrics.rewardsAllocated) },
                  { label: 'Low-Stock SKUs', value: String(metrics.lowStockVariants.length) },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-5"
                  >
                    <p className="text-xs text-[#6E6D67]">{kpi.label}</p>
                    <p className="mt-1.5 font-price text-2xl sm:text-[26px] font-semibold text-[#172824]">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Operational Alerts & Quick Actions */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    label: 'Pending COD / Failed',
                    count: state.orders.filter(
                      (o) => o.paymentStatus === 'Pending COD' || o.paymentStatus === 'Failed'
                    ).length,
                    target: 'payments',
                    accent: 'text-[#8E6F3F]',
                  },
                  {
                    label: 'Pending Reviews',
                    count: state.reviews.filter((r) => r.status === 'Pending').length,
                    target: 'reviews',
                    accent: 'text-[#326D63]',
                  },
                  {
                    label: 'Low-Stock Alerts',
                    count: metrics.lowStockVariants.length,
                    target: 'inventory',
                    accent: 'text-[#8C3636]',
                  },
                  {
                    label: 'Open Support Tickets',
                    count: state.supportInquiries.filter((q) => q.status === 'Open').length,
                    target: 'analytics',
                    accent: 'text-[#172824]',
                  },
                ].map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() => setAdminTab(a.target)}
                    className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#FAFAFA] border border-[#DEDEDA] hover:border-[#D5AF76] text-left transition-colors"
                  >
                    <span className="text-xs text-[#5B5C57]">{a.label}</span>
                    <span className={`font-price text-base font-semibold ${a.accent}`}>
                      {a.count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Authoritative 10th-customer counter callout */}
              <div className="bg-[#172824] text-[#F5F4F0] rounded-xl border border-[#D5AF76]/30 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[11px] tracking-[0.14em] uppercase text-[#D5AF76]">
                    Authoritative Reward Counter
                  </p>
                  <p className="font-serif text-2xl sm:text-3xl text-[#FAFAFA]">
                    {state.settings.currentEligibleNewCustomerCounter} distinct eligible customers
                    recorded
                  </p>
                  <p className="text-xs text-[#F5F4F0]/72">
                    Interval: every {state.settings.tenthCustomerInterval}th first-time paid order
                    receives 1 complimentary gym lower wear. (Next qualifying milestone:{' '}
                    {Math.ceil(
                      (state.settings.currentEligibleNewCustomerCounter + 1) /
                        Math.max(1, state.settings.tenthCustomerInterval)
                    ) * Math.max(1, state.settings.tenthCustomerInterval)}
                    .)
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setAdminTab('payments')}
                    className="h-10 px-5 rounded-full border border-[#D5AF76]/55 text-[#F5F4F0] text-xs font-medium hover:bg-white/10"
                  >
                    View Payments
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminTab('rewards')}
                    className="h-10 px-6 rounded-full bg-[#D5AF76] text-[#172824] text-xs font-semibold"
                  >
                    Manage Campaigns
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Revenue Breakdown */}
                <div className="lg:col-span-5 bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-4">
                  <h2 className="font-serif text-2xl font-medium text-[#172824]">
                    Revenue by Family
                  </h2>
                  {([
                    { label: 'Dual Combo', val: metrics.flavourRevenue['dual-combo'] },
                    { label: 'Chocolate Plant Protein', val: metrics.flavourRevenue.chocolate },
                    { label: 'Vanilla Plant Protein', val: metrics.flavourRevenue.vanilla },
                  ] as const).map((row) => {
                    const max = Math.max(
                      metrics.flavourRevenue['dual-combo'],
                      metrics.flavourRevenue.chocolate,
                      metrics.flavourRevenue.vanilla,
                      1
                    );
                    const pct = Math.round((row.val / max) * 100);
                    return (
                      <div key={row.label} className="space-y-1.5">
                        <div className="flex justify-between text-sm">
                          <span className="text-[#292B29]">{row.label}</span>
                          <span className="font-price font-medium text-[#172824]">
                            {formatINR(row.val)}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#ECEAE3] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#20372F]"
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Recent Orders */}
                <div className="lg:col-span-7 bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-serif text-2xl font-medium text-[#172824]">
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setAdminTab('orders')}
                      className="text-xs text-[#326D63] underline"
                    >
                      Manage all
                    </button>
                  </div>
                  <div className="divide-y divide-[#ECEAE3]">
                    {state.orders.slice(0, 5).map((o) => (
                      <div
                        key={o.id}
                        className="py-3 flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-price font-medium text-[#172824]">
                            {o.orderNumber} · {o.customerName}
                          </p>
                          <p className="text-xs text-[#6E6D67] truncate">
                            {o.items.map((i) => i.sku).join(', ')}
                            {o.rewards.length > 0 ? ` · ${o.rewards.length} reward(s)` : ''}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-price font-semibold text-[#172824]">
                            {formatINR(o.total)}
                          </p>
                          <p className="text-[11px] text-[#326D63]">{o.orderStatus}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 2. PRODUCTS & VARIANTS */}
          {adminTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#5B5C57]">
                  Edit pricing, SKU stock, visibility, or upload original client photos for any
                  product family.
                </p>
                <button
                  type="button"
                  onClick={startNewProduct}
                  className="h-10 px-5 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.7} />
                  Add Product
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5">
                {state.products.map((product) => (
                  <div
                    key={product.id}
                    className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-5 space-y-5"
                  >
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between border-b border-[#ECEAE3] pb-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-20 h-20 rounded-lg overflow-hidden border border-[#DEDEDA] shrink-0">
                          <ProductMedia
                            flavour={product.flavour}
                            image={product.image}
                            alt={product.name}
                          />
                        </div>
                        <div className="min-w-0">
                          <h2 className="font-serif text-2xl text-[#172824] font-medium">
                            {product.name}
                          </h2>
                          <p className="text-xs text-[#6E6D67]">
                            {product.isCombo ? 'Dual Combo' : product.flavour} ·{' '}
                            {product.active ? 'Active on storefront' : 'Disabled'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <label className="cursor-pointer h-9 px-4 rounded-full border border-[#DEDEDA] bg-[#F5F4F0] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[#20372F]">
                          <Upload className="w-3.5 h-3.5" strokeWidth={1.6} />
                          Replace Photo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleProductImageUpload(product, e.target.files?.[0])
                            }
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setEditingProduct(JSON.parse(JSON.stringify(product)))}
                          className="h-9 px-4 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium"
                        >
                          Edit Details &amp; SKUs
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            adminSaveProduct({ ...product, active: !product.active })
                          }
                          className="h-9 px-4 rounded-full border border-[#DEDEDA] text-xs text-[#5B5C57] hover:border-[#20372F]"
                        >
                          {product.active ? 'Disable' : 'Enable'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {product.variants.map((v) => (
                        <div
                          key={v.id}
                          className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA] text-sm"
                        >
                          <div>
                            <p className="font-price font-medium text-[#172824]">
                              {v.weight} · {v.sku}
                            </p>
                            <p className="font-price text-xs text-[#6E6D67]">
                              {formatINR(v.price)} (MRP {formatINR(v.compareAtPrice)})
                            </p>
                          </div>
                          <div className="text-right">
                            <p
                              className={`font-price text-xs font-medium ${
                                v.stock <= v.lowStockThreshold
                                  ? 'text-[#8C3636]'
                                  : 'text-[#326D63]'
                              }`}
                            >
                              Stock: {v.stock}
                            </p>
                            <p className="text-[11px] text-[#6E6D67]">
                              {v.active ? 'Active' : 'Hidden'}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Edit Product Modal */}
              {editingProduct && (
                <div
                  className="fixed inset-0 z-50 bg-[#172824]/60 flex items-center justify-center p-4"
                  onClick={() => setEditingProduct(null)}
                >
                  <div
                    className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between border-b border-[#DEDEDA] pb-3">
                      <h3 className="font-serif text-3xl text-[#172824]">Edit Product</h3>
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        aria-label="Close modal"
                      >
                        <X className="w-5 h-5" strokeWidth={1.6} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div className="sm:col-span-2">
                        <label className="text-xs text-[#6E6D67]">Product Name</label>
                        <input
                          type="text"
                          value={editingProduct.name}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, name: e.target.value })
                          }
                          className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0]"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-[#6E6D67]">Short Name</label>
                        <input
                          type="text"
                          value={editingProduct.shortName}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, shortName: e.target.value })
                          }
                          className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0]"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-[#6E6D67]">Category</label>
                        <select
                          value={editingProduct.category}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              category: e.target.value as Product['category'],
                            })
                          }
                          className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0]"
                        >
                          <option value="chocolate">Chocolate</option>
                          <option value="vanilla">Vanilla</option>
                          <option value="combos">Combos</option>
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-xs text-[#6E6D67]">Description</label>
                        <textarea
                          rows={2}
                          value={editingProduct.description}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, description: e.target.value })
                          }
                          className="w-full mt-1 p-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0]"
                        />
                      </div>
                    </div>

                    <div className="space-y-3 border-t border-[#DEDEDA] pt-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs uppercase tracking-[0.12em] text-[#6E6D67]">
                          SKU Variants
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            const newV: ProductVariant = {
                              id: generateId('VAR'),
                              productId: editingProduct.id,
                              sku: `GNZ-${Date.now().toString(36).toUpperCase().slice(-4)}`,
                              flavour: editingProduct.flavour,
                              weight: '450 g',
                              price: 1299,
                              compareAtPrice: 1599,
                              stock: 10,
                              lowStockThreshold: 4,
                              image: editingProduct.image,
                              active: true,
                              includesUpperWearReward: editingProduct.isCombo,
                            };
                            setEditingProduct({
                              ...editingProduct,
                              variants: [...editingProduct.variants, newV],
                            });
                          }}
                          className="text-xs text-[#326D63] underline"
                        >
                          + Add Variant
                        </button>
                      </div>

                      {editingProduct.variants.map((v, idx) => (
                        <div
                          key={v.id}
                          className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 p-3 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA] text-xs"
                        >
                          <div>
                            <label className="text-[#6E6D67]">SKU</label>
                            <input
                              type="text"
                              value={v.sku}
                              onChange={(e) => {
                                const next = [...editingProduct.variants];
                                next[idx] = { ...v, sku: e.target.value };
                                setEditingProduct({ ...editingProduct, variants: next });
                              }}
                              className="w-full h-9 mt-0.5 px-2 rounded border border-[#DEDEDA] bg-[#FAFAFA] font-price"
                            />
                          </div>
                          <div>
                            <label className="text-[#6E6D67]">Weight</label>
                            <input
                              type="text"
                              value={v.weight}
                              onChange={(e) => {
                                const next = [...editingProduct.variants];
                                next[idx] = { ...v, weight: e.target.value };
                                setEditingProduct({ ...editingProduct, variants: next });
                              }}
                              className="w-full h-9 mt-0.5 px-2 rounded border border-[#DEDEDA] bg-[#FAFAFA] font-price"
                            />
                          </div>
                          <div>
                            <label className="text-[#6E6D67]">Price (₹)</label>
                            <input
                              type="number"
                              value={v.price}
                              onChange={(e) => {
                                const next = [...editingProduct.variants];
                                next[idx] = { ...v, price: Number(e.target.value) };
                                setEditingProduct({ ...editingProduct, variants: next });
                              }}
                              className="w-full h-9 mt-0.5 px-2 rounded border border-[#DEDEDA] bg-[#FAFAFA] font-price"
                            />
                          </div>
                          <div>
                            <label className="text-[#6E6D67]">MRP (₹)</label>
                            <input
                              type="number"
                              value={v.compareAtPrice}
                              onChange={(e) => {
                                const next = [...editingProduct.variants];
                                next[idx] = { ...v, compareAtPrice: Number(e.target.value) };
                                setEditingProduct({ ...editingProduct, variants: next });
                              }}
                              className="w-full h-9 mt-0.5 px-2 rounded border border-[#DEDEDA] bg-[#FAFAFA] font-price"
                            />
                          </div>
                          <div>
                            <label className="text-[#6E6D67]">Stock</label>
                            <input
                              type="number"
                              value={v.stock}
                              onChange={(e) => {
                                const next = [...editingProduct.variants];
                                next[idx] = { ...v, stock: Math.max(0, Number(e.target.value)) };
                                setEditingProduct({ ...editingProduct, variants: next });
                              }}
                              className="w-full h-9 mt-0.5 px-2 rounded border border-[#DEDEDA] bg-[#FAFAFA] font-price"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-[#DEDEDA]">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="h-10 px-5 rounded-full border border-[#DEDEDA] text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          adminSaveProduct(editingProduct);
                          setEditingProduct(null);
                        }}
                        className="h-10 px-6 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. ORDERS */}
          {adminTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {(['All', ...ALL_ORDER_STATUSES] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-4 py-1.5 rounded-full text-xs border whitespace-nowrap shrink-0 ${
                      orderStatusFilter === st
                        ? 'bg-[#20372F] text-[#FAFAFA] border-[#20372F]'
                        : 'bg-[#FAFAFA] text-[#292B29] border-[#DEDEDA]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-5 space-y-3"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <p className="font-price font-semibold text-[#172824]">
                          {order.orderNumber}{' '}
                          {order.isDemoSeed && (
                            <span className="text-[11px] font-sans font-normal text-[#6E6D67]">
                              (Demo seed)
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#6E6D67]">
                          {order.customerName} · {order.customerEmail} ·{' '}
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-price text-base font-semibold text-[#172824]">
                          {formatINR(order.total)}
                        </span>
                        <select
                          aria-label={`Update status for ${order.orderNumber}`}
                          value={order.orderStatus}
                          onChange={(e) =>
                            adminUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="h-9 px-3 rounded-full border border-[#DEDEDA] bg-[#F5F4F0] text-xs font-medium text-[#172824]"
                        >
                          {ALL_ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#5B5C57] border-t border-[#ECEAE3] pt-3">
                      <span>
                        Items:{' '}
                        {order.items.map((i) => `${i.sku} (${i.weight}) × ${i.quantity}`).join(', ')}
                      </span>
                      <span>
                        Payment: {order.paymentMethod.toUpperCase()} ({order.paymentStatus})
                      </span>
                      {order.eligibleNewCustomerCountAtOrder && (
                        <span className="font-price text-[#326D63]">
                          New Customer #{order.eligibleNewCustomerCountAtOrder}
                        </span>
                      )}
                    </div>

                    {order.rewards.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {order.rewards.map((r) => (
                          <div
                            key={r.id}
                            className="text-xs text-[#8E6F3F] bg-[#D5AF76]/14 px-3 py-1 rounded-full"
                          >
                            {r.campaignType === 'dual_combo' ? 'Combo Reward' : '10th Customer'}:{' '}
                            {r.itemName} (Size {r.size}) — {r.status}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. CUSTOMERS */}
          {adminTab === 'customers' && (
            <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm min-w-[640px]">
                  <thead className="bg-[#F5F4F0] border-b border-[#DEDEDA] text-xs uppercase tracking-[0.08em] text-[#6E6D67]">
                    <tr>
                      <th className="py-3 px-4 font-medium">Customer</th>
                      <th className="py-3 px-4 font-medium">Email / Phone</th>
                      <th className="py-3 px-4 font-medium text-right">Paid Orders</th>
                      <th className="py-3 px-4 font-medium text-right">Total Spend</th>
                      <th className="py-3 px-4 font-medium">10th Reward</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEAE3]">
                    {state.customers.map((c) => {
                      const orders = state.orders.filter(
                        (o) => o.customerId === c.id && o.orderStatus !== 'Cancelled'
                      );
                      const spend = orders.reduce((s, o) => s + o.total, 0);
                      return (
                        <tr key={c.id} className="hover:bg-[#F5F4F0]/60">
                          <td className="py-3 px-4 font-medium text-[#172824]">
                            {c.fullName}{' '}
                            {c.isDemoSeed && (
                              <span className="text-[11px] font-normal text-[#6E6D67]">
                                (Demo)
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#5B5C57]">
                            {c.email}
                            <div className="font-price">{c.phone}</div>
                          </td>
                          <td className="py-3 px-4 text-right font-price">
                            {c.completedPaidOrderIds.length}
                          </td>
                          <td className="py-3 px-4 text-right font-price font-medium">
                            {formatINR(spend)}
                          </td>
                          <td className="py-3 px-4 text-xs">
                            {c.tenthCustomerRewardedOrderId ? (
                              <span className="text-[#8E6F3F] font-medium">Rewarded</span>
                            ) : c.completedPaidOrderIds.length > 0 ? (
                              <span className="text-[#6E6D67]">Repeat buyer</span>
                            ) : (
                              <span className="text-[#326D63]">New customer eligible</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. INVENTORY */}
          {adminTab === 'inventory' && (
            <div className="space-y-6">
              <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-4">
                <h2 className="font-serif text-2xl font-medium text-[#172824]">
                  Product SKU Stock
                </h2>
                <div className="divide-y divide-[#ECEAE3]">
                  {state.products.flatMap((product) =>
                    product.variants.map((variant) => (
                      <div
                        key={variant.id}
                        className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                      >
                        <div>
                          <p className="font-medium text-[#172824]">
                            {product.shortName} — {variant.weight}
                          </p>
                          <p className="font-price text-xs text-[#6E6D67]">
                            SKU: {variant.sku} · Low stock alert ≤ {variant.lowStockThreshold}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {variant.stock <= variant.lowStockThreshold && (
                            <span className="text-xs text-[#8C3636] font-medium">Low stock</span>
                          )}
                          <input
                            type="number"
                            min={0}
                            value={variant.stock}
                            onChange={(e) =>
                              updateVariantStockInline(product, variant.id, Number(e.target.value))
                            }
                            className="w-20 h-9 px-2.5 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] font-price text-center"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-5">
                <h2 className="font-serif text-2xl font-medium text-[#172824]">
                  Complimentary Apparel Stock
                </h2>
                {(['upper_wear', 'lower_wear'] as ApparelType[]).map((type) => {
                  const item = state.apparel[type];
                  return (
                    <div key={type} className="space-y-2">
                      <p className="text-sm font-medium text-[#172824]">{item.name}</p>
                      <div className="grid grid-cols-5 gap-3 max-w-md">
                        {APPAREL_SIZES.map((sz: ApparelSize) => (
                          <div key={sz} className="text-center">
                            <label className="text-xs text-[#6E6D67]">{sz}</label>
                            <input
                              type="number"
                              min={0}
                              value={item.sizes[sz] || 0}
                              onChange={(e) =>
                                adminUpdateApparel(type, {
                                  sizes: {
                                    ...item.sizes,
                                    [sz]: Math.max(0, Number(e.target.value)),
                                  },
                                })
                              }
                              className="w-full h-9 mt-1 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] font-price text-sm text-center"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. COMBO MANAGEMENT */}
          {adminTab === 'combos' && (
            <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEDEDA] pb-4">
                <div>
                  <h2 className="font-serif text-2xl font-medium text-[#172824]">
                    Dual Combo Configuration
                  </h2>
                  <p className="text-xs text-[#6E6D67]">
                    Configure combo pack sizes, pricing, and linked complimentary gym upper wear.
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.settings.dualComboEnabled}
                    onChange={(e) =>
                      adminUpdateSettings({ dualComboEnabled: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#20372F]"
                  />
                  <span>Dual Combo Reward Active</span>
                </label>
              </div>

              {state.products
                .filter((p) => p.isCombo)
                .map((combo) => (
                  <div key={combo.id} className="space-y-3">
                    {combo.variants.map((v, idx) => (
                      <div
                        key={v.id}
                        className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA] items-end"
                      >
                        <div>
                          <label className="text-xs text-[#6E6D67]">Combo Pack Size</label>
                          <input
                            type="text"
                            value={v.weight}
                            onChange={(e) => {
                              const nextVariants = [...combo.variants];
                              nextVariants[idx] = { ...v, weight: e.target.value };
                              adminSaveProduct({ ...combo, variants: nextVariants });
                            }}
                            className="w-full h-9 mt-1 px-3 rounded border border-[#DEDEDA] bg-[#FAFAFA] text-sm font-price"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-[#6E6D67]">Price (₹)</label>
                          <input
                            type="number"
                            value={v.price}
                            onChange={(e) => {
                              const nextVariants = [...combo.variants];
                              nextVariants[idx] = { ...v, price: Number(e.target.value) };
                              adminSaveProduct({ ...combo, variants: nextVariants });
                            }}
                            className="w-full h-9 mt-1 px-3 rounded border border-[#DEDEDA] bg-[#FAFAFA] text-sm font-price"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-[#6E6D67]">Stock</label>
                          <input
                            type="number"
                            value={v.stock}
                            onChange={(e) => {
                              const nextVariants = [...combo.variants];
                              nextVariants[idx] = {
                                ...v,
                                stock: Math.max(0, Number(e.target.value)),
                              };
                              adminSaveProduct({ ...combo, variants: nextVariants });
                            }}
                            className="w-full h-9 mt-1 px-3 rounded border border-[#DEDEDA] bg-[#FAFAFA] text-sm font-price"
                          />
                        </div>
                        <p className="text-xs text-[#8E6F3F] pb-2">
                          SKU {v.sku} · 1 Upper Wear (₹0)
                        </p>
                      </div>
                    ))}
                  </div>
                ))}
            </div>
          )}

          {/* 7. REWARD CAMPAIGNS */}
          {adminTab === 'rewards' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 10th-Customer Settings */}
                <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl font-medium text-[#172824]">
                      10th Customer Reward
                    </h2>
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={state.settings.tenthCustomerEnabled}
                        onChange={(e) =>
                          adminUpdateSettings({ tenthCustomerEnabled: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#20372F]"
                      />
                      <span>Enabled</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <label className="text-xs text-[#6E6D67]">Reward Interval (every Nth)</label>
                      <input
                        type="number"
                        min={1}
                        value={state.settings.tenthCustomerInterval}
                        onChange={(e) =>
                          adminUpdateSettings({
                            tenthCustomerInterval: Math.max(1, Number(e.target.value)),
                          })
                        }
                        className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] font-price"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#6E6D67]">
                        Current Eligible Counter (Demo)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={state.settings.currentEligibleNewCustomerCounter}
                        onChange={(e) =>
                          adminUpdateSettings({
                            currentEligibleNewCustomerCounter: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] font-price"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-[#6E6D67]">Campaign Terms</label>
                    <textarea
                      rows={3}
                      value={state.settings.tenthCustomerTerms}
                      onChange={(e) =>
                        adminUpdateSettings({ tenthCustomerTerms: e.target.value })
                      }
                      className="w-full mt-1 p-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-xs leading-relaxed"
                    />
                  </div>
                </div>

                {/* Apparel Photo Upload & Status */}
                <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-4">
                  <h2 className="font-serif text-2xl font-medium text-[#172824]">
                    Apparel Assets
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(['upper_wear', 'lower_wear'] as ApparelType[]).map((type) => {
                      const item = state.apparel[type];
                      return (
                        <div
                          key={type}
                          className="p-3.5 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] space-y-3"
                        >
                          <div className="aspect-square rounded-md overflow-hidden border border-[#DEDEDA]">
                            <ApparelMedia type={type} image={item.image} alt={item.name} />
                          </div>
                          <p className="text-xs font-medium text-[#172824]">{item.name}</p>
                          <label className="w-full cursor-pointer h-8 rounded-full border border-[#20372F]/35 text-[11px] font-medium flex items-center justify-center gap-1 hover:border-[#20372F]">
                            <Upload className="w-3 h-3" strokeWidth={1.6} />
                            Upload Photo
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleApparelImageUpload(type, e.target.files?.[0])
                              }
                            />
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Allocation history */}
              <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl overflow-hidden">
                <div className="p-5 border-b border-[#DEDEDA]">
                  <h2 className="font-serif text-2xl font-medium text-[#172824]">
                    Allocation History &amp; Exceptions ({state.rewardAllocations.length})
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[660px]">
                    <thead className="bg-[#F5F4F0] border-b border-[#DEDEDA] text-xs uppercase tracking-[0.08em] text-[#6E6D67]">
                      <tr>
                        <th className="py-3 px-4 font-medium">Order</th>
                        <th className="py-3 px-4 font-medium">Customer</th>
                        <th className="py-3 px-4 font-medium">Campaign</th>
                        <th className="py-3 px-4 font-medium">Size</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEAE3]">
                      {state.rewardAllocations.map((r) => (
                        <tr key={r.id}>
                          <td className="py-3 px-4 font-price font-medium text-[#172824]">
                            {r.orderNumber}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#5B5C57]">
                            {r.customerName}
                            <div>{r.customerEmail}</div>
                          </td>
                          <td className="py-3 px-4 text-xs">
                            {r.campaignType === 'dual_combo'
                              ? 'Dual Combo (Upper)'
                              : `10th Customer (#${r.sequenceNumber || '—'})`}
                          </td>
                          <td className="py-3 px-4 font-price text-xs">{r.size}</td>
                          <td className="py-3 px-4 text-xs">
                            <span
                              className={
                                r.status === 'Out of stock — pending'
                                  ? 'text-[#8C3636] font-medium'
                                  : 'text-[#326D63]'
                              }
                            >
                              {r.status}
                            </span>
                            {r.exceptionNote && (
                              <p className="text-[11px] text-[#8C3636]">{r.exceptionNote}</p>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 8. COUPONS */}
          {adminTab === 'coupons' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCouponCode.trim()) return;
                  const c: Coupon = {
                    id: generateId('CPN'),
                    code: newCouponCode.trim().toUpperCase(),
                    description: newCouponDesc.trim() || `${newCouponVal} discount`,
                    type: newCouponType,
                    value: newCouponVal,
                    minOrderValue: newCouponMin,
                    active: true,
                    usageCount: 0,
                  };
                  adminSaveCoupon(c);
                  setNewCouponCode('');
                  setNewCouponDesc('');
                }}
                className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
              >
                <div className="sm:col-span-2">
                  <label className="text-xs text-[#6E6D67]">Coupon Code</label>
                  <input
                    type="text"
                    required
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                    placeholder="FESTIVE15"
                    className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm font-price"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6E6D67]">Type</label>
                  <select
                    value={newCouponType}
                    onChange={(e) => setNewCouponType(e.target.value as 'percent' | 'flat')}
                    className="w-full h-10 mt-1 px-2 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
                  >
                    <option value="percent">% Off</option>
                    <option value="flat">Flat ₹</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-[#6E6D67]">Value</label>
                  <input
                    type="number"
                    min={1}
                    value={newCouponVal}
                    onChange={(e) => setNewCouponVal(Number(e.target.value))}
                    className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm font-price"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6E6D67]">Min Order (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={newCouponMin}
                    onChange={(e) => setNewCouponMin(Number(e.target.value))}
                    className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm font-price"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium"
                >
                  Create Coupon
                </button>
              </form>

              <div className="space-y-3">
                {state.coupons.map((c) => (
                  <div
                    key={c.id}
                    className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-price font-semibold text-[#172824]">
                        {c.code} · {c.type === 'percent' ? `${c.value}% off` : `₹${c.value} off`}
                      </p>
                      <p className="text-xs text-[#6E6D67]">
                        Min ₹{c.minOrderValue.toLocaleString('en-IN')} · Used {c.usageCount} time(s)
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adminSaveCoupon({ ...c, active: !c.active })}
                        className="h-8 px-4 rounded-full border border-[#DEDEDA] text-xs"
                      >
                        {c.active ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => adminDeleteCoupon(c.id)}
                        className="h-8 px-4 rounded-full border border-[#E5B8B8] text-xs text-[#8C3636]"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PAYMENTS LEDGER & GATEWAY */}
          {adminTab === 'payments' && <AdminPaymentsPanel />}

          {/* 9. REVIEWS MODERATION */}
          {adminTab === 'reviews' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Reviews', val: state.reviews.length },
                  { label: 'Approved Live', val: state.reviews.filter((r) => r.status === 'Approved').length },
                  { label: 'Pending Approval', val: state.reviews.filter((r) => r.status === 'Pending').length },
                  {
                    label: 'Average Rating',
                    val:
                      state.reviews.length > 0
                        ? `${(
                            state.reviews.reduce((s, r) => s + r.rating, 0) / state.reviews.length
                          ).toFixed(1)} ★`
                        : '—',
                  },
                ].map((k) => (
                  <div key={k.label} className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-4">
                    <p className="text-xs text-[#6E6D67]">{k.label}</p>
                    <p className="font-price text-2xl font-semibold text-[#172824] mt-1">{k.val}</p>
                  </div>
                ))}
              </div>

              {/* Add Sample / Verified Review Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const p = state.products.find((item) => item.id === newRevProductId);
                  if (!p || !newRevAuthor.trim() || !newRevTitle.trim() || !newRevBody.trim()) return;
                  adminAddReview({
                    productId: p.id,
                    productName: p.name,
                    customerId: 'ADMIN-ADD',
                    customerName: newRevAuthor.trim(),
                    rating: newRevRating,
                    title: newRevTitle.trim(),
                    body: newRevBody.trim(),
                    verifiedPurchase: true,
                    status: 'Approved',
                    isSampleDemo: true,
                  });
                  setNewRevAuthor('');
                  setNewRevTitle('');
                  setNewRevBody('');
                }}
                className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-5 space-y-3"
              >
                <h2 className="font-serif text-xl font-medium text-[#172824]">Add Review (Demo)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={newRevProductId}
                    onChange={(e) => setNewRevProductId(e.target.value)}
                    className="h-10 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-xs"
                  >
                    {state.products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.shortName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={newRevAuthor}
                    onChange={(e) => setNewRevAuthor(e.target.value)}
                    placeholder="Customer name"
                    className="h-10 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-xs"
                  />
                  <select
                    value={newRevRating}
                    onChange={(e) => setNewRevRating(Number(e.target.value))}
                    className="h-10 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-xs font-price"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Star{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  value={newRevTitle}
                  onChange={(e) => setNewRevTitle(e.target.value)}
                  placeholder="Review headline"
                  className="w-full h-10 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-xs"
                />
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    required
                    value={newRevBody}
                    onChange={(e) => setNewRevBody(e.target.value)}
                    placeholder="Review comment..."
                    className="flex-1 h-10 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-xs"
                  />
                  <button
                    type="submit"
                    className="h-10 px-6 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium shrink-0"
                  >
                    Publish Review
                  </button>
                </div>
              </form>

              {state.reviews.length === 0 ? (
                <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-10 text-center">
                  <p className="font-serif text-2xl text-[#172824]">No reviews found.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {state.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-5 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-xs text-[#8E6F3F] font-price">
                            {'★'.repeat(rev.rating)} · {rev.productName} ·{' '}
                            <span
                              className={
                                rev.status === 'Approved'
                                  ? 'text-[#1E5648] font-medium'
                                  : rev.status === 'Pending'
                                  ? 'text-[#8E6F3F] font-medium'
                                  : 'text-[#6E6D67]'
                              }
                            >
                              {rev.status}
                            </span>
                            {rev.isSampleDemo ? ' · Sample Demo' : ''}
                          </p>
                          <p className="font-serif text-xl text-[#172824]">{rev.title}</p>
                          <p className="text-sm text-[#5B5C57]">{rev.body}</p>
                          <p className="text-xs text-[#6E6D67]">
                            {rev.customerName} · {formatShortDate(rev.createdAt)}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => adminUpdateReviewStatus(rev.id, 'Approved')}
                            className="h-8 px-3.5 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => adminUpdateReviewStatus(rev.id, 'Hidden')}
                            className="h-8 px-3.5 rounded-full border border-[#DEDEDA] text-xs"
                          >
                            Hide
                          </button>
                          <button
                            type="button"
                            onClick={() => adminDeleteReview(rev.id)}
                            className="h-8 w-8 rounded-full border border-[#E5B8B8] text-[#8C3636] flex items-center justify-center hover:bg-[#FDF2F2]"
                            aria-label="Delete review"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#ECEAE3]">
                        <input
                          type="text"
                          value={replyDrafts[rev.id] ?? rev.adminReply ?? ''}
                          onChange={(e) =>
                            setReplyDrafts({ ...replyDrafts, [rev.id]: e.target.value })
                          }
                          placeholder="Write an official GNIZZY reply..."
                          className="flex-1 h-9 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            adminReplyReview(rev.id, replyDrafts[rev.id] ?? rev.adminReply ?? '')
                          }
                          className="h-9 px-4 rounded-full border border-[#20372F] text-[#172824] text-xs font-medium hover:bg-[#20372F] hover:text-[#FAFAFA]"
                        >
                          Save Reply
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 10. SLIDESHOW & HOMEPAGE BANNERS */}
          {adminTab === 'banners' && (
            <div className="space-y-6">
              <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl font-medium text-[#172824]">
                      Hero Slideshow &amp; Pose Mode Offers
                    </h2>
                    <p className="text-xs text-[#6E6D67]">
                      Edit headlines, offer badges, pose mode front products, and slide visibility.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => adminUpdateHeroSlides(slidesDraft)}
                    className="h-10 px-6 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium shrink-0"
                  >
                    Save Slideshow
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {slidesDraft.map((slide, idx) => (
                    <div
                      key={slide.id}
                      className="p-4 rounded-xl bg-[#F5F4F0] border border-[#DEDEDA] space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#326D63]">
                          Slide 0{idx + 1} · {slide.mode}
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-xs text-[#172824] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={slide.enabled}
                            onChange={(e) => {
                              const next = [...slidesDraft];
                              next[idx] = { ...slide, enabled: e.target.checked };
                              setSlidesDraft(next);
                            }}
                            className="w-4 h-4 accent-[#20372F]"
                          />
                          Enabled
                        </label>
                      </div>

                      <input
                        type="text"
                        value={slide.headline}
                        onChange={(e) => {
                          const next = [...slidesDraft];
                          next[idx] = { ...slide, headline: e.target.value };
                          setSlidesDraft(next);
                        }}
                        placeholder="Slide headline"
                        className="w-full h-9 px-3 rounded-lg border border-[#DEDEDA] bg-white text-xs font-medium"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={slide.offerBadge || ''}
                          onChange={(e) => {
                            const next = [...slidesDraft];
                            next[idx] = { ...slide, offerBadge: e.target.value };
                            setSlidesDraft(next);
                          }}
                          placeholder="Offer badge"
                          className="h-9 px-3 rounded-lg border border-[#DEDEDA] bg-white text-xs"
                        />
                        <select
                          value={slide.poseCenter}
                          onChange={(e) => {
                            const next = [...slidesDraft];
                            next[idx] = {
                              ...slide,
                              poseCenter: e.target.value as HeroSlide['poseCenter'],
                            };
                            setSlidesDraft(next);
                          }}
                          className="h-9 px-3 rounded-lg border border-[#DEDEDA] bg-white text-xs"
                        >
                          <option value="chocolate">Front: Chocolate</option>
                          <option value="vanilla">Front: Vanilla</option>
                          <option value="upper_wear">Front: Upper Wear</option>
                          <option value="lower_wear">Front: Lower Wear</option>
                        </select>
                      </div>

                      <textarea
                        rows={2}
                        value={slide.subheadline}
                        onChange={(e) => {
                          const next = [...slidesDraft];
                          next[idx] = { ...slide, subheadline: e.target.value };
                          setSlidesDraft(next);
                        }}
                        className="w-full p-2.5 rounded-lg border border-[#DEDEDA] bg-white text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-4 max-w-3xl">
                <h2 className="font-serif text-2xl font-medium text-[#172824]">
                  Storefront Copy &amp; Announcement Bar
                </h2>
                {(
                  [
                    ['announcementText', 'Announcement Bar Text'],
                    ['dualComboHeadline', 'Dual Combo Campaign Headline'],
                    ['dualComboSubheadline', 'Dual Combo Subheadline'],
                    ['philosophyHeadline', 'Brand Philosophy Headline'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="text-xs text-[#6E6D67]">{label}</label>
                    <input
                      type="text"
                      value={bannerDraft[key]}
                      onChange={(e) =>
                        setBannerDraft({ ...bannerDraft, [key]: e.target.value })
                      }
                      className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => adminUpdateBanners(bannerDraft)}
                  className="h-11 px-8 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium"
                >
                  Save Storefront Copy
                </button>
              </div>
            </div>
          )}

          {/* 11. EXECUTIVE ANALYTICS */}
          {adminTab === 'analytics' && <AdminAnalyticsPanel />}

          {/* 12. SETTINGS */}
          {adminTab === 'settings' && (
            <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-6 max-w-2xl">
              <h2 className="font-serif text-2xl font-medium text-[#172824]">
                Store &amp; Checkout Settings
              </h2>

              <label className="flex items-center justify-between p-4 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA] cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-[#172824]">Enable Cash on Delivery (COD)</p>
                  <p className="text-xs text-[#6E6D67]">
                    Controls whether COD appears during customer checkout.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={state.settings.codEnabled}
                  onChange={(e) => adminUpdateSettings({ codEnabled: e.target.checked })}
                  className="w-5 h-5 accent-[#20372F]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-[#6E6D67]">Free Shipping Threshold (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={state.settings.freeShippingThreshold}
                    onChange={(e) =>
                      adminUpdateSettings({
                        freeShippingThreshold: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] font-price text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6E6D67]">Standard Shipping Fee (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={state.settings.standardShippingFee}
                    onChange={(e) =>
                      adminUpdateSettings({
                        standardShippingFee: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] font-price text-sm"
                  />
                </div>
              </div>

              <div className="border-t border-[#DEDEDA] pt-6 space-y-3">
                <h3 className="font-serif text-xl text-[#172824]">Reset Demonstration Data</h3>
                <p className="text-xs text-[#6E6D67] leading-relaxed">
                  Clears all browser-local changes, uploaded demo images, test orders, and restores
                  the original GNIZZY seed dataset (9 demo orders, counter at 9, 6 sample reviews).
                </p>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-2 h-10 px-5 rounded-full border border-[#8C3636]/50 text-[#7A2727] text-xs font-medium hover:bg-[#FDF2F2]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
                    Reset Demo Database
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        adminResetDemoData();
                        setConfirmReset(false);
                      }}
                      className="h-10 px-5 rounded-full bg-[#7A2727] text-[#FAFAFA] text-xs font-medium"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="h-10 px-5 rounded-full border border-[#DEDEDA] text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
