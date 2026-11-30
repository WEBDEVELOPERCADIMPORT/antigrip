import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro:schema';
import storesData from '../../data/stores/stores.data.json';

export interface StoreItem {
  id: string;
  zipCode: string;
  retailer: string;
  address: string;
  mapUrl: string;
}

export interface SearchStoresResult {
  message: string;
  data: StoreItem[];
}

export const searchStores = defineAction({
  input: z.object({
    zipCode: z.string().trim().min(3),
  }),
  handler: async ({ zipCode }): Promise<SearchStoresResult> => {
    try {
      const normalized = zipCode.trim();
      const allStores = (storesData.stores ?? []) as StoreItem[];
      const matches = allStores.filter(
        (store) =>
          store.zipCode === normalized ||
          store.zipCode.startsWith(normalized.slice(0, 3))
      );

      return {
        message: matches.length > 0 ? 'Stores found' : 'No stores found',
        data: matches,
      };
    } catch {
      throw new ActionError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to search stores',
      });
    }
  },
});
