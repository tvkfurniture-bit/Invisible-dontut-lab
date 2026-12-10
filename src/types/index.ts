export type UserRole = 'ADMIN' | 'STAFF' | 'VENDOR' | 'CUSTOMER';

export type UserStatus = 'ACTIVE' | 'PENDING' | 'SUSPENDED';

export type ShiftType = 'MORNING_B2B' | 'MIDDAY_QA' | 'EVENING_B2C';

export type RoutePath =
  | '/'
  | '/menu'
  | '/b2b-supply'
  | '/how-it-works'
  | '/about'
  | '/contact'
  | '/faqs'
  | '/privacy-policy'
  | '/terms'
  | '/login'
  | '/register'
  | '/admin-login'
  | '/vendor/dashboard'
  | '/customer/dashboard'
  | '/admin';

export interface UserProfile {
  user_id: string;
  email: string;
  phone: string;
  full_name: string;
  role: UserRole;
  status: UserStatus;
  referral_code: string;
  created_at?: string;
}

export interface PublicSettings {
  business_name: string;
  facility_address: string;
  upi_vpa: string;
  whatsapp_number: string;
  zomato_url: string;
  swiggy_url: string;
  gbp_url: string;
  local_delivery_fee_inr: number;
  free_delivery_threshold_inr: number;
  viral_offer_text: string;
  b2b_cutoff_hour_ist: number;
  b2b_default_unit_price_inr: number;
}

export interface Product {
  product_id: string;
  sku: string;
  name: string;
  channel: 'B2C_DONUT' | 'B2B_VADA';
  category: string;
  pack_size_pcs: number;
  description: string;
  flavors: string[];
  flavors_json?: string;
  base_price_inr: number;
  cogs_estimate_inr?: number;
  packaging_cost_inr?: number;
  image_key: string;
  is_active?: boolean;
  is_featured: boolean;
}

export interface B2BVendor {
  vendor_id: string;
  user_id: string;
  business_name: string;
  stall_location: string;
  route_zone: string;
  unit_price_inr: number;
  credit_limit_inr: number;
  standing_mon: number;
  standing_tue: number;
  standing_wed: number;
  standing_thu: number;
  standing_fri: number;
  standing_sat: number;
  standing_sun: number;
  approval_status: 'PENDING' | 'APPROVED' | 'PAUSED';
  created_at: string;
  owner_name?: string;
  owner_email?: string;
  owner_phone?: string;
}

export interface B2BOrder {
  b2b_order_id: string;
  vendor_id: string;
  order_date: string;
  quantity_pcs: number;
  unit_price_inr: number;
  total_inr: number;
  delivery_status: 'SCHEDULED' | 'IN_PREP' | 'DISPATCHED' | 'DELIVERED' | 'DISPUTED';
  delivered_qty: number;
  notes: string;
  created_at: string;
}

export interface B2BOrderOverride {
  override_id: string;
  vendor_id: string;
  target_date: string;
  requested_qty: number;
  reason: string;
  submitted_at: string;
  status: 'PENDING_APPLY' | 'APPLIED' | 'SUPERSEDED';
}

export interface B2COrder {
  b2c_order_id: string;
  source_channel: 'DIRECT_WEB' | 'ZOMATO' | 'SWIGGY';
  external_ref: string;
  user_id: string;
  customer_name: string;
  customer_phone: string;
  order_date: string;
  delivery_slot: string;
  items_json: string;
  gross_amount_inr: number;
  discount_inr: number;
  platform_commission_inr: number;
  gst_inr: number;
  packaging_inr: number;
  net_payout_inr: number;
  payment_status: 'PENDING' | 'UTR_SUBMITTED' | 'VERIFIED' | 'AGGREGATOR_SETTLED';
  utr_ref: string;
  order_status: 'NEW' | 'PREPPING' | 'READY' | 'COMPLETED' | 'CANCELLED';
  created_at: string;
}

export interface ProductionBatch {
  batch_id: string;
  batch_date: string;
  shift: ShiftType;
  planned_units: number;
  actual_units: number;
  wastage_units: number;
  raw_batter_kg: number;
  sanitation_verified: boolean | string;
  oil_change_verified: boolean | string;
  verified_by: string;
  notes: string;
  logged_at: string;
}

