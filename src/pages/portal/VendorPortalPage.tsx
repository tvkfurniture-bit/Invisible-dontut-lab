import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Copy,
  IndianRupee,
  RefreshCw,
  Share2,
  Truck,
} from 'lucide-react';
import { BRAND_CONFIG, buildUpiIntentUri, formatInr } from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { VendorDashboardData } from '../../types';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  InputField,
  SkeletonBlock,
  StatCard,
  StatusBadge,
} from '../../components/ui/CommonUI';

const DAY_FIELDS = [
  { key: 'standing_mon', label: 'Mon' },
  { key: 'standing_tue', label: 'Tue' },
  { key: 'standing_wed', label: 'Wed' },
  { key: 'standing_thu', label: 'Thu' },
  { key: 'standing_fri', label: 'Fri' },
  { key: 'standing_sat', label: 'Sat' },
  { key: 'standing_sun', label: 'Sun' },
] as const;

export const VendorPortalPage: React.FC = () => {
  const { user, settings } = useAuth();
  const { showToast } = useToast();

  const [data, setData] = useState<VendorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Standing order state
  const [standing, setStanding] = useState<Record<string, number>>({});
  const [savingStanding, setSavingStanding] = useState(false);

  // Override state
  const [overrideDate, setOverrideDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [overrideQty, setOverrideQty] = useState('50');
  const [overrideReason, setOverrideReason] = useState('');
  const [savingOverride, setSavingOverride] = useState(false);

  // UPI payment submission state
  const [payAmount, setPayAmount] = useState('');
  const [utrRef, setUtrRef] = useState('');
  const [submittingPay, setSubmittingPay] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getVendorDashboard();
      setData(res);
      setStanding({
        standing_mon: Number(res.vendor.standing_mon || 0),
        standing_tue: Number(res.vendor.standing_tue || 0),
        standing_wed: Number(res.vendor.standing_wed || 0),
        standing_thu: Number(res.vendor.standing_thu || 0),
        standing_fri: Number(res.vendor.standing_fri || 0),
        standing_sat: Number(res.vendor.standing_sat || 0),
        standing_sun: Number(res.vendor.standing_sun || 0),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load vendor dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSaveStanding = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStanding(true);
    try {
      await api.updateVendorStanding({
        standing_mon: standing.standing_mon,
        standing_tue: standing.standing_tue,
        standing_wed: standing.standing_wed,
        standing_thu: standing.standing_thu,
        standing_fri: standing.standing_fri,
        standing_sat: standing.standing_sat,
        standing_sun: standing.standing_sun,
      });
      showToast('Weekly standing schedule updated!', 'success');
      await loadDashboard();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update standing order.', 'error');
    } finally {
      setSavingStanding(false);
    }
  };

  const handleSubmitOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingOverride(true);
    try {
      await api.submitVendorOverride({
        target_date: overrideDate,
        requested_qty: Number(overrideQty),
        reason: overrideReason,
      });
      setOverrideReason('');
      showToast('Next-day quantity override recorded!', 'success');
      await loadDashboard();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Override failed.', 'error');
    } finally {
      setSavingOverride(false);
    }
  };

  const handleSubmitUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingPay(true);
    try {
      await api.submitVendorUpiPayment({
        amount_inr: Number(payAmount),
        utr_ref: utrRef,
      });
      setPayAmount('');
      setUtrRef('');
      showToast('UPI UTR submitted! Kitchen Admin will verify shortly.', 'success');
      await loadDashboard();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Payment submission failed.', 'error');
    } finally {
      setSubmittingPay(false);
    }
  };

  const copyReferral = async () => {
    if (!user?.referral_code) return;
    try {
      await navigator.clipboard.writeText(user.referral_code);
      showToast('Vendor referral code copied!', 'info');
    } catch {
      showToast(`Your referral code: ${user.referral_code}`, 'info');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <SkeletonBlock className="h-24 w-full" />
        <div className="grid gap-4 sm:grid-cols-4">
          <SkeletonBlock />
          <SkeletonBlock />
          <SkeletonBlock />
          <SkeletonBlock />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Card className="text-center space-y-3">
          <AlertTriangle className="mx-auto h-10 w-10 text-[#DC2626]" />
          <h2 className="text-lg font-bold text-[#2D1614]">Unable to Load Vendor Portal</h2>
          <p className="text-sm text-[#5C3A35]">{error}</p>
          <Button onClick={loadDashboard} leftIcon={<RefreshCw className="h-4 w-4" />}>
            Retry
          </Button>
        </Card>
      </div>
    );
  }

  const { vendor, orders, overrides, ledger, referrals, financialSummary } = data;
  const isApproved = vendor.approval_status === 'APPROVED';
  const upiIntent = buildUpiIntentUri(
    settings.upi_vpa,
    settings.business_name,
    financialSummary.balance_due_inr > 0 ? financialSummary.balance_due_inr : Number(payAmount || 175),
    `B2B-${vendor.business_name.slice(0, 16)}`
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#FDE68A] bg-[#FFFBEB] p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="amber">Morning B2B Medu Vada Partner</Badge>
            <StatusBadge status={vendor.approval_status} />
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[#2D1614] sm:text-3xl">
            {vendor.business_name}
          </h1>
          <p className="text-xs text-[#5C3A35]">
            {vendor.stall_location} • Zone: {vendor.route_zone} • Daily Cutoff:{' '}
            <strong>{settings.b2b_cutoff_hour_ist}:00 IST</strong>
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadDashboard} leftIcon={<RefreshCw className="h-4 w-4" />}>
          Refresh
        </Button>
      </div>

      {/* Pending Approval Alert */}
      {!isApproved && (
        <div className="rounded-2xl border border-[#FBBF24] bg-[#FEF3C7] p-4 text-sm text-[#92400E]">
          <strong>Account Status: {vendor.approval_status}.</strong>{' '}
          {vendor.approval_status === 'PENDING'
            ? 'Our Garia kitchen team is reviewing your stall application and will schedule a morning sample tasting before activating standing deliveries.'
            : 'Standing deliveries are currently paused. Contact Admin via support if you wish to resume.'}
        </div>
      )}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Contract Rate"
          value={`${formatInr(vendor.unit_price_inr)}/pc`}
          sublabel={`Min ${BRAND_CONFIG.b2bMinDailyQty} pcs/active day`}
          accent="amber"
          icon={<Truck className="h-5 w-5" />}
        />
        <StatCard
          label="Delivered Billed"
          value={formatInr(financialSummary.total_billed_inr)}
          sublabel={`${orders.filter((o) => o.delivery_status === 'DELIVERED').length} deliveries`}
          accent="sprinkle"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <StatCard
          label="Verified Paid"
          value={formatInr(financialSummary.total_verified_paid_inr)}
          sublabel={
            financialSummary.pending_verification_inr > 0
              ? `${formatInr(financialSummary.pending_verification_inr)} pending verify`
              : 'All cleared'
          }
          accent="mint"
          icon={<IndianRupee className="h-5 w-5" />}
        />
        <StatCard
          label="Balance Due"
          value={formatInr(financialSummary.balance_due_inr)}
          sublabel="Spot COD / UPI settlement"
          accent="berry"
          icon={<CalendarClock className="h-5 w-5" />}
        />
      </div>

      {/* Standing Orders + Next-Morning Override */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <h2 className="text-lg font-bold text-[#2D1614]">7-Day Standing Order Template</h2>
          <p className="mt-1 text-xs text-[#5C3A35]">
            Auto-locks daily at {settings.b2b_cutoff_hour_ist}:05 IST for next morning’s 6:15 AM delivery. Enter 0 for closed days or &ge; {BRAND_CONFIG.b2bMinDailyQty} pcs.
          </p>

          <form onSubmit={handleSaveStanding} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7">
              {DAY_FIELDS.map((d) => (
                <InputField
                  key={d.key}
                  label={d.label}
                  type="number"
                  min={0}
                  step={5}
                  disabled={!isApproved}
                  value={standing[d.key] ?? 0}
                  onChange={(e) =>
                    setStanding((prev) => ({ ...prev, [d.key]: Number(e.target.value) || 0 }))
                  }
                />
              ))}
            </div>
            <Button type="submit" variant="amber" loading={savingStanding} disabled={!isApproved}>
              Save Standing Schedule
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-5">
          <h2 className="text-lg font-bold text-[#2D1614]">One-Day Quantity Override</h2>
          <p className="mt-1 text-xs text-[#5C3A35]">
            Need extra vadas or pausing a single morning? Submit before {settings.b2b_cutoff_hour_ist}:00 IST prior evening.
          </p>

          <form onSubmit={handleSubmitOverride} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <InputField
                label="Target Morning Date"
                type="date"
                required
                disabled={!isApproved}
                value={overrideDate}
                onChange={(e) => setOverrideDate(e.target.value)}
              />
              <InputField
                label="Requested Qty (Pcs)"
                type="number"
                min={0}
                step={5}
                required
                disabled={!isApproved}
                value={overrideQty}
                onChange={(e) => setOverrideQty(e.target.value)}
              />
            </div>
            <InputField
              label="Reason (Optional)"
              disabled={!isApproved}
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              placeholder="e.g. Festival rush / stall closed"
            />
            <Button type="submit" variant="primary" loading={savingOverride} disabled={!isApproved} className="w-full">
              Submit Override
            </Button>
          </form>

          {overrides.length > 0 && (
            <div className="mt-4 border-t border-[#F6EFE4] pt-3">
              <p className="text-xs font-bold text-[#5C3A35]">Recent Overrides</p>
              <div className="mt-2 space-y-1.5 max-h-28 overflow-y-auto text-xs">
                {overrides.slice(0, 4).map((ov) => (
                  <div key={ov.override_id} className="flex items-center justify-between rounded-lg bg-[#FFFDF9] px-2.5 py-1.5 border border-[#F6EFE4]">
                    <span>{ov.target_date}: <strong>{ov.requested_qty} pcs</strong></span>
                    <StatusBadge status={ov.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Deliveries + UPI Ledger Submission */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <h2 className="text-lg font-bold text-[#2D1614]">Morning Delivery Schedule &amp; History</h2>
          {orders.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={<Truck className="h-6 w-6" />}
                title="No Morning Deliveries Generated Yet"
                description="Once approved, daily 8:05 PM IST automation generates your morning delivery tickets here."
              />
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EADBC6] text-[#8C6660] uppercase">
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Ordered</th>
                    <th className="py-2 pr-3">Delivered</th>
                    <th className="py-2 pr-3">Amount</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F6EFE4]">
                  {orders.slice(0, 20).map((ord) => (
                    <tr key={ord.b2b_order_id}>
                      <td className="py-2.5 pr-3 font-semibold">{ord.order_date}</td>
                      <td className="num-tabular py-2.5 pr-3">{ord.quantity_pcs} pcs</td>
                      <td className="num-tabular py-2.5 pr-3">{ord.delivered_qty || 0} pcs</td>
                      <td className="num-tabular py-2.5 pr-3 font-bold">{formatInr(ord.total_inr)}</td>
                      <td className="py-2.5"><StatusBadge status={ord.delivery_status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <div className="space-y-6 lg:col-span-5">
          <Card>
            <h2 className="text-lg font-bold text-[#2D1614]">Submit Zero-Fee UPI Payment</h2>
            <p className="mt-1 text-xs text-[#5C3A35]">
              Kitchen UPI ID:{' '}
              <code className="rounded bg-[#FFE4F0] px-2 py-0.5 font-bold text-[#BE1255]">
                {settings.upi_vpa || 'Ask Admin'}
              </code>
            </p>
            {upiIntent && (
              <a
                href={upiIntent}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#059669] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#047857]"
              >
                Pay via UPI App
              </a>
            )}
            <form onSubmit={handleSubmitUpi} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <InputField
                  label="Amount Paid (INR)"
                  type="number"
                  step="0.5"
                  min={1}
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                />
                <InputField
                  label="UPI UTR / Ref #"
                  required
                  minLength={6}
                  value={utrRef}
                  onChange={(e) => setUtrRef(e.target.value)}
                  placeholder="12-digit UTR"
                />
              </div>
              <Button type="submit" variant="mint" loading={submittingPay} className="w-full">
                Submit UTR for Verification
              </Button>
            </form>

            {ledger.length > 0 && (
              <div className="mt-4 space-y-1.5 border-t border-[#F6EFE4] pt-3 text-xs">
                <p className="font-bold text-[#5C3A35]">Recent Payment Submissions</p>
                {ledger.slice(0, 5).map((l) => (
                  <div key={l.entry_id} className="flex items-center justify-between rounded-lg bg-[#FFFDF9] px-2.5 py-1.5 border border-[#F6EFE4]">
                    <span className="num-tabular">
                      {l.entry_date} • <strong>{formatInr(l.amount_inr)}</strong> ({l.utr_ref})
                    </span>
                    <StatusBadge status={l.verification_status} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="bg-[#ECFDF5]/60 border-[#A7F3D0]">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#065F46]">Neighbour Stall Referral</h3>
              <Share2 className="h-4 w-4 text-[#059669]" />
            </div>
            <p className="mt-1 text-xs text-[#065F46]">
              Share your code with neighbouring breakfast vendors. Qualified referrals are tracked below.
            </p>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3.5 py-2 border border-[#A7F3D0]">
              <code className="font-bold text-[#2D1614]">{user?.referral_code}</code>
              <button
                type="button"
                onClick={copyReferral}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#059669] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </button>
            </div>
            <p className="mt-2 text-[11px] font-semibold text-[#065F46]">
              Referred Vendors Tracked: {referrals.length}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};
