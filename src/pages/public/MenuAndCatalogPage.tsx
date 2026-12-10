import React, { useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  Gift,
  Info,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
} from 'lucide-react';
import {
  buildUpiIntentUri,
  buildViralInviteUrl,
  buildWhatsAppUrl,
  calculateDirectDeliveryFee,
  formatInr,
  getIstDateString,
  roundCurrency,
} from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { Product, RoutePath } from '../../types';
import { ProductBoxArtwork } from '../../components/illustrations/BrandVisuals';
import {
  Badge,
  Button,
  Card,
  InputField,
  Modal,
  SelectField,
  TextareaField,
} from '../../components/ui/CommonUI';

const CATEGORY_HIGHLIGHTS = [
  { label: 'Classics (Vanilla, Cinnamon, Powdered)', color: '#FDE68A' },
  { label: 'Chocolate Lab (Belgian, Dark, Sprinkle)', color: '#4A2511' },
  { label: 'Signature Lab (Strawberry, Cookies & Cream, Salted Caramel)', color: '#FF2E7E' },
];

type MenuFilter = 'B2C_ALL' | 'CLASSICS' | 'CHOCOLATE_LAB' | 'SIGNATURE_LAB' | 'B2B_VADA';

interface CartLine {
  product: Product;
  qty: number;
  glaze_theme: string;
}

