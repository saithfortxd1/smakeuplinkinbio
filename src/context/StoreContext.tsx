import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ADMIN_KEY_STORAGE,
  DEFAULT_ADMIN_KEY,
  DEFAULT_CONFIG,
  SESSION_TOKEN_KEY,
  STORAGE_KEY,
} from '../data/defaultConfig';
import { AppConfig, LinkItem, ProductItem, ProfileConfig, VideoConfig } from '../types/store';

interface StoreContextValue {
  config: AppConfig;
  isAuthenticated: boolean;
  adminKey: string;
  toastMessage: string | null;
  lastSavedAt: string | null;
  showToast: (message: string) => void;
  login: (keyAttempt: string) => boolean;
  logout: () => void;
  updateProfile: (patch: Partial<ProfileConfig>) => void;
  addLink: (link: Omit<LinkItem, 'id'>) => void;
  updateLink: (id: string, patch: Partial<LinkItem>) => void;
  deleteLink: (id: string) => void;
  moveLink: (id: string, direction: 'up' | 'down') => void;
  toggleProductsSection: (visible: boolean) => void;
  updateProductsSectionTitle: (title: string) => void;
  addProduct: (product: Omit<ProductItem, 'id'>) => void;
  updateProduct: (id: string, patch: Partial<ProductItem>) => void;
  deleteProduct: (id: string) => void;
  moveProduct: (id: string, direction: 'up' | 'down') => void;
  updateVideo: (patch: Partial<VideoConfig>) => void;
  updateAdminKey: (newKey: string) => void;
  importConfigJson: (jsonString: string) => { ok: boolean; error?: string };
  resetFactoryDefaults: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function sanitizeConfig(raw: unknown): AppConfig {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_CONFIG;
  }
  const parsed = raw as Partial<AppConfig>;
  return {
    profile: {
      ...DEFAULT_CONFIG.profile,
      ...(parsed.profile && typeof parsed.profile === 'object' ? parsed.profile : {}),
    },
    links: Array.isArray(parsed.links)
      ? parsed.links.map((item, idx) => ({
          id: String(item?.id || `link-${idx + 1}`),
          title: typeof item?.title === 'string' ? item.title : 'Enlace',
          subtitle: typeof item?.subtitle === 'string' ? item.subtitle : '',
          icon: item?.icon || 'Globe',
          url: typeof item?.url === 'string' ? item.url : '#',
          visible: typeof item?.visible === 'boolean' ? item.visible : true,
        }))
      : DEFAULT_CONFIG.links,
    productsSectionVisible:
      typeof parsed.productsSectionVisible === 'boolean'
        ? parsed.productsSectionVisible
        : DEFAULT_CONFIG.productsSectionVisible,
    productsSectionTitle:
      typeof parsed.productsSectionTitle === 'string'
        ? parsed.productsSectionTitle
        : DEFAULT_CONFIG.productsSectionTitle,
    products: Array.isArray(parsed.products)
      ? parsed.products.map((item, idx) => ({
          id: String(item?.id || `prod-${idx + 1}`),
          name: typeof item?.name === 'string' ? item.name : 'Producto',
          image: typeof item?.image === 'string' ? item.image : '',
          btnText: typeof item?.btnText === 'string' ? item.btnText : 'Comprar',
          btnColor: typeof item?.btnColor === 'string' ? item.btnColor : '#0077D4',
          url: typeof item?.url === 'string' ? item.url : '#',
        }))
      : DEFAULT_CONFIG.products,
    video: {
      ...DEFAULT_CONFIG.video,
      ...(parsed.video && typeof parsed.video === 'object' ? parsed.video : {}),
    },
  };
}

function loadInitialConfig(): AppConfig {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_CONFIG;
    return sanitizeConfig(JSON.parse(saved));
  } catch {
    return DEFAULT_CONFIG;
  }
}

function loadAdminKey(): string {
  try {
    const saved = localStorage.getItem(ADMIN_KEY_STORAGE);
    return saved && saved.trim().length > 0 ? saved : DEFAULT_ADMIN_KEY;
  } catch {
    return DEFAULT_ADMIN_KEY;
  }
}

