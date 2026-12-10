import React, { useEffect } from 'react';
import { Loader2, X } from 'lucide-react';

/* ============================================================================
 * BUTTON
 * ============================================================================ */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'mint' | 'amber' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  leftIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  children,
  disabled,
  className = '',
  type = 'button',
  ...rest
}) => {
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-[#FF2E7E] text-white hover:bg-[#E01B68] shadow-berry border border-transparent',
    secondary: 'bg-[#2D1614] text-white hover:bg-[#432320] border border-transparent',
    mint: 'bg-[#059669] text-white hover:bg-[#047857] border border-transparent',
    amber: 'bg-[#D97706] text-white hover:bg-[#B45309] border border-transparent',
    outline: 'bg-white text-[#2D1614] border border-[#D8C09E] hover:bg-[#F6EFE4]',
    ghost: 'bg-transparent text-[#5C3A35] hover:bg-[#FFE4F0]/60 border border-transparent',
    danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] border border-transparent',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'px-3 py-1.5 text-xs min-h-[34px]',
    md: 'px-4 py-2.5 text-sm min-h-[42px]',
    lg: 'px-6 py-3 text-base min-h-[48px]',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : leftIcon}
      {children}
    </button>
  );
};

/* ============================================================================
 * CARD
 * ============================================================================ */
export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}> = ({ children, className = '', padded = true }) => (
  <div
    className={`rounded-2xl border border-[#EADBC6] bg-white shadow-box ${
      padded ? 'p-5 sm:p-6' : ''
    } ${className}`}
  >
    {children}
  </div>
);

/* ============================================================================
 * BADGE & STATUS BADGE
 * ============================================================================ */
export type BadgeTone = 'berry' | 'mint' | 'sprinkle' | 'amber' | 'danger' | 'neutral' | 'cocoa';

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}> = ({ children, tone = 'neutral', className = '' }) => {
  const tones: Record<BadgeTone, string> = {
    berry: 'bg-[#FFE4F0] text-[#BE1255] border-[#FFC9E1]',
    mint: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
    sprinkle: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
    amber: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
    danger: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
    neutral: 'bg-[#F6EFE4] text-[#5C3A35] border-[#EADBC6]',
    cocoa: 'bg-[#2D1614] text-white border-[#2D1614]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = String(status || '').toUpperCase();
  let tone: BadgeTone = 'neutral';
  if (['APPROVED', 'ACTIVE', 'DELIVERED', 'VERIFIED', 'COMPLETED', 'RESOLVED', 'REWARDED', 'AGGREGATOR_SETTLED', 'APPLIED', 'SUCCESS'].includes(s)) {
    tone = 'mint';
  } else if (['PENDING', 'PENDING_APPLY', 'SCHEDULED', 'IN_PREP', 'NEW', 'PREPPING', 'UTR_SUBMITTED', 'IN_PROGRESS', 'REGISTERED', 'MORNING_B2B'].includes(s)) {
    tone = 'amber';
  } else if (['DISPATCHED', 'READY', 'QUALIFIED', 'EVENING_B2C', 'DIRECT_WEB'].includes(s)) {
    tone = 'berry';
  } else if (['DISPUTED', 'REJECTED', 'SUSPENDED', 'CANCELLED', 'PAUSED', 'DENIED', 'ERROR'].includes(s)) {
    tone = 'danger';
  } else if (['ZOMATO', 'SWIGGY', 'MIDDAY_QA'].includes(s)) {
    tone = 'sprinkle';
  }
  return <Badge tone={tone}>{s.replace(/_/g, ' ')}</Badge>;
};

/* ============================================================================
 * KPI STAT CARD
 * ============================================================================ */
export const StatCard: React.FC<{
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: React.ReactNode;
  accent?: 'berry' | 'amber' | 'mint' | 'sprinkle';
}> = ({ label, value, sublabel, icon, accent = 'berry' }) => {
  const iconWrap: Record<string, string> = {
    berry: 'bg-[#FFE4F0] text-[#FF2E7E]',
    amber: 'bg-[#FEF3C7] text-[#D97706]',
    mint: 'bg-[#ECFDF5] text-[#059669]',
    sprinkle: 'bg-[#F0F9FF] text-[#0284C7]',
  };
  return (
    <Card className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6660]">{label}</p>
        <p className="num-tabular mt-1.5 text-2xl font-extrabold text-[#2D1614]">{value}</p>
        {sublabel && <p className="mt-1 text-xs text-[#5C3A35]">{sublabel}</p>}
      </div>
      {icon && (
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconWrap[accent]}`}>
          {icon}
        </div>
      )}
    </Card>
  );
};

/* ============================================================================
 * ACCESSIBLE MODAL
 * ============================================================================ */
export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1614]/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-[#EADBC6] bg-white p-6 shadow-2xl ${maxWidth}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#F6EFE4] pb-3">
          <h3 className="text-lg font-bold text-[#2D1614]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#5C3A35] hover:bg-[#F6EFE4]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
};

/* ============================================================================
 * FORM CONTROLS
 * ============================================================================ */
export interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  helperText,
  error,
  id,
  className = '',
  ...rest
}) => {
  const inputId = id || `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="block text-xs font-bold uppercase tracking-wide text-[#5C3A35]">
        {label}
      </label>
      <input
        id={inputId}
        className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#2D1614] placeholder:text-[#8C6660]/70 transition ${
          error ? 'border-[#DC2626]' : 'border-[#D8C09E] focus:border-[#FF2E7E]'
        }`}
        {...rest}
      />
      {error && <p className="mt-1 text-xs font-medium text-[#DC2626]">{error}</p>}
      {!error && helperText && <p className="mt-1 text-xs text-[#8C6660]">{helperText}</p>}
    </div>
  );
};

export interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Array<{ value: string; label: string }>;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  options,
  id,
  className = '',
  ...rest
}) => {
  const selectId = id || `select-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div className={className}>
      <label htmlFor={selectId} className="block text-xs font-bold uppercase tracking-wide text-[#5C3A35]">
        {label}
      </label>
      <select
        id={selectId}
        className="mt-1.5 w-full rounded-xl border border-[#D8C09E] bg-white px-3.5 py-2.5 text-sm text-[#2D1614] focus:border-[#FF2E7E]"
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  helperText?: string;
}

export const TextareaField: React.FC<TextareaFieldProps> = ({
  label,
  helperText,
  id,
  className = '',
  ...rest
}) => {
  const areaId = id || `area-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div className={className}>
      <label htmlFor={areaId} className="block text-xs font-bold uppercase tracking-wide text-[#5C3A35]">
        {label}
      </label>
      <textarea
        id={areaId}
        className="mt-1.5 w-full rounded-xl border border-[#D8C09E] bg-white px-3.5 py-2.5 text-sm text-[#2D1614] placeholder:text-[#8C6660]/70 focus:border-[#FF2E7E]"
        {...rest}
      />
      {helperText && <p className="mt-1 text-xs text-[#8C6660]">{helperText}</p>}
    </div>
  );
};

/* ============================================================================
 * EMPTY STATE & SKELETONS
 * ============================================================================ */
export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8C09E] bg-[#FFFDF9] px-6 py-10 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFE4F0] text-[#FF2E7E]">
      {icon}
    </div>
    <h4 className="mt-3 text-base font-bold text-[#2D1614]">{title}</h4>
    <p className="mt-1 max-w-md text-sm text-[#5C3A35]">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = 'h-24 w-full' }) => (
  <div className={`animate-pulse rounded-2xl bg-[#F6EFE4] ${className}`} />
);
