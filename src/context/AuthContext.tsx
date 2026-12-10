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

const CORE_FLAVOURS = [
  'Classic Sugar Dust',
  'Cinnamon Crunch',
  'Choco Bliss',
  'White Choco Dream',
  'Choco Crunch',
  'Strawberry Pop',
];

/**
 * Non-transactional launch catalog template shown ONLY when the GAS backend URL
 * is not yet connected, so visitors can inspect the real audited menu specs
 * without fabricating orders, customers, or financial figures.
 */
const LAUNCH_CATALOG_TEMPLATE: Product[] = [
  {
    product_id: 'preview-b2c-6',
    sku: 'IDL-B2C-06-TRT',
    name: '6-Piece Mini Treat Box',
    channel: 'B2C_DONUT',
    category: 'Core Boxes',
    pack_size_pcs: 6,
    description:
      'One of each of our 6 core eggless mini donut flavours: Classic Sugar Dust, Cinnamon Crunch, Choco Bliss, White Choco Dream, Choco Crunch & Strawberry Pop.',
    flavors: CORE_FLAVOURS,
    base_price_inr: 109,
    image_key: 'box_6_classic',
    is_featured: false,
  },
  {
    product_id: 'preview-b2c-12',
    sku: 'IDL-B2C-12-LOV',
    name: '12-Piece Donut Lover Box',
    channel: 'B2C_DONUT',
    category: 'Core Boxes',
    pack_size_pcs: 12,
    description:
      'Twelve freshly fried eggless mini donuts (2 of each core flavour) glazed warm and packed in a gift-ready box.',
    flavors: CORE_FLAVOURS,
    base_price_inr: 189,
    image_key: 'box_12_signature',
    is_featured: true,
  },
  {
    product_id: 'preview-b2c-24',
    sku: 'IDL-B2C-24-PTY',
    name: '24-Piece Party Box',
    channel: 'B2C_DONUT',
    category: 'Core Boxes',
    pack_size_pcs: 24,
    description:
      'Party-size box of 24 assorted mini donuts across all 6 core flavours with optional custom birthday/celebration lid note.',
    flavors: CORE_FLAVOURS,
    base_price_inr: 359,
    image_key: 'box_24_celebration',
    is_featured: true,
  },
  {
    product_id: 'preview-b2c-12-choc',
    sku: 'IDL-B2C-12-CHC',
    name: 'Chocolate Lovers Box (12 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Signature Combos',
    pack_size_pcs: 12,
    description:
      'Signature chocolate trio assortment featuring Choco Bliss, White Choco Dream & Choco Crunch dipped in Morde compound glazes.',
    flavors: ['Choco Bliss', 'White Choco Dream', 'Choco Crunch'],
    base_price_inr: 199,
    image_key: 'box_12_signature',
    is_featured: true,
  },
  {
    product_id: 'preview-b2c-12-sig',
    sku: 'IDL-B2C-12-SIG',
    name: 'Lab Signature Collection (12 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Signature Combos',
    pack_size_pcs: 12,
    description:
      'Our flagship curated box showcasing all 6 core flavours finished with Chocolate & White Chocolate drizzle, sprinkles, and cinnamon sugar.',
    flavors: CORE_FLAVOURS,
    base_price_inr: 199,
    image_key: 'box_12_signature',
    is_featured: false,
  },
  {
    product_id: 'preview-b2b-50',
    sku: 'IDL-B2B-VADA-50',
    name: 'Morning Medu Vada Wholesale Pack (50 Pcs Min)',
    channel: 'B2B_VADA',
    category: 'B2B Morning Supply',
    pack_size_pcs: 50,
    description:
      'Standardized 20g crisp-outside mini Medu Vadas delivered hot between 6:15 AM – 7:15 AM in Garia/Boalia.',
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
