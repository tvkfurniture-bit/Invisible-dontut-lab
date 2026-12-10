import React, { useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BRAND_CONFIG, buildWhatsAppUrl, CONFIGURABLE_SOCIAL_LINKS } from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { RoutePath } from '../../types';
import { BrandLogoMark } from '../illustrations/BrandVisuals';
import { Button } from '../ui/CommonUI';

interface LayoutProps {
  currentPath: RoutePath;
  onNavigate: (path: RoutePath) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentPath, onNavigate, children }) => {
  const { user, settings, backendConfigured, bootstrapError, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ label: string; path: RoutePath }> = [
    { label: 'Home', path: '/' },
    { label: 'Mini Donuts', path: '/menu' },
    { label: 'B2B Vada Supply', path: '/b2b-supply' },
    { label: 'How It Works', path: '/how-it-works' },
    { label: 'Contact', path: '/contact' },
  ];

  const getDashboardPath = (): RoutePath => {
    if (!user) return '/login';
    if (user.role === 'ADMIN' || user.role === 'STAFF') return '/admin';
    if (user.role === 'VENDOR') return '/vendor/dashboard';
    return '/customer/dashboard';
  };

  const getDashboardLabel = (): string => {
    if (!user) return 'Sign In';
    if (user.role === 'ADMIN' || user.role === 'STAFF') return 'Admin Console';
    if (user.role === 'VENDOR') return 'Vendor Portal';
    return 'My Orders';
  };

  const handleNav = (path: RoutePath) => {
    setMobileOpen(false);
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    onNavigate('/');
  };

  const resolveSocialUrl = (key: string, defaultUrl: string) => {
    if (key === 'whatsapp') {
      return buildWhatsAppUrl(
        settings.whatsapp_number,
        'Hi Invisible Donut Lab! I would like to know about today’s mini donut boxes / B2B supply.'
      );
    }
    if (key === 'gbp' && settings.gbp_url) return settings.gbp_url;
    return defaultUrl;
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFDF9] text-[#2D1614]">
      {/* Backend Configuration Transparency Banner */}
      {(!backendConfigured || bootstrapError) && (
        <div className="no-print border-b border-[#FDE68A] bg-[#FFFBEB] px-4 py-2 text-xs text-[#92400E]">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center font-medium">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#D97706]" />
            <span>
              {!backendConfigured
                ? 'Storefront Preview Mode: Connect your Google Apps Script Web App URL (VITE_GAS_WEBAPP_URL) to enable live orders, login, and Sheets persistence.'
                : `Backend notice: ${bootstrapError}`}
            </span>
          </div>
        </div>
      )}

      {/* Sticky Accessible Header */}
      <header className="no-print sticky top-0 z-40 border-b border-[#EADBC6] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex items-center gap-3 text-left cursor-pointer"
          >
            <BrandLogoMark size={38} />
            <div>
              <span className="font-display block text-lg font-bold leading-tight text-[#2D1614]">
                {settings.business_name || BRAND_CONFIG.name}
              </span>
              <span className="block text-[11px] font-semibold tracking-wide text-[#FF2E7E]">
                GARIA, KOLKATA • DUAL-SHIFT KITCHEN
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const active = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#FFE4F0] text-[#BE1255]'
                      : 'text-[#5C3A35] hover:bg-[#F6EFE4] hover:text-[#2D1614]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Desktop Auth & Action Cluster */}
          <div className="hidden items-center gap-2.5 lg:flex">
            {user ? (
              <>
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<LayoutDashboard className="h-4 w-4" />}
                  onClick={() => handleNav(getDashboardPath())}
                >
                  {getDashboardLabel()}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<LogOut className="h-4 w-4" />}
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button size="sm" variant="ghost" onClick={() => handleNav('/login')}>
                  Sign In
                </Button>
                <Button size="sm" variant="primary" onClick={() => handleNav('/menu')}>
                  Order Donut Box
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#EADBC6] text-[#2D1614] hover:bg-[#F6EFE4] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#EADBC6] bg-white px-4 py-4 lg:hidden">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1.5">
              {navItems.map((item) => {
                const active = currentPath === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNav(item.path)}
                    className={`w-full rounded-xl px-4 py-3 text-left text-sm font-semibold ${
                      active ? 'bg-[#FFE4F0] text-[#BE1255]' : 'text-[#2D1614] hover:bg-[#F6EFE4]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <div className="my-2 border-t border-[#F6EFE4]" />
              {user ? (
                <>
                  <Button
                    variant="primary"
                    className="w-full"
                    leftIcon={<LayoutDashboard className="h-4 w-4" />}
                    onClick={() => handleNav(getDashboardPath())}
                  >
                    {getDashboardLabel()}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    leftIcon={<LogOut className="h-4 w-4" />}
                    onClick={handleLogout}
                  >
                    Logout ({user.full_name})
                  </Button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" onClick={() => handleNav('/login')}>
                    Sign In
                  </Button>
                  <Button variant="primary" onClick={() => handleNav('/register')}>
                    Register
                  </Button>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Main Viewport */}
      <main className="flex-1">{children}</main>

      {/* Comprehensive Footer */}
      <footer className="no-print border-t border-[#EADBC6] bg-[#2D1614] text-[#F6EFE4]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="flex items-center gap-3">
              <BrandLogoMark size={36} />
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  {settings.business_name || BRAND_CONFIG.name}
                </h3>
                <p className="text-xs text-[#FFC9E1]">{settings.facility_address}</p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#EADBC6]/90">
              Asset-efficient dual-shift micro-food manufacturing: standardized morning Medu Vada B2B supply (5:30–9:30 AM) &amp; freshly glazed eggless mini donuts (2:00–8:00 PM).
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {CONFIGURABLE_SOCIAL_LINKS.map((soc) => {
                const href = resolveSocialUrl(soc.key, soc.url);
                if (!href) return null;
                return (
                  <a
                    key={soc.key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#FF2E7E] transition"
                  >
                    {soc.key === 'whatsapp' ? (
                      <MessageCircle className="h-3.5 w-3.5" />
                    ) : (
                      <ExternalLink className="h-3.5 w-3.5" />
                    )}
                    {soc.label}
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FDE047]">Storefront</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><button type="button" onClick={() => handleNav('/')} className="hover:text-[#FFC9E1] cursor-pointer">Home</button></li>
              <li><button type="button" onClick={() => handleNav('/menu')} className="hover:text-[#FFC9E1] cursor-pointer">Mini Donut Boxes</button></li>
              <li><button type="button" onClick={() => handleNav('/b2b-supply')} className="hover:text-[#FFC9E1] cursor-pointer">B2B Breakfast Vendors</button></li>
              <li><button type="button" onClick={() => handleNav('/how-it-works')} className="hover:text-[#FFC9E1] cursor-pointer">Dual-Shift Kitchen</button></li>
              <li><button type="button" onClick={() => handleNav('/about')} className="hover:text-[#FFC9E1] cursor-pointer">About Us</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#6EE7B7]">Portals &amp; Help</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><button type="button" onClick={() => handleNav('/login')} className="hover:text-[#FFC9E1] cursor-pointer">Customer &amp; Vendor Login</button></li>
              <li><button type="button" onClick={() => handleNav('/register')} className="hover:text-[#FFC9E1] cursor-pointer">Create Account</button></li>
              <li><button type="button" onClick={() => handleNav('/admin-login')} className="inline-flex items-center gap-1 hover:text-[#FFC9E1] cursor-pointer"><ShieldCheck className="h-3.5 w-3.5" /> Kitchen Admin Console</button></li>
              <li><button type="button" onClick={() => handleNav('/faqs')} className="hover:text-[#FFC9E1] cursor-pointer">FAQs</button></li>
              <li><button type="button" onClick={() => handleNav('/contact')} className="hover:text-[#FFC9E1] cursor-pointer">Contact &amp; Catering</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#38BDF8]">Shift Timings &amp; Legal</h4>
            <ul className="mt-3 space-y-2 text-xs text-[#EADBC6]">
              <li><strong className="text-white">Shift 1 (B2B Vada):</strong> 5:30 AM – 9:30 AM IST</li>
              <li><strong className="text-white">Sanitation Gate:</strong> 9:30 AM – 2:00 PM IST</li>
              <li><strong className="text-white">Shift 2 (B2C Donuts):</strong> 2:00 PM – 8:00 PM IST</li>
              <li><strong className="text-white">B2B Order Cutoff:</strong> 8:00 PM IST Daily</li>
            </ul>
            <div className="mt-4 flex gap-4 text-xs">
              <button type="button" onClick={() => handleNav('/privacy-policy')} className="underline hover:text-[#FFC9E1] cursor-pointer">
                Privacy Policy
              </button>
              <button type="button" onClick={() => handleNav('/terms')} className="underline hover:text-[#FFC9E1] cursor-pointer">
                Terms &amp; Conditions
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-[#EADBC6]/75">
          © {new Date().getFullYear()} {settings.business_name || BRAND_CONFIG.name} • Boalia, Garia, Kolkata. Built on zero-cost Google infrastructure.
        </div>
      </footer>
    </div>
  );
};
