import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  RefreshCw,
  Search,
  Wallet,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Order, PaymentMethod, PaymentStatus } from '../../types/store';
import { formatDateTime, formatINR } from '../../utils/format';

const METHOD_LABELS: Record<PaymentMethod, string> = {
  upi: 'UPI',
  card: 'Card',
  netbanking: 'Net Banking',
  cod: 'Cash on Delivery',
};

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows
    .map((row) =>
      row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
    )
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

export const AdminPaymentsPanel: React.FC = () => {
  const { state, adminUpdatePaymentStatus, adminUpdateSettings, pushToast } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All');
  const [methodFilter, setMethodFilter] = useState<'All' | PaymentMethod>('All');

  const feeRate = (state.settings.gatewayFeePercent ?? 2) / 100;
  const gstRate = (state.settings.gstPercent ?? 18) / 100;

  const getOrderFee = (o: Order) => {
    if (o.paymentMethod === 'cod' || o.paymentStatus !== 'Paid') return 0;
    return o.gatewayFee ?? Math.round(o.total * feeRate);
  };

  const getOrderRef = (o: Order) =>
    o.paymentReference ||
    `PAY-${o.orderNumber.replace(/[^A-Z0-9]/gi, '')}-${o.paymentMethod.toUpperCase()}`;

  const summary = useMemo(() => {
    const orders = state.orders;
    const paidOrders = orders.filter((o) => o.paymentStatus === 'Paid');
    const pendingCod = orders.filter((o) => o.paymentStatus === 'Pending COD');
    const failedOrders = orders.filter((o) => o.paymentStatus === 'Failed');
    const refundedOrders = orders.filter((o) => o.paymentStatus === 'Refunded');

    const grossPaid = paidOrders.reduce((s, o) => s + o.total, 0);
    const totalFees = paidOrders.reduce((s, o) => s + getOrderFee(o), 0);
    const netSettled = grossPaid - totalFees;
    const pendingAmount = pendingCod.reduce((s, o) => s + o.total, 0);
    const refundedAmount = refundedOrders.reduce((s, o) => s + o.total, 0);
    const estGst = Math.round(grossPaid - grossPaid / (1 + gstRate));
    const successRate =
      orders.length > 0
        ? Math.round((paidOrders.length / Math.max(1, orders.length - pendingCod.length)) * 100)
        : 0;

    return {
      grossPaid,
      totalFees,
      netSettled,
      pendingAmount,
      pendingCount: pendingCod.length,
      refundedAmount,
      refundedCount: refundedOrders.length,
      failedCount: failedOrders.length,
      estGst,
      successRate: Math.min(100, successRate),
    };
  }, [state.orders, feeRate, gstRate]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (statusFilter !== 'All' && o.paymentStatus !== statusFilter) return false;
      if (methodFilter !== 'All' && o.paymentMethod !== methodFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        getOrderRef(o).toLowerCase().includes(q)
      );
    });
  }, [state.orders, search, statusFilter, methodFilter]);

  const handleExport = () => {
    const header = [
      'Payment Ref',
      'Order Number',
      'Customer',
      'Email',
      'Method',
      'Gross (INR)',
      'Est Fee (INR)',
      'Net Payout (INR)',
      'Payment Status',
      'Order Status',
      'Date',
    ];
    const rows = filtered.map((o) => {
      const fee = getOrderFee(o);
      const net = o.paymentStatus === 'Paid' ? o.total - fee : 0;
      return [
        getOrderRef(o),
        o.orderNumber,
        o.customerName,
        o.customerEmail,
        METHOD_LABELS[o.paymentMethod],
        String(o.total),
        String(fee),
        String(net),
        o.paymentStatus,
        o.orderStatus,
        formatDateTime(o.createdAt),
      ];
    });
    downloadCsv('gnizzy-payments-ledger.csv', [header, ...rows]);
    pushToast(`Exported ${filtered.length} payment record(s) to CSV.`, 'success');
  };

  const badgeTone = (status: PaymentStatus) => {
    if (status === 'Paid') return 'bg-[#E6F2EE] text-[#1E5648] border-[#BBD9CE]';
    if (status === 'Pending COD') return 'bg-[#F8F1E2] text-[#8E6F3F] border-[#E7D3AD]';
    if (status === 'Refunded') return 'bg-[#ECEAE3] text-[#4F504B] border-[#DEDEDA]';
    return 'bg-[#FDECEC] text-[#8C3636] border-[#F2C3C3]';
  };

  return (
    <div className="space-y-6">
      {/* Executive Settlement KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { label: 'Gross Paid Volume', value: formatINR(summary.grossPaid), icon: CreditCard, tone: 'text-[#172824]' },
          { label: 'Net Settled Payout', value: formatINR(summary.netSettled), icon: Wallet, tone: 'text-[#1E5648]' },
          { label: 'Est. Gateway Fees', value: formatINR(summary.totalFees), icon: RefreshCw, tone: 'text-[#6E6D67]' },
          { label: 'Pending COD', value: `${formatINR(summary.pendingAmount)}`, sub: `${summary.pendingCount} order(s)`, icon: Clock, tone: 'text-[#8E6F3F]' },
          { label: 'Refunded Total', value: formatINR(summary.refundedAmount), sub: `${summary.refundedCount} order(s)`, icon: AlertCircle, tone: 'text-[#8C3636]' },
          { label: 'Success Rate', value: `${summary.successRate}%`, sub: `Incl. est. GST ${formatINR(summary.estGst)}`, icon: CheckCircle2, tone: 'text-[#326D63]' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-4 space-y-1">
              <div className="flex items-center justify-between text-[#6E6D67]">
                <span className="text-[11px] font-medium">{kpi.label}</span>
                <Icon className="w-3.5 h-3.5 opacity-70" strokeWidth={1.6} />
              </div>
              <p className={`font-price text-xl sm:text-2xl font-semibold ${kpi.tone}`}>
                {kpi.value}
              </p>
              {kpi.sub && <p className="text-[11px] text-[#6E6D67]">{kpi.sub}</p>}
            </div>
          );
        })}
      </div>

      {/* Gateway Controls */}
      <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#172824]">
              Payment Methods &amp; Fee Rules
            </h2>
            <p className="text-xs text-[#6E6D67]">
              Configure simulated checkout channels, estimated gateway fee %, and GST reporting rate.
            </p>
          </div>
          <span className="text-[11px] px-3 py-1 rounded-full bg-[#ECEAE3] text-[#4F504B]">
            Demo settlement engine · No real charges
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(
            [
              { key: 'upiEnabled', label: 'UPI (GPay / PhonePe)' },
              { key: 'cardEnabled', label: 'Credit / Debit Card' },
              { key: 'netbankingEnabled', label: 'Net Banking' },
              { key: 'codEnabled', label: 'Cash on Delivery' },
            ] as const
          ).map((item) => {
            const checked = Boolean(state.settings[item.key] ?? true);
            return (
              <label
                key={item.key}
                className={`flex items-center justify-between gap-2 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                  checked
                    ? 'bg-[#F0F6F3] border-[#326D63]/40'
                    : 'bg-[#F5F4F0] border-[#DEDEDA]'
                }`}
              >
                <span className="text-xs font-medium text-[#172824]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    adminUpdateSettings({ [item.key]: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#20372F]"
                />
              </label>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 max-w-md gap-4 pt-1">
          <div>
            <label className="text-xs text-[#6E6D67]">Gateway Fee Estimate (%)</label>
            <input
              type="number"
              min={0}
              max={10}
              step={0.1}
              value={state.settings.gatewayFeePercent ?? 2}
              onChange={(e) =>
                adminUpdateSettings({
                  gatewayFeePercent: Math.max(0, Math.min(10, Number(e.target.value))),
                })
              }
              className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] font-price text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-[#6E6D67]">GST Rate for Reporting (%)</label>
            <input
              type="number"
              min={0}
              max={28}
              step={1}
              value={state.settings.gstPercent ?? 18}
              onChange={(e) =>
                adminUpdateSettings({
                  gstPercent: Math.max(0, Math.min(28, Number(e.target.value))),
                })
              }
              className="w-full h-10 mt-1 px-3 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] font-price text-sm"
            />
          </div>
        </div>
      </div>

      {/* Transactions Ledger */}
      <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#DEDEDA] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Paid', 'Pending COD', 'Failed', 'Refunded'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`h-8 px-3.5 rounded-full text-xs border transition-colors ${
                  statusFilter === s
                    ? 'bg-[#20372F] text-[#FAFAFA] border-[#20372F]'
                    : 'bg-[#F5F4F0] text-[#4F504B] border-[#DEDEDA] hover:border-[#20372F]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6E6D67] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.6} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order, ref, customer..."
                className="h-9 pl-8 pr-3 rounded-full border border-[#DEDEDA] bg-[#F5F4F0] text-xs w-56 focus:outline-none focus:border-[#20372F]"
              />
            </div>

            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value as 'All' | PaymentMethod)}
              className="h-9 px-3 rounded-full border border-[#DEDEDA] bg-[#F5F4F0] text-xs"
            >
              <option value="All">All Methods</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
              <option value="netbanking">Net Banking</option>
              <option value="cod">COD</option>
            </select>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium hover:bg-[#172824]"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.6} />
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F4F0] border-b border-[#DEDEDA] text-[#6E6D67] uppercase tracking-[0.08em] text-[10px]">
                <th className="py-3 px-4">Reference / Order</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4 text-right">Gross</th>
                <th className="py-3 px-4 text-right">Est. Fee</th>
                <th className="py-3 px-4 text-right">Net Payout</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[#6E6D67]">
                    No payment records match the selected filters.
                  </td>
                </tr>
              ) : (
                filtered.map((o) => {
                  const fee = getOrderFee(o);
                  const net = o.paymentStatus === 'Paid' ? o.total - fee : 0;
                  return (
                    <tr key={o.id} className="hover:bg-[#F8F7F3] transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-price font-medium text-[#172824]">{getOrderRef(o)}</p>
                        <p className="text-[11px] text-[#6E6D67]">{o.orderNumber} · {o.orderStatus}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#172824]">{o.customerName}</p>
                        <p className="text-[11px] text-[#6E6D67]">{o.customerEmail}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-[#ECEAE3] text-[#292B29] font-medium whitespace-nowrap">
                          {METHOD_LABELS[o.paymentMethod]}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-price font-semibold text-[#172824]">
                        {formatINR(o.total)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-price text-[#6E6D67]">
                        {fee > 0 ? `-${formatINR(fee)}` : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-price font-semibold text-[#1E5648]">
                        {net > 0 ? formatINR(net) : '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full border text-[11px] font-medium whitespace-nowrap ${badgeTone(o.paymentStatus)}`}>
                          {o.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#6E6D67] whitespace-nowrap">
                        {formatDateTime(o.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {o.paymentStatus !== 'Paid' && (
                            <button
                              type="button"
                              onClick={() => adminUpdatePaymentStatus(o.id, 'Paid')}
                              className="h-7 px-2.5 rounded-full bg-[#20372F] text-[#FAFAFA] text-[11px] hover:bg-[#172824]"
                            >
                              Mark Paid
                            </button>
                          )}
                          {o.paymentStatus === 'Paid' && (
                            <button
                              type="button"
                              onClick={() => adminUpdatePaymentStatus(o.id, 'Refunded')}
                              className="h-7 px-2.5 rounded-full border border-[#8C3636]/50 text-[#8C3636] text-[11px] hover:bg-[#FDECEC]"
                            >
                              Refund
                            </button>
                          )}
                          {o.paymentStatus === 'Pending COD' && (
                            <button
                              type="button"
                              onClick={() => adminUpdatePaymentStatus(o.id, 'Failed')}
                              className="h-7 px-2.5 rounded-full border border-[#DEDEDA] text-[#6E6D67] text-[11px] hover:border-[#8C3636]"
                            >
                              Fail
                            </button>
                          )}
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
    </div>
  );
};
