import { defineAction } from 'astro:actions';
import { z } from 'astro:schema';
import faqsData from '../../data/faqs/faqs.data.json';

export interface FaqItem {
  id: string;
  number: string;
  question: Record<string, string>;
  answer: Record<string, string>;
}

export interface GetFaqsResult {
  message: string;
  data: FaqItem[];
}

export const getFaqs = defineAction({
  input: z.object({}).optional(),
  handler: async (): Promise<GetFaqsResult> => {
    const faqs = [...(faqsData.faqs ?? [])] as FaqItem[];
    faqs.sort((a, b) => Number(a.number) - Number(b.number));

    return {
      message: 'FAQs retrieved successfully',
      data: faqs,
    };
  },
});
