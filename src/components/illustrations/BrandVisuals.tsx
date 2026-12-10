import React, { useEffect, useState } from 'react';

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
 * HELPER: SINGLE MINI DONUT SVG WITH GLOSSY GLAZE SHEEN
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
    <circle cx="0" cy="3" r={r} fill="rgba(45,22,20,0.16)" />
    <circle cx="0" cy="0" r={r} fill="#E5A567" />
    <circle cx="0" cy="-0.8" r={r * 0.87} fill={glaze} />
    <path
      d={`M ${-r * 0.55} ${-r * 0.25} A ${r * 0.62} ${r * 0.62} 0 0 1 ${r * 0.28} ${-r * 0.58}`}
      stroke="rgba(255,255,255,0.45)"
      strokeWidth={Math.max(1.6, r * 0.12)}
      strokeLinecap="round"
      fill="none"
    />
    <circle cx="0" cy="0" r={r * 0.3} fill="#FFFDF9" />
    <rect x={-r * 0.55} y={-r * 0.42} width={Math.max(3.5, r * 0.22)} height={Math.max(1.6, r * 0.1)} rx="1" transform="rotate(-25)" fill={sprinkleA} />
    <rect x={r * 0.25} y={-r * 0.52} width={Math.max(3.5, r * 0.22)} height={Math.max(1.6, r * 0.1)} rx="1" transform="rotate(28)" fill={sprinkleB} />
    <rect x={r * 0.35} y={r * 0.25} width={Math.max(3.5, r * 0.22)} height={Math.max(1.6, r * 0.1)} rx="1" transform="rotate(-35)" fill={sprinkleA} />
    <rect x={-r * 0.48} y={r * 0.32} width={Math.max(3.5, r * 0.22)} height={Math.max(1.6, r * 0.1)} rx="1" transform="rotate(22)" fill={sprinkleB} />
    {labelChar && (
      <g>
        <circle cx="0" cy="0" r={r * 0.44} fill="#FFFFFF" />
        <text
          x="0"
          y="4.2"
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
 * 2. HERO CELEBRATION GIFT BOX VISUAL (12 DONUTS)
 * ============================================================================ */
export const HeroCelebrationBoxVisual: React.FC = () => (
  <div className="relative mx-auto w-full max-w-lg select-none">
    <div className="animate-gentle-float relative overflow-hidden rounded-3xl border-2 border-[#EADBC6] bg-[#FFF8C9] p-4 sm:p-6 shadow-box">
      <div className="mb-3 flex items-center justify-between rounded-2xl bg-[#6EE7B7]/45 px-4 py-2 border border-[#34D399]/50">
        <span className="font-display text-xs sm:text-sm font-bold text-[#065F46]">
          ✨ Fresh Eggless Mini Donut Box • Garia, Kolkata
        </span>
        <span className="rounded-full bg-[#FF2E7E] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
          ₹189 Direct
        </span>
      </div>

      <svg
        viewBox="0 0 460 300"
        className="w-full h-auto"
        role="img"
        aria-label="Open kraft and mint gift box filled with 12 colourful glazed mini donuts"
      >
        <rect x="20" y="28" width="420" height="252" rx="22" fill="#D4B483" stroke="#B6915B" strokeWidth="3" />
        <rect x="34" y="42" width="392" height="224" rx="16" fill="#FFE4F0" stroke="#F9A8D4" strokeWidth="2" />

        <rect x="125" y="14" width="210" height="24" rx="12" fill="#34D399" />
        <text x="230" y="30" textAnchor="middle" fontSize="11" fontWeight="700" fill="#064E3B" fontFamily="Plus Jakarta Sans, sans-serif">
          SOMEONE IS THINKING OF YOU!
        </text>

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

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-white/95 px-3 py-2 border border-[#FDE68A]">
          <p className="font-bold text-[#92400E]">☀️ 5:30–9:30 AM</p>
          <p className="text-[#5C3A35]">B2B Medu Vada Supply</p>
        </div>
        <div className="rounded-xl bg-white/95 px-3 py-2 border border-[#FFC9E1]">
          <p className="font-bold text-[#BE1255]">🍩 2:00–8:00 PM</p>
          <p className="text-[#5C3A35]">B2C Mini Donut Boxes</p>
        </div>
      </div>
    </div>
  </div>
);

/* ============================================================================
 * 3. PRODUCT IMAGE RENDERER (REAL PHOTO + EXACT 6/12/24 SVG FALLBACK)
 * ============================================================================ */
function resolveProductImageUrl(imageKey: string): string | null {
  const raw = String(imageKey || '').trim();
  if (!raw) return null;

  const driveMatch =
    raw.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/) ||
    raw.match(/drive\.google\.com\/open\?id=([A-Za-z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1000`;
  }

  if (
    raw.startsWith('https://') ||
    raw.startsWith('http://') ||
    raw.startsWith('./') ||
    raw.startsWith('/')
  ) {
    return raw;
  }

  return null;
}

const CORE_GLAZES = [
  { glaze: '#FDE68A', a: '#FFFFFF', b: '#D97706' }, // Classic Sugar Dust
  { glaze: '#D97706', a: '#FDE68A', b: '#FFFFFF' }, // Cinnamon Crunch
  { glaze: '#4A2511', a: '#FDE047', b: '#FFFFFF' }, // Choco Bliss
  { glaze: '#FFFDF5', a: '#4A2511', b: '#D97706' }, // White Choco Dream
  { glaze: '#78350F', a: '#FDE047', b: '#FB923C' }, // Choco Crunch
  { glaze: '#FF2E7E', a: '#FFFFFF', b: '#38BDF8' }, // Strawberry Pop
];

const CHOCO_GLAZES = [
  { glaze: '#4A2511', a: '#FDE047', b: '#FFFFFF' }, // Choco Bliss
  { glaze: '#FFFDF5', a: '#4A2511', b: '#D97706' }, // White Choco Dream
  { glaze: '#78350F', a: '#FDE047', b: '#FB923C' }, // Choco Crunch
];

export const ProductBoxArtwork: React.FC<{
  imageKey: string;
  name: string;
  packSize?: number;
}> = ({ imageKey, name, packSize }) => {
  const photoUrl = resolveProductImageUrl(imageKey);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageKey]);

  if (photoUrl && !imgFailed) {
    return (
      <div className="overflow-hidden rounded-2xl border-2 border-[#EADBC6] bg-[#FFFDF9]">
        <img
          src={photoUrl}
          alt={name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="aspect-[16/10] w-full object-cover"
        />
      </div>
    );
  }

  if (imageKey === 'b2b_vada_pack') {
    return (
      <div className="overflow-hidden rounded-2xl border-2 border-[#FDE68A] bg-gradient-to-br from-[#FFFBEB] via-[#FFFDF5] to-[#FEF3C7] p-3">
        <svg viewBox="0 0 360 190" className="w-full h-auto" role="img" aria-label={name}>
          <path d="M110 26 Q104 18 112 10" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.45" />
          <path d="M180 22 Q174 14 182 6" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.55" />
          <path d="M250 26 Q244 18 252 10" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.45" />

          {[
            { x: 92, y: 80, r: 34 },
            { x: 180, y: 74, r: 37 },
            { x: 268, y: 80, r: 34 },
          ].map((v) => (
            <g key={v.x} transform={`translate(${v.x}, ${v.y})`}>
              <circle cx="0" cy="5" r={v.r} fill="rgba(146,64,14,0.16)" />
              <circle cx="0" cy="0" r={v.r} fill="#D97706" />
              <circle cx="0" cy="-1.5" r={v.r * 0.88} fill="#F59E0B" />
              <path
                d={`M ${-v.r * 0.55} ${-v.r * 0.25} A ${v.r * 0.6} ${v.r * 0.6} 0 0 1 ${v.r * 0.3} ${-v.r * 0.55}`}
                stroke="#FDE68A"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
                opacity="0.7"
              />
              <circle cx="0" cy="0" r={v.r * 0.28} fill="#FFFBEB" />
              <circle cx={-v.r * 0.42} cy={-v.r * 0.24} r="2.5" fill="#451A03" />
              <circle cx={v.r * 0.46} cy={v.r * 0.2} r="2.3" fill="#15803D" />
              <circle cx={v.r * 0.32} cy={-v.r * 0.36} r="2.2" fill="#451A03" />
            </g>
          ))}

          <rect x="64" y="142" width="232" height="28" rx="14" fill="#92400E" />
          <text
            x="180"
            y="160"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            20g STANDARDIZED • ₹3.50 / PC
          </text>
        </svg>
      </div>
    );
  }

  // Determine exact piece count (6, 12, or 24)
  const detectedCount =
    packSize === 24 || imageKey.includes('24') || name.includes('24')
      ? 24
      : packSize === 6 || imageKey.includes('6') || name.includes('6')
      ? 6
      : 12;

  const isChocoOnly = name.toLowerCase().includes('chocolate');
  const palette = isChocoOnly ? CHOCO_GLAZES : CORE_GLAZES;

  const cols = detectedCount === 24 ? 6 : detectedCount === 6 ? 3 : 4;
  const rows = detectedCount / cols;
  const radius = detectedCount === 24 ? 14.5 : detectedCount === 6 ? 25 : 18.5;

  const startX = detectedCount === 24 ? 57 : detectedCount === 6 ? 96 : 72;
  const stepX = detectedCount === 24 ? 49 : detectedCount === 6 ? 84 : 72;
  const startY = detectedCount === 24 ? 43 : detectedCount === 6 ? 64 : 52;
  const stepY = detectedCount === 24 ? 34.5 : detectedCount === 6 ? 62 : 44;

  const donuts: Array<{ cx: number; cy: number; idx: number }> = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      donuts.push({
        cx: startX + col * stepX,
        cy: startY + row * stepY,
        idx: row * cols + col,
      });
    }
  }

  const wrapBg =
    detectedCount === 24
      ? 'border-[#A7F3D0] bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]/60'
      : detectedCount === 6
      ? 'border-[#BAE6FD] bg-gradient-to-br from-[#F0F9FF] to-[#E0F2FE]/70'
      : 'border-[#FDE68A] bg-gradient-to-br from-[#FFF8C9] to-[#FFE4F0]/60';
  const boxFill = detectedCount === 24 ? '#6EE7B7' : '#D9BE94';

  return (
    <div className={`overflow-hidden rounded-2xl border-2 p-2.5 ${wrapBg}`}>
      <svg
        viewBox="0 0 360 190"
        className="w-full h-auto"
        role="img"
        aria-label={`${name} showing ${detectedCount} mini donuts`}
      >
        <rect x="14" y="12" width="332" height="166" rx="18" fill={boxFill} stroke="#B89768" strokeWidth="2" />
        <rect x="24" y="22" width="312" height="146" rx="13" fill="#FFE4F0" />
        {donuts.map((d) => {
          const g = palette[d.idx % palette.length];
          return (
            <MiniDonutSvg
              key={d.idx}
              cx={d.cx}
              cy={d.cy}
              r={radius}
              glaze={g.glaze}
              sprinkleA={g.a}
              sprinkleB={g.b}
            />
          );
        })}
      </svg>
    </div>
  );
};

/* ============================================================================
 * 4. DUAL-SHIFT 5-ZONE KITCHEN & DRUM A/B WORKFLOW GRAPHIC
 * ============================================================================ */
export const DualShiftKitchenDiagram: React.FC = () => (
  <div className="grid gap-4 md:grid-cols-3">
    <div className="rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#F59E0B] px-3 py-1 text-xs font-bold text-white">SHIFT 1 • 05:30–09:30 AM</span>
        <span className="text-lg" aria-hidden="true">🥯</span>
      </div>
      <h4 className="mt-3 text-base font-bold text-[#2D1614]">B2B Medu Vada Engine</h4>
      <p className="mt-1.5 text-sm leading-relaxed text-[#5C3A35]">
        Room 1 grinds Urad Dal (2.065 kg batter/kg dal). OFS-01 fries 180 pcs/hr in <strong>Drum A (Savory Oil)</strong> for 06:15 AM stall drops.
      </p>
      <p className="mt-3 text-xs font-bold text-[#92400E]">8:00 PM Cutoff → Auto Prep Sheet</p>
    </div>

    <div className="rounded-2xl border-2 border-[#BAE6FD] bg-[#F0F9FF] p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#0284C7] px-3 py-1 text-xs font-bold text-white">GATE • 09:30–11:00 AM</span>
        <span className="text-lg" aria-hidden="true">🧼</span>
      </div>
      <h4 className="mt-3 text-base font-bold text-[#2D1614]">90-Min Sanitation Changeover</h4>
      <p className="mt-1.5 text-sm leading-relaxed text-[#5C3A35]">
        Savory Drum A drained &amp; sealed. Hopper hot-washed &amp; sanitized. Sweet <strong>Drum B Oil</strong> loaded with strict zero-odor sign-off.
      </p>
      <p className="mt-3 text-xs font-bold text-[#0369A1]">Zero Flavor Cross-Contamination</p>
    </div>

    <div className="rounded-2xl border-2 border-[#FFC9E1] bg-[#FFE4F0]/60 p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#FF2E7E] px-3 py-1 text-xs font-bold text-white">SHIFT 2 • 02:00–08:00 PM</span>
        <span className="text-lg" aria-hidden="true">🍩</span>
      </div>
      <h4 className="mt-3 text-base font-bold text-[#2D1614]">B2C Invisible Donut Lab</h4>
      <p className="mt-1.5 text-sm leading-relaxed text-[#5C3A35]">
        Eggless mini donuts fried at 180°C, glazed in Room 2 Clean Zone with Morde chocolate &amp; sprinkles in 8 minutes per box.
      </p>
      <p className="mt-3 text-xs font-bold text-[#BE1255]">Direct Boxes + Zomato &amp; Swiggy</p>
    </div>
  </div>
);
