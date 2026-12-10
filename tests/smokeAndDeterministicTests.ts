import assert from 'node:assert/strict';
import {
  BRAND_CONFIG,
  buildUpiIntentUri,
  buildWhatsAppUrl,
  calculateB2BVendorEconomics,
  calculateB2CChannelEconomics,
  calculateBatterRequirements,
  roundCurrency,
} from '../src/config/appConfig';

function runTest(name: string, fn: () => void): void {
  try {
    fn();
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    throw err;
  }
}

console.log('=== Invisible Donut Lab — Deterministic Unit & Smoke Tests ===');

runTest('1. Currency rounding handles floating-point IEEE-754 edge cases', () => {
  assert.equal(roundCurrency(1.005), 1.01);
  assert.equal(roundCurrency(68.1599999), 68.16);
  assert.equal(roundCurrency(189 - 68.16), 120.84);
});

runTest('2. Morning B2B Medu Vada batter & OFS-01 throughput (300 pcs)', () => {
  const res = calculateBatterRequirements(300);
  assert.equal(res.pcs, 300);
  assert.equal(res.rawBatterKg, 6.0); // 300 * 20g = 6.0 kg
  assert.equal(res.dryUradDalKg, 2.91); // 6.0 / 2.065 = 2.9055 -> 2.91 kg
  assert.equal(res.ofsHours, 1.67); // 300 / 180 = 1.666 -> 1.67 hrs
  assert.equal(res.cogsInr, 723.0); // 300 * ₹2.41 = ₹723.00
});

runTest('3. B2B Vendor Margin Calculator (100 vadas/day @ ₹3.50 wholesale vs ₹5.00 stall)', () => {
  const econ = calculateB2BVendorEconomics(100, 3.5, 5.0);
  assert.equal(econ.dailyWholesaleCost, 350);
  assert.equal(econ.dailyVendorRevenue, 500);
  assert.equal(econ.dailyVendorGrossProfit, 150);
  assert.equal(econ.monthlyVendorGrossProfit, 3900); // 150 * 26 days
  assert.equal(econ.vendorMarginPct, 30);
});

runTest('4. B2C Direct Channel Economics (₹189 box, 0% cut, ₹68.16 COGS)', () => {
  const direct = calculateB2CChannelEconomics(
    BRAND_CONFIG.auditedUnitEconomics.box12DirectRetailInr,
    0,
    0,
    0,
    BRAND_CONFIG.auditedUnitEconomics.box12TotalCogsInr
  );
  assert.equal(direct.netCashRealized, 189);
  assert.equal(direct.netContribution, 120.84);
  assert.equal(direct.marginPct, 63.94);
});

runTest('5. B2C Aggregator Standard vs Discounted Channel Economics', () => {
  const standardAgg = calculateB2CChannelEconomics(189, 0, 28, 0, 68.16);
  assert.equal(standardAgg.commissionInr, 52.92);
  assert.equal(standardAgg.netCashRealized, 136.08);
  assert.equal(standardAgg.netContribution, 67.92);

  const discountedAgg = calculateB2CChannelEconomics(189, 18.9, 28, 0, 68.16);
  assert.equal(discountedAgg.netOrderValue, 170.1);
  assert.equal(discountedAgg.commissionInr, 47.63);
  assert.equal(discountedAgg.netCashRealized, 122.47);
  assert.equal(discountedAgg.netContribution, 54.31);
  assert.ok(discountedAgg.netContribution < standardAgg.netContribution);
});

runTest('6. Edge cases: zero & negative inputs clamp cleanly without NaN', () => {
  const zeroBatter = calculateBatterRequirements(-25);
  assert.equal(zeroBatter.pcs, 0);
  assert.equal(zeroBatter.cogsInr, 0);

  const clampedChannel = calculateB2CChannelEconomics(100, 500, 28, 0, 50);
  assert.equal(clampedChannel.netOrderValue, 0);
  assert.equal(clampedChannel.netCashRealized, 0);
  assert.equal(clampedChannel.netContribution, -50);
});

runTest('7. WhatsApp & Zero-Fee UPI deep-link builders', () => {
  const wa = buildWhatsAppUrl('9830012345', 'Hello 12-pc Box');
  assert.equal(wa, 'https://wa.me/919830012345?text=Hello%2012-pc%20Box');

  const unconfiguredUpi = buildUpiIntentUri('CONFIGURE_UPI_IN_ADMIN@upi', 'IDL', 189, 'Test');
  assert.equal(unconfiguredUpi, '');

  const validUpi = buildUpiIntentUri('idlkitchen@okaxis', 'Invisible Donut Lab', 189, 'IDL-1234');
  assert.ok(validUpi.startsWith('upi://pay?'));
  assert.ok(validUpi.includes('pa=idlkitchen%40okaxis'));
  assert.ok(validUpi.includes('am=189.00'));
});

console.log('=== All 7 Deterministic Unit Tests Passed ===');
