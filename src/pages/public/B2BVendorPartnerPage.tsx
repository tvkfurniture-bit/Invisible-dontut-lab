import React, { useMemo, useState } from 'react';
import { Calculator, CheckCircle2, Clock, Gift, ShieldCheck, Store, Truck } from 'lucide-react';
import { getCapturedReferralCode } from '../../App';
import {
  BRAND_CONFIG,
  calculateB2BVendorEconomics,
  formatInr,
} from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { RoutePath } from '../../types';
import { ProductBoxArtwork } from '../../components/illustrations/BrandVisuals';
import { Badge, Button, Card, InputField } from '../../components/ui/CommonUI';

export const B2BVendorPartnerPage: React.FC<{ onNavigate: (path: RoutePath) => void }> = ({
  onNavigate,
}) => {
  const { settings, setAuthSession, backendConfigured } = useAuth();
  const { showToast } = useToast();

  const [calcQty, setCalcQty] = useState<number>(100);
  const [retailPrice, setRetailPrice] = useState<number>(5.0);
  const wholesalePrice = Number(settings.b2b_default_unit_price_inr || 3.5);

  const economics = useMemo(
    () => calculateB2BVendorEconomics(calcQty, wholesalePrice, retailPrice),
    [calcQty, wholesalePrice, retailPrice]
  );

  const capturedCode = getCapturedReferralCode();
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [stallLocation, setStallLocation] = useState('');
  const [routeZone, setRouteZone] = useState('Boalia / Garia Station');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [dailyQty, setDailyQty] = useState('50');
  const [referredBy, setReferredBy] = useState(() => capturedCode);
  const [submitting, setSubmitting] = useState(false);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backendConfigured) {
      showToast('Backend URL is not configured yet. Set VITE_GAS_WEBAPP_URL to submit live applications.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const session = await api.applyVendor({
        full_name: fullName,
        business_name: businessName,
        stall_location: stallLocation,
        route_zone: routeZone,
        phone,
        email,
        password,
        daily_qty: Number(dailyQty),
        referred_by: referredBy,
      });
      setAuthSession(session);
      showToast('Vendor application submitted! Opening your B2B Portal.', 'success');
      onNavigate('/vendor/dashboard');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Application failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Hero */}
      <div className="grid items-center gap-8 rounded-3xl border border-[#FDE68A] bg-gradient-to-br from-[#FFFBEB] via-white to-[#FFF8C9] p-6 sm:p-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Badge tone="amber">☀️ Morning Shift B2B Supply • 5:30 AM – 9:30 AM</Badge>
          <h1 className="mt-3 text-3xl font-bold text-[#2D1614] sm:text-4xl">
            Skip the 3:00 AM Grinding. Serve Standardized Hot Medu Vadas.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#5C3A35]">
            Built for breakfast stalls and roadside eateries across Boalia, Mahamayatala, and Garia Station Road. Receive consistent, automated-ring mini Medu Vadas every morning between <strong>6:15 AM and 7:15 AM</strong>.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { icon: <Clock className="h-4 w-4 text-[#D97706]" />, label: '6:15–7:15 AM Drop', sub: 'Insulated thermal crates' },
              { icon: <ShieldCheck className="h-4 w-4 text-[#059669]" />, label: '50 Pcs Min / Day', sub: `Target ${formatInr(wholesalePrice)}/pc COD` },
              { icon: <Truck className="h-4 w-4 text-[#0284C7]" />, label: '8:00 PM Cutoff', sub: 'Edit tomorrow anytime prior' },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-[#EADBC6] bg-white p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#2D1614]">
                  {item.icon} {item.label}
                </div>
                <p className="mt-1 text-[11px] text-[#5C3A35]">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <ProductBoxArtwork imageKey="b2b_vada_pack" name="Morning Medu Vada Wholesale Pack" />
          <div className="mt-3 rounded-2xl border border-[#FDE68A] bg-white p-4 text-xs text-[#5C3A35]">
            <p className="font-bold text-[#2D1614]">Standardized Recipe Specs:</p>
            <ul className="mt-1.5 space-y-1">
              <li>• Pure Dhuli Urad Dal + Rice Flour crunch + Ginger, Chili, Hing &amp; Curry Leaf</li>
              <li>• Uniform 20g raw portion extruded via automated OFS-01 line</li>
              <li>• Dedicated Savory Oil Drum A (zero cross-contamination)</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Deterministic Stall Margin Calculator */}
        <div className="space-y-6 lg:col-span-5">
          <Card className="border-2 border-[#FDE68A] bg-[#FFFDF9]">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-[#D97706]" />
              <h2 className="text-lg font-bold text-[#2D1614]">Vendor Margin Calculator</h2>
            </div>
            <p className="mt-1 text-xs text-[#5C3A35]">
              Deterministic math based on {formatInr(wholesalePrice)}/pc wholesale vs. your stall plate price.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-[#2D1614]">
                  <span>Daily Standing Quantity</span>
                  <span className="num-tabular text-[#D97706]">{calcQty} pcs / day</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={300}
                  step={10}
                  value={calcQty}
                  onChange={(e) => setCalcQty(Number(e.target.value))}
                  aria-label="Daily standing quantity"
                  className="mt-2 w-full accent-[#D97706]"
                />
              </div>

              <InputField
                label="Your Retail Selling Price per Piece (INR)"
                type="number"
                step="0.5"
                min={wholesalePrice}
                value={retailPrice}
                onChange={(e) => setRetailPrice(Number(e.target.value) || 0)}
                helperText="Example: 4 vadas + chutney for ₹20 = ₹5.00/pc"
              />

              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#EADBC6] bg-white p-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase text-[#8C6660]">Daily Wholesale Cost</p>
                  <p className="num-tabular mt-1 text-lg font-extrabold text-[#2D1614]">
                    {formatInr(economics.dailyWholesaleCost)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-[#8C6660]">Daily Stall Revenue</p>
                  <p className="num-tabular mt-1 text-lg font-extrabold text-[#2D1614]">
                    {formatInr(economics.dailyVendorRevenue)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-[#8C6660]">Daily Gross Profit</p>
                  <p className="num-tabular mt-1 text-lg font-extrabold text-[#059669]">
                    {formatInr(economics.dailyVendorGrossProfit)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-[#8C6660]">26-Day Monthly Profit</p>
                  <p className="num-tabular mt-1 text-lg font-extrabold text-[#059669]">
                    {formatInr(economics.monthlyVendorGrossProfit, false)}
                  </p>
                </div>
              </div>
              <p className="text-xs font-semibold text-[#5C3A35]">
                Stall Gross Margin: <span className="num-tabular text-[#059669]">{economics.vendorMarginPct}%</span> (before chutney/plate cost, zero soaking/grinding labour).
              </p>
            </div>
          </Card>

          <Card>
            <h3 className="text-base font-bold text-[#2D1614]">Why Vendors Switch to Our Supply</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#5C3A35]">
              {[
                'Zero 3:00 AM dal soaking, wet-grinding, or mixer burnout.',
                'Consistent ring shape & crunch every single morning.',
                'Adjust next morning’s count up or down before 8:00 PM IST.',
                'Simple spot COD/UPI or weekly reconciled ledger.',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* B2B Partner Application Form */}
        <div className="lg:col-span-7">
          <Card>
            <div className="flex items-center gap-2">
              <Store className="h-5 w-5 text-[#D97706]" />
              <h2 className="text-xl font-bold text-[#2D1614]">
                Apply for Morning B2B Vendor Supply
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#5C3A35]">
              Register your stall below to unlock the B2B Vendor Portal. Our Boalia kitchen reviews applications and schedules a sample tasting batch.
            </p>

            {capturedCode && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2 text-xs font-semibold text-[#92400E]">
                <Gift className="h-4 w-4 text-[#D97706]" />
                <span>Neighbour Stall Invitation Applied: <strong>{capturedCode}</strong></span>
              </div>
            )}

            <form onSubmit={handleApply} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Owner Full Name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Subhashis Mondal"
                />
                <InputField
                  label="Stall / Shop Name"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Maa Tara Tiffin Corner"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Stall Landmark & Address"
                  required
                  value={stallLocation}
                  onChange={(e) => setStallLocation(e.target.value)}
                  placeholder="e.g. Near Garia Station Gate 2"
                />
                <InputField
                  label="Route Zone"
                  required
                  value={routeZone}
                  onChange={(e) => setRouteZone(e.target.value)}
                  placeholder="Boalia / Mahamayatala / Garia"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="10-Digit Mobile Number"
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                />
                <InputField
                  label="Email Address"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vendor@example.com"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <InputField
                  label="Est. Daily Qty (Min 50)"
                  required
                  type="number"
                  min={BRAND_CONFIG.b2bMinDailyQty}
                  step={10}
                  value={dailyQty}
                  onChange={(e) => setDailyQty(e.target.value)}
                />
                <InputField
                  label="Portal Password (Min 8)"
                  required
                  type="password"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create password"
                />
                <InputField
                  label="Referral Code (Optional)"
                  value={referredBy}
                  onChange={(e) => setReferredBy(e.target.value)}
                  placeholder="Neighbour stall code"
                />
              </div>

              <div className="rounded-xl bg-[#FFFBEB] p-3.5 text-xs text-[#92400E] border border-[#FDE68A]">
                Supply Terms: Minimum {BRAND_CONFIG.b2bMinDailyQty} pieces/day. Payment is Spot COD or UPI on morning delivery unless credit is explicitly approved by Admin.
              </div>

              <Button type="submit" variant="amber" size="lg" className="w-full" loading={submitting}>
                Submit B2B Vendor Application
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};
