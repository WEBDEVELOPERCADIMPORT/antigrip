import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro:schema';
import {
  productsService,
  type ProductItem,
} from '../../services/products.service';

export interface GetRecommendedProductsResult {
  message: string;
  data: ProductItem[];
}

export const getRecommendedProducts = defineAction({
  input: z.object({
    lang: z.enum(['es', 'en']).default('es'),
    excludeSlug: z.string().min(1),
  }),
  handler: async ({
    lang,
    excludeSlug,
  }): Promise<GetRecommendedProductsResult> => {
    try {
      const recommended = await productsService.getRecommendedProducts(
        lang,
        excludeSlug
      );

      return {
        message: 'Recommended products retrieved successfully',
        data: recommended,
      };
    } catch (error) {
      throw new ActionError({
        code: 'INTERNAL_SERVER_ERROR',
        message:
          error instanceof Error
            ? error.message
            : 'Failed to retrieve recommended products from backend',
      });
    }
  },
});
