import React from 'react';
import { formatInr, roundCurrency } from '../../config/appConfig';
import { B2COrder, ProductionBatch } from '../../types';

/* ============================================================================
 * 1. DUAL-SHIFT REVENUE SPLIT BAR
 * ============================================================================ */
export const ShiftRevenueSplitChart: React.FC<{
  morningRevenueInr: number;
  eveningNetRevenueInr: number;
}> = ({ morningRevenueInr, eveningNetRevenueInr }) => {
  const total = morningRevenueInr + eveningNetRevenueInr;
  const morningPct = total > 0 ? roundCurrency((morningRevenueInr / total) * 100) : 0;
  const eveningPct = total > 0 ? roundCurrency(100 - morningPct) : 0;

  return (
    <div className="rounded-2xl border border-[#EADBC6] bg-white p-5 shadow-box">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-[#2D1614]">Dual-Shift Revenue Contribution</h4>
          <p className="text-xs text-[#8C6660]">Morning B2B Delivered vs. Evening B2C Net Payout</p>
        </div>
        <span className="num-tabular text-sm font-extrabold text-[#2D1614]">
          Total: {formatInr(total)}
        </span>
      </div>

      {total === 0 ? (
        <p className="mt-6 rounded-xl bg-[#FFFDF9] p-4 text-center text-xs text-[#8C6660]">
          No delivered B2B or B2C revenue recorded yet. Revenue split will appear automatically as orders settle.
        </p>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="flex h-5 w-full overflow-hidden rounded-full bg-[#F6EFE4]">
            <div
              style={{ width: `${morningPct}%` }}
              className="bg-[#F59E0B] transition-all"
              title={`Morning B2B: ${morningPct}%`}
            />
            <div
              style={{ width: `${eveningPct}%` }}
              className="bg-[#FF2E7E] transition-all"
              title={`Evening B2C: ${eveningPct}%`}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[#FFFBEB] px-3.5 py-2.5 border border-[#FDE68A]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#92400E]">☀️ Shift 1: B2B Vada</span>
                <span className="num-tabular font-bold text-[#92400E]">{morningPct}%</span>
              </div>
              <p className="num-tabular mt-1 text-base font-extrabold text-[#2D1614]">
                {formatInr(morningRevenueInr)}
              </p>
            </div>
            <div className="rounded-xl bg-[#FFE4F0]/60 px-3.5 py-2.5 border border-[#FFC9E1]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#BE1255]">🍩 Shift 2: B2C Donuts</span>
                <span className="num-tabular font-bold text-[#BE1255]">{eveningPct}%</span>
              </div>
              <p className="num-tabular mt-1 text-base font-extrabold text-[#2D1614]">
                {formatInr(eveningNetRevenueInr)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. B2C CHANNEL BREAKDOWN (DIRECT VS ZOMATO VS SWIGGY)
 * ============================================================================ */
export const B2CChannelSplitChart: React.FC<{ orders: B2COrder[] }> = ({ orders }) => {
  const active = orders.filter((o) => o.order_status !== 'CANCELLED');
  const channels = (['DIRECT_WEB', 'ZOMATO', 'SWIGGY'] as const).map((ch) => {
    const subset = active.filter((o) => o.source_channel === ch);
    const gross = subset.reduce((s, o) => s + Number(o.gross_amount_inr || 0), 0);
    const net = subset.reduce((s, o) => s + Number(o.net_payout_inr || 0), 0);
    return { channel: ch, count: subset.length, gross, net };
  });

  const maxNet = Math.max(1, ...channels.map((c) => c.net));
  const colorMap: Record<string, string> = {
    DIRECT_WEB: '#059669',
    ZOMATO: '#FF2E7E',
    SWIGGY: '#F97316',
  };

  return (
    <div className="rounded-2xl border border-[#EADBC6] bg-white p-5 shadow-box">
      <h4 className="text-sm font-bold text-[#2D1614]">B2C Channel Net Realization</h4>
      <p className="text-xs text-[#8C6660]">
        Direct Orders (0% cut) vs. Aggregators (after commission &amp; GST)
      </p>

      {active.length === 0 ? (
        <p className="mt-6 rounded-xl bg-[#FFFDF9] p-4 text-center text-xs text-[#8C6660]">
          No B2C orders logged yet. Direct web pre-orders and Zomato/Swiggy batches will compare here.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {channels.map((c) => {
            const widthPct = Math.round((c.net / maxNet) * 100);
            return (
              <div key={c.channel}>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#2D1614]">
                    {c.channel.replace('_', ' ')} ({c.count} orders)
                  </span>
                  <span className="num-tabular text-[#5C3A35]">
                    Net {formatInr(c.net)} / Gross {formatInr(c.gross)}
                  </span>
                </div>
                <div className="mt-1 h-3 w-full overflow-hidden rounded-full bg-[#F6EFE4]">
                  <div
                    style={{ width: `${widthPct}%`, backgroundColor: colorMap[c.channel] }}
                    className="h-full rounded-full transition-all"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. PRODUCTION BATCH YIELD VS WASTAGE (PURE SVG BAR CHART)
 * ============================================================================ */
export const ProductionYieldChart: React.FC<{ batches: ProductionBatch[] }> = ({ batches }) => {
  const recent = batches
    .filter((b) => b.shift !== 'MIDDAY_QA')
    .slice(0, 8)
    .reverse();

  if (recent.length === 0) {
    return (
      <div className="rounded-2xl border border-[#EADBC6] bg-white p-5 shadow-box">
        <h4 className="text-sm font-bold text-[#2D1614]">Production Output &amp; Wastage</h4>
        <p className="mt-6 rounded-xl bg-[#FFFDF9] p-4 text-center text-xs text-[#8C6660]">
          Log your Morning B2B or Evening B2C production batches to visualize yield vs. the 5% wastage ceiling.
        </p>
      </div>
    );
  }

  const maxUnits = Math.max(10, ...recent.map((b) => Number(b.actual_units || 0) + Number(b.wastage_units || 0)));

  return (
    <div className="rounded-2xl border border-[#EADBC6] bg-white p-5 shadow-box">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-[#2D1614]">Recent Batch Output vs. Wastage</h4>
          <p className="text-xs text-[#8C6660]">Last {recent.length} frying runs (target wastage &le; 5%)</p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <span className="flex items-center gap-1 text-[#059669]">
            <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#34D399]" /> Good Pcs
          </span>
          <span className="flex items-center gap-1 text-[#DC2626]">
            <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#F87171]" /> Waste
          </span>
        </div>
      </div>

      <svg viewBox="0 0 400 160" className="mt-4 w-full h-40" role="img" aria-label="Production output and wastage chart">
        {recent.map((b, idx) => {
          const slotW = 400 / recent.length;
          const barW = Math.min(28, slotW * 0.55);
          const x = idx * slotW + (slotW - barW) / 2;
          const goodH = (Number(b.actual_units || 0) / maxUnits) * 115;
          const wasteH = (Number(b.wastage_units || 0) / maxUnits) * 115;
          const yGood = 132 - goodH;
          const yWaste = yGood - wasteH;

          return (
            <g key={b.batch_id}>
              <rect x={x} y={yGood} width={barW} height={goodH} rx="4" fill="#34D399" />
              {wasteH > 0 && <rect x={x} y={yWaste} width={barW} height={wasteH} rx="3" fill="#F87171" />}
              <text x={x + barW / 2} y="150" textAnchor="middle" fontSize="9" fill="#5C3A35">
                {String(b.batch_date).slice(5)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ============================================================================
 * 4. STRICT ₹40,000 CAPITAL CAP GAUGE
 * ============================================================================ */
export const CapitalCapGauge: React.FC<{
  spentInr: number;
  capInr: number;
}> = ({ spentInr, capInr }) => {
  const cap = Math.max(1, capInr);
  const pct = Math.min(100, roundCurrency((spentInr / cap) * 100));
  const remaining = roundCurrency(cap - spentInr);
  const overCap = remaining < 0;

  return (
    <div className="rounded-2xl border border-[#EADBC6] bg-white p-5 shadow-box">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-[#2D1614]">Initial Capital Ceiling Monitor</h4>
          <p className="text-xs text-[#8C6660]">Audited verified expenses vs. {formatInr(cap, false)} cap</p>
        </div>
        <span
          className={`num-tabular rounded-full px-2.5 py-0.5 text-xs font-bold ${
            overCap
              ? 'bg-[#FEF2F2] text-[#DC2626]'
              : pct > 85
              ? 'bg-[#FEF3C7] text-[#B45309]'
              : 'bg-[#ECFDF5] text-[#059669]'
          }`}
        >
          {pct}% Used
        </span>
      </div>
      <div className="mt-4 h-4 w-full overflow-hidden rounded-full bg-[#F6EFE4]">
        <div
          style={{ width: `${pct}%` }}
          className={`h-full transition-all ${
            overCap ? 'bg-[#DC2626]' : pct > 85 ? 'bg-[#F59E0B]' : 'bg-[#059669]'
          }`}
        />
      </div>
      <div className="mt-3 flex justify-between text-xs font-semibold text-[#5C3A35]">
        <span className="num-tabular">Verified Outlay: {formatInr(spentInr)}</span>
        <span className={`num-tabular ${overCap ? 'text-[#DC2626]' : 'text-[#059669]'}`}>
          {overCap ? `Over Cap by ${formatInr(Math.abs(remaining))}` : `Buffer Left: ${formatInr(remaining)}`}
        </span>
      </div>
    </div>
  );
};
