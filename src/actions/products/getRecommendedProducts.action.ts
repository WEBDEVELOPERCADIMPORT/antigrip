import { defineAction } from 'astro:actions';
import { z } from 'astro:schema';
import productsData from '../../data/products/products.data.json';
import type { ProductItem } from './getProducts.action';

export interface GetRecommendedProductsResult {
  message: string;
  data: ProductItem[];
}

export const getRecommendedProducts = defineAction({
  input: z.object({
    lang: z.enum(['es', 'en']).default('es'),
    excludeSlug: z.string().min(1),
  }),
  handler: async ({ lang, excludeSlug }): Promise<GetRecommendedProductsResult> => {
    const localized = (productsData.products?.[lang] ?? productsData.products?.es ?? []) as ProductItem[];
    const recommended = localized.filter((p) => p.slug !== excludeSlug);

    return {
      message: 'Recommended products retrieved successfully',
      data: recommended,
    };
  },
});
