import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro:schema';
import placesData from '../../data/places/places.json';

export interface Place {
  id: string;
  name: string;
  address: string;
  zipCode: string;
}

export interface SearchPlacesResult {
  message: string;
  data: Place[];
}

export const searchPlaces = defineAction({
  input: z.object({
    zipCode: z.string().trim().optional().default(''),
  }),
  handler: async ({ zipCode }): Promise<SearchPlacesResult> => {
    try {
      const normalized = zipCode.trim().toLowerCase();
      const allPlaces = (placesData.places ?? []) as Place[];

      if (!normalized) {
        return {
          message: 'All places retrieved successfully',
          data: allPlaces,
        };
      }

      const matches = allPlaces.filter(
        (place) =>
          place.zipCode.toLowerCase().includes(normalized) ||
          place.address.toLowerCase().includes(normalized) ||
          place.name.toLowerCase().includes(normalized)
      );

      return {
        message: matches.length > 0 ? 'Places found' : 'No places found',
        data: matches,
      };
    } catch {
      throw new ActionError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to search places',
      });
    }
  },
});
