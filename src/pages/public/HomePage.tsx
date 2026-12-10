import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Gift,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Store,
} from 'lucide-react';
import { BRAND_CONFIG, buildWhatsAppUrl, formatInr } from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { RoutePath } from '../../types';
import {
  DualShiftKitchenDiagram,
  HeroCelebrationBoxVisual,
  ProductBoxArtwork,
} from '../../components/illustrations/BrandVisuals';
import { Badge, Button, Card } from '../../components/ui/CommonUI';

const HOME_FAQS = [
  {
    q: 'Are Invisible Donut Lab mini donuts 100% eggless?',
    a: 'Yes. Every mini donut batch uses commercial 100% eggless cake donut premix fried fresh at 180°C and hand-glazed with Morde dark, milk, white, and fruit-tinted glazes.',
  },
  {
    q: 'Why does direct website or WhatsApp ordering cost less than food apps?',
    a: 'Delivery aggregators charge ~28% commission plus GST. Ordering direct for Garia pickup or local delivery skips third-party platform fees—passing fresh-batch pricing directly to you.',
  },
  {
    q: 'How do you keep morning savoury Medu Vada flavours away from sweet Mini Donuts?',
    a: 'Our Boalia, Garia 2BHK unit isolates Raw Dal Prep (Room 1) from Sweet Glazing & Packaging (Room 2), and runs a strict 90-minute midday washdown switching from Drum A (Savory Oil) to Drum B (Sweet Oil).',
  },
  {
    q: 'What is the minimum order for morning B2B Medu Vada vendors?',
    a: 'Morning B2B supply starts at 50 standardized 20g pieces per day (₹3.50/pc wholesale target), delivered between 6:15 AM and 7:15 AM on COD or verified UPI.',
  },
];

