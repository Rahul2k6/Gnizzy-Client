import React, { useMemo, useState } from 'react';
import { Download, Gift, TrendingUp, Users } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { PaymentMethod } from '../../types/store';
import { formatINR, formatShortDate } from '../../utils/format';

type PeriodKey = '7d' | '30d' | 'all';

const METHOD_COLORS: Record<PaymentMethod, string> = {
  upi: '#20372F',
  card: '#D5AF76',
  netbanking: '#326D63',
  cod: '#A6A5A0',
};

const METHOD_NAMES: Record<PaymentMethod, string> = {
  upi: 'UPI',
  card: 'Card',
  netbanking: 'Net Banking',
  cod: 'COD',
};

function exportAnalyticsCsv(filename: string, rows: string[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const AdminAnalyticsPanel: React.FC = () => {
  const { state, adminResolveInquiry, pushToast } = useStore();
  const [period, setPeriod] = useState<PeriodKey>('all');

  const scopedOrders = useMemo(() => {
    if (period === 'all') return state.orders;
    const days = period === '7d' ? 7 : 30;
    const cutoff = Date.now() - days * 86_400_000;
    return state.orders.filter((o) => new Date(o.createdAt).getTime() >= cutoff);
  }, [state.orders, period]);

  const data = useMemo(() => {
    const valid = scopedOrders.filter(
      (o) => o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Refunded'
    );
    const revenue = valid.reduce((s, o) => s + o.total, 0);
    const totalUnits = valid.reduce(
      (s, o) => s + o.items.reduce((a, b) => a + b.quantity, 0),
      0
    );
    const discountsGiven = valid.reduce((s, o) => s + o.discountAmount, 0);
    const aov = valid.length > 0 ? Math.round(revenue / valid.length) : 0;

    // SKU Breakdown
    const skuMap = new Map<
      string,
      { sku: string; name: string; weight: string; units: number; revenue: number; isCombo: boolean }
    >();
    for (const o of valid) {
      for (const item of o.items) {
        const existing = skuMap.get(item.sku) || {
          sku: item.sku,
          name: item.productName,
          weight: item.weight,
          units: 0,
          revenue: 0,
          isCombo: item.isCombo,
        };
        existing.units += item.quantity;
        existing.revenue += item.lineTotal;
        skuMap.set(item.sku, existing);
      }
    }
    const skuRows = Array.from(skuMap.values()).sort((a, b) => b.revenue - a.revenue);

    // Payment method share
    const methodTotals: Record<PaymentMethod, { count: number; total: number }> = {
      upi: { count: 0, total: 0 },
      card: { count: 0, total: 0 },
      netbanking: { count: 0, total: 0 },
      cod: { count: 0, total: 0 },
    };
    for (const o of valid) {
      methodTotals[o.paymentMethod].count += 1;
      methodTotals[o.paymentMethod].total += o.total;
    }

    // Daily trend buckets (chronological)
    const dayMap = new Map<string, { label: string; revenue: number; orders: number }>();
    const sorted = [...valid].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    for (const o of sorted) {
      const key = o.createdAt.slice(0, 10);
      const entry = dayMap.get(key) || {
        label: formatShortDate(o.createdAt),
        revenue: 0,
        orders: 0,
      };
      entry.revenue += o.total;
      entry.orders += 1;
      dayMap.set(key, entry);
    }
    const trend = Array.from(dayMap.values()).slice(-10);

    // Fulfillment pipeline
    const pipeline = [
      { label: 'Order placed', count: scopedOrders.filter((o) => o.orderStatus === 'Order placed').length },
      { label: 'Processing', count: scopedOrders.filter((o) => o.orderStatus === 'Processing').length },
      { label: 'Shipped', count: scopedOrders.filter((o) => o.orderStatus === 'Shipped').length },
      { label: 'Out for delivery', count: scopedOrders.filter((o) => o.orderStatus === 'Out for delivery').length },
      { label: 'Delivered', count: scopedOrders.filter((o) => o.orderStatus === 'Delivered').length },
      { label: 'Cancelled / Refunded', count: scopedOrders.filter((o) => o.orderStatus === 'Cancelled' || o.orderStatus === 'Refunded').length },
    ];

    // Customer Retention
    const ordersByCust = new Map<string, number>();
    for (const o of valid) {
      ordersByCust.set(o.customerId, (ordersByCust.get(o.customerId) || 0) + 1);
    }
    let repeatBuyers = 0;
    let firstTimeBuyers = 0;
    ordersByCust.forEach((cnt) => {
      if (cnt > 1) repeatBuyers += 1;
      else firstTimeBuyers += 1;
    });

    const comboOrders = valid.filter((o) => o.items.some((i) => i.isCombo)).length;
    const comboAttachRate = valid.length > 0 ? Math.round((comboOrders / valid.length) * 100) : 0;

    return {
      validCount: valid.length,
      revenue,
      totalUnits,
      discountsGiven,
      aov,
      skuRows,
      methodTotals,
      trend,
      pipeline,
      repeatBuyers,
      firstTimeBuyers,
      comboAttachRate,
    };
  }, [scopedOrders]);

  // SVG Donut chart segments
  const donutSegments = useMemo(() => {
    const entries = (Object.keys(data.methodTotals) as PaymentMethod[]).map((m) => ({
      method: m,
      ...data.methodTotals[m],
    }));
    const grand = entries.reduce((s, e) => s + e.total, 0) || 1;
    const circumference = 2 * Math.PI * 56;
    let offset = 0;
    return entries.map((e) => {
      const pct = e.total / grand;
      const len = pct * circumference;
      const seg = {
        ...e,
        pct: Math.round(pct * 100),
        dasharray: `${len} ${circumference - len}`,
        dashoffset: -offset,
      };
      offset += len;
      return seg;
    });
  }, [data.methodTotals]);

  const maxTrendRev = Math.max(...data.trend.map((t) => t.revenue), 1);

  const upperLeft = Object.values(state.apparel.upper_wear.sizes).reduce((a, b) => a + b, 0);
  const lowerLeft = Object.values(state.apparel.lower_wear.sizes).reduce((a, b) => a + b, 0);

  const handleExportReport = () => {
    const rows = [
      ['SKU', 'Product', 'Weight', 'Units Sold', 'Revenue (INR)'],
      ...data.skuRows.map((r) => [r.sku, r.name, r.weight, String(r.units), String(r.revenue)]),
    ];
    exportAnalyticsCsv(`gnizzy-analytics-${period}.csv`, rows);
    pushToast('Analytics CSV report downloaded.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 bg-[#FAFAFA] border border-[#DEDEDA] rounded-full p-1">
          {(
            [
              { key: '7d', label: 'Last 7 Days' },
              { key: '30d', label: 'Last 30 Days' },
              { key: 'all', label: 'All Time' },
            ] as const
          ).map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPeriod(p.key)}
              className={`h-8 px-4 rounded-full text-xs font-medium transition-colors ${
                period === p.key
                  ? 'bg-[#20372F] text-[#FAFAFA]'
                  : 'text-[#6E6D67] hover:text-[#172824]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExportReport}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium hover:bg-[#172824] self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" strokeWidth={1.6} />
          Export Report CSV
        </button>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Scoped Revenue', value: formatINR(data.revenue), sub: `${data.validCount} valid orders` },
          { label: 'Avg. Order Value', value: formatINR(data.aov), sub: 'Excl. cancelled/refunded' },
          { label: 'Units Sold', value: String(data.totalUnits), sub: 'Jars & Dual Combos' },
          { label: 'Combo Attach Rate', value: `${data.comboAttachRate}%`, sub: 'Orders with Dual Combo' },
          { label: 'Coupon Discounts', value: formatINR(data.discountsGiven), sub: 'Total promo spend' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-5">
            <p className="text-[11px] text-[#6E6D67]">{kpi.label}</p>
            <p className="mt-1 font-price text-2xl font-semibold text-[#172824]">{kpi.value}</p>
            <p className="text-[11px] text-[#6E6D67] mt-0.5">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Trend Chart + Payment Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue Bar Chart */}
        <div className="lg:col-span-7 bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#172824]">
                Revenue Trend
              </h2>
              <p className="text-xs text-[#6E6D67]">Daily gross revenue from active paid/COD orders</p>
            </div>
            <TrendingUp className="w-5 h-5 text-[#326D63]" strokeWidth={1.6} />
          </div>

          {data.trend.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-sm text-[#6E6D67]">
              No order activity in this timeframe.
            </div>
          ) : (
            <div className="pt-4">
              <div className="h-56 flex items-end gap-2 sm:gap-3 border-b border-[#DEDEDA] pb-2">
                {data.trend.map((pt) => {
                  const pct = Math.max(8, Math.round((pt.revenue / maxTrendRev) * 100));
                  return (
                    <div
                      key={pt.label}
                      className="flex-1 flex flex-col items-center justify-end h-full group relative"
                    >
                      <div className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity absolute -top-10 bg-[#172824] text-[#FAFAFA] text-[10px] font-price px-2 py-1 rounded whitespace-nowrap z-10 shadow-md">
                        {formatINR(pt.revenue)} · {pt.orders} ord
                      </div>
                      <div
                        style={{ height: `${pct}%` }}
                        className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-[#172824] via-[#20372F] to-[#D5AF76] transition-all duration-300 group-hover:brightness-110"
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-2 sm:gap-3 pt-2">
                {data.trend.map((pt) => (
                  <span
                    key={pt.label}
                    className="flex-1 text-center text-[10px] text-[#6E6D67] truncate"
                  >
                    {pt.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Payment Method Donut */}
        <div className="lg:col-span-5 bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-medium text-[#172824]">
            Payment Channel Mix
          </h2>
          <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle cx="70" cy="70" r="56" fill="none" stroke="#ECEAE3" strokeWidth="18" />
                {donutSegments.map(
                  (seg) =>
                    seg.total > 0 && (
                      <circle
                        key={seg.method}
                        cx="70"
                        cy="70"
                        r="56"
                        fill="none"
                        stroke={METHOD_COLORS[seg.method]}
                        strokeWidth="18"
                        strokeDasharray={seg.dasharray}
                        strokeDashoffset={seg.dashoffset}
                      />
                    )
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] uppercase tracking-[0.08em] text-[#6E6D67]">Total</span>
                <span className="font-price text-sm font-semibold text-[#172824]">
                  {formatINR(data.revenue)}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {donutSegments.map((seg) => (
                <div key={seg.method} className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 text-[#292B29]">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: METHOD_COLORS[seg.method] }}
                    />
                    {METHOD_NAMES[seg.method]} ({seg.count})
                  </span>
                  <span className="font-price font-medium text-[#172824]">
                    {seg.pct}% · {formatINR(seg.total)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SKU Performance Table */}
      <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#DEDEDA]">
          <h2 className="font-serif text-2xl font-medium text-[#172824]">SKU Performance</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F5F4F0] border-b border-[#DEDEDA] text-[#6E6D67] uppercase tracking-[0.08em] text-[10px]">
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Pack</th>
                <th className="py-3 px-4 text-right">Units</th>
                <th className="py-3 px-4 text-right">Revenue</th>
                <th className="py-3 px-4 w-44">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {data.skuRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#6E6D67]">
                    No SKU sales in this timeframe.
                  </td>
                </tr>
              ) : (
                data.skuRows.map((row) => {
                  const pct = data.revenue > 0 ? Math.round((row.revenue / data.revenue) * 100) : 0;
                  return (
                    <tr key={row.sku} className="hover:bg-[#F8F7F3]">
                      <td className="py-3 px-4 font-price font-medium text-[#172824]">{row.sku}</td>
                      <td className="py-3 px-4 text-[#292B29]">{row.name}</td>
                      <td className="py-3 px-4 text-[#6E6D67]">{row.weight}</td>
                      <td className="py-3 px-4 text-right font-price font-medium">{row.units}</td>
                      <td className="py-3 px-4 text-right font-price font-semibold text-[#172824]">
                        {formatINR(row.revenue)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full bg-[#ECEAE3] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#20372F]"
                              style={{ width: `${Math.max(4, pct)}%` }}
                            />
                          </div>
                          <span className="font-price text-[11px] w-8 text-right">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Retention, Pipeline & Reward Liability */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-medium text-[#172824]">Order Pipeline</h3>
          </div>
          <div className="space-y-2.5">
            {data.pipeline.map((step) => {
              const pct =
                scopedOrders.length > 0
                  ? Math.round((step.count / scopedOrders.length) * 100)
                  : 0;
              return (
                <div key={step.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#4F504B]">{step.label}</span>
                    <span className="font-price font-medium text-[#172824]">{step.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#ECEAE3] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        step.label.includes('Cancel') ? 'bg-[#B36666]' : 'bg-[#326D63]'
                      }`}
                      style={{ width: `${step.count > 0 ? Math.max(5, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-medium text-[#172824]">Customer Retention</h3>
            <Users className="w-4 h-4 text-[#326D63]" strokeWidth={1.6} />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-4 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA]">
              <p className="text-[11px] text-[#6E6D67]">First-Time Buyers</p>
              <p className="font-price text-2xl font-semibold text-[#172824] mt-1">
                {data.firstTimeBuyers}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA]">
              <p className="text-[11px] text-[#6E6D67]">Repeat Buyers</p>
              <p className="font-price text-2xl font-semibold text-[#326D63] mt-1">
                {data.repeatBuyers}
              </p>
            </div>
          </div>
          <p className="text-xs text-[#6E6D67] leading-relaxed">
            Newsletter Subscribers:{' '}
            <span className="font-price font-semibold text-[#172824]">
              {state.newsletterSubscribers.length}
            </span>{' '}
            · Total Reviews:{' '}
            <span className="font-price font-semibold text-[#172824]">
              {state.reviews.length}
            </span>
          </p>
        </div>

        <div className="bg-[#172824] text-[#F5F4F0] border border-[#D5AF76]/30 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-medium text-[#FAFAFA]">Reward Inventory Health</h3>
            <Gift className="w-4 h-4 text-[#D5AF76]" strokeWidth={1.6} />
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-[#F5F4F0]/78">Gym Upper Wear Left</span>
              <span className="font-price text-base font-semibold text-[#D5AF76]">{upperLeft} pcs</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-[#F5F4F0]/78">Gym Lower Wear Left</span>
              <span className="font-price text-base font-semibold text-[#D5AF76]">{lowerLeft} pcs</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#F5F4F0]/78">Total Active Rewards</span>
              <span className="font-price text-base font-semibold text-[#FAFAFA]">
                {state.rewardAllocations.filter((r) => r.status !== 'Cancelled').length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Support Inquiries & Newsletter list */}
      {(state.supportInquiries.length > 0 || state.newsletterSubscribers.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-3">
            <h3 className="font-serif text-2xl text-[#172824]">Support Inquiries</h3>
            {state.supportInquiries.length === 0 ? (
              <p className="text-xs text-[#6E6D67]">No inquiries logged yet.</p>
            ) : (
              state.supportInquiries.map((q) => (
                <div
                  key={q.id}
                  className="p-3.5 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA] flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-medium text-[#172824]">
                      {q.subject} · {q.name}
                    </p>
                    <p className="text-[#5B5C57] mt-0.5">{q.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => adminResolveInquiry(q.id)}
                    className="h-7 px-3 rounded-full border border-[#DEDEDA] bg-white text-[11px] shrink-0"
                  >
                    {q.status}
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-3">
            <h3 className="font-serif text-2xl text-[#172824]">Newsletter Subscribers</h3>
            {state.newsletterSubscribers.length === 0 ? (
              <p className="text-xs text-[#6E6D67]">No subscribers yet.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {state.newsletterSubscribers.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA] text-xs"
                  >
                    <span className="font-medium text-[#172824]">{sub.email}</span>
                    <span className="text-[#6E6D67]">{formatShortDate(sub.subscribedAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
