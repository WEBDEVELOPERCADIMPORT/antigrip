import type { Lang } from '../i18n/config.i18n';
import {
  backendService,
  type BackendContentItem,
  type BackendFilters,
} from './backend.service';

export interface ProductItem {
  id: string;
  sku: string;
  slug: string;
  image: string;
  name: string;
  description: string;
  walmartUrl: string;
}

interface RawProductData {
  id?: string;
  sku?: string;
  slug?: string;
  image?: string;
  name?: string;
  description?: string;
  walmartUrl?: string;
  walmarturl?: string;
}

function getContentTypeByLang(lang: Lang): string {
  return lang === 'en' ? 'products-en' : 'products-es';
}

function mapProductItem(item: BackendContentItem<RawProductData>): ProductItem {
  const data = item.data ?? {};
  return {
    id: data.id || item.id,
    sku: data.sku ?? '',
    slug: data.slug ?? data.id ?? item.id,
    image: data.image ?? '',
    name: data.name ?? '',
    description: data.description ?? '',
    walmartUrl: data.walmartUrl ?? data.walmarturl ?? '',
  };
}

/**
 * Product service backed by the central Web Admin System API.
 */
export const productsService = {
  /**
   * Fetches all published products for the given language, with optional dynamic filters.
   */
  async getProducts(lang: Lang, filters?: BackendFilters): Promise<ProductItem[]> {
    const contentType = getContentTypeByLang(lang);
    const items = await backendService.getContentItems<RawProductData>(
      contentType,
      filters
    );
    return items.map(mapProductItem);
  },

  /**
   * Fetches a single product by slug for the given language using dynamic filtering.
   */
  async getProductBySlug(lang: Lang, slug: string): Promise<ProductItem | null> {
    const products = await this.getProducts(lang, { slug });
    return products.find((product) => product.slug === slug) ?? null;
  },

  /**
   * Fetches a single product by its backend item ID.
   */
  async getProductById(lang: Lang, itemId: string): Promise<ProductItem | null> {
    const contentType = getContentTypeByLang(lang);
    const item = await backendService.getContentItemById<RawProductData>(
      contentType,
      itemId
    );
    return item ? mapProductItem(item) : null;
  },

  /**
   * Fetches recommended products for the given language excluding the active product slug.
   */
  async getRecommendedProducts(
    lang: Lang,
    excludeSlug: string
  ): Promise<ProductItem[]> {
    const products = await this.getProducts(lang);
    return products.filter((product) => product.slug !== excludeSlug);
  },
};
