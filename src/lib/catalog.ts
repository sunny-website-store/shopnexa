import { supabase, dbConfigured } from './supabase';
import { SAMPLE_BANNERS, SAMPLE_CATEGORIES, SAMPLE_PRODUCTS } from './sampleData';
import type { Banner, Category, Product } from './types';

export interface CatalogData {
  banners: Banner[];
  categories: Category[];
  products: Product[];
  offline: boolean;
}

/*
 * Loads the public catalog from the database, or the bundled sample catalog
 * when the database isn't configured. Throws only on a real database error,
 * which callers surface as an error state.
 */
export async function loadCatalog(): Promise<CatalogData> {
  if (!dbConfigured || !supabase) {
    return {
      banners: SAMPLE_BANNERS,
      categories: SAMPLE_CATEGORIES,
      products: SAMPLE_PRODUCTS,
      offline: true,
    };
  }

  const [b, c, p] = await Promise.all([
    supabase.from('banners').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('categories').select('*').order('created_at'),
    supabase.from('products').select('*, categories(name, slug)').eq('is_active', true).order('created_at', { ascending: false }),
  ]);

  if (b.error) throw b.error;
  if (c.error) throw c.error;
  if (p.error) throw p.error;

  return {
    banners: b.data ?? [],
    categories: c.data ?? [],
    products: p.data ?? [],
    offline: false,
  };
}

/*
 * Product detail lookup with the same database-first / sample-fallback split.
 */
export async function loadProductBySlug(slug: string): Promise<Product | null> {
  if (!dbConfigured || !supabase) {
    return SAMPLE_PRODUCTS.find((p) => p.slug === slug) ?? null;
  }
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(name, slug)')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}
