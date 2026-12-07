import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from './supabase';
import { useAuth } from './AuthContext';
import type { WishlistItem } from './types';

interface WishlistContextValue {
  productIds: string[];
  has: (productId: string) => boolean;
  toggle: (productId: string) => Promise<void>;
  items: WishlistItem[];
  loading: boolean;
  refresh: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    if (!profile || !supabase) {
      setItems([]);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('wishlist_items')
      .select('*, products(*)')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    setItems(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, [profile?.id]);

  const productIds = items.map((i) => i.product_id);

  const has = (productId: string) => productIds.includes(productId);

  const toggle = async (productId: string) => {
    if (!profile || !supabase) return;
    if (has(productId)) {
      setItems((prev) => prev.filter((i) => i.product_id !== productId));
      await supabase
        .from('wishlist_items')
        .delete()
        .eq('user_id', profile.id)
        .eq('product_id', productId);
    } else {
      const optimistic: WishlistItem = {
        id: crypto.randomUUID(),
        user_id: profile.id,
        product_id: productId,
        created_at: new Date().toISOString(),
      };
      setItems((prev) => [optimistic, ...prev]);
      const { error, data } = await supabase
        .from('wishlist_items')
        .insert({ product_id: productId })
        .select('id');
      if (error) setItems((prev) => prev.filter((i) => i.id !== optimistic.id));
      else if (data) setItems((prev) => prev.map((i) => (i.id === optimistic.id ? { ...i, id: data[0].id } : i)));
    }
  };

  return (
    <WishlistContext.Provider
      value={{ productIds, has, toggle, items, loading, refresh }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
