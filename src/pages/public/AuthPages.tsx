import React, { useState } from 'react';
import { Gift, Lock, ShieldCheck, Store, UserPlus } from 'lucide-react';
import { getCapturedReferralCode } from '../../App';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { RoutePath, UserRole } from '../../types';
import { BrandLogoMark } from '../../components/illustrations/BrandVisuals';
import { Badge, Button, Card, InputField } from '../../components/ui/CommonUI';

function roleRedirectPath(role: UserRole): RoutePath {
  if (role === 'ADMIN' || role === 'STAFF') return '/admin';
  if (role === 'VENDOR') return '/vendor/dashboard';
  return '/customer/dashboard';
}

/* ============================================================================
 * 1. CUSTOMER & VENDOR LOGIN PAGE
 * ============================================================================ */
export const LoginPage: React.FC<{ onNavigate: (path: RoutePath) => void }> = ({ onNavigate }) => {
  const { setAuthSession, backendConfigured } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backendConfigured) {
      showToast('Configure VITE_GAS_WEBAPP_URL first to enable live authentication.', 'warning');
      return;
    }
    setLoading(true);
    try {
      const session = await api.login({ email, password, portal: 'PUBLIC' });
      setAuthSession(session);
      showToast(`Welcome back, ${session.user.full_name}!`, 'success');
      onNavigate(roleRedirectPath(session.user.role));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Login failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <Card>
        <div className="flex flex-col items-center text-center">
          <BrandLogoMark size={46} />
          <h1 className="mt-3 text-2xl font-bold text-[#2D1614]">Sign In to Your Account</h1>
          <p className="mt-1 text-xs text-[#5C3A35]">
            Access your B2C Mini Donut pre-orders or Morning B2B Vendor standing orders.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <InputField
            label="Email Address"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <InputField
            label="Password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />
          <Button type="submit" className="w-full" size="lg" loading={loading} leftIcon={<Lock className="h-4 w-4" />}>
            Sign In
          </Button>
        </form>

        <div className="mt-6 space-y-2 border-t border-[#F6EFE4] pt-4 text-center text-xs text-[#5C3A35]">
          <p>
            New mini donut customer?{' '}
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="font-bold text-[#FF2E7E] underline cursor-pointer"
            >
              Create Customer Account
            </button>
          </p>
          <p>
            Breakfast stall owner?{' '}
            <button
              type="button"
              onClick={() => onNavigate('/b2b-supply')}
              className="font-bold text-[#D97706] underline cursor-pointer"
            >
              Apply for Morning B2B Supply
            </button>
          </p>
        </div>
      </Card>
    </div>
  );
};

/* ============================================================================
 * 2. B2C CUSTOMER REGISTRATION PAGE (AUTO-FILLS CAPTURED REFERRAL)
 * ============================================================================ */
export const RegisterPage: React.FC<{ onNavigate: (path: RoutePath) => void }> = ({ onNavigate }) => {
  const { setAuthSession, backendConfigured } = useAuth();
  const { showToast } = useToast();

  const capturedCode = getCapturedReferralCode();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referredBy, setReferredBy] = useState(() => capturedCode);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backendConfigured) {
      showToast('Configure VITE_GAS_WEBAPP_URL first to enable registration.', 'warning');
      return;
    }
    setLoading(true);
    try {
      const session = await api.registerCustomer({
        full_name: fullName,
        email,
        phone,
        password,
        referred_by: referredBy,
      });
      setAuthSession(session);
      showToast('Account created! Welcome to Invisible Donut Lab.', 'success');
      onNavigate('/customer/dashboard');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Registration failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <Card>
        <div className="flex items-center justify-between gap-2">
          <Badge tone="berry">B2C Customer Account</Badge>
          <button
            type="button"
            onClick={() => onNavigate('/b2b-supply')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#D97706] hover:underline cursor-pointer"
          >
            <Store className="h-3.5 w-3.5" /> Registering as B2B Vendor?
          </button>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-[#2D1614]">Create Your Account</h1>
        <p className="mt-1 text-xs text-[#5C3A35]">
          Pre-order fresh 6-piece mini donut packs direct at 0% app markup, pool for free delivery, and share invites.
        </p>

        {capturedCode && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2 text-xs font-semibold text-[#065F46]">
            <Gift className="h-4 w-4 text-[#059669]" />
            <span>Friend Invitation Applied: <strong>{capturedCode}</strong></span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <InputField
            label="Full Name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <InputField
              label="10-Digit Indian Mobile"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="98XXXXXXXX"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="Password (Min 8 chars)"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create password"
            />
            <InputField
              label="Referral Code (Optional)"
              value={referredBy}
              onChange={(e) => setReferredBy(e.target.value)}
              placeholder="Friend’s code"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={loading}
            leftIcon={<UserPlus className="h-4 w-4" />}
          >
            Register &amp; Continue
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-[#5C3A35]">
          Already registered?{' '}
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            className="font-bold text-[#FF2E7E] underline cursor-pointer"
          >
            Sign In
          </button>
        </p>
      </Card>
    </div>
  );
};

/* ============================================================================
 * 3. KITCHEN ADMIN & STAFF LOGIN (WITH ONE-TIME INITIAL OWNER BOOTSTRAP)
 * ============================================================================ */
export const AdminLoginPage: React.FC<{ onNavigate: (path: RoutePath) => void }> = ({
  onNavigate,
}) => {
  const { hasAdmin, setAuthSession, refreshBootstrap, backendConfigured } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const isBootstrapMode = backendConfigured && !hasAdmin;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backendConfigured) {
      showToast('Configure VITE_GAS_WEBAPP_URL first before signing into Admin.', 'warning');
      return;
    }

    setLoading(true);
    try {
      if (isBootstrapMode) {
        const session = await api.bootstrapAdmin({ full_name: fullName, email, phone, password });
        setAuthSession(session);
        await refreshBootstrap();
        showToast('Founder Admin account initialized securely!', 'success');
        onNavigate('/admin');
      } else {
        const session = await api.login({ email, password, portal: 'ADMIN' });
        setAuthSession(session);
        showToast('Signed into Kitchen Command Centre.', 'success');
        onNavigate('/admin');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Admin authentication failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Card className="border-2 border-[#2D1614]/15">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2D1614] text-white">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-2xl font-bold text-[#2D1614]">
            {isBootstrapMode ? 'Initial Founder Admin Setup' : 'Kitchen Admin & Staff Login'}
          </h1>
          <p className="mt-1 text-xs text-[#5C3A35]">
            {isBootstrapMode
              ? 'No Admin account exists in your database yet. Create the primary owner account once below.'
              : 'Restricted to authorized Boalia, Garia production administrators and shift staff.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isBootstrapMode && (
            <>
              <InputField
                label="Founder Full Name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Owner name"
              />
              <InputField
                label="10-Digit Indian Mobile"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98XXXXXXXX"
              />
            </>
          )}
          <InputField
            label="Admin Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@invisibledonutlab.in"
          />
          <InputField
            label={isBootstrapMode ? 'Admin Password (Min 10 chars)' : 'Password'}
            type="password"
            required
            minLength={isBootstrapMode ? 10 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
          />
          <Button type="submit" variant="secondary" size="lg" className="w-full" loading={loading}>
            {isBootstrapMode ? 'Initialize Admin Account' : 'Access Command Centre'}
          </Button>
        </form>
      </Card>
    </div>
  );
};
