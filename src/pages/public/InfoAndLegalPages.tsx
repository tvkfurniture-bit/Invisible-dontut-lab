import React, { useState } from 'react';
import { CheckCircle2, MapPin, MessageCircle, Send, ShieldCheck } from 'lucide-react';
import { BRAND_CONFIG, buildWhatsAppUrl } from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { RoutePath } from '../../types';
import { DualShiftKitchenDiagram } from '../../components/illustrations/BrandVisuals';
import {
  Badge,
  Button,
  Card,
  InputField,
  SelectField,
  TextareaField,
} from '../../components/ui/CommonUI';

/* ============================================================================
 * HOW IT WORKS — 5-ZONE 2BHK FACILITY & DUAL-SHIFT WORKFLOW
 * ============================================================================ */
export const HowItWorksPage: React.FC<{ onNavigate: (path: RoutePath) => void }> = ({
  onNavigate,
}) => {
  const zones = [
    { zone: 'Room 1: Raw Prep Zone', desc: 'Dedicated Urad Dal 4-hour soaking, 750W heavy grinding, and dry ingredient shelving. Zero sweet ingredients stored here.' },
    { zone: 'Kitchen / Balcony: Hot Frying Zone', desc: 'Automated OFS-01 machine (180 pcs/hr) on a dedicated 16A line with 12-inch oil-vapor exhaust and separate Oil Drums A (Savory) & B (Sweet).' },
    { zone: 'Room 2: Clean Pack Zone', desc: 'Glaze double-boiler station, wire cooling racks, Morde chocolate & sprinkle assembly, and tamper-sealed 350 GSM / kraft box packing.' },
    { zone: 'Hall: Dispatch & Admin Zone', desc: '1g precision weighing scale, box staging counter, morning thermal carrier dispatch, and rider handoff.' },
    { zone: 'Washroom: Deep Sanitation', desc: 'Dedicated basin for degreasing OFS-01 hoppers, strainers, and food-grade buckets during the 90-minute midday changeover.' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-3xl">
        <Badge tone="sprinkle">Operational Architecture</Badge>
        <h1 className="mt-2 text-3xl font-bold text-[#2D1614] sm:text-4xl">
          How Our Dual-Shift 5-Zone Kitchen Works
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5C3A35]">
          {BRAND_CONFIG.name} operates from a dedicated 2BHK production unit in {BRAND_CONFIG.location}. Spatial zoning and timed oil-drum isolation ensure high output without flavour cross-contamination.
        </p>
      </div>

      <DualShiftKitchenDiagram />

      <div>
        <h2 className="text-2xl font-bold text-[#2D1614]">5-Zone Spatial Isolation Matrix</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {zones.map((z) => (
            <Card key={z.zone}>
              <h3 className="text-base font-bold text-[#FF2E7E]">{z.zone}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C3A35]">{z.desc}</p>
            </Card>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 rounded-3xl border border-[#FFC9E1] bg-[#FFE4F0]/50 p-6 sm:p-8 items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-[#2D1614]">Ready to Taste or Partner?</h3>
          <p className="mt-1 text-sm text-[#5C3A35]">Order fresh afternoon mini donuts or apply as a morning breakfast stall partner.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => onNavigate('/menu')}>Explore Mini Donuts</Button>
          <Button variant="amber" onClick={() => onNavigate('/b2b-supply')}>Apply for B2B Supply</Button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * ABOUT PAGE
 * ============================================================================ */
export const AboutPage: React.FC<{ onNavigate: (path: RoutePath) => void }> = ({ onNavigate }) => {
  const { settings } = useAuth();
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <Badge tone="berry">Our Story &amp; Mission</Badge>
      <h1 className="text-3xl font-bold text-[#2D1614] sm:text-4xl">
        Asset-Efficient Micro-Food Manufacturing in Garia, Kolkata
      </h1>
      <p className="text-base leading-relaxed text-[#5C3A35]">
        <strong>{settings.business_name}</strong> was founded to prove that a lean, disciplined food production unit can generate predictable daily cash flow without heavy commercial real-estate overhead. By pairing morning B2B Medu Vada manufacturing for local Kolkata breakfast vendors with our afternoon consumer brand of freshly glazed eggless mini donuts, the same automated kitchen works twice as hard every day.
      </p>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card className="bg-[#FFFBEB] border-[#FDE68A]">
          <h2 className="text-lg font-bold text-[#92400E]">Morning Shift: B2B Reliability</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5C3A35]">
            Roadside stall owners spend hours soaking and grinding batter before dawn. We deliver standardized 20g Medu Vadas between 6:15 AM and 7:15 AM so local vendors save labour and serve consistent quality.
          </p>
        </Card>
        <Card className="bg-[#FFE4F0]/50 border-[#FFC9E1]">
          <h2 className="text-lg font-bold text-[#BE1255]">Afternoon Shift: Sweet Craft</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5C3A35]">
            After a strict 90-minute washdown and sweet oil switch, our Room 2 glazing station turns out vibrant, gift-ready 6, 12, and 24-piece mini donut boxes for Garia families, parties, and delivery apps.
          </p>
        </Card>
      </div>

      <Button variant="primary" onClick={() => onNavigate('/contact')}>Contact Our Kitchen Team</Button>
    </div>
  );
};

/* ============================================================================
 * CONTACT & SUPPORT PAGE
 * ============================================================================ */
export const ContactPage: React.FC = () => {
  const { settings, backendConfigured } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('GENERAL');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backendConfigured) {
      showToast('Backend URL is not configured yet. Please reach us directly via WhatsApp.', 'warning');
      return;
    }
    setSending(true);
    try {
      const res = await api.submitPublicSupport({ name, email, phone, topic, message });
      setTicketId(res.ticket_id);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      showToast('Support inquiry submitted! Our team will respond promptly.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Submission failed.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <Badge tone="mint">Direct Support &amp; Party Catering</Badge>
          <h1 className="text-3xl font-bold text-[#2D1614]">Contact {settings.business_name}</h1>
          <p className="text-sm leading-relaxed text-[#5C3A35]">
            Planning a birthday mini-donut tower, office box order, or morning Medu Vada trial batch in Garia? Send us a message or connect directly on WhatsApp.
          </p>

          <Card>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-[#FF2E7E]" />
              <div>
                <h2 className="text-sm font-bold text-[#2D1614]">Production Kitchen</h2>
                <p className="mt-1 text-xs text-[#5C3A35]">{settings.facility_address}</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-[#F6EFE4]">
              <a
                href={buildWhatsAppUrl(settings.whatsapp_number, 'Hi Invisible Donut Lab! I have an inquiry.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#047857]"
              >
                <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
              </a>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card>
            {ticketId ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#059669]" />
                <h2 className="text-xl font-bold text-[#2D1614]">Inquiry Logged</h2>
                <p className="text-sm text-[#5C3A35]">
                  Reference ID: <code className="font-bold">{ticketId.slice(0, 8).toUpperCase()}</code>
                </p>
                <Button variant="outline" onClick={() => setTicketId(null)}>Send Another Message</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-[#2D1614]">Send an Inquiry</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <InputField label="Your Name" required value={name} onChange={(e) => setName(e.target.value)} />
                  <InputField label="Email Address" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <InputField label="Phone / WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  <SelectField
                    label="Topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    options={[
                      { value: 'GENERAL', label: 'General Question' },
                      { value: 'CATERING', label: 'Party / Office Donut Boxes' },
                      { value: 'B2B_INQUIRY', label: 'Morning Medu Vada B2B Supply' },
                      { value: 'ORDER_ISSUE', label: 'Order Support' },
                    ]}
                  />
                </div>
                <TextareaField
                  label="Message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us your box count, event date, or stall location..."
                />
                <Button type="submit" loading={sending} leftIcon={<Send className="h-4 w-4" />}>
                  Submit Inquiry
                </Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * FAQS PAGE
 * ============================================================================ */
export const FaqsPage: React.FC = () => {
  const items = [
    { q: 'Where are you located?', a: 'Our production kitchen operates in Boalia, Garia, Kolkata, serving hyperlocal B2C orders and nearby morning breakfast stalls.' },
    { q: 'Are your mini donuts eggless?', a: 'Yes, 100% eggless commercial bakery premix glazed fresh with compound chocolate and sprinkles.' },
    { q: 'What is the B2B Medu Vada cutoff time?', a: 'Approved B2B vendors can adjust next morning’s quantity up until 8:00 PM IST inside their Vendor Portal. At 8:05 PM IST, the kitchen batch sheet locks automatically.' },
    { q: 'How do direct UPI payments work?', a: 'To keep prices fair with 0% payment-gateway or aggregator fees, you can pay directly via UPI and submit your UTR reference for verification inside your portal.' },
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <Badge tone="berry">Help Centre</Badge>
      <h1 className="text-3xl font-bold text-[#2D1614]">Frequently Asked Questions</h1>
      <div className="space-y-4">
        {items.map((it) => (
          <Card key={it.q}>
            <h2 className="text-base font-bold text-[#2D1614]">{it.q}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5C3A35]">{it.a}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * PRIVACY POLICY & TERMS
 * ============================================================================ */
export const PrivacyPolicyPage: React.FC = () => (
  <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-5 text-sm leading-relaxed text-[#5C3A35]">
    <div className="flex items-center gap-2 text-[#059669] font-bold text-xs uppercase">
      <ShieldCheck className="h-4 w-4" /> Data Protection &amp; Minimal Collection
    </div>
    <h1 className="text-3xl font-bold text-[#2D1614]">Privacy Policy</h1>
    <p>
      <strong>Invisible Donut Lab</strong> collects only the information necessary to fulfill B2B Medu Vada supply agreements, process direct mini donut pre-orders, verify UPI UTR references, and send transactional order notifications.
    </p>
    <p>
      Account credentials are protected using salted cryptographic password hashes. Session tokens are stored only in your browser’s temporary <code>sessionStorage</code> and expire automatically. We do not sell customer data or run third-party advertising trackers.
    </p>
    <p>
      When optional AI operational summaries are triggered by the Admin, all customer and vendor personally identifiable information (names, phones, emails) is stripped before analysis.
    </p>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-5 text-sm leading-relaxed text-[#5C3A35]">
    <h1 className="text-3xl font-bold text-[#2D1614]">Terms &amp; Conditions</h1>
    <p>
      <strong>B2B Morning Supply:</strong> Minimum standing order is {BRAND_CONFIG.b2bMinDailyQty} pieces per active day. Next-morning quantity overrides must be submitted before 8:00 PM IST. Unless explicitly granted credit by Admin, deliveries are settled on Cash or verified UPI upon morning handoff.
    </p>
    <p>
      <strong>B2C Direct Pre-Orders:</strong> Fresh mini donut boxes are prepared to order during the 2:00 PM – 8:00 PM IST shift. Orders requiring UPI verification enter production once payment reference or confirmation is verified by the kitchen team.
    </p>
  </div>
);
