import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bot,
  Boxes,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  DatabaseBackup,
  Gift,
  IndianRupee,
  Layers,
  MessageCircle,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Settings,
  Share2,
  Shield,
  Sparkles,
  Store,
  Ticket,
  Trash2,
  TrendingUp,
  Truck,
  Utensils,
} from 'lucide-react';
import {
  BRAND_CONFIG,
  buildWhatsAppUrl,
  calculateB2CChannelEconomics,
  calculateBatterRequirements,
  formatInr,
  getIstDateString,
  PRELAUNCH_STAGE_LABELS,
  roundCurrency,
} from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { AdminOverviewData, AiInsightResponse, PrelaunchChecklist, Product } from '../../types';
import {
  B2CChannelSplitChart,
  CapitalCapGauge,
  ProductionYieldChart,
  ShiftRevenueSplitChart,
} from '../../components/charts/AnalyticsCharts';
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

type AdminTab =
  | 'overview'
  | 'b2b'
  | 'b2c'
  | 'production'
  | 'inventory'
  | 'ledger'
  | 'growth'
  | 'automation';

interface RecipeIngredientRow {
  id: string;
  name: string;
  qtyUsed: number;
  unit: string;
  packSize: number;
  packPriceInr: number;
}

const INITIAL_RECIPE_ROWS: RecipeIngredientRow[] = [
  { id: 'ing-egg', name: 'Eggs', qtyUsed: 6, unit: 'pcs', packSize: 1, packPriceInr: 8 },
  { id: 'ing-flour', name: 'Flour (Maida)', qtyUsed: 825, unit: 'g', packSize: 1000, packPriceInr: 45 },
  { id: 'ing-sugar', name: 'Sugar', qtyUsed: 125, unit: 'g', packSize: 1000, packPriceInr: 60 },
  { id: 'ing-butter', name: 'Butter', qtyUsed: 75, unit: 'g', packSize: 100, packPriceInr: 60 },
  { id: 'ing-yeast', name: 'Yeast', qtyUsed: 9.2, unit: 'g', packSize: 150, packPriceInr: 85 },
  { id: 'ing-imp', name: 'Bread Improver', qtyUsed: 3.7, unit: 'g', packSize: 500, packPriceInr: 350 },
  { id: 'ing-milk', name: 'Milk Powder', qtyUsed: 50, unit: 'g', packSize: 1000, packPriceInr: 550 },
  { id: 'ing-salt', name: 'Salt', qtyUsed: 8, unit: 'g', packSize: 1000, packPriceInr: 28 },
];