export const HomePage: React.FC<{ onNavigate: (path: RoutePath) => void }> = ({ onNavigate }) => {
  const { products, settings } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 3);
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    'Hi Invisible Donut Lab! I want to order a fresh Mini Donut Box from your Garia kitchen.'
  );

  return (
    <div>
      {/* 1. JOYFUL DUNKIN-INSPIRED HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#EADBC6] bg-gradient-to-br from-[#FFF8C9] via-[#FFFDF9] to-[#FFE4F0]/65">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#FFC9E1] bg-white px-3.5 py-1.5 text-xs font-bold text-[#BE1255] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#FF2E7E]" />
              Freshly Glazed in Boalia, Garia • 100% Eggless
            </div>

            <h1 className="font-display mt-5 text-4xl font-bold leading-[1.12] text-[#2D1614] sm:text-5xl">
              Mini Donut Gift Boxes &amp;{' '}
              <span className="text-[#FF2E7E]">Dual-Shift Kitchen</span> Precision.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5C3A35] sm:text-lg">
              By morning (5:30–9:30 AM), we power local Kolkata breakfast stalls with standardized{' '}
              <strong>Medu Vadas</strong>. By afternoon (2:00–8:00 PM), we glaze warm, colourful{' '}
              <strong>Mini Donut Assortment &amp; Celebration Boxes</strong> under{' '}
              <strong>{settings.business_name}</strong>.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                variant="primary"
                onClick={() => onNavigate('/menu')}
              >
                <span>Build Your Donut Box</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                leftIcon={<Store className="h-4 w-4 text-[#D97706]" />}
                onClick={() => onNavigate('/b2b-supply')}
              >
                B2B Vada Supply
              </Button>
            </div>

            {/* Direct Channel Strip */}
            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#5C3A35]">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-[#065F46] hover:bg-[#D1FAE5] transition"
              >
                <MessageCircle className="h-4 w-4" />
                Order Direct on WhatsApp (0% Markup)
              </a>
              {settings.zomato_url && (
                <a
                  href={settings.zomato_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-[#EADBC6] bg-white px-3 py-2 hover:bg-[#F6EFE4]"
                >
                  Zomato <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {settings.swiggy_url && (
                <a
                  href={settings.swiggy_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-[#EADBC6] bg-white px-3 py-2 hover:bg-[#F6EFE4]"
                >
                  Swiggy <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroCelebrationBoxVisual />
          </div>
        </div>
      </section>

      {/* 2. VERIFIABLE TRUST & HYGIENE PILLARS */}
      <section className="border-b border-[#EADBC6] bg-white py-8">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            {
              icon: <ShieldCheck className="h-5 w-5 text-[#059669]" />,
              title: '5-Zone 2BHK Isolation',
              desc: 'Separate rooms for raw dal prep vs. sweet chocolate glazing & packing.',
            },
            {
              icon: <Clock className="h-5 w-5 text-[#0284C7]" />,
              title: '90-Min Drum A/B Gate',
              desc: 'Dedicated savory oil & sweet oil drums with daily zero-odor checks.',
            },
            {
              icon: <Gift className="h-5 w-5 text-[#FF2E7E]" />,
              title: '8-Min Fresh Box Turn',
              desc: 'Fried at 180°C on OFS-01, Morde-glazed, & packed on butter-paper liners.',
            },
            {
              icon: <CheckCircle2 className="h-5 w-5 text-[#D97706]" />,
              title: 'B2B 8:00 PM Cutoff',
              desc: 'Automated standing orders & deterministic morning dispatch sheets.',
            },
          ].map((pillar) => (
            <div key={pillar.title} className="flex items-start gap-3 rounded-2xl bg-[#FFFDF9] p-4 border border-[#F6EFE4]">
              <div className="mt-0.5 shrink-0 rounded-xl bg-white p-2 shadow-xs border border-[#EADBC6]">
                {pillar.icon}
              </div>
              <div>
                <h2 className="font-sans text-sm font-bold text-[#2D1614]">{pillar.title}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[#5C3A35]">{pillar.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. FEATURED BOXES & B2B OFFERINGS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge tone="berry">Menu &amp; Supply Highlights</Badge>
            <h2 className="mt-2 text-3xl font-bold text-[#2D1614]">
              Made Fresh Every Shift in Garia
            </h2>
            <p className="mt-1 text-sm text-[#5C3A35]">
              Pick a colourful mini donut gift box for celebrations or partner for morning Medu Vada drops.
            </p>
          </div>
          <Button variant="outline" onClick={() => onNavigate('/menu')}>
            View Full Menu &amp; Box Builder
          </Button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {featuredProducts.map((prod) => (
            <Card key={prod.product_id} className="flex flex-col justify-between transition hover:-translate-y-0.5">
              <div>
                <ProductBoxArtwork imageKey={prod.image_key} name={prod.name} />
                <div className="mt-4 flex items-center justify-between gap-2">
                  <Badge tone={prod.channel === 'B2B_VADA' ? 'amber' : 'mint'}>
                    {prod.channel === 'B2B_VADA' ? 'Morning B2B' : 'Evening B2C'}
                  </Badge>
                  <span className="num-tabular text-lg font-extrabold text-[#FF2E7E]">
                    {formatInr(prod.base_price_inr, false)}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-[#2D1614]">{prod.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5C3A35]">{prod.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {prod.flavors.slice(0, 3).map((fl) => (
                    <span
                      key={fl}
                      className="rounded-full bg-[#F6EFE4] px-2.5 py-0.5 text-[11px] font-semibold text-[#5C3A35]"
                    >
                      {fl}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F6EFE4]">
                <Button
                  className="w-full"
                  variant={prod.channel === 'B2B_VADA' ? 'amber' : 'primary'}
                  onClick={() =>
                    onNavigate(prod.channel === 'B2B_VADA' ? '/b2b-supply' : '/menu')
                  }
                >
                  {prod.channel === 'B2B_VADA' ? 'Explore B2B Vendor Program' : 'Customize & Pre-Order'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. DUAL-SHIFT KITCHEN ARCHITECTURE */}
      <section className="border-y border-[#EADBC6] bg-[#FFF8C9]/35 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge tone="sprinkle">Shared Asset Efficiency</Badge>
            <h2 className="mt-2 text-3xl font-bold text-[#2D1614]">
              One Automated Kitchen. Two Non-Competing Revenue Shifts.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5C3A35]">
              Our OFS-01 automated frying line ({BRAND_CONFIG.ofs01CapacityPerHour} pcs/hr) runs two dedicated schedules separated by a mandatory 90-minute sanitation and dual-oil changeover gate.
            </p>
          </div>
          <div className="mt-8">
            <DualShiftKitchenDiagram />
          </div>
        </div>
      </section>

      {/* 5. HONEST PLACEHOLDER FEEDBACK SECTION (NO FABRICATED TESTIMONIALS) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-dashed border-[#D8C09E] bg-[#FFFDF9] p-6 sm:p-10 text-center">
          <Badge tone="neutral">Verified Feedback Policy</Badge>
          <h2 className="mt-3 text-2xl font-bold text-[#2D1614]">
            Customer &amp; Breakfast Vendor Reviews — Publishing Soon
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#5C3A35]">
            Invisible Donut Lab never publishes invented testimonials or synthetic ratings. Verified reviews from Garia breakfast stall partners and direct mini-donut box buyers will appear here once completed deliveries are logged in our system.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={() => onNavigate('/contact')}>
              Request a Morning B2B Sample Run
            </Button>
            <Button variant="primary" onClick={() => onNavigate('/menu')}>
              Pre-Order Your First Box
            </Button>
          </div>
        </div>
      </section>

      {/* 6. FAQS */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge tone="mint">Questions Answered</Badge>
          <h2 className="mt-2 text-3xl font-bold text-[#2D1614]">Frequently Asked Questions</h2>
        </div>
        <div className="mt-8 space-y-3">
          {HOME_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-[#EADBC6] bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-bold text-[#2D1614] hover:bg-[#FFFDF9] cursor-pointer"
                >
                  <span className="text-sm sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#FF2E7E] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#F6EFE4] px-5 py-4 text-sm leading-relaxed text-[#5C3A35]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
