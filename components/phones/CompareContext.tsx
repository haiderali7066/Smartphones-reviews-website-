'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export interface CompareSelectionItem {
  slug: string;
  name: string;
  brandName?: string;
  thumbnailUrl?: string;
}

interface CompareContextValue {
  items: CompareSelectionItem[];
  pendingReplacement: CompareSelectionItem | null;
  addOrTogglePhone: (phone: CompareSelectionItem) => void;
  removePhone: (slug: string) => void;
  replacePhone: (oldSlug: string, nextPhone: CompareSelectionItem) => void;
  dismissReplacement: () => void;
  clearCompare: () => void;
  isSelected: (slug: string) => boolean;
}

const STORAGE_KEY = 'nexarena_compare_selection_v1';

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CompareSelectionItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [pendingReplacement, setPendingReplacement] =
    useState<CompareSelectionItem | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(
            parsed
              .filter(
                (x): x is CompareSelectionItem =>
                  Boolean(x && typeof x.slug === 'string' && typeof x.name === 'string')
              )
              .slice(0, 3)
          );
        }
      }
    } catch {
      // Ignore malformed storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const addOrTogglePhone = useCallback((phone: CompareSelectionItem) => {
    setItems((prev) => {
      if (prev.some((p) => p.slug === phone.slug)) {
        return prev.filter((p) => p.slug !== phone.slug);
      }
      if (prev.length >= 3) {
        setPendingReplacement(phone);
        return prev;
      }
      return [...prev, phone];
    });
  }, []);

  const removePhone = useCallback((slug: string) => {
    setItems((prev) => prev.filter((p) => p.slug !== slug));
  }, []);

  const replacePhone = useCallback(
    (oldSlug: string, nextPhone: CompareSelectionItem) => {
      setItems((prev) => {
        const filtered = prev.filter((p) => p.slug !== nextPhone.slug);
        return filtered.map((p) => (p.slug === oldSlug ? nextPhone : p));
      });
      setPendingReplacement(null);
    },
    []
  );

  const dismissReplacement = useCallback(() => {
    setPendingReplacement(null);
  }, []);

  const clearCompare = useCallback(() => {
    setItems([]);
    setPendingReplacement(null);
  }, []);

  const isSelected = useCallback(
    (slug: string) => items.some((p) => p.slug === slug),
    [items]
  );

  return (
    <CompareContext.Provider
      value={{
        items,
        pendingReplacement,
        addOrTogglePhone,
        removePhone,
        replacePhone,
        dismissReplacement,
        clearCompare,
        isSelected,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare must be used inside CompareProvider');
  }
  return ctx;
}
