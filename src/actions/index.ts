import { getProducts } from './products/getProducts.action';
import { getProductBySlug } from './products/getProductBySlug.action';
import { getRecommendedProducts } from './products/getRecommendedProducts.action';
import { getFaqs } from './faqs/getFaqs.action';
import { searchStores } from './stores/searchStores.action';
import { searchPlaces } from './places/searchPlaces.action';
import { getReviews } from './reviews/getReviews.action';

export const server = {
  // Products
  getProducts,
  getProductBySlug,
  getRecommendedProducts,

  // FAQs
  getFaqs,

  // Reviews
  getReviews,

  // Stores & Places
  searchStores,
  searchPlaces,
};
