import { PublicSettings } from '../types';

function readEnv(key: string): string {
  try {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    return env && env[key] ? String(env[key]).trim() : '';
  } catch {
    return '';
  }
}

export const GAS_WEBAPP_URL = readEnv('VITE_GAS_WEBAPP_URL');

export function isBackendConfigured(): boolean {
  return (
    Boolean(GAS_WEBAPP_URL) &&
    GAS_WEBAPP_URL.startsWith('https://script.google.com/') &&
    !GAS_WEBAPP_URL.includes('REPLACE_WITH_YOUR_DEPLOYMENT_ID')
  );
}

export const BRAND_CONFIG = {
  name: 'Invisible Donut Lab',
  shortName: 'IDL',
  location: 'Boalia, Garia, Kolkata, West Bengal',
  facilityModel: '5-Zone 2BHK Dual-Shift Micro-Kitchen',
  shift1Label: 'Morning B2B Medu Vada (5:30 AM – 9:30 AM)',
  middayQaLabel: 'Sanitation & Drum A/B Changeover (9:30 AM – 2:00 PM)',
  shift2Label: 'Afternoon/Evening B2C Mini Donuts (2:00 PM – 8:00 PM)',
  ofs01CapacityPerHour: 180,
  capitalCapInr: 40000,
  b2bMinDailyQty: 50,
  b2bDefaultCutoffHourIst: 20, // 8:00 PM IST
  auditedUnitEconomics: {
    meduVadaCogsInr: 2.41,
    meduVadaWholesaleDefaultInr: 3.5,
    meduVadaBatterGramsPerPc: 20,
    meduVadaWetBatterKgPerKgDal: 2.065,
    miniDonutUnitCogsInr: 3.93,
    box12PackagingInr: 21.0,
    box12TotalCogsInr: 68.16,
    box12DirectRetailInr: 189.0,
    aggregatorDefaultCommissionPct: 28,
    localDeliveryFeeInr: 35,
    freeDeliveryThresholdInr: 350,
  },
} as const;

export const DEFAULT_PUBLIC_SETTINGS: PublicSettings = {
  business_name: BRAND_CONFIG.name,
  facility_address: BRAND_CONFIG.location,
  upi_vpa: '',
  whatsapp_number: readEnv('VITE_BUSINESS_WHATSAPP') || '919875450661',
  zomato_url: readEnv('VITE_ZOMATO_URL'),
  swiggy_url: readEnv('VITE_SWIGGY_URL'),
  gbp_url: readEnv('VITE_GBP_URL'),
  local_delivery_fee_inr: BRAND_CONFIG.auditedUnitEconomics.localDeliveryFeeInr,
  free_delivery_threshold_inr: BRAND_CONFIG.auditedUnitEconomics.freeDeliveryThresholdInr,
  viral_offer_text: 'Pool ₹350+ with friends for FREE Garia delivery & share your invite link!',
  b2b_cutoff_hour_ist: BRAND_CONFIG.b2bDefaultCutoffHourIst,
  b2b_default_unit_price_inr: BRAND_CONFIG.auditedUnitEconomics.meduVadaWholesaleDefaultInr,
};

export const CONFIGURABLE_SOCIAL_LINKS = [
  { key: 'instagram', label: 'Instagram', url: 'https://instagram.com/' },
  { key: 'facebook', label: 'Facebook', url: 'https://facebook.com/' },
  { key: 'whatsapp', label: 'WhatsApp', url: '' },
  { key: 'gbp', label: 'Google Business Profile', url: '' },
];

export const PRELAUNCH_STAGE_LABELS: Array<{ key: string; title: string; detail: string }> = [
  { key: 'stage0_b2b_pitch_3_vendors', title: 'Phase 0: B2B Pitch Gate (₹220)', detail: 'Secure ≥3 stalls (≥150 vadas/day @ ₹3.50 COD) before buying OFS-01.' },
  { key: 'stage1_2bhk_5zone_clean', title: 'Phase 1: 2BHK Deep Clean & 5 Zones', detail: 'Degrease & isolate Room 1 Prep, Kitchen Fry, Room 2 Pack, Hall Dispatch, Washroom.' },
  { key: 'stage2_16a_socket_exhaust', title: 'Phase 2: 16A Socket & 12" Exhaust', detail: 'Verify dedicated 16A circuit (2,000W OFS-01) and window oil-vapor exhaust fan.' },
  { key: 'stage3_wholesale_procurement', title: 'Phase 3: Procurement Under ₹40,000', detail: 'OFS-01, SS utensils, Dual Oil Drums A & B, Posta dal & Sealdah boxes.' },
  { key: 'stage4_fssai_basic_reg', title: 'Phase 4: FSSAI Basic & Safety Kit', detail: 'FoSCoS Basic Registration (₹100/yr) + 2kg ABC fire extinguisher mounted.' },
  { key: 'stage5_ofs01_boil_test', title: 'Phase 5: OFS-01 Leveling & Boil Test', detail: 'Bubble-level oil vat and run 15-min water+vinegar degrease cycle.' },
  { key: 'stage6_batter_90min_changeover', title: 'Phase 6: Batter & 90-Min Changeover', detail: 'Calibrate 175°C Vada, 90-min Drum A→B zero-odor washdown, 180°C Donut.' },
  { key: 'stage7_shift1_b2b_pilot', title: 'Phase 7: Shift 1 B2B Pilot Drop', detail: '06:15 AM thermal carrier delivery & spot COD/UPI collection.' },
  { key: 'stage8_shift2_gbp_launch', title: 'Phase 8: Shift 2 GBP & Direct Launch', detail: 'Publish Garia GBP & WhatsApp 0%-commission celebration box ordering.' },
];