function loadSessionAuth(): boolean {
  try {
    return sessionStorage.getItem(SESSION_TOKEN_KEY) === 'authenticated';
  } catch {
    return false;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<AppConfig>(loadInitialConfig);
  const [adminKey, setAdminKey] = useState<string>(loadAdminKey);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(loadSessionAuth);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      const now = new Date();
      setLastSavedAt(
        now.toLocaleTimeString('es-CO', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  const login = useCallback(
    (keyAttempt: string) => {
      if (keyAttempt.trim() === adminKey.trim()) {
        try {
          sessionStorage.setItem(SESSION_TOKEN_KEY, 'authenticated');
        } catch {
          // Ignore sessionStorage errors
        }
        setIsAuthenticated(true);
        return true;
      }
      return false;
    },
    [adminKey]
  );

  const logout = useCallback(() => {
    try {
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
    } catch {
      // Ignore
    }
    setIsAuthenticated(false);
  }, []);

  const updateProfile = useCallback((patch: Partial<ProfileConfig>) => {
    setConfig((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const addLink = useCallback((link: Omit<LinkItem, 'id'>) => {
    const newId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setConfig((prev) => ({
      ...prev,
      links: [...prev.links, { ...link, id: newId }],
    }));
  }, []);

  const updateLink = useCallback((id: string, patch: Partial<LinkItem>) => {
    setConfig((prev) => ({
      ...prev,
      links: prev.links.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  }, []);

  const deleteLink = useCallback((id: string) => {
    setConfig((prev) => ({
      ...prev,
      links: prev.links.filter((l) => l.id !== id),
    }));
  }, []);

  const moveLink = useCallback((id: string, direction: 'up' | 'down') => {
    setConfig((prev) => {
      const idx = prev.links.findIndex((l) => l.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.links.length) return prev;
      const next = [...prev.links];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return { ...prev, links: next };
    });
  }, []);

  const toggleProductsSection = useCallback((visible: boolean) => {
    setConfig((prev) => ({ ...prev, productsSectionVisible: visible }));
  }, []);

  const updateProductsSectionTitle = useCallback((title: string) => {
    setConfig((prev) => ({ ...prev, productsSectionTitle: title }));
  }, []);

  const addProduct = useCallback((product: Omit<ProductItem, 'id'>) => {
    const newId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setConfig((prev) => ({
      ...prev,
      products: [...prev.products, { ...product, id: newId }],
    }));
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<ProductItem>) => {
    setConfig((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setConfig((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
  }, []);

  const moveProduct = useCallback((id: string, direction: 'up' | 'down') => {
    setConfig((prev) => {
      const idx = prev.products.findIndex((p) => p.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.products.length) return prev;
      const next = [...prev.products];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return { ...prev, products: next };
    });
  }, []);

  const updateVideo = useCallback((patch: Partial<VideoConfig>) => {
    setConfig((prev) => ({
      ...prev,
      video: { ...prev.video, ...patch },
    }));
  }, []);

  const updateAdminKey = useCallback((newKey: string) => {
    const trimmed = newKey.trim();
    if (!trimmed) return;
    try {
      localStorage.setItem(ADMIN_KEY_STORAGE, trimmed);
    } catch {
      // Ignore
    }
    setAdminKey(trimmed);
  }, []);

  const importConfigJson = useCallback((jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object' || (!parsed.profile && !parsed.links)) {
        return {
          ok: false,
          error: 'El archivo JSON no contiene una estructura válida de SmakeupShop.',
        };
      }
      const clean = sanitizeConfig(parsed);
      setConfig(clean);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Formato JSON inválido. Revisa la sintaxis antes de importar.',
      };
    }
  }, []);

  const resetFactoryDefaults = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_CONFIG));
      localStorage.setItem(ADMIN_KEY_STORAGE, DEFAULT_ADMIN_KEY);
    } catch {
      // Ignore
    }
    setAdminKey(DEFAULT_ADMIN_KEY);
    showToast('Valores de fábrica restaurados');
  }, [showToast]);

  return (
    <StoreContext.Provider
      value={{
        config,
        isAuthenticated,
        adminKey,
        toastMessage,
        lastSavedAt,
        showToast,
        login,
        logout,
        updateProfile,
        addLink,
        updateLink,
        deleteLink,
        moveLink,
        toggleProductsSection,
        updateProductsSectionTitle,
        addProduct,
        updateProduct,
        deleteProduct,
        moveProduct,
        updateVideo,
        updateAdminKey,
        importConfigJson,
        resetFactoryDefaults,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore debe usarse dentro de StoreProvider');
  }
  return ctx;
}
