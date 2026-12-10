import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';
import { RoutePath } from './types';
import { Layout } from './components/layout/Layout';
import { Button, Card, SkeletonBlock } from './components/ui/CommonUI';
import { HomePage } from './pages/public/HomePage';
import { MenuAndCatalogPage } from './pages/public/MenuAndCatalogPage';
import { B2BVendorPartnerPage } from './pages/public/B2BVendorPartnerPage';
import {
  AboutPage,
  ContactPage,
  FaqsPage,
  HowItWorksPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/public/InfoAndLegalPages';
import { AdminLoginPage, LoginPage, RegisterPage } from './pages/public/AuthPages';
import { VendorPortalPage } from './pages/portal/VendorPortalPage';
import { CustomerPortalPage } from './pages/portal/CustomerPortalPage';
import { AdminDashboardPage } from './pages/portal/AdminDashboardPage';

const VALID_PATHS: RoutePath[] = [
  '/',
  '/menu',
  '/b2b-supply',
  '/how-it-works',
  '/about',
  '/contact',
  '/faqs',
  '/privacy-policy',
  '/terms',
  '/login',
  '/register',
  '/admin-login',
  '/vendor/dashboard',
  '/customer/dashboard',
  '/admin',
];

const CAPTURED_REF_KEY = 'idl_captured_ref_code';

export function getCapturedReferralCode(): string {
  try {
    return window.sessionStorage.getItem(CAPTURED_REF_KEY) || '';
  } catch {
    return '';
  }
}

export function setCapturedReferralCode(code: string): void {
  try {
    if (code) {
      window.sessionStorage.setItem(CAPTURED_REF_KEY, code.trim().toUpperCase());
    }
  } catch {
    // Ignore storage restriction
  }
}

function captureReferralFromUrl(): void {
  try {
    const rawSearch = window.location.search;
    const hash = window.location.hash;
    const queryInHash = hash.includes('?') ? hash.slice(hash.indexOf('?')) : '';

    const params = new URLSearchParams(rawSearch || queryInHash);
    const refCode = params.get('ref') || params.get('referred_by') || '';
    if (refCode && refCode.length >= 3 && refCode.length <= 30) {
      setCapturedReferralCode(refCode);
    }
  } catch {
    // Ignore parsing error
  }
}

function parseHashRoute(): RoutePath {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const clean = raw.split('?')[0] as RoutePath;
  return VALID_PATHS.includes(clean) ? clean : '/';
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class RouteErrorBoundary extends React.Component<
  { children: React.ReactNode; onReset: () => void },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; onReset: () => void }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected display error.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-lg px-4 py-16">
          <Card className="space-y-4 text-center">
            <h1 className="text-xl font-bold text-[#2D1614]">Something went wrong</h1>
            <p className="text-sm text-[#5C3A35]">{this.state.errorMessage}</p>
            <div className="flex justify-center gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  this.setState({ hasError: false, errorMessage: '' });
                  this.props.onReset();
                }}
              >
                Return Home
              </Button>
              <Button variant="primary" onClick={() => window.location.reload()}>
                Reload App
              </Button>
            </div>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => {
  const { user, bootLoading } = useAuth();
  const [currentPath, setCurrentPath] = useState<RoutePath>(() => {
    captureReferralFromUrl();
    return parseHashRoute();
  });

  useEffect(() => {
    captureReferralFromUrl();
    const onHashChange = () => {
      captureReferralFromUrl();
      setCurrentPath(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((path: RoutePath) => {
    const nextHash = `#${path}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setCurrentPath(path);
  }, []);

  const renderPage = () => {
    if (bootLoading) {
      return (
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
          <SkeletonBlock className="h-64 w-full" />
          <div className="grid gap-6 md:grid-cols-3">
            <SkeletonBlock className="h-44" />
            <SkeletonBlock className="h-44" />
            <SkeletonBlock className="h-44" />
          </div>
        </div>
      );
    }

    // Protected Role Portals
    if (currentPath === '/admin') {
      if (!user) return <AdminLoginPage onNavigate={navigate} />;
      if (user.role !== 'ADMIN' && user.role !== 'STAFF') {
        return (
          <div className="mx-auto max-w-lg px-4 py-16">
            <Card className="space-y-4 text-center">
              <h1 className="text-xl font-bold text-[#2D1614]">Restricted Area</h1>
              <p className="text-sm text-[#5C3A35]">
                The Kitchen Command Centre is restricted to authorized Admin and Shift Staff accounts.
              </p>
              <Button onClick={() => navigate('/')}>Return Home</Button>
            </Card>
          </div>
        );
      }
      return <AdminDashboardPage />;
    }

    if (currentPath === '/vendor/dashboard') {
      if (!user) return <LoginPage onNavigate={navigate} />;
      if (user.role === 'ADMIN' || user.role === 'STAFF') {
        return (
          <div className="mx-auto max-w-lg px-4 py-16">
            <Card className="space-y-4 text-center">
              <h1 className="text-xl font-bold text-[#2D1614]">Signed in as {user.role}</h1>
              <p className="text-sm text-[#5C3A35]">
                Manage all B2B vendors, morning prep sheets, and deliveries from the Admin Command Centre.
              </p>
              <Button onClick={() => navigate('/admin')}>Open Admin Command Centre</Button>
            </Card>
          </div>
        );
      }
      if (user.role !== 'VENDOR') {
        return (
          <div className="mx-auto max-w-lg px-4 py-16">
            <Card className="space-y-4 text-center">
              <h1 className="text-xl font-bold text-[#2D1614]">B2B Vendor Portal</h1>
              <p className="text-sm text-[#5C3A35]">
                This dashboard is for registered Morning Medu Vada B2B partners.
              </p>
              <Button onClick={() => navigate('/b2b-supply')}>Apply as B2B Vendor</Button>
            </Card>
          </div>
        );
      }
      return <VendorPortalPage />;
    }

    if (currentPath === '/customer/dashboard') {
      if (!user) return <LoginPage onNavigate={navigate} />;
      if (user.role === 'ADMIN' || user.role === 'STAFF') {
        return (
          <div className="mx-auto max-w-lg px-4 py-16">
            <Card className="space-y-4 text-center">
              <h1 className="text-xl font-bold text-[#2D1614]">Signed in as {user.role}</h1>
              <p className="text-sm text-[#5C3A35]">
                Manage all B2C direct pre-orders and UPI verifications inside the Admin Command Centre.
              </p>
              <Button onClick={() => navigate('/admin')}>Open Admin Command Centre</Button>
            </Card>
          </div>
        );
      }
      if (user.role === 'VENDOR') {
        return <VendorPortalPage />;
      }
      return <CustomerPortalPage onNavigate={navigate} />;
    }

    // Public & Auth Routes
    switch (currentPath) {
      case '/':
        return <HomePage onNavigate={navigate} />;
      case '/menu':
        return <MenuAndCatalogPage onNavigate={navigate} />;
      case '/b2b-supply':
        return <B2BVendorPartnerPage onNavigate={navigate} />;
      case '/how-it-works':
        return <HowItWorksPage onNavigate={navigate} />;
      case '/about':
        return <AboutPage onNavigate={navigate} />;
      case '/contact':
        return <ContactPage />;
      case '/faqs':
        return <FaqsPage />;
      case '/privacy-policy':
        return <PrivacyPolicyPage />;
      case '/terms':
        return <TermsPage />;
      case '/login':
        return <LoginPage onNavigate={navigate} />;
      case '/register':
        return <RegisterPage onNavigate={navigate} />;
      case '/admin-login':
        return <AdminLoginPage onNavigate={navigate} />;
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  return (
    <Layout currentPath={currentPath} onNavigate={navigate}>
      <RouteErrorBoundary onReset={() => navigate('/')}>{renderPage()}</RouteErrorBoundary>
    </Layout>
  );
};

export default App;
