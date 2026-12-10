import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Gift,
  MessageCircle,
  Plus,
  RefreshCw,
  ShoppingBag,
  Ticket,
} from 'lucide-react';
import {
  buildUpiIntentUri,
  buildViralInviteUrl,
  buildWhatsAppUrl,
  formatInr,
} from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { CustomerDashboardData, RoutePath } from '../../types';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  InputField,
  SelectField,
  SkeletonBlock,
  StatCard,
  StatusBadge,
  TextareaField,
} from '../../components/ui/CommonUI';

export const CustomerPortalPage: React.FC<{ onNavigate: (path: RoutePath) => void }> = ({
  onNavigate,
}) => {
  const { user, settings } = useAuth();
  const { showToast } = useToast();

  const [data, setData] = useState<CustomerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [utrInputs, setUtrInputs] = useState<Record<string, string>>({});
  const [submittingUtrId, setSubmittingUtrId] = useState<string | null>(null);

  const [topic, setTopic] = useState('CATERING');
  const [ticketMsg, setTicketMsg] = useState('');
  const [sendingTicket, setSendingTicket] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getCustomerDashboard();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customer dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleUtrSubmit = async (orderId: string) => {
    const utr = (utrInputs[orderId] || '').trim();
    if (utr.length < 6) {
      showToast('Enter a valid UPI UTR / transaction reference.', 'warning');
      return;
    }
    setSubmittingUtrId(orderId);
    try {
      await api.submitCustomerUtr({ b2c_order_id: orderId, utr_ref: utr });
      showToast('UTR submitted! Kitchen team will verify your payment.', 'success');
      await loadDashboard();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to submit UTR.', 'error');
    } finally {
      setSubmittingUtrId(null);
    }
  };

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingTicket(true);
    try {
      await api.submitCustomerTicket({ topic, message: ticketMsg });
      setTicketMsg('');
      showToast('Support ticket created!', 'success');
      await loadDashboard();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not send ticket.', 'error');
    } finally {
      setSendingTicket(false);
    }
  };

  const inviteLink = user?.referral_code
    ? buildViralInviteUrl(user.referral_code, '/menu')
    : window.location.href;

  const copyReferral = async () => {
    if (!user?.referral_code) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      showToast('Personal invitation link copied to clipboard!', 'info');
    } catch {
      showToast(`Your invite link: ${inviteLink}`, 'info');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <SkeletonBlock className="h-24 w-full" />
        <SkeletonBlock className="h-60 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Card className="text-center space-y-3">
          <AlertTriangle className="mx-auto h-10 w-10 text-[#DC2626]" />
          <h2 className="text-lg font-bold text-[#2D1614]">Unable to Load Your Portal</h2>
          <p className="text-sm text-[#5C3A35]">{error}</p>
          <Button onClick={loadDashboard} leftIcon={<RefreshCw className="h-4 w-4" />}>
            Retry
          </Button>
        </Card>
      </div>
    );
  }

  const { orders, referrals, tickets } = data;
  const shareWhatsApp = buildWhatsAppUrl(
    '',
    `🍩 Order warm eggless Mini Donuts from Invisible Donut Lab in Garia! ` +
      `Order directly (0% app markup) or pool ₹${settings.free_delivery_threshold_inr}+ with friends for FREE delivery: ${inviteLink}`
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#FFC9E1] bg-gradient-to-r from-[#FFF8C9] to-[#FFE4F0] p-6">
        <div>
          <Badge tone="berry">B2C Direct Member</Badge>
          <h1 className="mt-2 text-2xl font-bold text-[#2D1614] sm:text-3xl">
            Hello, {user?.full_name}!
          </h1>
          <p className="text-xs text-[#5C3A35]">
            Track your direct 0%-commission mini donut boxes, submit UPI references, and share group-buy invite links.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={loadDashboard} leftIcon={<RefreshCw className="h-4 w-4" />}>
            Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => onNavigate('/menu')} leftIcon={<Plus className="h-4 w-4" />}>
            New Donut Box Order
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Direct Orders"
          value={orders.length}
          sublabel="0% aggregator markup"
          accent="berry"
          icon={<ShoppingBag className="h-5 w-5" />}
        />
        <StatCard
          label="Friends Referred"
          value={referrals.length}
          sublabel={`Code: ${user?.referral_code}`}
          accent="mint"
          icon={<Gift className="h-5 w-5" />}
        />
        <StatCard
          label="Support Tickets"
          value={tickets.length}
          sublabel="Direct kitchen help"
          accent="sprinkle"
          icon={<Ticket className="h-5 w-5" />}
        />
      </div>

      {/* Orders List */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <h2 className="text-xl font-bold text-[#2D1614]">My Direct Pre-Orders</h2>
          {orders.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-6 w-6" />}
              title="No Direct Box Pre-Orders Yet"
              description="Order fresh 6-piece mini donut packs directly from our Garia kitchen at 0% delivery-app markup."
              action={
                <Button variant="primary" onClick={() => onNavigate('/menu')}>
                  Browse Menu &amp; Order
                </Button>
              }
            />
          ) : (
            orders.map((ord) => {
              let parsedItems: {
                items?: Array<{ name: string; qty: number; glaze_theme?: string }>;
                gift_note?: string;
                subtotal_inr?: number;
                delivery_fee_inr?: number;
              } = {};
              try {
                parsedItems = JSON.parse(ord.items_json || '{}');
              } catch {
                parsedItems = {};
              }
              const upiLink = buildUpiIntentUri(
                settings.upi_vpa,
                settings.business_name,
                ord.gross_amount_inr,
                `IDL-${ord.b2c_order_id.slice(0, 8)}`
              );

              return (
                <Card key={ord.b2c_order_id} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#8C6660]">
                        ORDER #{ord.b2c_order_id.slice(0, 8).toUpperCase()}
                      </span>
                      <p className="text-sm font-bold text-[#2D1614]">
                        {ord.order_date} • {ord.delivery_slot}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={ord.order_status} />
                      <StatusBadge status={ord.payment_status} />
                      <span className="num-tabular text-base font-extrabold text-[#FF2E7E]">
                        {formatInr(ord.gross_amount_inr)}
                      </span>
                    </div>
                  </div>

                  {parsedItems.items && parsedItems.items.length > 0 && (
                    <ul className="space-y-1 rounded-xl bg-[#FFFDF9] p-3 text-xs text-[#5C3A35] border border-[#F6EFE4]">
                      {parsedItems.items.map((it, idx) => (
                        <li key={idx}>
                          • <strong>{it.qty}×</strong> {it.name}{' '}
                          {it.glaze_theme ? <span className="text-[#8C6660]">({it.glaze_theme})</span> : null}
                        </li>
                      ))}
                      {parsedItems.delivery_fee_inr !== undefined && (
                        <li className="pt-1 font-semibold text-[#8C6660]">
                          🛵 Delivery Fee:{' '}
                          {parsedItems.delivery_fee_inr === 0 ? (
                            <span className="text-[#059669]">FREE</span>
                          ) : (
                            formatInr(parsedItems.delivery_fee_inr)
                          )}
                        </li>
                      )}
                      {parsedItems.gift_note && (
                        <li className="pt-1 font-semibold text-[#BE1255]">
                          🎁 Gift Note: &ldquo;{parsedItems.gift_note}&rdquo;
                        </li>
                      )}
                    </ul>
                  )}

                  {ord.payment_status === 'PENDING' && (
                    <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 space-y-2">
                      <p className="text-xs text-[#92400E]">
                        Pay via UPI to <strong>{settings.upi_vpa || 'Kitchen UPI'}</strong> &amp; submit UTR below:
                      </p>
                      <div className="flex flex-wrap items-end gap-2">
                        {upiLink && (
                          <a
                            href={upiLink}
                            className="rounded-xl bg-[#059669] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#047857]"
                          >
                            Open UPI App
                          </a>
                        )}
                        <div className="flex-1 min-w-[160px]">
                          <InputField
                            label="12-Digit UTR Reference"
                            value={utrInputs[ord.b2c_order_id] || ''}
                            onChange={(e) =>
                              setUtrInputs((prev) => ({ ...prev, [ord.b2c_order_id]: e.target.value }))
                            }
                            placeholder="Enter UTR #"
                          />
                        </div>
                        <Button
                          size="md"
                          variant="primary"
                          loading={submittingUtrId === ord.b2c_order_id}
                          onClick={() => handleUtrSubmit(ord.b2c_order_id)}
                        >
                          Submit UTR
                        </Button>
                      </div>
                    </div>
                  )}

                  {ord.utr_ref && (
                    <p className="text-xs text-[#5C3A35]">
                      Recorded UTR: <code className="font-bold">{ord.utr_ref}</code>
                    </p>
                  )}
                </Card>
              );
            })
          )}
        </div>

        {/* Right Sidebar: Viral Invites & Support */}
        <div className="space-y-6 lg:col-span-4">
          <Card className="bg-[#ECFDF5]/60 border-[#A7F3D0]">
            <h3 className="text-base font-bold text-[#065F46]">Share With Friends &amp; Groups</h3>
            <p className="mt-1 text-xs text-[#065F46]">
              Share your personal invite link in Kolkata WhatsApp groups. Friends who click get your code auto-applied!
            </p>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3.5 py-2 border border-[#A7F3D0]">
              <code className="font-bold text-xs text-[#2D1614] truncate max-w-[200px]">
                {user?.referral_code}
              </code>
              <button
                type="button"
                onClick={copyReferral}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#059669] cursor-pointer shrink-0 ml-2"
              >
                <Copy className="h-3.5 w-3.5" /> Copy Link
              </button>
            </div>
            <a
              href={shareWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-3 py-2 text-xs font-bold text-white hover:bg-[#047857]"
            >
              <MessageCircle className="h-4 w-4" /> Share on WhatsApp
            </a>
          </Card>

          <Card>
            <h3 className="text-base font-bold text-[#2D1614]">Need Help or Custom Party Box?</h3>
            <form onSubmit={handleTicketSubmit} className="mt-3 space-y-3">
              <SelectField
                label="Topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                options={[
                  { value: 'CATERING', label: 'Party / Celebration Box Request' },
                  { value: 'ORDER_ISSUE', label: 'Existing Order Help' },
                  { value: 'GENERAL', label: 'General Question' },
                ]}
              />
              <TextareaField
                label="Message"
                rows={3}
                required
                value={ticketMsg}
                onChange={(e) => setTicketMsg(e.target.value)}
                placeholder="Ask about flavours, party counts, or slot timing..."
              />
              <Button type="submit" variant="secondary" size="sm" className="w-full" loading={sendingTicket}>
                Send to Kitchen Team
              </Button>
            </form>

            {tickets.length > 0 && (
              <div className="mt-4 space-y-2 border-t border-[#F6EFE4] pt-3">
                <p className="text-xs font-bold text-[#5C3A35]">Your Tickets</p>
                {tickets.slice(0, 4).map((t) => (
                  <div key={t.ticket_id} className="rounded-xl bg-[#FFFDF9] p-2.5 text-xs border border-[#F6EFE4]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{t.topic}</span>
                      <StatusBadge status={t.status} />
                    </div>
                    <p className="mt-1 text-[#5C3A35] line-clamp-2">{t.message}</p>
                    {t.admin_reply && (
                      <p className="mt-1 rounded bg-[#ECFDF5] p-1.5 text-[#065F46]">
                        Reply: {t.admin_reply}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
