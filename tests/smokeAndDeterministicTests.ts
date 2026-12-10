import {
  BRAND_CONFIG,
  buildUpiIntentUri,
  buildWhatsAppUrl,
  calculateB2BVendorEconomics,
  calculateB2CChannelEconomics,
  calculateBatterRequirements,
  roundCurrency,
} from '../src/config/appConfig';

function assertEqual<T>(actual: T, expected: T, label?: string): void {
  if (!Object.is(actual, expected)) {
    throw new Error(
      `${label ? label + ': ' : ''}Expected ${String(expected)} but received ${String(actual)}`
    );
  }
}

function assertOk(condition: boolean, label: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${label}`);
  }
}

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
  assertEqual(roundCurrency(1.005), 1.01, '1.005 rounding');
  assertEqual(roundCurrency(68.1599999), 68.16, '68.16 rounding');
  assertEqual(roundCurrency(189 - 68.16), 120.84, '189 - 68.16');
});

runTest('2. Morning B2B Medu Vada batter & OFS-01 throughput (300 pcs)', () => {
  const res = calculateBatterRequirements(300);
  assertEqual(res.pcs, 300);
  assertEqual(res.rawBatterKg, 6.0);
  assertEqual(res.dryUradDalKg, 2.91);
  assertEqual(res.ofsHours, 1.67);
  assertEqual(res.cogsInr, 723.0);
});

runTest('3. B2B Vendor Margin Calculator (100 vadas/day @ ₹3.50 wholesale vs ₹5.00 stall)', () => {
  const econ = calculateB2BVendorEconomics(100, 3.5, 5.0);
  assertEqual(econ.dailyWholesaleCost, 350);
  assertEqual(econ.dailyVendorRevenue, 500);
  assertEqual(econ.dailyVendorGrossProfit, 150);
  assertEqual(econ.monthlyVendorGrossProfit, 3900);
  assertEqual(econ.vendorMarginPct, 30);
});

runTest('4. B2C Direct Channel Economics (₹189 box, 0% cut, ₹68.16 COGS)', () => {
  const direct = calculateB2CChannelEconomics(
    BRAND_CONFIG.auditedUnitEconomics.box12DirectRetailInr,
    0,
    0,
    0,
    BRAND_CONFIG.auditedUnitEconomics.box12TotalCogsInr
  );
  assertEqual(direct.netCashRealized, 189);
  assertEqual(direct.netContribution, 120.84);
  assertEqual(direct.marginPct, 63.94);
});

runTest('5. B2C Aggregator Standard vs Discounted Channel Economics', () => {
  const standardAgg = calculateB2CChannelEconomics(189, 0, 28, 0, 68.16);
  assertEqual(standardAgg.commissionInr, 52.92);
  assertEqual(standardAgg.netCashRealized, 136.08);
  assertEqual(standardAgg.netContribution, 67.92);

  const discountedAgg = calculateB2CChannelEconomics(189, 18.9, 28, 0, 68.16);
  assertEqual(discountedAgg.netOrderValue, 170.1);
  assertEqual(discountedAgg.commissionInr, 47.63);
  assertEqual(discountedAgg.netCashRealized, 122.47);
  assertEqual(discountedAgg.netContribution, 54.31);
  assertOk(
    discountedAgg.netContribution < standardAgg.netContribution,
    'discounted aggregator margin < standard aggregator margin'
  );
});

runTest('6. Edge cases: zero & negative inputs clamp cleanly without NaN', () => {
  const zeroBatter = calculateBatterRequirements(-25);
  assertEqual(zeroBatter.pcs, 0);
  assertEqual(zeroBatter.cogsInr, 0);

  const clampedChannel = calculateB2CChannelEconomics(100, 500, 28, 0, 50);
  assertEqual(clampedChannel.netOrderValue, 0);
  assertEqual(clampedChannel.netCashRealized, 0);
  assertEqual(clampedChannel.netContribution, -50);
});

runTest('7. WhatsApp & Zero-Fee UPI deep-link builders', () => {
  const wa = buildWhatsAppUrl('9830012345', 'Hello 12-pc Box');
  assertEqual(wa, 'https://wa.me/919830012345?text=Hello%2012-pc%20Box');

  const unconfiguredUpi = buildUpiIntentUri('CONFIGURE_UPI_IN_ADMIN@upi', 'IDL', 189, 'Test');
  assertEqual(unconfiguredUpi, '');

  const validUpi = buildUpiIntentUri('idlkitchen@okaxis', 'Invisible Donut Lab', 189, 'IDL-1234');
  assertOk(validUpi.startsWith('upi://pay?'), 'valid UPI scheme');
  assertOk(validUpi.includes('pa=idlkitchen%40okaxis'), 'valid VPA encoding');
  assertOk(validUpi.includes('am=189.00'), 'valid fixed 2-decimal INR amount');
});

console.log('=== All 7 Deterministic Unit Tests Passed ===');