export const AdminDashboardPage: React.FC = () => {
  const { user, refreshBootstrap } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  // Aggregator Batch Logger State
  const [aggChannel, setAggChannel] = useState<'ZOMATO' | 'SWIGGY' | 'DIRECT_WEB'>('ZOMATO');
  const [aggGross, setAggGross] = useState('119');
  const [aggDiscount, setAggDiscount] = useState('0');
  const [aggCommPct, setAggCommPct] = useState('28');
  const [aggGst, setAggGst] = useState('0');
  const [aggPkg, setAggPkg] = useState('14');
  const [aggRef, setAggRef] = useState('');
  const [aggDate, setAggDate] = useState(() => getIstDateString(0));

  // Interactive Batch Recipe & Final Cost Calculator State
  const [recipeRows, setRecipeRows] = useState<RecipeIngredientRow[]>(INITIAL_RECIPE_ROWS);
  const [batchDonutsYield, setBatchDonutsYield] = useState('75');
  const [extraPerDonutInr, setExtraPerDonutInr] = useState('1.82');
  const [calcPackPcs, setCalcPackPcs] = useState('6');
  const [calcWastagePct, setCalcWastagePct] = useState('5');
  const [calcPkgPerBox, setCalcPkgPerBox] = useState('14');
  const [calcTargetPrice, setCalcTargetPrice] = useState('119');
  const [calcCommPct, setCalcCommPct] = useState('28');

  // SKU Catalog Editor State
  const [skuId, setSkuId] = useState<string>('');
  const [skuCode, setSkuCode] = useState('');
  const [skuName, setSkuName] = useState('');
  const [skuChannel, setSkuChannel] = useState<'B2C_DONUT' | 'B2B_VADA'>('B2C_DONUT');
  const [skuPackSize, setSkuPackSize] = useState('6');
  const [skuPrice, setSkuPrice] = useState('119');
  const [skuCogs, setSkuCogs] = useState('23.58');
  const [skuPkgCost, setSkuPkgCost] = useState('14');
  const [skuImageKey, setSkuImageKey] = useState('box_6_classic');
  const [skuDesc, setSkuDesc] = useState('');
  const [skuActive, setSkuActive] = useState(true);
  const [skuFeatured, setSkuFeatured] = useState(true);

  // Production / QA Form State
  const [batchDate, setBatchDate] = useState(() => getIstDateString(0));
  const [batchShift, setBatchShift] = useState<'MORNING_B2B' | 'MIDDAY_QA' | 'EVENING_B2C'>('MORNING_B2B');
  const [plannedUnits, setPlannedUnits] = useState('150');
  const [actualUnits, setActualUnits] = useState('150');
  const [wastageUnits, setWastageUnits] = useState('0');
  const [batterKg, setBatterKg] = useState('3.0');
  const [sanitationOk, setSanitationOk] = useState(true);
  const [oilChangeOk, setOilChangeOk] = useState(true);
  const [batchNotes, setBatchNotes] = useState('');

  // Inventory Adjust & Add New Item State
  const [invDeltaByItem, setInvDeltaByItem] = useState<Record<string, string>>({});
  const [newInvName, setNewInvName] = useState('');
  const [newInvShift, setNewInvShift] = useState<'MORNING' | 'EVENING' | 'SHARED'>('EVENING');
  const [newInvUnit, setNewInvUnit] = useState<'KG' | 'LITRE' | 'PCS' | 'BOX'>('KG');
  const [newInvStock, setNewInvStock] = useState('0');
  const [newInvReorder, setNewInvReorder] = useState('1');
  const [newInvCost, setNewInvCost] = useState('0');
  const [newInvRecordExpense, setNewInvRecordExpense] = useState(true);

  // Ledger Form State
  const [ledType, setLedType] = useState<'RAW_MATERIAL' | 'OVERHEAD' | 'B2B_PAYMENT' | 'B2C_REVENUE'>('RAW_MATERIAL');
  const [ledShift, setLedShift] = useState<'MORNING_B2B' | 'EVENING_B2C' | 'SHARED'>('SHARED');
  const [ledParty, setLedParty] = useState('');
  const [ledAmount, setLedAmount] = useState('');
  const [ledMode, setLedMode] = useState<'CASH' | 'UPI' | 'BANK'>('CASH');
  const [ledUtr, setLedUtr] = useState('');

  // Support Reply Draft State
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});

  // Gemini AI State
  const [aiBriefing, setAiBriefing] = useState<AiInsightResponse | null>(null);
  const [aiCopy, setAiCopy] = useState<AiInsightResponse | null>(null);
  const [copyOccasion, setCopyOccasion] = useState('Weekend Mini Donut Party Box');

  // Settings Editor State
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({});

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAdminOverview();
      setData(res);
      setSettingsForm(res.settings || {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Admin overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const isSuperAdmin = user?.role === 'ADMIN';
  const tomorrowDate = useMemo(() => getIstDateString(1), []);

  const tomorrowB2BTotalPcs = useMemo(() => {
    if (!data) return 0;
    return data.b2bOrders
      .filter((o) => String(o.order_date).slice(0, 10) === tomorrowDate)
      .reduce((sum, o) => sum + Number(o.quantity_pcs || 0), 0);
  }, [data, tomorrowDate]);

  const batterPlan = useMemo(
    () => calculateBatterRequirements(tomorrowB2BTotalPcs),
    [tomorrowB2BTotalPcs]
  );

  // Interactive Batch Recipe Table Math
  const updateRecipeRow = (id: string, patch: Partial<RecipeIngredientRow>) => {
    setRecipeRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addRecipeRow = () => {
    setRecipeRows((prev) => [
      ...prev,
      {
        id: `ing-${Date.now()}`,
        name: 'New Ingredient',
        qtyUsed: 0,
        unit: 'g',
        packSize: 1000,
        packPriceInr: 0,
      },
    ]);
  };

  const removeRecipeRow = (id: string) => {
    setRecipeRows((prev) => prev.filter((r) => r.id !== id));
  };

  const recipeCalc = useMemo(() => {
    const totalBatchDoughCost = roundCurrency(
      recipeRows.reduce((sum, r) => {
        const packSz = Math.max(0.0001, Number(r.packSize || 0));
        const rowCost = (Math.max(0, Number(r.qtyUsed || 0)) / packSz) * Math.max(0, Number(r.packPriceInr || 0));
        return sum + rowCost;
      }, 0)
    );

    const yieldCount = Math.max(1, Number(batchDonutsYield || 1));
    const doughPerDonut = roundCurrency(totalBatchDoughCost / yieldCount);
    const extras = Math.max(0, Number(extraPerDonutInr || 0));
    const unitFoodBeforeWaste = doughPerDonut + extras;
    const unitFoodCogs = roundCurrency(
      unitFoodBeforeWaste * (1 + Math.max(0, Number(calcWastagePct || 0)) / 100)
    );

    const pcs = Math.max(1, Number(calcPackPcs || 6));
    const boxFoodCogs = roundCurrency(unitFoodCogs * pcs);
    const boxPkgCost = roundCurrency(Math.max(0, Number(calcPkgPerBox || 0)));
    const finalBoxCost = roundCurrency(boxFoodCogs + boxPkgCost);

    const price = Math.max(0, Number(calcTargetPrice || 0));
    const directEcon = calculateB2CChannelEconomics(price, 0, 0, 0, finalBoxCost);
    const aggEcon = calculateB2CChannelEconomics(price, 0, Number(calcCommPct || 28), 0, finalBoxCost);

    return {
      totalBatchDoughCost,
      doughPerDonut,
      unitFoodCogs,
      boxFoodCogs,
      boxPkgCost,
      finalBoxCost,
      directEcon,
      aggEcon,
    };
  }, [
    recipeRows,
    batchDonutsYield,
    extraPerDonutInr,
    calcPackPcs,
    calcWastagePct,
    calcPkgPerBox,
    calcTargetPrice,
    calcCommPct,
  ]);

  const applyRecipeToSkuForm = () => {
    setSkuChannel('B2C_DONUT');
    setSkuPackSize(calcPackPcs);
    setSkuCogs(String(recipeCalc.boxFoodCogs));
    setSkuPkgCost(String(recipeCalc.boxPkgCost));
    setSkuPrice(calcTargetPrice);
    showToast('Calculated Food COGS, Packaging & Price applied to SKU form!', 'success');
  };

  const aggPreview = useMemo(
    () =>
      calculateB2CChannelEconomics(
        Number(aggGross || 0),
        Number(aggDiscount || 0),
        Number(aggCommPct || 0),
        Number(aggGst || 0),
        BRAND_CONFIG.auditedUnitEconomics.miniDonutUnitCogsInr * 6 + Number(aggPkg || 0)
      ),
    [aggGross, aggDiscount, aggCommPct, aggGst, aggPkg]
  );

  const prelaunchChecklist: PrelaunchChecklist = useMemo(() => {
    try {
      return JSON.parse(settingsForm.prelaunch_stages_json || '{}') as PrelaunchChecklist;
    } catch {
      return {} as PrelaunchChecklist;
    }
  }, [settingsForm.prelaunch_stages_json]);

  const togglePrelaunchStage = async (key: string) => {
    const next = { ...prelaunchChecklist, [key]: !prelaunchChecklist[key as keyof PrelaunchChecklist] };
    setSettingsForm((prev) => ({ ...prev, prelaunch_stages_json: JSON.stringify(next) }));
    try {
      await api.updateSettings({ prelaunch_stages_json: next });
      showToast('Pre-launch stage updated!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save stage.', 'error');
    }
  };

  const loadSkuForEdit = (p: Product) => {
    setSkuId(p.product_id);
    setSkuCode(p.sku);
    setSkuName(p.name);
    setSkuChannel(p.channel);
    setSkuPackSize(String(p.pack_size_pcs));
    setSkuPrice(String(p.base_price_inr));
    setSkuCogs(String(p.cogs_estimate_inr ?? 0));
    setSkuPkgCost(String(p.packaging_cost_inr ?? 0));
    setSkuImageKey(p.image_key || 'box_6_classic');
    setSkuDesc(p.description || '');
    setSkuActive(p.is_active !== false && String(p.is_active).toUpperCase() !== 'FALSE');
    setSkuFeatured(Boolean(p.is_featured === true || String(p.is_featured).toUpperCase() === 'TRUE'));
  };

  const resetSkuForm = () => {
    setSkuId('');
    setSkuCode('');
    setSkuName('');
    setSkuChannel('B2C_DONUT');
    setSkuPackSize('6');
    setSkuPrice('119');
    setSkuCogs('23.58');
    setSkuPkgCost('14');
    setSkuImageKey('box_6_classic');
    setSkuDesc('');
    setSkuActive(true);
    setSkuFeatured(false);
  };

  const growthMetrics = useMemo(() => {
    if (!data) return { directAov: 0, directCount: 0, freeDeliveryRatePct: 0, repeatRatePct: 0 };
    const direct = data.b2cOrders.filter((o) => o.source_channel === 'DIRECT_WEB' && o.order_status !== 'CANCELLED');
    const directCount = direct.length;
    const directGrossTotal = direct.reduce((s, o) => s + Number(o.gross_amount_inr || 0), 0);
    const directAov = directCount > 0 ? roundCurrency(directGrossTotal / directCount) : 0;

    const threshold = Number(settingsForm.free_delivery_threshold_inr || 350);
    const freeCount = direct.filter((o) => Number(o.gross_amount_inr || 0) >= threshold).length;
    const freeDeliveryRatePct = directCount > 0 ? roundCurrency((freeCount / directCount) * 100) : 0;

    const phoneCounts: Record<string, number> = {};
    direct.forEach((o) => {
      const p = String(o.customer_phone || '').trim();
      if (p) phoneCounts[p] = (phoneCounts[p] || 0) + 1;
    });
    const uniquePhones = Object.keys(phoneCounts);
    const repeatPhones = uniquePhones.filter((p) => (phoneCounts[p] || 0) > 1);
    const repeatRatePct = uniquePhones.length > 0 ? roundCurrency((repeatPhones.length / uniquePhones.length) * 100) : 0;

    return { directAov, directCount, freeDeliveryRatePct, repeatRatePct };
  }, [data, settingsForm.free_delivery_threshold_inr]);

  const runAction = async (actionKey: string, fn: () => Promise<void>) => {
    setBusyAction(actionKey);
    try {
      await fn();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Operation failed.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <SkeletonBlock className="h-20 w-full" />
        <div className="grid gap-4 sm:grid-cols-4">
          <SkeletonBlock />
          <SkeletonBlock />
          <SkeletonBlock />
          <SkeletonBlock />
        </div>
        <SkeletonBlock className="h-72 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Card className="space-y-3 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-[#DC2626]" />
          <h2 className="text-lg font-bold text-[#2D1614]">Command Centre Unavailable</h2>
          <p className="text-sm text-[#5C3A35]">{error}</p>
          <Button onClick={loadOverview} leftIcon={<RefreshCw className="h-4 w-4" />}>
            Retry
          </Button>
        </Card>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; badge?: number; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview & Playbook', icon: <Activity className="h-4 w-4" /> },
    { id: 'b2b', label: 'Morning B2B Vada', icon: <Store className="h-4 w-4" /> },
    { id: 'b2c', label: 'Evening B2C & Pricing', icon: <Sparkles className="h-4 w-4" /> },
    { id: 'production', label: 'Shifts & Drum QA', icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: 'inventory', label: 'Inventory', badge: data.kpis.low_stock_count || undefined, icon: <Boxes className="h-4 w-4" /> },
    { id: 'ledger', label: 'Ledger & UTRs', icon: <IndianRupee className="h-4 w-4" /> },
    { id: 'growth', label: 'Viral Growth & CRM', badge: data.kpis.open_tickets || undefined, icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'automation', label: 'AI, Triggers & Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  const vendorNameMap: Record<string, string> = {};
  data.vendors.forEach((v) => {
    vendorNameMap[v.vendor_id] = v.business_name;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EADBC6] bg-white p-5 shadow-box">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="cocoa">{user?.role} COMMAND CENTRE</Badge>
            <Badge tone="mint">Boalia, Garia • 2BHK Dual-Shift</Badge>
          </div>
          <h1 className="mt-1.5 text-2xl font-bold text-[#2D1614]">
            Invisible Donut Lab — Kitchen OS
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Printer className="h-4 w-4" />}
            onClick={() => window.print()}
          >
            Print View
          </Button>
          <Button
            size="sm"
            variant="primary"
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={loadOverview}
          >
            Sync Sheets
          </Button>
        </div>
      </div>

      {/* Main Layout: Sticky Left Side Control Panel + Flexible Content Column */}
      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full lg:w-64 lg:shrink-0 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[#EADBC6] bg-white p-3 shadow-box">
            <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#8C6660]">
              Control Panel
            </p>
            <nav aria-label="Admin Sections" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-1">
              {tabs.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'bg-[#2D1614] text-white shadow-sm'
                        : 'text-[#5C3A35] hover:bg-[#FFF8C9]/60 hover:text-[#2D1614]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className={active ? 'text-[#FF2E7E]' : 'text-[#8C6660]'}>{t.icon}</span>
                      <span className="truncate">{t.label}</span>
                    </span>
                    {t.badge !== undefined && t.badge > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                          active ? 'bg-[#FF2E7E] text-white' : 'bg-[#FEF3C7] text-[#92400E]'
                        }`}
                      >
                        {t.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="min-w-0 flex-1 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="Shift 1 B2B Revenue"
                  value={formatInr(data.kpis.morning_revenue_inr)}
                  sublabel={`${data.kpis.active_vendors} active breakfast stall(s)`}
                  accent="amber"
                  icon={<Store className="h-5 w-5" />}
                />
                <StatCard
                  label="Shift 2 B2C Net Payout"
                  value={formatInr(data.kpis.evening_net_revenue_inr)}
                  sublabel={`${data.b2cOrders.length} total B2C order(s)`}
                  accent="berry"
                  icon={<Sparkles className="h-5 w-5" />}
                />
                <StatCard
                  label="Verified CapEx & OpEx"
                  value={formatInr(data.kpis.verified_expenses_inr)}
                  sublabel={`Cap: ${formatInr(data.kpis.capital_cap_inr, false)}`}
                  accent="mint"
                  icon={<IndianRupee className="h-5 w-5" />}
                />
                <StatCard
                  label="Ops Alerts"
                  value={`${data.kpis.low_stock_count} Low Stock`}
                  sublabel={`${data.kpis.open_tickets} open support ticket(s)`}
                  accent="sprinkle"
                  icon={<Boxes className="h-5 w-5" />}
                />
              </div>

              <div className="grid gap-6 xl:grid-cols-2">
                <ShiftRevenueSplitChart
                  morningRevenueInr={data.kpis.morning_revenue_inr}
                  eveningNetRevenueInr={data.kpis.evening_net_revenue_inr}
                />
                <CapitalCapGauge
                  spentInr={data.kpis.verified_expenses_inr}
                  capInr={data.kpis.capital_cap_inr}
                />
                <B2CChannelSplitChart orders={data.b2cOrders} />
                <ProductionYieldChart batches={data.productionBatches} />
              </div>

              <Card>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-[#2D1614]">
                      10-Day Facility Setup &amp; Pre-Investment Stage Gates (₹40k Cap)
                    </h2>
                    <p className="text-xs text-[#5C3A35]">
                      Track Phase 0 B2B pitch validation before deploying Phase 2 OFS-01 machinery capital.
                    </p>
                  </div>
                  <Badge tone="amber">
                    {Object.values(prelaunchChecklist).filter(Boolean).length} / {PRELAUNCH_STAGE_LABELS.length} Complete
                  </Badge>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {PRELAUNCH_STAGE_LABELS.map((st) => {
                    const done = Boolean(prelaunchChecklist[st.key as keyof PrelaunchChecklist]);
                    return (
                      <button
                        key={st.key}
                        type="button"
                        disabled={!isSuperAdmin}
                        onClick={() => togglePrelaunchStage(st.key)}
                        className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                          done
                            ? 'border-[#34D399] bg-[#ECFDF5]'
                            : 'border-[#EADBC6] bg-[#FFFDF9] hover:bg-[#F6EFE4]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#2D1614]">{st.title}</span>
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${done ? 'text-[#059669]' : 'text-[#D8C09E]'}`}
                          />
                        </div>
                        <p className="mt-1.5 text-xs text-[#5C3A35]">{st.detail}</p>
                      </button>
                    );
                  })}
                </div>
              </Card>
            </div>
          )}

          {/* TAB 2: MORNING B2B */}
          {tab === 'b2b' && (
            <div className="space-y-6">
              <Card className="print-full border-[#FDE68A] bg-[#FFFBEB]">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <Badge tone="amber">Tomorrow Prep Sheet ({tomorrowDate} IST)</Badge>
                    <h2 className="mt-1 text-xl font-bold text-[#2D1614]">
                      Morning Batter &amp; OFS-01 Engineering Plan
                    </h2>
                  </div>
                  {isSuperAdmin && (
                    <Button
                      variant="amber"
                      loading={busyAction === 'gen-b2b'}
                      onClick={() =>
                        runAction('gen-b2b', async () => {
                          const res = await api.runAutomationOrAi<{ createdCount: number; totalPieces: number }>(
                            'GENERATE_TOMORROW_B2B',
                            { target_date: tomorrowDate }
                          );
                          showToast(
                            `Generated ${res.createdCount} morning order(s) totaling ${res.totalPieces} Medu Vadas.`,
                            'success'
                          );
                          await loadOverview();
                        })
                      }
                    >
                      Generate Tomorrow&apos;s Orders Now
                    </Button>
                  )}
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-4">
                  <div className="rounded-xl bg-white p-3 border border-[#FDE68A]">
                    <p className="text-[11px] font-bold text-[#8C6660] uppercase">Scheduled Vadas</p>
                    <p className="num-tabular text-xl font-extrabold text-[#2D1614]">{batterPlan.pcs} pcs</p>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-[#FDE68A]">
                    <p className="text-[11px] font-bold text-[#8C6660] uppercase">Dry Dal to Soak</p>
                    <p className="num-tabular text-xl font-extrabold text-[#D97706]">{batterPlan.dryUradDalKg} kg</p>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-[#FDE68A]">
                    <p className="text-[11px] font-bold text-[#8C6660] uppercase">Wet Batter Target</p>
                    <p className="num-tabular text-xl font-extrabold text-[#2D1614]">{batterPlan.rawBatterKg} kg</p>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-[#FDE68A]">
                    <p className="text-[11px] font-bold text-[#8C6660] uppercase">OFS-01 Run Time</p>
                    <p className="num-tabular text-xl font-extrabold text-[#2D1614]">{batterPlan.ofsHours} hrs</p>
                  </div>
                </div>
              </Card>

              <Card>
                <h3 className="text-lg font-bold text-[#2D1614]">B2B Vendor Partners &amp; Applications</h3>
                {data.vendors.length === 0 ? (
                  <p className="mt-3 text-sm text-[#5C3A35]">No B2B vendor applications recorded yet.</p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#EADBC6] text-[#8C6660] uppercase">
                          <th className="py-2 pr-3">Stall / Owner</th>
                          <th className="py-2 pr-3">Location</th>
                          <th className="py-2 pr-3">Rate</th>
                          <th className="py-2 pr-3">Mon–Sun Avg</th>
                          <th className="py-2 pr-3">Status</th>
                          {isSuperAdmin && <th className="py-2">Actions</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F6EFE4]">
                        {data.vendors.map((v) => {
                          const avg = Math.round(
                            (Number(v.standing_mon) +
                              Number(v.standing_tue) +
                              Number(v.standing_wed) +
                              Number(v.standing_thu) +
                              Number(v.standing_fri) +
                              Number(v.standing_sat) +
                              Number(v.standing_sun)) /
                              7
                          );
                          return (
                            <tr key={v.vendor_id}>
                              <td className="py-2.5 pr-3">
                                <p className="font-bold text-[#2D1614]">{v.business_name}</p>
                                <p className="text-[#8C6660]">{v.owner_name} • {v.owner_phone}</p>
                              </td>
                              <td className="py-2.5 pr-3">{v.stall_location}</td>
                              <td className="num-tabular py-2.5 pr-3 font-bold">{formatInr(v.unit_price_inr)}</td>
                              <td className="num-tabular py-2.5 pr-3">{avg} pcs/day</td>
                              <td className="py-2.5 pr-3"><StatusBadge status={v.approval_status} /></td>
                              {isSuperAdmin && (
                                <td className="py-2.5">
                                  <div className="flex flex-wrap gap-1.5">
                                    {v.approval_status !== 'APPROVED' && (
                                      <Button
                                        size="sm"
                                        variant="mint"
                                        onClick={() =>
                                          runAction(`app-${v.vendor_id}`, async () => {
                                            const ok = await confirmAction({
                                              title: 'Approve B2B Vendor',
                                              message: `Approve ${v.business_name} for daily morning Medu Vada supply at ${formatInr(v.unit_price_inr)}/pc?`,
                                            });
                                            if (!ok) return;
                                            await api.reviewVendor({ vendor_id: v.vendor_id, approval_status: 'APPROVED' });
                                            showToast('Vendor approved!', 'success');
                                            await loadOverview();
                                          })
                                        }
                                      >
                                        Approve
                                      </Button>
                                    )}
                                    {v.approval_status === 'APPROVED' && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                          runAction(`pause-${v.vendor_id}`, async () => {
                                            await api.reviewVendor({ vendor_id: v.vendor_id, approval_status: 'PAUSED' });
                                            showToast('Vendor paused.', 'info');
                                            await loadOverview();
                                          })
                                        }
                                      >
                                        Pause
                                      </Button>
                                    )}
                                  </div>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>

              <Card>
                <h3 className="text-lg font-bold text-[#2D1614]">Morning B2B Orders &amp; Spot COD Dispatch</h3>
                {data.b2bOrders.length === 0 ? (
                  <p className="mt-3 text-sm text-[#5C3A35]">No B2B morning orders generated yet.</p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#EADBC6] text-[#8C6660] uppercase">
                          <th className="py-2 pr-3">Date</th>
                          <th className="py-2 pr-3">Vendor</th>
                          <th className="py-2 pr-3">Qty</th>
                          <th className="py-2 pr-3">Total</th>
                          <th className="py-2 pr-3">Status</th>
                          <th className="py-2">Dispatch Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F6EFE4]">
                        {data.b2bOrders.slice(0, 30).map((ord) => (
                          <tr key={ord.b2b_order_id}>
                            <td className="py-2.5 pr-3 font-semibold whitespace-nowrap">{String(ord.order_date).slice(0, 10)}</td>
                            <td className="py-2.5 pr-3">{vendorNameMap[ord.vendor_id] || ord.vendor_id.slice(0, 8)}</td>
                            <td className="num-tabular py-2.5 pr-3">{ord.quantity_pcs} pcs</td>
                            <td className="num-tabular py-2.5 pr-3 font-bold">{formatInr(ord.total_inr)}</td>
                            <td className="py-2.5 pr-3"><StatusBadge status={ord.delivery_status} /></td>
                            <td className="py-2.5">
                              {ord.delivery_status !== 'DELIVERED' && (
                                <div className="flex flex-wrap gap-1.5">
                                  {ord.delivery_status !== 'DISPATCHED' && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() =>
                                        runAction(`disp-${ord.b2b_order_id}`, async () => {
                                          await api.updateB2BDelivery({
                                            b2b_order_id: ord.b2b_order_id,
                                            delivery_status: 'DISPATCHED',
                                          });
                                          showToast('Marked Dispatched!', 'info');
                                          await loadOverview();
                                        })
                                      }
                                    >
                                      Dispatched
                                    </Button>
                                  )}
                                  <Button
                                    size="sm"
                                    variant="mint"
                                    onClick={() =>
                                      runAction(`del-${ord.b2b_order_id}`, async () => {
                                        await api.updateB2BDelivery({
                                          b2b_order_id: ord.b2b_order_id,
                                          delivery_status: 'DELIVERED',
                                          delivered_qty: ord.quantity_pcs,
                                          record_cod_cash: true,
                                          payment_mode: 'CASH',
                                        });
                                        showToast('Marked Delivered + COD recorded!', 'success');
                                        await loadOverview();
                                      })
                                    }
                                  >
                                    Delivered + COD
                                  </Button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* TAB 3: EVENING B2C, EDITABLE RECIPE CALCULATOR & SKU MANAGER */}
          {tab === 'b2c' && (
            <div className="space-y-6">
              {isSuperAdmin && (
                <Card className="border-2 border-[#FDE68A] bg-[#FFFBEB]/45">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Calculator className="h-5 w-5 text-[#D97706]" />
                      <div>
                        <h2 className="text-lg font-bold text-[#2D1614]">
                          Editable Batch Recipe &amp; Final Cost Calculator
                        </h2>
                        <p className="text-xs text-[#5C3A35]">
                          Formula per ingredient: (Qty Used ÷ Pack Size) × Pack Price. Edit any row below to price your boxes accurately.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addRecipeRow}>
                        Add Ingredient
                      </Button>
                      <Button size="sm" variant="amber" onClick={applyRecipeToSkuForm}>
                        Apply to SKU Form Below
                      </Button>
                    </div>
                  </div>

                  {/* Interactive Recipe Table */}
                  <div className="mt-4 overflow-x-auto rounded-xl border border-[#EADBC6] bg-white">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#EADBC6] bg-[#FFFDF9] text-[#8C6660] uppercase">
                          <th className="py-2.5 px-3">Ingredient</th>
                          <th className="py-2.5 px-2">Qty Used</th>
                          <th className="py-2.5 px-2">Unit</th>
                          <th className="py-2.5 px-2">Pack Size</th>
                          <th className="py-2.5 px-2">Pack Price (₹)</th>
                          <th className="py-2.5 px-3 text-right">Batch Cost</th>
                          <th className="py-2.5 px-2"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F6EFE4]">
                        {recipeRows.map((row) => {
                          const packSz = Math.max(0.0001, Number(row.packSize || 0));
                          const cost = roundCurrency(
                            (Math.max(0, Number(row.qtyUsed || 0)) / packSz) * Math.max(0, Number(row.packPriceInr || 0))
                          );
                          return (
                            <tr key={row.id}>
                              <td className="py-2 px-3">
                                <input
                                  type="text"
                                  value={row.name}
                                  onChange={(e) => updateRecipeRow(row.id, { name: e.target.value })}
                                  className="w-full min-w-[120px] rounded-lg border border-[#EADBC6] px-2 py-1 text-xs font-semibold"
                                />
                              </td>
                              <td className="py-2 px-2">
                                <input
                                  type="number"
                                  step="0.1"
                                  min={0}
                                  value={row.qtyUsed}
                                  onChange={(e) => updateRecipeRow(row.id, { qtyUsed: Number(e.target.value) })}
                                  className="num-tabular w-20 rounded-lg border border-[#EADBC6] px-2 py-1 text-xs"
                                />
                              </td>
                              <td className="py-2 px-2">
                                <input
                                  type="text"
                                  value={row.unit}
                                  onChange={(e) => updateRecipeRow(row.id, { unit: e.target.value })}
                                  className="w-14 rounded-lg border border-[#EADBC6] px-2 py-1 text-xs"
                                />
                              </td>
                              <td className="py-2 px-2">
                                <input
                                  type="number"
                                  step="1"
                                  min={1}
                                  value={row.packSize}
                                  onChange={(e) => updateRecipeRow(row.id, { packSize: Number(e.target.value) })}
                                  className="num-tabular w-20 rounded-lg border border-[#EADBC6] px-2 py-1 text-xs"
                                />
                              </td>
                              <td className="py-2 px-2">
                                <input
                                  type="number"
                                  step="1"
                                  min={0}
                                  value={row.packPriceInr}
                                  onChange={(e) => updateRecipeRow(row.id, { packPriceInr: Number(e.target.value) })}
                                  className="num-tabular w-20 rounded-lg border border-[#EADBC6] px-2 py-1 text-xs"
                                />
                              </td>
                              <td className="num-tabular py-2 px-3 text-right font-bold text-[#2D1614]">
                                {formatInr(cost)}
                              </td>
                              <td className="py-2 px-2 text-right">
                                <button
                                  type="button"
                                  aria-label={`Remove ${row.name}`}
                                  onClick={() => removeRecipeRow(row.id)}
                                  className="p-1 text-[#8C6660] hover:text-[#DC2626] cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Clean Aligned Yield, Overhead & Pricing Inputs */}
                  <div className="mt-4 grid grid-cols-2 items-start gap-3 sm:grid-cols-3 xl:grid-cols-6">
                    <InputField
                      label="Donuts / Batch"
                      type="number"
                      min={1}
                      value={batchDonutsYield}
                      onChange={(e) => setBatchDonutsYield(e.target.value)}
                      helperText="Total pcs from 1 batch"
                    />
                    <InputField
                      label="Extra / Pc (₹)"
                      type="number"
                      step="0.05"
                      min={0}
                      value={extraPerDonutInr}
                      onChange={(e) => setExtraPerDonutInr(e.target.value)}
                      helperText="Oil+Glaze+Power ₹1.82"
                    />
                    <InputField label="Wastage %" type="number" step="0.5" value={calcWastagePct} onChange={(e) => setCalcWastagePct(e.target.value)} />
                    <InputField label="Pack Size (Pcs)" type="number" min={1} value={calcPackPcs} onChange={(e) => setCalcPackPcs(e.target.value)} />
                    <InputField label="Pack Cost (₹)" type="number" step="0.5" value={calcPkgPerBox} onChange={(e) => setCalcPkgPerBox(e.target.value)} />
                    <InputField label="Price (₹)" type="number" step="1" value={calcTargetPrice} onChange={(e) => setCalcTargetPrice(e.target.value)} />
                  </div>

                  {/* Deterministic Summary Cards */}
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-xl border border-[#EADBC6] bg-white p-3.5">
                      <p className="text-[11px] font-bold uppercase text-[#8C6660]">Total Batch Dough Cost</p>
                      <p className="num-tabular mt-1 text-xl font-extrabold text-[#2D1614]">{formatInr(recipeCalc.totalBatchDoughCost)}</p>
                      <p className="mt-1 text-[11px] text-[#5C3A35]">Dough/pc: {formatInr(recipeCalc.doughPerDonut)} • Food/pc: {formatInr(recipeCalc.unitFoodCogs)}</p>
                    </div>
                    <div className="rounded-xl border border-[#EADBC6] bg-white p-3.5">
                      <p className="text-[11px] font-bold uppercase text-[#8C6660]">Final Box Cost ({calcPackPcs} Pcs)</p>
                      <p className="num-tabular mt-1 text-xl font-extrabold text-[#D97706]">{formatInr(recipeCalc.finalBoxCost)}</p>
                      <p className="mt-1 text-[11px] text-[#5C3A35]">Food {formatInr(recipeCalc.boxFoodCogs)} + Pack {formatInr(recipeCalc.boxPkgCost)}</p>
                    </div>
                    <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3.5">
                      <p className="text-[11px] font-bold uppercase text-[#065F46]">Direct Net Profit (0% Cut)</p>
                      <p className="num-tabular mt-1 text-xl font-extrabold text-[#059669]">
                        {formatInr(recipeCalc.directEcon.netContribution)}
                      </p>
                      <p className="num-tabular mt-1 text-[11px] font-bold text-[#065F46]">
                        Margin: {recipeCalc.directEcon.marginPct}%
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#FFC9E1] bg-[#FFE4F0]/50 p-3.5">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-bold uppercase text-[#BE1255]">App Net Profit</p>
                        <input
                          type="number"
                          value={calcCommPct}
                          onChange={(e) => setCalcCommPct(e.target.value)}
                          aria-label="Aggregator Commission Percentage"
                          className="w-12 rounded border border-[#FFC9E1] bg-white px-1 text-right text-[10px] font-bold"
                        />
                      </div>
                      <p className="num-tabular mt-1 text-xl font-extrabold text-[#BE1255]">
                        {formatInr(recipeCalc.aggEcon.netContribution)}
                      </p>
                      <p className="num-tabular mt-1 text-[11px] font-bold text-[#BE1255]">
                        Margin: {recipeCalc.aggEcon.marginPct}% (@ {calcCommPct}% cut)
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {/* SKU Catalog & Real Photo Manager */}
              {isSuperAdmin && (
                <div className="grid gap-6 xl:grid-cols-12">
                  <Card className="xl:col-span-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-[#2D1614]">
                        {skuId ? 'Edit SKU, Pricing & Photo' : 'Add New Product SKU'}
                      </h3>
                      {skuId && (
                        <Button size="sm" variant="ghost" onClick={resetSkuForm}>
                          + New SKU
                        </Button>
                      )}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        runAction('upsert-sku', async () => {
                          await api.upsertProduct({
                            product_id: skuId || undefined,
                            sku: skuCode,
                            name: skuName,
                            channel: skuChannel,
                            pack_size_pcs: Number(skuPackSize),
                            base_price_inr: Number(skuPrice),
                            cogs_estimate_inr: Number(skuCogs),
                            packaging_cost_inr: Number(skuPkgCost),
                            image_key: skuImageKey,
                            description: skuDesc,
                            is_active: skuActive,
                            is_featured: skuFeatured,
                          });
                          resetSkuForm();
                          await refreshBootstrap();
                          await loadOverview();
                          showToast('Catalog SKU & photo saved!', 'success');
                        });
                      }}
                      className="mt-4 space-y-3"
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <InputField label="SKU Code" required value={skuCode} onChange={(e) => setSkuCode(e.target.value)} placeholder="IDL-CHC-BEL-06" />
                        <SelectField
                          label="Channel"
                          value={skuChannel}
                          onChange={(e) => setSkuChannel(e.target.value as 'B2C_DONUT' | 'B2B_VADA')}
                          options={[
                            { value: 'B2C_DONUT', label: 'B2C Mini Donuts' },
                            { value: 'B2B_VADA', label: 'B2B Medu Vada' },
                          ]}
                        />
                      </div>
                      <InputField label="Display Name" required value={skuName} onChange={(e) => setSkuName(e.target.value)} />
                      <div className="grid grid-cols-2 gap-3">
                        <InputField label="Pack Pcs" type="number" min={1} required value={skuPackSize} onChange={(e) => setSkuPackSize(e.target.value)} />
                        <InputField label="Sell Price (₹)" type="number" step="0.5" required value={skuPrice} onChange={(e) => setSkuPrice(e.target.value)} />
                        <InputField label="Food COGS (₹)" type="number" step="0.01" value={skuCogs} onChange={(e) => setSkuCogs(e.target.value)} />
                        <InputField label="Pack Cost (₹)" type="number" step="0.01" value={skuPkgCost} onChange={(e) => setSkuPkgCost(e.target.value)} />
                      </div>
                      <InputField
                        label="Product Photo URL / Repo Path / Preset"
                        value={skuImageKey}
                        onChange={(e) => setSkuImageKey(e.target.value)}
                        placeholder="./images/chc-belgian.jpg or Drive link"
                        helperText="Supports ./images/..., https://..., Google Drive links, or box_6_classic."
                      />
                      <TextareaField label="Description" rows={2} value={skuDesc} onChange={(e) => setSkuDesc(e.target.value)} />
                      <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#5C3A35]">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={skuActive} onChange={(e) => setSkuActive(e.target.checked)} />
                          Active in Storefront
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={skuFeatured} onChange={(e) => setSkuFeatured(e.target.checked)} />
                          Featured on Homepage
                        </label>
                      </div>
                      <Button type="submit" variant="secondary" className="w-full" loading={busyAction === 'upsert-sku'}>
                        {skuId ? 'Update SKU' : 'Create SKU'}
                      </Button>
                    </form>
                  </Card>

                  <Card className="xl:col-span-7">
                    <h3 className="text-lg font-bold text-[#2D1614]">Storefront SKU Catalog ({data.products.length})</h3>
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#EADBC6] text-[#8C6660] uppercase">
                            <th className="py-2 pr-3">SKU / Name</th>
                            <th className="py-2 pr-3">Price</th>
                            <th className="py-2 pr-3">COGS</th>
                            <th className="py-2 pr-3">Status</th>
                            <th className="py-2">Edit</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F6EFE4]">
                          {data.products.map((p) => {
                            const active = p.is_active !== false && String(p.is_active).toUpperCase() !== 'FALSE';
                            const imgStr = String(p.image_key || '');
                            const hasPhotoUrl =
                              imgStr.startsWith('http') || imgStr.startsWith('./') || imgStr.startsWith('/');
                            return (
                              <tr key={p.product_id}>
                                <td className="py-2.5 pr-3">
                                  <p className="font-bold text-[#2D1614]">{p.name}</p>
                                  <p className="text-[11px] text-[#8C6660]">
                                    {p.sku} • {hasPhotoUrl ? '📷 Photo linked' : imgStr}
                                  </p>
                                </td>
                                <td className="num-tabular py-2.5 pr-3 font-bold whitespace-nowrap">{formatInr(p.base_price_inr)}</td>
                                <td className="num-tabular py-2.5 pr-3 whitespace-nowrap">
                                  {formatInr(Number(p.cogs_estimate_inr || 0) + Number(p.packaging_cost_inr || 0))}
                                </td>
                                <td className="py-2.5 pr-3">
                                  <Badge tone={active ? 'mint' : 'danger'}>{active ? 'ACTIVE' : 'HIDDEN'}</Badge>
                                </td>
                                <td className="py-2.5">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    leftIcon={<Pencil className="h-3 w-3" />}
                                    onClick={() => loadSkuForEdit(p)}
                                  >
                                    Edit
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </div>
              )}

              {/* Aggregator Logger + B2C Orders Table */}
              <div className="grid gap-6 xl:grid-cols-12">
                <Card className="xl:col-span-5">
                  <h2 className="text-lg font-bold text-[#2D1614]">Log Zomato / Swiggy / Walk-In Order</h2>
                  <p className="mt-1 text-xs text-[#5C3A35]">
                    Computes deterministic net kitchen payout after discounts, platform commission, and GST.
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runAction('log-agg', async () => {
                        await api.logAggregatorOrder({
                          source_channel: aggChannel,
                          order_date: aggDate,
                          external_ref: aggRef,
                          gross_amount_inr: Number(aggGross),
                          discount_inr: Number(aggDiscount),
                          commission_pct: Number(aggCommPct),
                          gst_inr: Number(aggGst),
                          packaging_inr: Number(aggPkg),
                        });
                        setAggRef('');
                        showToast('B2C order logged & reconciled!', 'success');
                        await loadOverview();
                      });
                    }}
                    className="mt-4 space-y-3"
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <SelectField
                        label="Channel"
                        value={aggChannel}
                        onChange={(e) => {
                          const ch = e.target.value as 'ZOMATO' | 'SWIGGY' | 'DIRECT_WEB';
                          setAggChannel(ch);
                          setAggCommPct(ch === 'DIRECT_WEB' ? '0' : '28');
                        }}
                        options={[
                          { value: 'ZOMATO', label: 'Zomato' },
                          { value: 'SWIGGY', label: 'Swiggy' },
                          { value: 'DIRECT_WEB', label: 'Direct WhatsApp / Walk-in' },
                        ]}
                      />
                      <InputField label="Order Date (IST)" type="date" value={aggDate} onChange={(e) => setAggDate(e.target.value)} />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <InputField label="Gross INR" type="number" step="0.01" required value={aggGross} onChange={(e) => setAggGross(e.target.value)} />
                      <InputField label="Discount INR" type="number" step="0.01" value={aggDiscount} onChange={(e) => setAggDiscount(e.target.value)} />
                      <InputField label="Comm %" type="number" step="0.1" value={aggCommPct} onChange={(e) => setAggCommPct(e.target.value)} />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <InputField label="GST INR" type="number" step="0.01" value={aggGst} onChange={(e) => setAggGst(e.target.value)} />
                      <InputField label="Packaging INR" type="number" step="0.01" value={aggPkg} onChange={(e) => setAggPkg(e.target.value)} />
                      <InputField label="Order Ref #" value={aggRef} onChange={(e) => setAggRef(e.target.value)} placeholder="ZOM-1234" />
                    </div>

                    <div className="rounded-xl bg-[#FFF8C9]/60 p-3 text-xs border border-[#FDE68A]">
                      <div className="flex justify-between">
                        <span>Net Realized Cash to Kitchen:</span>
                        <strong className="num-tabular">{formatInr(aggPreview.netCashRealized)}</strong>
                      </div>
                      <div className="flex justify-between mt-1">
                        <span>Est. Net Contribution (after 6-pc COGS):</span>
                        <strong className="num-tabular text-[#059669]">
                          {formatInr(aggPreview.netContribution)} ({aggPreview.marginPct}%)
                        </strong>
                      </div>
                    </div>

                    <Button type="submit" variant="primary" className="w-full" loading={busyAction === 'log-agg'}>
                      Save Reconciled Order
                    </Button>
                  </form>
                </Card>

                <Card className="xl:col-span-7">
                  <h3 className="text-lg font-bold text-[#2D1614]">B2C Direct &amp; Aggregator Orders</h3>
                  {data.b2cOrders.length === 0 ? (
                    <p className="mt-4 text-sm text-[#5C3A35]">No B2C orders logged yet.</p>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#EADBC6] text-[#8C6660] uppercase">
                            <th className="py-2 pr-2.5">Date / Channel</th>
                            <th className="py-2 pr-2.5">Customer / Ref</th>
                            <th className="py-2 pr-2.5">Gross / Net</th>
                            <th className="py-2 pr-2.5">Status</th>
                            {isSuperAdmin && <th className="py-2">Actions</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F6EFE4]">
                          {data.b2cOrders.slice(0, 30).map((ord) => (
                            <tr key={ord.b2c_order_id}>
                              <td className="py-2.5 pr-2.5 whitespace-nowrap">
                                <p className="font-semibold">{String(ord.order_date).slice(0, 10)}</p>
                                <StatusBadge status={ord.source_channel} />
                              </td>
                              <td className="py-2.5 pr-2.5">
                                <p className="font-bold">{ord.customer_name}</p>
                                <p className="text-[11px] text-[#8C6660]">{ord.utr_ref || ord.external_ref || ord.delivery_slot}</p>
                              </td>
                              <td className="num-tabular py-2.5 pr-2.5 whitespace-nowrap">
                                <p>{formatInr(ord.gross_amount_inr)}</p>
                                <p className="font-bold text-[#059669]">Net {formatInr(ord.net_payout_inr)}</p>
                              </td>
                              <td className="py-2.5 pr-2.5 space-y-1">
                                <div><StatusBadge status={ord.payment_status} /></div>
                                <div><StatusBadge status={ord.order_status} /></div>
                              </td>
                              {isSuperAdmin && (
                                <td className="py-2.5">
                                  <div className="flex flex-col gap-1">
                                    {ord.payment_status !== 'VERIFIED' && ord.payment_status !== 'AGGREGATOR_SETTLED' && (
                                      <Button
                                        size="sm"
                                        variant="mint"
                                        onClick={() =>
                                          runAction(`ver-b2c-${ord.b2c_order_id}`, async () => {
                                            await api.updateB2COrder({ b2c_order_id: ord.b2c_order_id, payment_status: 'VERIFIED' });
                                            showToast('Payment verified!', 'success');
                                            await loadOverview();
                                          })
                                        }
                                      >
                                        Verify
                                      </Button>
                                    )}
                                    {ord.order_status !== 'COMPLETED' && ord.order_status !== 'CANCELLED' && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                          runAction(`comp-b2c-${ord.b2c_order_id}`, async () => {
                                            await api.updateB2COrder({ b2c_order_id: ord.b2c_order_id, order_status: 'COMPLETED' });
                                            showToast('Order completed!', 'success');
                                            await loadOverview();
                                          })
                                        }
                                      >
                                        Complete
                                      </Button>
                                    )}
                                  </div>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          )}

          {/* TAB 4: PRODUCTION & QA */}
          {tab === 'production' && (
            <div className="grid gap-6 xl:grid-cols-12">
              <Card className="xl:col-span-5">
                <div className="flex items-center gap-2">
                  <Utensils className="h-5 w-5 text-[#FF2E7E]" />
                  <h2 className="text-lg font-bold text-[#2D1614]">Log Shift Batch / Midday QA Gate</h2>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runAction('log-batch', async () => {
                      await api.logProductionBatch({
                        batch_date: batchDate,
                        shift: batchShift,
                        planned_units: Number(plannedUnits),
                        actual_units: Number(actualUnits),
                        wastage_units: Number(wastageUnits),
                        raw_batter_kg: Number(batterKg),
                        sanitation_verified: sanitationOk,
                        oil_change_verified: oilChangeOk,
                        notes: batchNotes,
                      });
                      setBatchNotes('');
                      showToast('Production / QA log saved!', 'success');
                      await loadOverview();
                    });
                  }}
                  className="mt-4 space-y-3"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <InputField label="Date (IST)" type="date" value={batchDate} onChange={(e) => setBatchDate(e.target.value)} />
                    <SelectField
                      label="Shift / Gate"
                      value={batchShift}
                      onChange={(e) => setBatchShift(e.target.value as 'MORNING_B2B' | 'MIDDAY_QA' | 'EVENING_B2C')}
                      options={[
                        { value: 'MORNING_B2B', label: 'Shift 1: Morning B2B (175°C)' },
                        { value: 'MIDDAY_QA', label: 'Midday 90-Min QA Changeover' },
                        { value: 'EVENING_B2C', label: 'Shift 2: Evening B2C (180°C)' },
                      ]}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <InputField label="Planned Pcs" type="number" min={0} value={plannedUnits} onChange={(e) => setPlannedUnits(e.target.value)} />
                    <InputField label="Actual Good Pcs" type="number" min={0} value={actualUnits} onChange={(e) => setActualUnits(e.target.value)} />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <InputField label="Wastage / Rejected Pcs" type="number" min={0} value={wastageUnits} onChange={(e) => setWastageUnits(e.target.value)} />
                    <InputField label="Raw Batter Used (kg)" type="number" step="0.1" min={0} value={batterKg} onChange={(e) => setBatterKg(e.target.value)} />
                  </div>

                  <div className="space-y-2 rounded-xl bg-[#F0F9FF] p-3 text-xs text-[#0369A1] border border-[#BAE6FD]">
                    <label className="flex items-center gap-2 font-semibold cursor-pointer">
                      <input type="checkbox" checked={sanitationOk} onChange={(e) => setSanitationOk(e.target.checked)} />
                      Hopper &amp; Room 1/Room 2 surfaces sanitized (zero odor)
                    </label>
                    <label className="flex items-center gap-2 font-semibold cursor-pointer">
                      <input type="checkbox" checked={oilChangeOk} onChange={(e) => setOilChangeOk(e.target.checked)} />
                      Oil Drum A (Savory) / Drum B (Sweet) properly isolated
                    </label>
                  </div>

                  <InputField label="Operator Notes" value={batchNotes} onChange={(e) => setBatchNotes(e.target.value)} placeholder="Oil clarity, viscosity, or shutdown note" />
                  <Button type="submit" variant="primary" className="w-full" loading={busyAction === 'log-batch'}>
                    Record Shift Log
                  </Button>
                </form>
              </Card>

              <Card className="xl:col-span-7">
                <h3 className="text-lg font-bold text-[#2D1614]">Production &amp; Sanitation History</h3>
                {data.productionBatches.length === 0 ? (
                  <p className="mt-4 text-sm text-[#5C3A35]">No batches or QA gates logged yet.</p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#EADBC6] text-[#8C6660] uppercase">
                          <th className="py-2 pr-3">Date / Shift</th>
                          <th className="py-2 pr-3">Output / Waste</th>
                          <th className="py-2 pr-3">Sanitation &amp; Oil QA</th>
                          <th className="py-2">Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F6EFE4]">
                        {data.productionBatches.slice(0, 25).map((b) => (
                          <tr key={b.batch_id}>
                            <td className="py-2.5 pr-3">
                              <p className="font-semibold">{String(b.batch_date).slice(0, 10)}</p>
                              <StatusBadge status={b.shift} />
                            </td>
                            <td className="num-tabular py-2.5 pr-3">
                              <strong>{b.actual_units}</strong> / {b.planned_units} pcs
                              <p className="text-[#DC2626]">Waste: {b.wastage_units}</p>
                            </td>
                            <td className="py-2.5 pr-3">
                              <span className="block">Sanitized: {String(b.sanitation_verified).toUpperCase() === 'TRUE' ? '✅' : '⚠️'}</span>
                              <span className="block">Oil A/B: {String(b.oil_change_verified).toUpperCase() === 'TRUE' ? '✅' : '⚠️'}</span>
                            </td>
                            <td className="py-2.5 text-[#5C3A35]">{b.notes || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* TAB 5: INVENTORY (WITH ADD NEW INVENTORY ITEM FORM) */}
          {tab === 'inventory' && (
            <div className="grid gap-6 xl:grid-cols-12">
              <Card className="xl:col-span-4">
                <div className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-[#059669]" />
                  <h2 className="text-lg font-bold text-[#2D1614]">Add New Inventory Item</h2>
                </div>
                <p className="mt-1 text-xs text-[#5C3A35]">
                  Add scratch ingredients (Eggs, Maida, Butter, Yeast, Milk Powder) or new packaging items.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runAction('add-inv-item', async () => {
                      await api.addInventoryItem({
                        item_name: newInvName,
                        shift_tag: newInvShift,
                        unit: newInvUnit,
                        current_stock: Number(newInvStock),
                        reorder_level: Number(newInvReorder),
                        unit_cost_inr: Number(newInvCost),
                        record_purchase_expense: newInvRecordExpense,
                      });
                      setNewInvName('');
                      setNewInvStock('0');
                      setNewInvCost('0');
                      showToast('New inventory item added!', 'success');
                      await loadOverview();
                    });
                  }}
                  className="mt-4 space-y-3"
                >
                  <InputField
                    label="Ingredient / Item Name"
                    required
                    value={newInvName}
                    onChange={(e) => setNewInvName(e.target.value)}
                    placeholder="e.g. Fresh Eggs / Maida Flour / Butter"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <SelectField
                      label="Shift Tag"
                      value={newInvShift}
                      onChange={(e) => setNewInvShift(e.target.value as 'MORNING' | 'EVENING' | 'SHARED')}
                      options={[
                        { value: 'EVENING', label: 'Evening (Donuts)' },
                        { value: 'MORNING', label: 'Morning (Vada)' },
                        { value: 'SHARED', label: 'Shared Facility' },
                      ]}
                    />
                    <SelectField
                      label="Unit"
                      value={newInvUnit}
                      onChange={(e) => setNewInvUnit(e.target.value as 'KG' | 'LITRE' | 'PCS' | 'BOX')}
                      options={[
                        { value: 'KG', label: 'KG' },
                        { value: 'LITRE', label: 'LITRE' },
                        { value: 'PCS', label: 'PCS (e.g. Eggs)' },
                        { value: 'BOX', label: 'BOX' },
                      ]}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <InputField
                      label="Initial Qty"
                      type="number"
                      step="0.5"
                      min={0}
                      value={newInvStock}
                      onChange={(e) => setNewInvStock(e.target.value)}
                    />
                    <InputField
                      label="Min Alert"
                      type="number"
                      step="0.5"
                      min={0}
                      value={newInvReorder}
                      onChange={(e) => setNewInvReorder(e.target.value)}
                    />
                    <InputField
                      label="Cost/Unit ₹"
                      type="number"
                      step="0.5"
                      min={0}
                      value={newInvCost}
                      onChange={(e) => setNewInvCost(e.target.value)}
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#5C3A35] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newInvRecordExpense}
                      onChange={(e) => setNewInvRecordExpense(e.target.checked)}
                    />
                    Log initial stock cost into Financial Ledger
                  </label>
                  <Button type="submit" variant="mint" className="w-full" loading={busyAction === 'add-inv-item'}>
                    Add Item to Inventory
                  </Button>
                </form>
              </Card>

              <Card className="xl:col-span-8">
                <h2 className="text-lg font-bold text-[#2D1614]">Kolkata Wholesale Stock &amp; Oil Drums</h2>
                <p className="mt-1 text-xs text-[#5C3A35]">
                  Adjust stock on purchase (+qty) or consumption (-qty). Restocking auto-logs verified Raw Material outlay into the Ledger.
                </p>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#EADBC6] text-[#8C6660] uppercase">
                        <th className="py-2 pr-3">Ingredient / Packaging</th>
                        <th className="py-2 pr-3">Shift</th>
                        <th className="py-2 pr-3">Stock / Min</th>
                        <th className="py-2 pr-3">Cost/Unit</th>
                        <th className="py-2">Adjust Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F6EFE4]">
                      {data.inventory.map((it) => {
                        const isLow = Number(it.current_stock) <= Number(it.reorder_level);
                        return (
                          <tr key={it.item_id} className={isLow ? 'bg-[#FFFBEB]/60' : undefined}>
                            <td className="py-3 pr-3 font-bold text-[#2D1614]">
                              {it.item_name}
                              {isLow && <span className="ml-2 text-[10px] font-bold text-[#DC2626]">LOW</span>}
                            </td>
                            <td className="py-3 pr-3"><Badge tone="neutral">{it.shift_tag}</Badge></td>
                            <td className="num-tabular py-3 pr-3 whitespace-nowrap">
                              <strong>{it.current_stock} {it.unit}</strong>{' '}
                              <span className="text-[#8C6660]">(min {it.reorder_level})</span>
                            </td>
                            <td className="num-tabular py-3 pr-3 whitespace-nowrap">{formatInr(it.unit_cost_inr)}/{it.unit}</td>
                            <td className="py-3">
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  step="0.5"
                                  placeholder="+/-"
                                  value={invDeltaByItem[it.item_id] || ''}
                                  onChange={(e) =>
                                    setInvDeltaByItem((prev) => ({ ...prev, [it.item_id]: e.target.value }))
                                  }
                                  className="w-16 rounded-lg border border-[#D8C09E] px-2 py-1 text-xs"
                                />
                                <Button
                                  size="sm"
                                  variant="mint"
                                  onClick={() =>
                                    runAction(`inv-${it.item_id}`, async () => {
                                      const delta = Number(invDeltaByItem[it.item_id] || 0);
                                      if (!delta) return;
                                      await api.adjustInventory({
                                        item_id: it.item_id,
                                        delta_qty: delta,
                                        record_purchase_expense: delta > 0,
                                      });
                                      setInvDeltaByItem((prev) => ({ ...prev, [it.item_id]: '' }));
                                      showToast('Inventory updated!', 'success');
                                      await loadOverview();
                                    })
                                  }
                                >
                                  Apply
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {/* TAB 6: LEDGER */}
          {tab === 'ledger' && (
            <div className="grid gap-6 xl:grid-cols-12">
              {isSuperAdmin && (
                <Card className="xl:col-span-4">
                  <h2 className="text-lg font-bold text-[#2D1614]">Record Expense / Entry</h2>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runAction('add-led', async () => {
                        await api.addLedgerEntry({
                          entry_type: ledType,
                          shift_allocation: ledShift,
                          party_name: ledParty,
                          amount_inr: Number(ledAmount),
                          payment_mode: ledMode,
                          utr_ref: ledUtr,
                        });
                        setLedParty('');
                        setLedAmount('');
                        setLedUtr('');
                        showToast('Ledger entry recorded!', 'success');
                        await loadOverview();
                      });
                    }}
                    className="mt-4 space-y-3"
                  >
                    <SelectField
                      label="Entry Type"
                      value={ledType}
                      onChange={(e) => setLedType(e.target.value as 'RAW_MATERIAL' | 'OVERHEAD' | 'B2B_PAYMENT' | 'B2C_REVENUE')}
                      options={[
                        { value: 'RAW_MATERIAL', label: 'Raw Material / Packaging' },
                        { value: 'OVERHEAD', label: 'Hardware / FSSAI / Electricity' },
                        { value: 'B2B_PAYMENT', label: 'B2B Vendor Receipt' },
                        { value: 'B2C_REVENUE', label: 'B2C Cash Receipt' },
                      ]}
                    />
                    <SelectField
                      label="Shift Allocation"
                      value={ledShift}
                      onChange={(e) => setLedShift(e.target.value as 'MORNING_B2B' | 'EVENING_B2C' | 'SHARED')}
                      options={[
                        { value: 'SHARED', label: 'Shared 2BHK Facility' },
                        { value: 'MORNING_B2B', label: 'Morning B2B Vada' },
                        { value: 'EVENING_B2C', label: 'Evening B2C Donuts' },
                      ]}
                    />
                    <InputField label="Party / Description" required value={ledParty} onChange={(e) => setLedParty(e.target.value)} placeholder="e.g. OFS-01 Machine / Posta Dal" />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <InputField label="Amount INR" type="number" step="0.01" required value={ledAmount} onChange={(e) => setLedAmount(e.target.value)} />
                      <SelectField
                        label="Mode"
                        value={ledMode}
                        onChange={(e) => setLedMode(e.target.value as 'CASH' | 'UPI' | 'BANK')}
                        options={[
                          { value: 'CASH', label: 'Cash' },
                          { value: 'UPI', label: 'UPI' },
                          { value: 'BANK', label: 'Bank' },
                        ]}
                      />
                    </div>
                    <InputField label="UTR / Invoice Ref" value={ledUtr} onChange={(e) => setLedUtr(e.target.value)} />
                    <Button type="submit" variant="primary" className="w-full" loading={busyAction === 'add-led'}>
                      Add Ledger Entry
                    </Button>
                  </form>
                </Card>
              )}

              <Card className={isSuperAdmin ? 'xl:col-span-8' : 'xl:col-span-12'}>
                <h3 className="text-lg font-bold text-[#2D1614]">Ledger &amp; Pending UTR Verification</h3>
                {data.ledger.length === 0 ? (
                  <p className="mt-4 text-sm text-[#5C3A35]">No financial entries recorded yet.</p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#EADBC6] text-[#8C6660] uppercase">
                          <th className="py-2 pr-3">Date / Type</th>
                          <th className="py-2 pr-3">Party / UTR</th>
                          <th className="py-2 pr-3">Amount</th>
                          <th className="py-2 pr-3">Status</th>
                          {isSuperAdmin && <th className="py-2">Action</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F6EFE4]">
                        {data.ledger.slice(0, 40).map((l) => (
                          <tr key={l.entry_id}>
                            <td className="py-2.5 pr-3 whitespace-nowrap">
                              <p className="font-semibold">{String(l.entry_date).slice(0, 10)}</p>
                              <span className="text-[11px] text-[#8C6660]">{l.entry_type}</span>
                            </td>
                            <td className="py-2.5 pr-3">
                              <p className="font-bold">{l.party_name}</p>
                              <p className="text-[#8C6660]">{l.payment_mode} {l.utr_ref ? `• ${l.utr_ref}` : ''}</p>
                            </td>
                            <td className="num-tabular py-2.5 pr-3 font-bold whitespace-nowrap">{formatInr(l.amount_inr)}</td>
                            <td className="py-2.5 pr-3"><StatusBadge status={l.verification_status} /></td>
                            {isSuperAdmin && (
                              <td className="py-2.5">
                                {l.verification_status === 'PENDING' && (
                                  <div className="flex gap-1.5">
                                    <Button
                                      size="sm"
                                      variant="mint"
                                      onClick={() =>
                                        runAction(`vl-${l.entry_id}`, async () => {
                                          await api.verifyLedgerEntry({ entry_id: l.entry_id, verification_status: 'VERIFIED' });
                                          showToast('Entry verified!', 'success');
                                          await loadOverview();
                                        })
                                      }
                                    >
                                      Verify
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="danger"
                                      onClick={() =>
                                        runAction(`rj-${l.entry_id}`, async () => {
                                          const ok = await confirmAction({
                                            title: 'Reject Payment UTR',
                                            message: `Reject ${formatInr(l.amount_inr)} UTR ${l.utr_ref} from ${l.party_name}?`,
                                            danger: true,
                                          });
                                          if (!ok) return;
                                          await api.verifyLedgerEntry({ entry_id: l.entry_id, verification_status: 'REJECTED' });
                                          await loadOverview();
                                        })
                                      }
                                    >
                                      Reject
                                    </Button>
                                  </div>
                                )}
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* TAB 7: VIRAL GROWTH & CRM */}
          {tab === 'growth' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="Direct AOV (60-Day Target)"
                  value={formatInr(growthMetrics.directAov, false)}
                  sublabel={`${growthMetrics.directCount} direct orders logged`}
                  accent="berry"
                  icon={<TrendingUp className="h-5 w-5" />}
                />
                <StatCard
                  label="Free-Delivery Pool Rate"
                  value={`${growthMetrics.freeDeliveryRatePct}%`}
                  sublabel={`Orders >= ${formatInr(Number(settingsForm.free_delivery_threshold_inr || 350), false)}`}
                  accent="mint"
                  icon={<Truck className="h-5 w-5" />}
                />
                <StatCard
                  label="Repeat Buyer Rate"
                  value={`${growthMetrics.repeatRatePct}%`}
                  sublabel="Customers with >1 order"
                  accent="sprinkle"
                  icon={<Sparkles className="h-5 w-5" />}
                />
                <StatCard
                  label="Tracked Referrals"
                  value={data.referrals.length}
                  sublabel={`${data.referrals.filter((r) => r.status === 'REWARDED').length} rewarded`}
                  accent="amber"
                  icon={<Gift className="h-5 w-5" />}
                />
              </div>

              <div className="grid gap-6 xl:grid-cols-12">
                <Card className="xl:col-span-5 border-2 border-[#A7F3D0] bg-[#ECFDF5]/40">
                  <div className="flex items-center gap-2">
                    <Share2 className="h-5 w-5 text-[#059669]" />
                    <h3 className="text-lg font-bold text-[#2D1614]">Viral Broadcast &amp; Review Loop</h3>
                  </div>
                  <p className="mt-1 text-xs text-[#065F46]">
                    One-tap post draft for your 310+ GBP views &amp; Garia WhatsApp groups (promotes 0% app markup and group-buy free delivery).
                  </p>
                  <div className="mt-4 rounded-xl border border-[#A7F3D0] bg-white p-3 text-xs leading-relaxed text-[#2D1614] space-y-2">
                    <p>
                      🍩 <strong>Fresh Mini Donut 6-Packs in Garia!</strong>
                    </p>
                    <p>
                      Skip Swiggy/Zomato commission — order direct from our kitchen at {formatInr(99, false)} / {formatInr(119, false)} per pack!
                      Pool {formatInr(Number(settingsForm.free_delivery_threshold_inr || 350), false)}+ with friends or coworkers for <strong>FREE Hyperlocal Garia delivery</strong>.
                    </p>
                    <p className="text-[11px] font-semibold text-[#059669] break-all">
                      Pre-order for 4–8 PM batch: {window.location.origin + window.location.pathname}#/menu
                    </p>
                  </div>
                  <a
                    href={buildWhatsAppUrl(
                      '',
                      `🍩 Fresh Mini Donut 6-Packs in Garia!\nSkip food-app markup & pool ₹${settingsForm.free_delivery_threshold_inr || 350}+ for FREE delivery:\n${window.location.origin + window.location.pathname}#/menu`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#047857] shadow-xs"
                  >
                    <MessageCircle className="h-4 w-4" /> Share Broadcast on WhatsApp Status
                  </a>
                </Card>

                <Card className="xl:col-span-7">
                  <h3 className="text-lg font-bold text-[#2D1614]">Referral Attribution Trail</h3>
                  {data.referrals.length === 0 ? (
                    <p className="mt-4 text-sm text-[#5C3A35]">No referrals tracked yet.</p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {data.referrals.map((r) => (
                        <div key={r.referral_id} className="rounded-xl border border-[#EADBC6] p-3 text-xs space-y-2">
                          <div className="flex items-center justify-between">
                            <Badge tone={r.channel === 'B2B' ? 'amber' : 'berry'}>{r.channel}</Badge>
                            <StatusBadge status={r.status} />
                          </div>
                          <p className="text-[#5C3A35]">{r.reward_note}</p>
                          {isSuperAdmin && r.status !== 'REWARDED' && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="mint"
                                onClick={() =>
                                  runAction(`ref-${r.referral_id}`, async () => {
                                    await api.updateReferral({
                                      referral_id: r.referral_id,
                                      status: 'REWARDED',
                                      reward_note: 'Approved by Admin',
                                    });
                                    await loadOverview();
                                  })
                                }
                              >
                                Mark Rewarded
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>

              <Card>
                <h2 className="text-lg font-bold text-[#2D1614]">Customer &amp; Vendor Support Tickets</h2>
                {data.tickets.length === 0 ? (
                  <div className="mt-4">
                    <EmptyState icon={<Ticket className="h-6 w-6" />} title="Inbox Clear" description="No support inquiries or catering requests pending." />
                  </div>
                ) : (
                  <div className="mt-4 space-y-4">
                    {data.tickets.slice(0, 20).map((t) => (
                      <div key={t.ticket_id} className="rounded-2xl border border-[#EADBC6] bg-[#FFFDF9] p-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-sm text-[#2D1614]">{t.name}</span>{' '}
                            <span className="text-xs text-[#8C6660]">({t.email})</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge tone="sprinkle">{t.topic}</Badge>
                            <StatusBadge status={t.status} />
                          </div>
                        </div>
                        <p className="text-sm text-[#5C3A35]">{t.message}</p>
                        {isSuperAdmin && (
                          <div className="pt-2 space-y-2">
                            <TextareaField
                              label="Admin Reply"
                              rows={2}
                              value={ticketReplies[t.ticket_id] ?? t.admin_reply}
                              onChange={(e) =>
                                setTicketReplies((prev) => ({ ...prev, [t.ticket_id]: e.target.value }))
                              }
                            />
                            <div className="flex flex-wrap gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                leftIcon={<Bot className="h-3.5 w-3.5" />}
                                onClick={() =>
                                  runAction(`draft-${t.ticket_id}`, async () => {
                                    const draft = await api.runAutomationOrAi<AiInsightResponse>('AI_SUPPORT_DRAFT', {
                                      topic: t.topic,
                                      summary: t.message.slice(0, 180),
                                    });
                                    setTicketReplies((prev) => ({ ...prev, [t.ticket_id]: draft.content }));
                                    showToast(`Draft loaded (${draft.source}). Review before sending.`, 'info');
                                  })
                                }
                              >
                                AI Draft Reply
                              </Button>
                              <Button
                                size="sm"
                                variant="mint"
                                onClick={() =>
                                  runAction(`res-${t.ticket_id}`, async () => {
                                    await api.updateTicket({
                                      ticket_id: t.ticket_id,
                                      status: 'RESOLVED',
                                      admin_reply: ticketReplies[t.ticket_id] ?? t.admin_reply ?? '',
                                    });
                                    showToast('Ticket resolved & reply emailed!', 'success');
                                    await loadOverview();
                                  })
                                }
                              >
                                Send Reply &amp; Resolve
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* TAB 8: AUTOMATION, AI & SETTINGS */}
          {tab === 'automation' && (
            <div className="space-y-6">
              <div className="grid gap-6 xl:grid-cols-2">
                <Card>
                  <div className="flex items-center gap-2">
                    <Bot className="h-5 w-5 text-[#FF2E7E]" />
                    <h2 className="text-lg font-bold text-[#2D1614]">Gemini Operations &amp; Copy Assistant</h2>
                  </div>
                  <p className="mt-1 text-xs text-[#5C3A35]">
                    Runs server-side on free-tier quota with zero customer PII. Automatically falls back to deterministic rules if unconfigured.
                  </p>

                  <div className="mt-4 space-y-4">
                    <Button
                      variant="primary"
                      loading={busyAction === 'ai-brief'}
                      onClick={() =>
                        runAction('ai-brief', async () => {
                          const res = await api.runAutomationOrAi<AiInsightResponse>('AI_BRIEFING');
                          setAiBriefing(res);
                        })
                      }
                    >
                      Generate Dual-Shift Ops Briefing
                    </Button>

                    {aiBriefing && (
                      <div className="rounded-xl border border-[#FFC9E1] bg-[#FFE4F0]/40 p-4 text-xs space-y-2">
                        <Badge tone={aiBriefing.source === 'GEMINI_AI' ? 'mint' : 'amber'}>
                          {aiBriefing.source}
                        </Badge>
                        <p className="text-[11px] text-[#8C6660]">{aiBriefing.note}</p>
                        <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#2D1614]">
                          {aiBriefing.content}
                        </pre>
                      </div>
                    )}

                    <div className="border-t border-[#F6EFE4] pt-4 space-y-2">
                      <InputField
                        label="Marketing Copy Occasion"
                        value={copyOccasion}
                        onChange={(e) => setCopyOccasion(e.target.value)}
                      />
                      <Button
                        variant="outline"
                        loading={busyAction === 'ai-copy'}
                        onClick={() =>
                          runAction('ai-copy', async () => {
                            const res = await api.runAutomationOrAi<AiInsightResponse>('AI_MARKETING_COPY', {
                              sku_name: 'Belgian Chocolate (6 Pcs)',
                              price_inr: 119,
                              occasion: copyOccasion,
                            });
                            setAiCopy(res);
                          })
                        }
                      >
                        Draft WhatsApp / GBP Post
                      </Button>
                      {aiCopy && (
                        <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-xs space-y-1">
                          <Badge tone="mint">{aiCopy.source}</Badge>
                          <pre className="whitespace-pre-wrap font-sans text-xs text-[#065F46]">{aiCopy.content}</pre>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>

                <Card>
                  <div className="flex items-center gap-2">
                    <Layers className="h-5 w-5 text-[#0284C7]" />
                    <h2 className="text-lg font-bold text-[#2D1614]">Google Automation &amp; Drive Backups</h2>
                  </div>
                  <p className="mt-1 text-xs text-[#5C3A35]">
                    Gmail Daily Quota Remaining:{' '}
                    <strong className="num-tabular">{data.gmailQuotaRemaining >= 0 ? data.gmailQuotaRemaining : 'Unknown'}</strong> / 100
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {isSuperAdmin && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          loading={busyAction === 'inst-trig'}
                          onClick={() =>
                            runAction('inst-trig', async () => {
                              await api.runAutomationOrAi('INSTALL_TRIGGERS');
                              showToast('3 scheduled triggers installed cleanly!', 'success');
                              await loadOverview();
                            })
                          }
                        >
                          Install / Repair Triggers
                        </Button>
                        <Button
                          variant="mint"
                          size="sm"
                          leftIcon={<DatabaseBackup className="h-4 w-4" />}
                          loading={busyAction === 'run-bkp'}
                          onClick={() =>
                            runAction('run-bkp', async () => {
                              const res = await api.runAutomationOrAi<{ fileName: string }>('RUN_BACKUP');
                              showToast(`Drive backup created: ${res.fileName}`, 'success');
                            })
                          }
                        >
                          Run Drive Backup Now
                        </Button>
                      </>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 text-xs">
                    <p className="font-bold text-[#5C3A35]">Active Time-Driven Triggers ({data.triggers.length})</p>
                    {data.triggers.length === 0 ? (
                      <p className="text-[#8C6660]">No triggers installed yet. Click &ldquo;Install / Repair Triggers&rdquo; above.</p>
                    ) : (
                      data.triggers.map((tr) => (
                        <div key={tr.uniqueId} className="flex items-center justify-between rounded-xl bg-[#FFFDF9] px-3 py-2 border border-[#F6EFE4]">
                          <span className="font-semibold text-[#2D1614]">{tr.handler}</span>
                          <Badge tone="mint">{tr.type}</Badge>
                        </div>
                      ))
                    )}
                  </div>
                </Card>
              </div>

              {isSuperAdmin && (
                <Card>
                  <h3 className="text-lg font-bold text-[#2D1614]">System, Delivery &amp; Storefront Settings</h3>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runAction('save-set', async () => {
                        await api.updateSettings(settingsForm);
                        await refreshBootstrap();
                        showToast('Settings saved to Google Sheets!', 'success');
                      });
                    }}
                    className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                  >
                    <InputField
                      label="Zero-Fee UPI VPA"
                      value={settingsForm.upi_vpa || ''}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, upi_vpa: e.target.value }))}
                    />
                    <InputField
                      label="WhatsApp Number (91...)"
                      value={settingsForm.whatsapp_number || ''}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, whatsapp_number: e.target.value }))}
                    />
                    <InputField
                      label="Hyperlocal Garia Delivery Fee (INR)"
                      type="number"
                      step="5"
                      value={settingsForm.local_delivery_fee_inr || '35'}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, local_delivery_fee_inr: e.target.value }))}
                      helperText="Default ₹35 rider fee per local delivery drop."
                    />
                    <InputField
                      label="Free Delivery Subtotal Threshold (INR)"
                      type="number"
                      step="10"
                      value={settingsForm.free_delivery_threshold_inr || '350'}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, free_delivery_threshold_inr: e.target.value }))}
                      helperText="Default ₹350 (~3–4 packs) to trigger free delivery & group pooling."
                    />
                    <InputField
                      label="Viral Group-Buy Banner Message"
                      value={settingsForm.viral_offer_text || ''}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, viral_offer_text: e.target.value }))}
                      placeholder="Pool ₹350+ with friends for FREE delivery!"
                    />
                    <InputField
                      label="B2B Default Price (INR)"
                      type="number"
                      step="0.25"
                      value={settingsForm.b2b_default_unit_price_inr || '3.50'}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, b2b_default_unit_price_inr: e.target.value }))}
                    />
                    <InputField
                      label="B2B Cutoff Hour IST (0-23)"
                      type="number"
                      value={settingsForm.b2b_cutoff_hour_ist || '20'}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, b2b_cutoff_hour_ist: e.target.value }))}
                    />
                    <InputField
                      label="Zomato Store URL"
                      value={settingsForm.zomato_url || ''}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, zomato_url: e.target.value }))}
                    />
                    <InputField
                      label="Swiggy Store URL"
                      value={settingsForm.swiggy_url || ''}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, swiggy_url: e.target.value }))}
                    />
                    <div className="sm:col-span-2 xl:col-span-3">
                      <Button type="submit" variant="primary" loading={busyAction === 'save-set'}>
                        Save Configuration
                      </Button>
                    </div>
                  </form>
                </Card>
              )}

              {isSuperAdmin && (
                <Card>
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-[#2D1614]" />
                    <h3 className="text-lg font-bold text-[#2D1614]">Immutable Security &amp; Ops Audit Logs</h3>
                  </div>
                  <div className="mt-4 max-h-80 overflow-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#EADBC6] text-[#8C6660] uppercase">
                          <th className="py-2 pr-3">Timestamp</th>
                          <th className="py-2 pr-3">Actor</th>
                          <th className="py-2 pr-3">Action</th>
                          <th className="py-2 pr-3">Details</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F6EFE4]">
                        {data.auditLogs.map((log) => (
                          <tr key={log.log_id}>
                            <td className="py-2 pr-3 whitespace-nowrap">{String(log.timestamp).slice(0, 19).replace('T', ' ')}</td>
                            <td className="py-2 pr-3">{log.actor_role}</td>
                            <td className="py-2 pr-3 font-bold">{log.action}</td>
                            <td className="py-2 pr-3 text-[#5C3A35]">{log.details}</td>
                            <td className="py-2"><StatusBadge status={log.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