export const MenuAndCatalogPage: React.FC<{ onNavigate: (path: RoutePath) => void }> = ({
  onNavigate,
}) => {
  const { products, settings, user, backendConfigured } = useAuth();
  const { showToast } = useToast();

  const istToday = useMemo(() => getIstDateString(0), []);
  const [filter, setFilter] = useState<MenuFilter>('B2C_ALL');
  const [qtyByProd, setQtyByProd] = useState<Record<string, number>>({});
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [giftNote, setGiftNote] = useState('');
  const [orderDate, setOrderDate] = useState(() => getIstDateString(0));
  const [deliverySlot, setDeliverySlot] = useState('4:00 PM - 6:00 PM IST');
  const [fulfillmentType, setFulfillmentType] = useState<'PICKUP_GARIA' | 'LOCAL_DELIVERY'>('PICKUP_GARIA');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [placedOrderTotal, setPlacedOrderTotal] = useState<number>(0);

  const visibleProducts = useMemo(() => {
    return products.filter((p) => {
      const cat = String(p.category || '').toLowerCase();
      if (filter === 'B2B_VADA') return p.channel === 'B2B_VADA';
      if (filter === 'CLASSICS') return p.channel === 'B2C_DONUT' && cat.includes('classic');
      if (filter === 'CHOCOLATE_LAB') return p.channel === 'B2C_DONUT' && cat.includes('chocolate');
      if (filter === 'SIGNATURE_LAB') return p.channel === 'B2C_DONUT' && cat.includes('signature');
      return p.channel === 'B2C_DONUT';
    });
  }, [products, filter]);

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, line) => sum + roundCurrency(line.product.base_price_inr * line.qty), 0),
    [cart]
  );

  const deliveryCalc = useMemo(
    () =>
      calculateDirectDeliveryFee(
        cartSubtotal,
        fulfillmentType,
        settings.local_delivery_fee_inr,
        settings.free_delivery_threshold_inr
      ),
    [cartSubtotal, fulfillmentType, settings.local_delivery_fee_inr, settings.free_delivery_threshold_inr]
  );

  const cartTotal = roundCurrency(cartSubtotal + deliveryCalc.deliveryFeeInr);

  const freeDeliveryProgressPct = useMemo(() => {
    if (deliveryCalc.isFreeDelivery) return 100;
    return Math.min(100, Math.round((cartSubtotal / deliveryCalc.freeThresholdInr) * 100));
  }, [cartSubtotal, deliveryCalc]);

  const adjustCardQty = (productId: string, delta: number) => {
    setQtyByProd((prev) => {
      const current = prev[productId] || 1;
      const next = Math.max(1, Math.min(20, current + delta));
      return { ...prev, [productId]: next };
    });
  };

  const addToCart = (product: Product) => {
    if (product.channel !== 'B2C_DONUT') {
      onNavigate('/b2b-supply');
      return;
    }
    const addQty = qtyByProd[product.product_id] || 1;
    const summaryLabel = `${product.category} • ${product.pack_size_pcs} Pcs Pack`;

    setCart((prev) => {
      const idx = prev.findIndex((l) => l.product.product_id === product.product_id);
      if (idx >= 0) {
        return prev.map((l, i) => (i === idx ? { ...l, qty: Math.min(50, l.qty + addQty) } : l));
      }
      return [...prev, { product, qty: addQty, glaze_theme: summaryLabel }];
    });
    showToast(`Added ${addQty}× ${product.name} to your order.`, 'success');
  };

  const updateCartQty = (index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((line, idx) => (idx === index ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0)
    );
  };

  const handleShareProduct = async (product: Product) => {
    const inviteUrl = user?.referral_code
      ? buildViralInviteUrl(user.referral_code, '/menu')
      : window.location.href;
    const shareText = `Check out ${product.name} (${formatInr(product.base_price_inr, false)}) from Invisible Donut Lab in Garia! Order direct at 0% markup:`;

    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text: shareText, url: inviteUrl });
        return;
      } catch {
        // Cancelled
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${inviteUrl}`);
      showToast('Product invite link copied to clipboard!', 'info');
    } catch {
      window.open(buildWhatsAppUrl(settings.whatsapp_number, `${shareText} ${inviteUrl}`), '_blank', 'noopener,noreferrer');
    }
  };

  const buildCartWhatsAppHref = () => {
    const lines = cart.map(
      (c) => `• ${c.qty}x ${c.product.name} = ${formatInr(c.product.base_price_inr * c.qty, false)}`
    );
    const msg =
      `Hi Invisible Donut Lab! I'd like to pre-order directly (0% app markup):\n` +
      lines.join('\n') +
      `\nSubtotal: ${formatInr(cartSubtotal)}` +
      (fulfillmentType === 'LOCAL_DELIVERY'
        ? `\nDelivery Fee (Garia): ${deliveryCalc.deliveryFeeInr === 0 ? 'FREE' : formatInr(deliveryCalc.deliveryFeeInr)}`
        : '\nFulfillment: Pickup at Boalia Kitchen (Free)') +
      `\nFinal Total: ${formatInr(cartTotal)}` +
      `\nDate: ${orderDate} | Slot: ${deliverySlot}` +
      (giftNote ? `\nGift Box Note: "${giftNote}"` : '');
    return buildWhatsAppUrl(settings.whatsapp_number, msg);
  };

  const handlePlaceDirectOrder = async () => {
    if (cart.length === 0) return;
    if (!backendConfigured) {
      showToast('Backend URL is not configured yet. Use WhatsApp Direct Order or configure VITE_GAS_WEBAPP_URL.', 'warning');
      return;
    }
    if (!user) {
      showToast('Please sign in or register a customer account to track your direct pre-order.', 'info');
      onNavigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.placeDirectB2COrder({
        order_date: orderDate,
        delivery_slot: deliverySlot,
        fulfillment_type: fulfillmentType,
        gift_note: giftNote,
        items: cart.map((c) => ({
          product_id: c.product.product_id,
          qty: c.qty,
          glaze_theme: c.glaze_theme,
        })),
      });
      setPlacedOrderId(res.order.b2c_order_id);
      setPlacedOrderTotal(res.order.gross_amount_inr);
      setCart([]);
      setGiftNote('');
      showToast('Direct pre-order placed successfully!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to place order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const upiLink = placedOrderId
    ? buildUpiIntentUri(
        settings.upi_vpa,
        settings.business_name,
        placedOrderTotal,
        `IDL-${placedOrderId.slice(0, 8)}`
      )
    : '';

  const postOrderViralWhatsApp = useMemo(() => {
    if (!placedOrderId) return '';
    const ref = user?.referral_code || '';
    const inviteUrl = ref ? buildViralInviteUrl(ref, '/menu') : window.location.href;
    const msg =
      `🍩 Just ordered warm fresh mini donuts from Invisible Donut Lab in Garia! ` +
      `Order directly to skip food app markup (or pool ₹${deliveryCalc.freeThresholdInr}+ with friends for FREE delivery): ${inviteUrl}`;
    return buildWhatsAppUrl('', msg);
  }, [placedOrderId, user?.referral_code, deliveryCalc.freeThresholdInr]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="rounded-3xl border border-[#FFC9E1] bg-gradient-to-r from-[#FFF8C9] via-[#FFE4F0]/65 to-[#ECFDF5] p-6 sm:p-8 shadow-box">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge tone="berry">
              <Sparkles className="h-3.5 w-3.5" /> 2:00 PM – 8:00 PM IST • Standardized 6-Piece Packs
            </Badge>
            <h1 className="mt-2 text-3xl font-bold text-[#2D1614] sm:text-4xl">
              Fresh Mini Donut 6-Piece Packs
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#5C3A35]">
              Every flavour is packed fresh in our signature <strong>6-piece box</strong> across 3 categories. Pool <strong>{formatInr(deliveryCalc.freeThresholdInr, false)}+</strong> with friends or coworkers for <strong>FREE Garia delivery</strong> (0% app markup).
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {CATEGORY_HIGHLIGHTS.map((cat) => (
                <span
                  key={cat.label}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#2D1614] border border-[#EADBC6]"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.label}
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {settings.zomato_url && (
              <a
                href={settings.zomato_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADBC6] bg-white px-4 py-2 text-xs font-bold text-[#2D1614] hover:bg-[#F6EFE4]"
              >
                Order on Zomato <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {settings.swiggy_url && (
              <a
                href={settings.swiggy_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADBC6] bg-white px-4 py-2 text-xs font-bold text-[#2D1614] hover:bg-[#F6EFE4]"
              >
                Order on Swiggy <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { key: 'B2C_ALL' as const, label: 'All 6-Pc Donuts' },
            { key: 'CLASSICS' as const, label: '🍩 Classics' },
            { key: 'CHOCOLATE_LAB' as const, label: '🍫 Chocolate Lab' },
            { key: 'SIGNATURE_LAB' as const, label: '🍓 Signature Lab' },
            { key: 'B2B_VADA' as const, label: '☀️ Morning Medu Vada (B2B)' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                filter === tab.key
                  ? 'bg-[#FF2E7E] text-white shadow-sm'
                  : 'bg-white text-[#5C3A35] border border-[#EADBC6] hover:bg-[#F6EFE4]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Product Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
          {visibleProducts.length === 0 ? (
            <Card className="sm:col-span-2 text-center py-10">
              <p className="text-sm font-bold text-[#2D1614]">No items matched this category yet.</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => setFilter('B2C_ALL')}>
                Show All 6-Pc Donuts
              </Button>
            </Card>
          ) : (
            visibleProducts.map((prod) => {
              const isB2C = prod.channel === 'B2C_DONUT';
              const cardQty = qtyByProd[prod.product_id] || 1;

              return (
                <Card key={prod.product_id} className="flex flex-col justify-between transition hover:-translate-y-0.5">
                  <div>
                    <ProductBoxArtwork
                      imageKey={prod.image_key}
                      name={prod.name}
                      packSize={prod.pack_size_pcs}
                    />
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <Badge tone={isB2C ? 'berry' : 'amber'}>
                        {prod.pack_size_pcs} Pcs • {prod.category}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailProduct(prod)}
                          aria-label={`View specs for ${prod.name}`}
                          className="rounded-lg p-1.5 text-[#5C3A35] hover:bg-[#F6EFE4] cursor-pointer"
                        >
                          <Info className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShareProduct(prod)}
                          aria-label={`Share ${prod.name}`}
                          className="rounded-lg p-1.5 text-[#5C3A35] hover:bg-[#F6EFE4] cursor-pointer"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 flex items-baseline justify-between gap-2">
                      <h2 className="text-lg font-bold text-[#2D1614]">{prod.name}</h2>
                      <span className="num-tabular text-xl font-extrabold text-[#FF2E7E]">
                        {formatInr(prod.base_price_inr, false)}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#5C3A35]">{prod.description}</p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {prod.flavors.map((fl) => (
                        <span
                          key={fl}
                          className="rounded-full bg-[#F6EFE4] px-2.5 py-0.5 text-[11px] font-semibold text-[#2D1614]"
                        >
                          {fl}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-[#F6EFE4] pt-4">
                    {isB2C && (
                      <div className="inline-flex items-center rounded-xl border border-[#D8C09E] bg-white px-2 py-1.5">
                        <button
                          type="button"
                          onClick={() => adjustCardQty(prod.product_id, -1)}
                          aria-label={`Decrease box quantity for ${prod.name}`}
                          className="p-1 text-[#5C3A35] hover:text-[#2D1614] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="num-tabular min-w-[24px] text-center text-xs font-extrabold text-[#2D1614]">
                          {cardQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustCardQty(prod.product_id, 1)}
                          aria-label={`Increase box quantity for ${prod.name}`}
                          className="p-1 text-[#5C3A35] hover:text-[#2D1614] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                    <Button
                      className="flex-1"
                      variant={isB2C ? 'primary' : 'amber'}
                      leftIcon={isB2C ? <Plus className="h-4 w-4" /> : undefined}
                      onClick={() => addToCart(prod)}
                    >
                      {isB2C ? `Add ${cardQty} Pack${cardQty > 1 ? 's' : ''}` : 'B2B Partner Info'}
                    </Button>
                    <Button variant="outline" size="md" onClick={() => setDetailProduct(prod)}>
                      Specs
                    </Button>
                  </div>
                </Card>
              );
            })
          )}
        </div>

        {/* Sticky Direct Pre-Order & Group-Buy Upsell Builder */}
        <div className="lg:col-span-4">
          <Card className="sticky top-24 border-2 border-[#FFC9E1] bg-[#FFFDF9]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFE4F0] text-[#FF2E7E]">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#2D1614]">Direct Box Order</h2>
                  <p className="text-[11px] font-semibold text-[#059669]">0% Platform Commission</p>
                </div>
              </div>
              <Badge tone="mint">
                {cart.reduce((s, c) => s + c.qty, 0)} pack(s) •{' '}
                {cart.reduce((s, c) => s + c.qty * c.product.pack_size_pcs, 0)} pcs
              </Badge>
            </div>

            {/* Viral Group-Buy Free-Delivery Progress Bar */}
            {fulfillmentType === 'LOCAL_DELIVERY' && cartSubtotal > 0 && (
              <div className="mt-4 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-xs">
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1 text-[#065F46]">
                    <Truck className="h-3.5 w-3.5" />
                    {deliveryCalc.isFreeDelivery
                      ? 'FREE Hyperlocal Garia Delivery Unlocked! 🎉'
                      : `Add ${formatInr(deliveryCalc.freeThresholdDeficit)} for FREE Delivery`}
                  </span>
                  <span className="num-tabular text-[#065F46]">{freeDeliveryProgressPct}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white border border-[#A7F3D0]">
                  <div
                    style={{ width: `${freeDeliveryProgressPct}%` }}
                    className="h-full bg-[#059669] transition-all"
                  />
                </div>
                {!deliveryCalc.isFreeDelivery && (
                  <p className="mt-1 text-[11px] text-[#065F46]">
                    Tip: Pool 3–4 packs with neighbours or coworkers to reach {formatInr(deliveryCalc.freeThresholdInr, false)}!
                  </p>
                )}
              </div>
            )}

            {cart.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-[#D8C09E] bg-white p-6 text-center">
                <Gift className="mx-auto h-8 w-8 text-[#FF2E7E]" />
                <p className="mt-2 text-sm font-semibold text-[#2D1614]">Your box cart is empty</p>
                <p className="mt-1 text-xs text-[#5C3A35]">
                  Add 6-piece packs from Classics, Chocolate Lab, or Signature Lab—mix packs freely for 12 or 24-piece parties!
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {cart.map((line, idx) => (
                    <div
                      key={`${line.product.product_id}-${idx}`}
                      className="rounded-xl border border-[#EADBC6] bg-white p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[#2D1614]">{line.product.name}</p>
                          <p className="text-[11px] text-[#8C6660]">{line.glaze_theme}</p>
                        </div>
                        <button
                          type="button"
                          aria-label="Remove item"
                          onClick={() => updateCartQty(idx, -line.qty)}
                          className="text-[#8C6660] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 rounded-lg border border-[#EADBC6] px-2 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(idx, -1)}
                            aria-label="Decrease quantity"
                            className="p-0.5 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="num-tabular text-xs font-bold">{line.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(idx, 1)}
                            aria-label="Increase quantity"
                            className="p-0.5 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="num-tabular text-xs font-extrabold text-[#2D1614]">
                          {formatInr(line.product.base_price_inr * line.qty)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <TextareaField
                  label="Custom Gift Card / Box Note (Optional)"
                  rows={2}
                  maxLength={120}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder='e.g. "Happy Birthday!", "Someone is thinking about you!"'
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Order Date (IST)"
                    type="date"
                    value={orderDate}
                    min={istToday}
                    onChange={(e) => setOrderDate(e.target.value)}
                  />
                  <SelectField
                    label="Afternoon Slot"
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                    options={[
                      { value: '2:00 PM - 4:00 PM IST', label: '2:00 PM – 4:00 PM' },
                      { value: '4:00 PM - 6:00 PM IST', label: '4:00 PM – 6:00 PM' },
                      { value: '6:00 PM - 8:00 PM IST', label: '6:00 PM – 8:00 PM' },
                    ]}
                  />
                </div>

                <SelectField
                  label="Fulfillment Mode"
                  value={fulfillmentType}
                  onChange={(e) =>
                    setFulfillmentType(e.target.value as 'PICKUP_GARIA' | 'LOCAL_DELIVERY')
                  }
                  options={[
                    { value: 'PICKUP_GARIA', label: 'Pickup — Boalia, Garia Kitchen (Free)' },
                    {
                      value: 'LOCAL_DELIVERY',
                      label: `Local Delivery — ${formatInr(settings.local_delivery_fee_inr)} (FREE over ${formatInr(settings.free_delivery_threshold_inr)})`,
                    },
                  ]}
                />

                {/* Subtotal, Delivery Fee & Final Total */}
                <div className="space-y-1.5 border-t border-[#EADBC6] pt-3 text-xs">
                  <div className="flex items-center justify-between text-[#5C3A35]">
                    <span>Items Subtotal</span>
                    <span className="num-tabular font-bold">{formatInr(cartSubtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#5C3A35]">
                    <span>Delivery Fee ({fulfillmentType === 'LOCAL_DELIVERY' ? 'Garia Rider' : 'Pickup'})</span>
                    <span className="num-tabular font-bold">
                      {fulfillmentType === 'PICKUP_GARIA' || deliveryCalc.deliveryFeeInr === 0 ? (
                        <span className="text-[#059669]">FREE</span>
                      ) : (
                        formatInr(deliveryCalc.deliveryFeeInr)
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-dashed border-[#EADBC6] pt-2 text-sm font-bold text-[#2D1614]">
                    <span>Total Payable</span>
                    <span className="num-tabular text-xl font-extrabold text-[#FF2E7E]">
                      {formatInr(cartTotal)}
                    </span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  loading={submitting}
                  onClick={handlePlaceDirectOrder}
                >
                  {user ? 'Place Direct Pre-Order' : 'Sign In & Place Direct Order'}
                </Button>

                <a
                  href={buildCartWhatsAppHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs font-bold text-[#065F46] hover:bg-[#D1FAE5] transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send This Exact Order via WhatsApp
                </a>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Box Specification & Details Modal */}
      <Modal
        open={Boolean(detailProduct)}
        onClose={() => setDetailProduct(null)}
        title={detailProduct?.name || 'Offering Specifications'}
      >
        {detailProduct && (
          <div className="space-y-4">
            <ProductBoxArtwork
              imageKey={detailProduct.image_key}
              name={detailProduct.name}
              packSize={detailProduct.pack_size_pcs}
            />
            <div className="flex items-center justify-between">
              <Badge tone={detailProduct.channel === 'B2B_VADA' ? 'amber' : 'berry'}>
                SKU: {detailProduct.sku} • {detailProduct.pack_size_pcs} Pieces
              </Badge>
              <span className="num-tabular text-xl font-extrabold text-[#FF2E7E]">
                {formatInr(detailProduct.base_price_inr)}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#5C3A35]">{detailProduct.description}</p>
            <div className="rounded-xl border border-[#EADBC6] bg-[#FFFDF9] p-3.5 text-xs space-y-1.5 text-[#5C3A35]">
              <p className="font-bold text-[#2D1614]">Included Flavours / Specs:</p>
              <div className="flex flex-wrap gap-1.5">
                {detailProduct.flavors.map((fl) => (
                  <span key={fl} className="rounded-full bg-[#FFE4F0] px-2.5 py-0.5 font-semibold text-[#BE1255]">
                    {fl}
                  </span>
                ))}
              </div>
              <p className="pt-2">
                {detailProduct.channel === 'B2B_VADA'
                  ? '• Portion: 20g raw batter | Fried at 175°C in Dedicated Drum A | 06:15–07:15 AM Thermal Drop.'
                  : '• Standardized 6-Piece Pack • 100% Eggless • Fried at 180°C in Sweet Drum B • Packed on greaseproof liner in Room 2.'}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => handleShareProduct(detailProduct)} leftIcon={<Share2 className="h-4 w-4" />}>
                Share
              </Button>
              <Button
                variant={detailProduct.channel === 'B2B_VADA' ? 'amber' : 'primary'}
                onClick={() => {
                  const target = detailProduct;
                  setDetailProduct(null);
                  addToCart(target);
                }}
              >
                {detailProduct.channel === 'B2B_VADA' ? 'Go to B2B Program' : 'Add Pack to Order'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Direct Pre-Order Confirmation, Zero-Fee UPI & 1-Tap Viral WhatsApp Share Modal */}
      <Modal
        open={Boolean(placedOrderId)}
        onClose={() => setPlacedOrderId(null)}
        title="Pre-Order Received — Complete Zero-Fee UPI"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-[#ECFDF5] p-4 border border-[#A7F3D0]">
            <Check className="h-6 w-6 text-[#059669]" />
            <div>
              <p className="text-sm font-bold text-[#065F46]">
                Order #{placedOrderId?.slice(0, 8).toUpperCase()} Registered
              </p>
              <p className="num-tabular text-xs text-[#065F46]">
                Amount Payable: {formatInr(placedOrderTotal)} (0% aggregator fee)
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#EADBC6] bg-[#FFFDF9] p-4 text-sm text-[#5C3A35]">
            <p className="font-bold text-[#2D1614]">How to Pay via UPI:</p>
            <p className="mt-1">
              Pay <strong>{formatInr(placedOrderTotal)}</strong> to UPI ID:{' '}
              <code className="rounded bg-[#FFE4F0] px-2 py-0.5 font-bold text-[#BE1255]">
                {settings.upi_vpa || 'Ask kitchen on WhatsApp'}
              </code>
            </p>
            {upiLink && (
              <a
                href={upiLink}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#059669] px-4 py-2 text-xs font-bold text-white hover:bg-[#047857]"
              >
                Open UPI App Now
              </a>
            )}
            <p className="mt-3 text-xs">
              After paying, open <strong>My Orders</strong> to submit your 12-digit UPI UTR reference for verification.
            </p>
          </div>

          {/* 1-Tap Viral WhatsApp Post-Order Share */}
          {postOrderViralWhatsApp && (
            <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#065F46]">
                  Share with Friends &amp; WhatsApp Groups 🎉
                </span>
                <Badge tone="mint">Earn Referrals</Badge>
              </div>
              <p className="text-xs text-[#065F46]">
                Tell your Kolkata friends about fresh mini donuts! Your referral link is attached automatically.
              </p>
              <a
                href={postOrderViralWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#047857] transition shadow-xs"
              >
                <MessageCircle className="h-4 w-4" /> Share on WhatsApp Now
              </a>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setPlacedOrderId(null)}>
              Continue Browsing
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setPlacedOrderId(null);
                onNavigate('/customer/dashboard');
              }}
            >
              Go to My Orders
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