export interface InventoryItem {
  item_id: string;
  item_name: string;
  shift_tag: 'MORNING' | 'EVENING' | 'SHARED';
  unit: 'KG' | 'LITRE' | 'PCS' | 'BOX';
  current_stock: number;
  reorder_level: number;
  unit_cost_inr: number;
  last_updated: string;
}

export interface LedgerEntry {
  entry_id: string;
  entry_date: string;
  shift_allocation: ShiftType | 'SHARED';
  entry_type: 'B2B_PAYMENT' | 'B2C_REVENUE' | 'RAW_MATERIAL' | 'OVERHEAD' | 'REFUND';
  reference_id: string;
  party_name: string;
  amount_inr: number;
  payment_mode: 'UPI' | 'CASH' | 'BANK' | 'AGGREGATOR';
  utr_ref: string;
  verification_status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  recorded_by: string;
  created_at: string;
}

export interface ReferralRecord {
  referral_id: string;
  referrer_user_id: string;
  referred_user_id: string;
  channel: 'B2B' | 'B2C';
  status: 'REGISTERED' | 'QUALIFIED' | 'REWARDED';
  reward_note: string;
  created_at: string;
}

export interface SupportTicket {
  ticket_id: string;
  user_id: string;
  name: string;
  email: string;
  phone: string;
  topic: 'B2B_INQUIRY' | 'CATERING' | 'ORDER_ISSUE' | 'GENERAL';
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  admin_reply: string;
  created_at: string;
}

export interface AuditLog {
  log_id: string;
  timestamp: string;
  actor_id: string;
  actor_role: string;
  action: string;
  target_entity: string;
  target_id: string;
  details: string;
  status: 'SUCCESS' | 'DENIED' | 'ERROR';
}

export interface TriggerInfo {
  handler: string;
  type: string;
  uniqueId: string;
}

export interface PrelaunchChecklist {
  stage0_b2b_pitch_3_vendors: boolean;
  stage1_2bhk_5zone_clean: boolean;
  stage2_16a_socket_exhaust: boolean;
  stage3_wholesale_procurement: boolean;
  stage4_fssai_basic_reg: boolean;
  stage5_ofs01_boil_test: boolean;
  stage6_batter_90min_changeover: boolean;
  stage7_shift1_b2b_pilot: boolean;
  stage8_shift2_gbp_launch: boolean;
}

export interface AiInsightResponse {
  source: 'GEMINI_AI' | 'DETERMINISTIC_FALLBACK';
  note: string;
  content: string;
}

export interface PublicBootstrapData {
  hasAdmin: boolean;
  settings: PublicSettings;
  products: Product[];
  serverIstTime: string;
}

export interface AuthSessionData {
  token: string;
  expires_at: string;
  user: UserProfile;
  vendor?: B2BVendor | null;
}

export interface VendorDashboardData {
  vendor: B2BVendor;
  orders: B2BOrder[];
  overrides: B2BOrderOverride[];
  ledger: LedgerEntry[];
  referrals: ReferralRecord[];
  financialSummary: {
    total_billed_inr: number;
    total_verified_paid_inr: number;
    pending_verification_inr: number;
    balance_due_inr: number;
  };
}

export interface CustomerDashboardData {
  orders: B2COrder[];
  referrals: ReferralRecord[];
  tickets: SupportTicket[];
}

export interface AdminOverviewData {
  actor: UserProfile;
  vendors: B2BVendor[];
  b2bOrders: B2BOrder[];
  b2cOrders: B2COrder[];
  products: Product[];
  productionBatches: ProductionBatch[];
  inventory: InventoryItem[];
  ledger: LedgerEntry[];
  referrals: ReferralRecord[];
  tickets: SupportTicket[];
  auditLogs: AuditLog[];
  settings: Record<string, string>;
  triggers: TriggerInfo[];
  gmailQuotaRemaining: number;
  kpis: {
    morning_revenue_inr: number;
    evening_net_revenue_inr: number;
    verified_expenses_inr: number;
    capital_cap_inr: number;
    active_vendors: number;
    low_stock_count: number;
    open_tickets: number;
  };
}

export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiError {
  ok: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
