import { defineAction } from 'astro:actions';
import { z } from 'astro:schema';
import productsData from '../../data/products/products.data.json';

export interface ProductItem {
  id: string;
  sku: string;
  slug: string;
  image: string;
  name: string;
  description: string;
  walmartUrl: string;
}

export interface GetProductsResult {
  message: string;
  data: ProductItem[];
}

export const getProducts = defineAction({
  input: z.object({
    lang: z.enum(['es', 'en']).default('es'),
  }),
  handler: async ({ lang }): Promise<GetProductsResult> => {
    const data = (productsData.products?.[lang] ?? productsData.products?.es ?? []) as ProductItem[];

    return {
      message: 'Products retrieved successfully',
      data,
    };
  },
});