/**
 * Returns YYYY-MM-DD strictly in Asia/Kolkata (IST) timezone.
 */
export function getIstDateString(offsetDays = 0): string {
  const now = new Date();
  const shifted = new Date(now.getTime() + offsetDays * 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(shifted);
}

export function roundCurrency(value: number): number {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function formatInr(amount: number, showDecimals = true): string {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(num);
}

/**
 * Deterministic B2B Morning Batter & Machine Throughput Calculator
 */
export function calculateBatterRequirements(totalVadas: number) {
  const pcs = Math.max(0, Math.floor(Number(totalVadas) || 0));
  const rawBatterKg = roundCurrency(
    (pcs * BRAND_CONFIG.auditedUnitEconomics.meduVadaBatterGramsPerPc) / 1000
  );
  const dryUradDalKg = roundCurrency(
    rawBatterKg / BRAND_CONFIG.auditedUnitEconomics.meduVadaWetBatterKgPerKgDal
  );
  const ofsHours = roundCurrency(pcs / BRAND_CONFIG.ofs01CapacityPerHour);
  const cogsInr = roundCurrency(pcs * BRAND_CONFIG.auditedUnitEconomics.meduVadaCogsInr);
  return { pcs, rawBatterKg, dryUradDalKg, ofsHours, cogsInr };
}

/**
 * Deterministic B2B Vendor Margin & Time-Savings Calculator
 */
export function calculateB2BVendorEconomics(
  dailyQty: number,
  wholesalePriceInr = 3.5,
  vendorRetailPricePerPcInr = 5.0
) {
  const qty = Math.max(0, Math.floor(Number(dailyQty) || 0));
  const dailyWholesaleCost = roundCurrency(qty * wholesalePriceInr);
  const dailyVendorRevenue = roundCurrency(qty * vendorRetailPricePerPcInr);
  const dailyVendorGrossProfit = roundCurrency(dailyVendorRevenue - dailyWholesaleCost);
  const monthlyVendorGrossProfit = roundCurrency(dailyVendorGrossProfit * 26);
  const vendorMarginPct =
    dailyVendorRevenue > 0 ? roundCurrency((dailyVendorGrossProfit / dailyVendorRevenue) * 100) : 0;

  return {
    qty,
    dailyWholesaleCost,
    dailyVendorRevenue,
    dailyVendorGrossProfit,
    monthlyVendorGrossProfit,
    vendorMarginPct,
  };
}

/**
 * Deterministic B2C Channel Margin Calculator (Direct vs Zomato/Swiggy)
 */
export function calculateB2CChannelEconomics(
  grossPriceInr: number,
  discountInr: number,
  commissionPct: number,
  gstInr: number,
  cogsInr: number
) {
  const gross = Math.max(0, Number(grossPriceInr) || 0);
  const discount = Math.max(0, Math.min(gross, Number(discountInr) || 0));
  const netOrderValue = roundCurrency(gross - discount);
  const commissionInr = roundCurrency((netOrderValue * Math.max(0, Number(commissionPct) || 0)) / 100);
  const gst = Math.max(0, Number(gstInr) || 0);
  const netCashRealized = roundCurrency(Math.max(0, netOrderValue - commissionInr - gst));
  const netContribution = roundCurrency(netCashRealized - Math.max(0, Number(cogsInr) || 0));
  const marginPct = gross > 0 ? roundCurrency((netContribution / gross) * 100) : 0;

  return {
    gross,
    discount,
    netOrderValue,
    commissionInr,
    gst,
    netCashRealized,
    netContribution,
    marginPct,
  };
}

/**
 * Deterministic Hyperlocal Delivery Fee Calculator (Group-Buy Free Delivery Upsell)
 */
export function calculateDirectDeliveryFee(
  subtotalInr: number,
  fulfillmentType: 'PICKUP_GARIA' | 'LOCAL_DELIVERY',
  configuredFeeInr = 35,
  freeThresholdInr = 350
) {
  const subtotal = Math.max(0, Number(subtotalInr) || 0);
  if (fulfillmentType === 'PICKUP_GARIA') {
    return {
      deliveryFeeInr: 0,
      freeThresholdDeficit: 0,
      isFreeDelivery: true,
      freeThresholdInr,
    };
  }

  const isFreeDelivery = subtotal >= freeThresholdInr;
  const deliveryFeeInr = isFreeDelivery ? 0 : Math.max(0, Number(configuredFeeInr) || 0);
  const freeThresholdDeficit = isFreeDelivery ? 0 : roundCurrency(freeThresholdInr - subtotal);

  return {
    deliveryFeeInr,
    freeThresholdDeficit,
    isFreeDelivery,
    freeThresholdInr,
  };
}

export function buildWhatsAppUrl(phoneWithCode: string, message: string): string {
  const digits = String(phoneWithCode || '').replace(/\D/g, '');
  const cleanPhone = digits.length === 10 ? '91' + digits : digits;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildViralInviteUrl(
  referralCode: string,
  targetPath = '/menu',
  customBase?: string
): string {
  const base =
    customBase ||
    (typeof window !== 'undefined'
      ? window.location.origin + window.location.pathname
      : '');
  return `${base}#${targetPath}?ref=${encodeURIComponent(referralCode)}`;
}

export function buildUpiIntentUri(
  vpa: string,
  payeeName: string,
  amountInr: number,
  note: string
): string {
  if (!vpa || vpa.includes('CONFIGURE_UPI')) return '';
  const params = new URLSearchParams({
    pa: vpa,
    pn: payeeName,
    am: roundCurrency(amountInr).toFixed(2),
    cu: 'INR',
    tn: note.slice(0, 50),
  });
  return `upi://pay?${params.toString()}`;
}
