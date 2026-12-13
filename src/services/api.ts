import { GAS_WEBAPP_URL, isBackendConfigured } from '../config/appConfig';
import {
  AdminOverviewData,
  AiInsightResponse,
  ApiResponse,
  AuthSessionData,
  B2BOrder,
  B2BOrderOverride,
  B2BVendor,
  B2COrder,
  CustomerDashboardData,
  InventoryItem,
  LedgerEntry,
  Product,
  ProductionBatch,
  PublicBootstrapData,
  ReferralRecord,
  SupportTicket,
  TriggerInfo,
  VendorDashboardData,
} from '../types';

const SESSION_TOKEN_KEY = 'idl_session_token_v1';

export class ApiClientError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
  }
}

export function getStoredSessionToken(): string {
  try {
    return window.sessionStorage.getItem(SESSION_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredSessionToken(token: string): void {
  try {
    if (token) {
      window.sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    } else {
      window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
    }
  } catch {
    // Ignore storage restriction errors
  }
}

async function postAction<T>(
  action: string,
  payload: Record<string, unknown> = {},
  includeAuth = true
): Promise<T> {
  if (!isBackendConfigured()) {
    throw new ApiClientError(
      'BACKEND_NOT_CONFIGURED',
      'Google Apps Script Web App URL is not configured. Set VITE_GAS_WEBAPP_URL in .env or GitHub Actions variables.'
    );
  }

  const token = includeAuth ? getStoredSessionToken() : '';

  let response: Response;
  try {
    response = await fetch(GAS_WEBAPP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({ action, token, payload }),
      redirect: 'follow',
    });
  } catch (err) {
    throw new ApiClientError(
      'NETWORK_ERROR',
      err instanceof Error
        ? `Unable to reach Invisible Donut Lab backend: ${err.message}`
        : 'Network error communicating with backend.'
    );
  }

  let parsed: ApiResponse<T>;
  try {
    parsed = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ApiClientError(
      'INVALID_RESPONSE',
      `Backend returned an unreadable response (HTTP ${response.status}). Check GAS deployment permissions ("Anyone").`
    );
  }

  if (!parsed || parsed.ok !== true) {
    const errObj = parsed && 'error' in parsed ? parsed.error : null;
    const code = errObj?.code || 'SERVER_ERROR';
    const message = errObj?.message || 'Unexpected backend error.';
    if (code === 'AUTH_REQUIRED') {
      setStoredSessionToken('');
    }
    throw new ApiClientError(code, message);
  }

  return parsed.data;
}

export const api = {
  // Public
  getPublicBootstrap(): Promise<PublicBootstrapData> {
    return postAction<PublicBootstrapData>('public.bootstrap', {}, false);
  },

  submitPublicSupport(payload: {
    name: string;
    email: string;
    phone?: string;
    topic: string;
    message: string;
  }): Promise<{ ticket_id: string; status: string }> {
    return postAction('public.submitSupport', payload, false);
  },

  applyVendor(payload: {
    full_name: string;
    email: string;
    phone: string;
    password: string;
    business_name: string;
    stall_location: string;
    route_zone?: string;
    daily_qty: number;
    referred_by?: string;
  }): Promise<AuthSessionData> {
    return postAction('public.applyVendor', payload, false);
  },

  // Authentication
  bootstrapAdmin(payload: {
    full_name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<AuthSessionData> {
    return postAction('auth.bootstrapAdmin', payload, false);
  },

  registerCustomer(payload: {
    full_name: string;
    email: string;
    phone: string;
    password: string;
    referred_by?: string;
  }): Promise<AuthSessionData> {
    return postAction('auth.registerCustomer', payload, false);
  },

  login(payload: {
    email: string;
    password: string;
    portal?: 'ADMIN' | 'PUBLIC';
  }): Promise<AuthSessionData> {
    return postAction(
      'auth.login',
      {
        ...payload,
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 80) : 'web',
      },
      false
    );
  },

  logout(): Promise<{ loggedOut: boolean }> {
    return postAction('auth.logout', {}, true);
  },

  getMe(): Promise<{ user: AuthSessionData['user']; vendor: B2BVendor | null }> {
    return postAction('auth.me', {}, true);
  },

  // B2B Vendor Portal
  getVendorDashboard(): Promise<VendorDashboardData> {
    return postAction('vendor.getDashboard', {}, true);
  },

  updateVendorStanding(payload: {
    vendor_id?: string;
    standing_mon: number;
    standing_tue: number;
    standing_wed: number;
    standing_thu: number;
    standing_fri: number;
    standing_sat: number;
    standing_sun: number;
  }): Promise<{ vendor: B2BVendor }> {
    return postAction('vendor.updateStanding', payload, true);
  },

  submitVendorOverride(payload: {
    vendor_id?: string;
    target_date: string;
    requested_qty: number;
    reason?: string;
  }): Promise<{ override: B2BOrderOverride }> {
    return postAction('vendor.submitOverride', payload, true);
  },

  submitVendorUpiPayment(payload: {
    amount_inr: number;
    utr_ref: string;
  }): Promise<{ entry: LedgerEntry }> {
    return postAction('vendor.submitUpiPayment', payload, true);
  },

  // B2C Customer Portal
  getCustomerDashboard(): Promise<CustomerDashboardData> {
    return postAction('customer.getDashboard', {}, true);
  },

  placeDirectB2COrder(payload: {
    order_date: string;
    delivery_slot: string;
    fulfillment_type: 'PICKUP_GARIA' | 'LOCAL_DELIVERY';
    gift_note?: string;
    items: Array<{ product_id: string; qty: number; glaze_theme?: string }>;
  }): Promise<{ order: B2COrder }> {
    return postAction('customer.placeDirectOrder', payload, true);
  },

  submitCustomerUtr(payload: {
    b2c_order_id: string;
    utr_ref: string;
  }): Promise<{ order: B2COrder }> {
    return postAction('customer.submitUtr', payload, true);
  },

  submitCustomerTicket(payload: {
    topic: string;
    message: string;
  }): Promise<{ ticket: SupportTicket }> {
    return postAction('customer.submitTicket', payload, true);
  },

  // Admin Command Centre
  getAdminOverview(): Promise<AdminOverviewData> {
    return postAction('admin.getOverview', {}, true);
  },

  reviewVendor(payload: {
    vendor_id: string;
    approval_status: 'PENDING' | 'APPROVED' | 'PAUSED';
    unit_price_inr?: number;
    credit_limit_inr?: number;
  }): Promise<{ vendor: B2BVendor }> {
    return postAction('admin.reviewVendor', payload, true);
  },

  updateB2BDelivery(payload: {
    b2b_order_id: string;
    delivery_status: B2BOrder['delivery_status'];
    delivered_qty?: number;
    notes?: string;
    record_cod_cash?: boolean;
    payment_mode?: 'CASH' | 'UPI';
    utr_ref?: string;
  }): Promise<{ order: B2BOrder }> {
    return postAction('admin.updateB2BDelivery', payload, true);
  },

  logAggregatorOrder(payload: {
    source_channel: 'ZOMATO' | 'SWIGGY' | 'DIRECT_WEB';
    external_ref?: string;
    customer_name?: string;
    customer_phone?: string;
    order_date: string;
    delivery_slot?: string;
    summary?: string;
    gross_amount_inr: number;
    discount_inr?: number;
    commission_pct?: number;
    gst_inr?: number;
    packaging_inr?: number;
  }): Promise<{ order: B2COrder }> {
    return postAction('admin.logAggregatorOrder', payload, true);
  },

  updateB2COrder(payload: {
    b2c_order_id: string;
    order_status?: B2COrder['order_status'];
    payment_status?: B2COrder['payment_status'];
  }): Promise<{ order: B2COrder }> {
    return postAction('admin.updateB2COrder', payload, true);
  },

  logProductionBatch(payload: {
    batch_date: string;
    shift: ProductionBatch['shift'];
    planned_units: number;
    actual_units: number;
    wastage_units: number;
    raw_batter_kg: number;
    sanitation_verified: boolean;
    oil_change_verified: boolean;
    notes?: string;
  }): Promise<{ batch: ProductionBatch }> {
    return postAction('admin.logProductionBatch', payload, true);
  },

  upsertProduct(payload: Partial<Product> & {
    sku: string;
    name: string;
    channel: 'B2C_DONUT' | 'B2B_VADA';
    base_price_inr: number;
  }): Promise<{ product: Product }> {
    return postAction('admin.upsertProduct', payload, true);
  },

  addInventoryItem(payload: {
    item_name: string;
    shift_tag: 'MORNING' | 'EVENING' | 'SHARED';
    unit: 'KG' | 'LITRE' | 'PCS' | 'BOX';
    current_stock: number;
    reorder_level: number;
    unit_cost_inr: number;
    record_purchase_expense?: boolean;
    utr_ref?: string;
  }): Promise<{ item: InventoryItem }> {
    return postAction('admin.addInventoryItem', payload, true);
  },

  adjustInventory(payload: {
    item_id: string;
    delta_qty: number;
    unit_cost_inr?: number;
    record_purchase_expense?: boolean;
    utr_ref?: string;
  }): Promise<{ item: InventoryItem }> {
    return postAction('admin.adjustInventory', payload, true);
  },

  addLedgerEntry(payload: {
    entry_date?: string;
    shift_allocation: LedgerEntry['shift_allocation'];
    entry_type: LedgerEntry['entry_type'];
    reference_id?: string;
    party_name: string;
    amount_inr: number;
    payment_mode: LedgerEntry['payment_mode'];
    utr_ref?: string;
  }): Promise<{ entry: LedgerEntry }> {
    return postAction('admin.addLedgerEntry', payload, true);
  },

  verifyLedgerEntry(payload: {
    entry_id: string;
    verification_status: 'VERIFIED' | 'REJECTED';
  }): Promise<{ entry: LedgerEntry }> {
    return postAction('admin.verifyLedgerEntry', payload, true);
  },

  updateSettings(payload: Record<string, unknown>): Promise<{ settings: Record<string, string> }> {
    return postAction('admin.updateSettings', payload, true);
  },

  updateTicket(payload: {
    ticket_id: string;
    status: SupportTicket['status'];
    admin_reply: string;
  }): Promise<{ ticket: SupportTicket }> {
    return postAction('admin.updateTicket', payload, true);
  },

  updateReferral(payload: {
    referral_id: string;
    status: ReferralRecord['status'];
    reward_note?: string;
  }): Promise<{ referral: ReferralRecord }> {
    return postAction('admin.updateReferral', payload, true);
  },

  runAutomationOrAi<T = AiInsightResponse | { triggers: TriggerInfo[] } | Record<string, unknown>>(
    operation:
      | 'INSTALL_TRIGGERS'
      | 'GENERATE_TOMORROW_B2B'
      | 'RUN_BACKUP'
      | 'AI_BRIEFING'
      | 'AI_MARKETING_COPY'
      | 'AI_SUPPORT_DRAFT',
    payload: Record<string, unknown> = {}
  ): Promise<T> {
    return postAction('admin.runAutomationOrAi', { operation, ...payload }, true);
  },
};
