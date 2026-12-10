import React from 'react';

/* ============================================================================
 * 1. BRAND LOGO MARK (HEADER & FOOTER)
 * ============================================================================ */
export const BrandLogoMark: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle cx="32" cy="32" r="29" fill="#FFF8C9" stroke="#FF2E7E" strokeWidth="2.5" strokeDasharray="5 3" />
    <circle cx="32" cy="32" r="20" fill="#E6A566" />
    <path
      d="M32 12C43.0457 12 52 20.9543 52 32C52 36.2 48.2 37.5 46.2 35.5C44.2 33.5 41.5 34 40 36.5C38.5 39 35 39.2 33 37C31 34.8 27.5 35.2 26 37.4C24.5 39.6 21 39.2 19.5 36.8C18 34.4 14.5 36 12.2 33.8C11.8 21.8 20.8 12 32 12Z"
      fill="#FF2E7E"
    />
    <circle cx="32" cy="32" r="7.5" fill="#FFF8C9" />
    <rect x="21" y="19" width="4.5" height="2" rx="1" transform="rotate(-25 21 19)" fill="#38BDF8" />
    <rect x="38" y="17" width="4.5" height="2" rx="1" transform="rotate(20 38 17)" fill="#FDE047" />
    <rect x="43" y="27" width="4.5" height="2" rx="1" transform="rotate(-40 43 27)" fill="#34D399" />
    <rect x="18" y="28" width="4.5" height="2" rx="1" transform="rotate(35 18 28)" fill="#FFFFFF" />
    <circle cx="29" cy="17" r="1.4" fill="#FFFFFF" />
  </svg>
);

/* ============================================================================
 * HELPER: SINGLE MINI DONUT SVG
 * ============================================================================ */
const MiniDonutSvg: React.FC<{
  cx: number;
  cy: number;
  r?: number;
  glaze: string;
  sprinkleA?: string;
  sprinkleB?: string;
  labelChar?: string;
}> = ({
  cx,
  cy,
  r = 22,
  glaze,
  sprinkleA = '#FFFFFF',
  sprinkleB = '#FDE047',
  labelChar,
}) => (
  <g transform={`translate(${cx}, ${cy})`}>
    <circle cx="0" cy="3" r={r} fill="rgba(45,22,20,0.14)" />
    <circle cx="0" cy="0" r={r} fill="#E5A567" />
    <circle cx="0" cy="-1" r={r * 0.86} fill={glaze} />
    <circle cx="0" cy="0" r={r * 0.3} fill="#FFFDF9" />
    {/* Sprinkles */}
    <rect x={-r * 0.55} y={-r * 0.45} width="5" height="2.2" rx="1.1" transform="rotate(-25)" fill={sprinkleA} />
    <rect x={r * 0.25} y={-r * 0.55} width="5" height="2.2" rx="1.1" transform="rotate(28)" fill={sprinkleB} />
    <rect x={r * 0.35} y={r * 0.25} width="5" height="2.2" rx="1.1" transform="rotate(-35)" fill={sprinkleA} />
    <rect x={-r * 0.48} y={r * 0.32} width="5" height="2.2" rx="1.1" transform="rotate(22)" fill={sprinkleB} />
    {labelChar && (
      <g>
        <circle cx="0" cy="0" r={r * 0.42} fill="#FFFFFF" />
        <text
          x="0"
          y="4"
          textAnchor="middle"
          fontSize="12"
          fontWeight="800"
          fill="#2D1614"
          fontFamily="Fredoka, sans-serif"
        >
          {labelChar}
        </text>
      </g>
    )}
  </g>
);

/* ============================================================================
 * 2. HERO CELEBRATION GIFT BOX VISUAL (INSPIRED BY ATTACHED PHOTOS)
 * ============================================================================ */
