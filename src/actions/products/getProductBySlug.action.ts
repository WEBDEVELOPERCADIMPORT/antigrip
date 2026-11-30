import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro:schema';
import {
  productsService,
  type ProductItem,
} from '../../services/products.service';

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
    let product: ProductItem | null = null;

    try {
      product = await productsService.getProductBySlug(lang, slug);
    } catch (error) {
      throw new ActionError({
        code: 'INTERNAL_SERVER_ERROR',
        message:
          error instanceof Error
            ? error.message
            : 'Failed to retrieve product from backend',
      });
    }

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
