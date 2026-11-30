import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro:schema';
import productsData from '../../data/products/products.data.json';
import type { ProductItem } from './getProducts.action';

export interface GetProductBySlugResult {
  message: string;
  data: ProductItem;
}

export const getProductBySlug = defineAction({
  input: z.object({
    lang: z.enum(['es', 'en']).default('es'),
    slug: z.string().min(1),
  }),
  handler: async ({ lang, slug }): Promise<GetProductBySlugResult> => {
    const localized = (productsData.products?.[lang] ?? productsData.products?.es ?? []) as ProductItem[];
    const product = localized.find((p) => p.slug === slug);

    if (!product) {
      throw new ActionError({
        code: 'NOT_FOUND',
        message: 'Product not found',
      });
    }

    return {
      message: 'Product retrieved successfully',
      data: product,
    };
  },
});