export const HeroCelebrationBoxVisual: React.FC = () => (
  <div className="relative mx-auto w-full max-w-lg select-none">
    <div className="animate-gentle-float relative overflow-hidden rounded-3xl border-2 border-[#EADBC6] bg-[#FFF8C9] p-4 sm:p-6 shadow-box">
      {/* Mint Gift Lid Accent Strip */}
      <div className="mb-3 flex items-center justify-between rounded-2xl bg-[#6EE7B7]/45 px-4 py-2 border border-[#34D399]/50">
        <span className="font-display text-xs sm:text-sm font-bold text-[#065F46]">
          ✨ Fresh Eggless Mini Donut Box • Garia, Kolkata
        </span>
        <span className="rounded-full bg-[#FF2E7E] px-2.5 py-0.5 text-[11px] font-bold text-white">
          ₹189 Direct
        </span>
      </div>

      <svg
        viewBox="0 0 460 300"
        className="w-full h-auto"
        role="img"
        aria-label="Open kraft and mint gift box filled with colourful glazed mini donuts"
      >
        {/* Soft Mint & Blush Box Liner */}
        <rect x="20" y="28" width="420" height="252" rx="22" fill="#D4B483" stroke="#B6915B" strokeWidth="3" />
        <rect x="34" y="42" width="392" height="224" rx="16" fill="#FFE4F0" stroke="#F9A8D4" strokeWidth="2" />

        {/* Subtle Gift Note Ribbon */}
        <rect x="135" y="14" width="190" height="24" rx="12" fill="#34D399" />
        <text x="230" y="30" textAnchor="middle" fontSize="11" fontWeight="700" fill="#064E3B" fontFamily="Plus Jakarta Sans, sans-serif">
          SOMEONE IS THINKING OF YOU!
        </text>

        {/* 12 Assorted Mini Donuts (4x3 grid) */}
        <MiniDonutSvg cx={92} cy={95} r={30} glaze="#FF2E7E" sprinkleA="#FFFFFF" sprinkleB="#38BDF8" labelChar="J" />
        <MiniDonutSvg cx={184} cy={95} r={30} glaze="#38BDF8" sprinkleA="#FDE047" sprinkleB="#FFFFFF" labelChar="O" />
        <MiniDonutSvg cx={276} cy={95} r={30} glaze="#34D399" sprinkleA="#FFFFFF" sprinkleB="#FF2E7E" labelChar="Y" />
        <MiniDonutSvg cx={368} cy={95} r={30} glaze="#4A2511" sprinkleA="#FDE047" sprinkleB="#FB923C" />

        <MiniDonutSvg cx={92} cy={162} r={30} glaze="#FBBF24" sprinkleA="#FF2E7E" sprinkleB="#FFFFFF" />
        <MiniDonutSvg cx={184} cy={162} r={30} glaze="#FF2E7E" sprinkleA="#FDE047" sprinkleB="#34D399" />
        <MiniDonutSvg cx={276} cy={162} r={30} glaze="#4A2511" sprinkleA="#FFFFFF" sprinkleB="#38BDF8" />
        <MiniDonutSvg cx={368} cy={162} r={30} glaze="#38BDF8" sprinkleA="#FFFFFF" sprinkleB="#FF2E7E" />

        <MiniDonutSvg cx={92} cy={228} r={30} glaze="#34D399" sprinkleA="#FDE047" sprinkleB="#FFFFFF" />
        <MiniDonutSvg cx={184} cy={228} r={30} glaze="#F97316" sprinkleA="#FFFFFF" sprinkleB="#FDE047" />
        <MiniDonutSvg cx={276} cy={228} r={30} glaze="#FF2E7E" sprinkleA="#38BDF8" sprinkleB="#FFFFFF" />
        <MiniDonutSvg cx={368} cy={228} r={30} glaze="#4A2511" sprinkleA="#F9A8D4" sprinkleB="#FDE047" />
      </svg>

      {/* Dual-Shift Transparency Footer Pill */}
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-white/90 px-3 py-2 border border-[#FDE68A]">
          <p className="font-bold text-[#92400E]">☀️ 5:30–9:30 AM</p>
          <p className="text-[#5C3A35]">B2B Medu Vada Supply</p>
        </div>
        <div className="rounded-xl bg-white/90 px-3 py-2 border border-[#FFC9E1]">
          <p className="font-bold text-[#BE1255]">🍩 2:00–8:00 PM</p>
          <p className="text-[#5C3A35]">B2C Mini Donut Boxes</p>
        </div>
      </div>
    </div>
  </div>
);

/* ============================================================================
 * 3. PRODUCT SKU CUSTOM ARTWORK (NO BROKEN EXTERNAL IMAGES)
 * ============================================================================ */
export const ProductBoxArtwork: React.FC<{ imageKey: string; name: string }> = ({ imageKey, name }) => {
  if (imageKey === 'b2b_vada_pack') {
    return (
      <svg viewBox="0 0 320 180" className="w-full h-44 rounded-xl bg-[#FFFBEB]" role="img" aria-label={name}>
        <rect x="20" y="22" width="280" height="136" rx="18" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
        {/* Golden Crispy Medu Vadas */}
        {[85, 160, 235].map((x, idx) => (
          <g key={x} transform={`translate(${x}, ${idx === 1 ? 82 : 95})`}>
            <circle cx="0" cy="4" r="30" fill="rgba(146,64,14,0.18)" />
            <circle cx="0" cy="0" r="30" fill="#D97706" />
            <circle cx="0" cy="-1" r="26" fill="#F59E0B" />
            <circle cx="0" cy="0" r="9" fill="#FEF3C7" />
            <circle cx="-12" cy="-8" r="2.2" fill="#451A03" />
            <circle cx="14" cy="6" r="2" fill="#15803D" />
            <circle cx="10" cy="-12" r="2" fill="#451A03" />
          </g>
        ))}
        <rect x="78" y="130" width="164" height="22" rx="11" fill="#92400E" />
        <text x="160" y="145" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF" fontFamily="Plus Jakarta Sans, sans-serif">
          20g STANDARDIZED • ₹3.50/PC
        </text>
      </svg>
    );
  }

  const is24 = imageKey.includes('24');
  const is6 = imageKey.includes('6');
  const bg = is24 ? '#ECFDF5' : is6 ? '#F0F9FF' : '#FFF8C9';
  const boxFill = is24 ? '#A7F3D0' : '#E5D3B3';

  return (
    <svg viewBox="0 0 320 180" className="w-full h-44 rounded-xl" style={{ backgroundColor: bg }} role="img" aria-label={name}>
      <rect x="26" y="20" width="268" height="140" rx="16" fill={boxFill} stroke="#C6A97D" strokeWidth="2" />
      <rect x="36" y="30" width="248" height="120" rx="12" fill="#FFE4F0" />
      {is6 ? (
        <>
          <MiniDonutSvg cx={96} cy={66} r={22} glaze="#FF2E7E" />
          <MiniDonutSvg cx={160} cy={66} r={22} glaze="#4A2511" />
          <MiniDonutSvg cx={224} cy={66} r={22} glaze="#38BDF8" />
          <MiniDonutSvg cx={96} cy={116} r={22} glaze="#FBBF24" />
          <MiniDonutSvg cx={160} cy={116} r={22} glaze="#34D399" />
          <MiniDonutSvg cx={224} cy={116} r={22} glaze="#FF2E7E" />
        </>
      ) : (
        <>
          <MiniDonutSvg cx={76} cy={64} r={20} glaze="#FF2E7E" labelChar={is24 ? 'H' : undefined} />
          <MiniDonutSvg cx={132} cy={64} r={20} glaze="#38BDF8" labelChar={is24 ? 'B' : undefined} />
          <MiniDonutSvg cx={188} cy={64} r={20} glaze="#34D399" labelChar={is24 ? 'D' : undefined} />
          <MiniDonutSvg cx={244} cy={64} r={20} glaze="#4A2511" />
          <MiniDonutSvg cx={76} cy={114} r={20} glaze="#FBBF24" />
          <MiniDonutSvg cx={132} cy={114} r={20} glaze="#FF2E7E" />
          <MiniDonutSvg cx={188} cy={114} r={20} glaze="#4A2511" />
          <MiniDonutSvg cx={244} cy={114} r={20} glaze="#38BDF8" />
        </>
      )}
    </svg>
  );
};

/* ============================================================================
 * 4. DUAL-SHIFT 5-ZONE KITCHEN & DRUM A/B WORKFLOW GRAPHIC
 * ============================================================================ */
export const DualShiftKitchenDiagram: React.FC = () => (
  <div className="grid gap-4 md:grid-cols-3">
    <div className="rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-5">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#F59E0B] px-3 py-1 text-xs font-bold text-white">SHIFT 1 • 05:30–09:30 AM</span>
        <span className="text-lg" aria-hidden="true">🥯</span>
      </div>
      <h4 className="mt-3 text-base font-bold text-[#2D1614]">B2B Medu Vada Engine</h4>
      <p className="mt-1.5 text-sm text-[#5C3A35]">
        Room 1 grinds Urad Dal (2.065 kg batter/kg dal). OFS-01 fries 180 pcs/hr in <strong>Drum A (Savory Oil)</strong> for 06:15 AM stall drops.
      </p>
      <p className="mt-3 text-xs font-bold text-[#92400E]">8:00 PM Cutoff → Auto Prep Sheet</p>
    </div>

    <div className="rounded-2xl border-2 border-[#BAE6FD] bg-[#F0F9FF] p-5">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#0284C7] px-3 py-1 text-xs font-bold text-white">GATE • 09:30–11:00 AM</span>
        <span className="text-lg" aria-hidden="true">🧼</span>
      </div>
      <h4 className="mt-3 text-base font-bold text-[#2D1614]">90-Min Sanitation Changeover</h4>
      <p className="mt-1.5 text-sm text-[#5C3A35]">
        Savory Drum A drained &amp; sealed. Hopper hot-washed &amp; sanitized. Sweet <strong>Drum B Oil</strong> loaded with strict zero-odor sign-off.
      </p>
      <p className="mt-3 text-xs font-bold text-[#0369A1]">Zero Flavor Cross-Contamination</p>
    </div>

    <div className="rounded-2xl border-2 border-[#FFC9E1] bg-[#FFE4F0]/60 p-5">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#FF2E7E] px-3 py-1 text-xs font-bold text-white">SHIFT 2 • 02:00–08:00 PM</span>
        <span className="text-lg" aria-hidden="true">🍩</span>
      </div>
      <h4 className="mt-3 text-base font-bold text-[#2D1614]">B2C Invisible Donut Lab</h4>
      <p className="mt-1.5 text-sm text-[#5C3A35]">
        Eggless mini donuts fried at 180°C, glazed in Room 2 Clean Zone with Morde chocolate &amp; sprinkles in 8 minutes per box.
      </p>
      <p className="mt-3 text-xs font-bold text-[#BE1255]">Direct Boxes + Zomato &amp; Swiggy</p>
    </div>
  </div>
);
