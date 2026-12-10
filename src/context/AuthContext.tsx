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
 * is not yet connected, matching the exact GBP-aligned 6-piece box lineup.
 */
const LAUNCH_CATALOG_TEMPLATE: Product[] = [
  {
    product_id: 'preview-cls-van-6',
    sku: 'IDL-CLS-VAN-06',
    name: 'Classics — Vanilla Glaze (6 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Classics',
    pack_size_pcs: 6,
    description:
      'Six freshly fried eggless mini donuts finished with smooth signature vanilla glaze. Simple, light, and packed in a 6-pc box.',
    flavors: ['Vanilla Glaze'],
    base_price_inr: 99,
    image_key: 'box_6_classic',
    is_featured: false,
  },
  {
    product_id: 'preview-cls-cin-6',
    sku: 'IDL-CLS-CIN-06',
    name: 'Cinnamon Sugar (6 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Classics',
    pack_size_pcs: 6,
    description:
      'Six warm eggless mini donuts coated with fragrant cinnamon sugar for a comforting, lightly crisp finish.',
    flavors: ['Cinnamon Sugar'],
    base_price_inr: 99,
    image_key: 'box_6_classic',
    is_featured: false,
  },
  {
    product_id: 'preview-cls-pwd-6',
    sku: 'IDL-CLS-PWD-06',
    name: 'Powdered Sugar (6 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Classics',
    pack_size_pcs: 6,
    description:
      'Six soft mini donuts delicately dusted with fine powdered sugar for a classic sweet treat.',
    flavors: ['Powdered Sugar'],
    base_price_inr: 99,
    image_key: 'box_6_classic',
    is_featured: false,
  },
  {
    product_id: 'preview-chc-bel-6',
    sku: 'IDL-CHC-BEL-06',
    name: 'Belgian Chocolate (6 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Chocolate Lab',
    pack_size_pcs: 6,
    description:
      'Six soft eggless mini donuts coated in rich, smooth Belgian-style compound chocolate glaze.',
    flavors: ['Belgian Chocolate'],
    base_price_inr: 119,
    image_key: 'box_6_classic',
    is_featured: true,
  },
  {
    product_id: 'preview-chc-drk-6',
    sku: 'IDL-CHC-DRK-06',
    name: 'Dark Chocolate (6 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Chocolate Lab',
    pack_size_pcs: 6,
    description:
      'Six rich dark-chocolate glazed mini donuts with a deeper cocoa profile and silky finish.',
    flavors: ['Dark Chocolate'],
    base_price_inr: 119,
    image_key: 'box_6_classic',
    is_featured: false,
  },
  {
    product_id: 'preview-chc-spr-6',
    sku: 'IDL-CHC-SPR-06',
    name: 'Chocolate Sprinkle (6 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Chocolate Lab',
    pack_size_pcs: 6,
    description:
      'Six chocolate-glazed mini donuts topped with colourful crunchy sprinkles for an extra-fun bite.',
    flavors: ['Chocolate Sprinkle'],
    base_price_inr: 119,
    image_key: 'box_6_classic',
    is_featured: false,
  },
  {
    product_id: 'preview-sig-str-6',
    sku: 'IDL-SIG-STR-06',
    name: 'Strawberry Dreamsicle (6 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Signature Lab',
    pack_size_pcs: 6,
    description:
      'Six soft eggless mini donuts dipped in smooth pink strawberry glaze for bright, fruity sweetness.',
    flavors: ['Strawberry Dreamsicle'],
    base_price_inr: 119,
    image_key: 'box_6_classic',
    is_featured: true,
  },
  {
    product_id: 'preview-sig-cnc-6',
    sku: 'IDL-SIG-CNC-06',
    name: 'Cookies & Cream (6 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Signature Lab',
    pack_size_pcs: 6,
    description:
      'Six glazed mini donuts topped with crunchy chocolate cookie crumble for a creamy, satisfying crunch.',
    flavors: ['Cookies & Cream'],
    base_price_inr: 119,
    image_key: 'box_6_classic',
    is_featured: false,
  },
  {
    product_id: 'preview-sig-car-6',
    sku: 'IDL-SIG-CAR-06',
    name: 'Salted Caramel (6 Pcs)',
    channel: 'B2C_DONUT',
    category: 'Signature Lab',
    pack_size_pcs: 6,
    description:
      'Six soft mini donuts finished in buttery caramel glaze with a delicate touch of sea salt.',
    flavors: ['Salted Caramel'],
    base_price_inr: 119,
    image_key: 'box_6_classic',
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
