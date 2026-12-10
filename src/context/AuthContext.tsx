import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BRAND_CONFIG, DEFAULT_PUBLIC_SETTINGS, isBackendConfigured } from '../config/appConfig';
import {
  api,
  getStoredSessionToken,
  setStoredSessionToken,
} from '../services/api';
import {
  AuthSessionData,
  B2BVendor,
  Product,
  PublicBootstrapData,
  PublicSettings,
  UserProfile,
} from '../types';

/**
 * Non-transactional launch catalog template shown ONLY when the GAS backend URL
 * is not yet connected, so visitors can inspect the real audited menu specs
 * without fabricating orders, customers, or financial figures.
 */
const LAUNCH_CATALOG_TEMPLATE: Product[] = [
  {
    product_id: 'preview-b2c-6',
    sku: 'IDL-B2C-06-CLS',
    name: 'Classic Glaze Mini Box (6 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Mini Donut Boxes',
    pack_size_pcs: 6,
    description: 'Six freshly fried eggless mini donuts dipped in Morde dark, milk, and strawberry glazes with crunch sprinkles.',
    flavors: ['Strawberry Sprinkle', 'Dark Choco Crunch', 'Vanilla Buttercream'],
    base_price_inr: 109,
    image_key: 'box_6_classic',
    is_featured: false,
  },
  {
    product_id: 'preview-b2c-12',
    sku: 'IDL-B2C-12-SIG',
    name: 'Signature Assortment Box (12 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Mini Donut Boxes',
    pack_size_pcs: 12,
    description: 'Signature 12-piece gift-ready kraft box with strawberry, dark chocolate compound, caramel & sky sprinkle mini donuts.',
    flavors: ['Strawberry Glaze', 'Dark Choco Morde', 'Sky Sprinkle', 'Salted Caramel'],
    base_price_inr: 189,
    image_key: 'box_12_signature',
    is_featured: true,
  },
  {
    product_id: 'preview-b2c-24',
    sku: 'IDL-B2C-24-CEL',
    name: 'Celebration & Gift Message Box (24 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Celebration Boxes',
    pack_size_pcs: 24,
    description: 'Festive & birthday party box of 24 mini donuts with customizable occasion message card & multi-glaze assortment.',
    flavors: ['Birthday Sprinkles', 'Mint Pistachio', 'Dark Choco', 'Berry Frost'],
    base_price_inr: 359,
    image_key: 'box_24_celebration',
    is_featured: true,
  },
  {
    product_id: 'preview-b2b-50',
    sku: 'IDL-B2B-VADA-50',
    name: 'Morning Medu Vada Wholesale Pack (50 Pcs Min)',
    channel: 'B2B_VADA',
    category: 'B2B Morning Supply',
    pack_size_pcs: 50,
    description: 'Standardized 20g crisp-outside mini Medu Vadas delivered hot between 6:15 AM – 7:15 AM in Garia/Boalia.',
    flavors: ['Classic Urad Dal & Pepper', 'Ginger & Curry Leaf'],
    base_price_inr: 175,
    image_key: 'b2b_vada_pack',
    is_featured: true,
  },
];

interface AuthContextValue {
  user: UserProfile | null;
  vendor: B2BVendor | null;
  settings: PublicSettings;
  products: Product[];
  hasAdmin: boolean;
  backendConfigured: boolean;
  bootLoading: boolean;
  bootstrapError: string | null;
  setAuthSession: (session: AuthSessionData) => void;
  refreshBootstrap: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const backendConfigured = isBackendConfigured();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [vendor, setVendor] = useState<B2BVendor | null>(null);
  const [publicData, setPublicData] = useState<PublicBootstrapData | null>(null);
  const [bootLoading, setBootLoading] = useState<boolean>(true);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);

  const refreshBootstrap = useCallback(async () => {
    if (!backendConfigured) {
      setPublicData({
        hasAdmin: true,
        settings: DEFAULT_PUBLIC_SETTINGS,
        products: LAUNCH_CATALOG_TEMPLATE,
        serverIstTime: '',
      });
      setBootLoading(false);
      return;
    }

    setBootstrapError(null);
    try {
      const data = await api.getPublicBootstrap();
      setPublicData(data);
    } catch (err) {
      setBootstrapError(
        err instanceof Error ? err.message : 'Unable to load storefront configuration.'
      );
      setPublicData({
        hasAdmin: true,
        settings: DEFAULT_PUBLIC_SETTINGS,
        products: LAUNCH_CATALOG_TEMPLATE,
        serverIstTime: '',
      });
    }
  }, [backendConfigured]);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshBootstrap();
      const existingToken = getStoredSessionToken();
      if (backendConfigured && existingToken) {
        try {
          const me = await api.getMe();
          if (active) {
            setUser(me.user);
            setVendor(me.vendor);
          }
        } catch {
          setStoredSessionToken('');
          if (active) {
            setUser(null);
            setVendor(null);
          }
        }
      }
      if (active) setBootLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [backendConfigured, refreshBootstrap]);

  const setAuthSession = useCallback((session: AuthSessionData) => {
    setStoredSessionToken(session.token);
    setUser(session.user);
    setVendor(session.vendor || null);
  }, []);

  const logout = useCallback(async () => {
    try {
      if (backendConfigured && getStoredSessionToken()) {
        await api.logout();
      }
    } catch {
      // Clear local session regardless of network failure
    } finally {
      setStoredSessionToken('');
      setUser(null);
      setVendor(null);
    }
  }, [backendConfigured]);

  const value: AuthContextValue = {
    user,
    vendor,
    settings: publicData?.settings || {
      ...DEFAULT_PUBLIC_SETTINGS,
      business_name: BRAND_CONFIG.name,
    },
    products: publicData?.products || LAUNCH_CATALOG_TEMPLATE,
    hasAdmin: publicData?.hasAdmin ?? true,
    backendConfigured,
    bootLoading,
    bootstrapError,
    setAuthSession,
    refreshBootstrap,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}
