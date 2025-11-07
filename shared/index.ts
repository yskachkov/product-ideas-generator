// Shared TypeScript types and constants

export const CATEGORIES = [
  'devtools',
  'health',
  'education',
  'finance',
  'productivity',
  'marketing',
  'design',
  'general',
] as const;

export type Category = typeof CATEGORIES[number];

export interface ProductIdea {
  id: string;
  name: string;
  pitch: string;
  painPoint: string;
  targetAudience?: string;
  source: string;
  sourceUrl?: string;
  score: number;
  category: string;
  isNew: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface EmailSubscription {
  id: string;
  userId: string;
  categories: string[];
  active: boolean;
  unsubscribeToken: string;
  createdAt: string | Date;
  updatedAt: string | Date;
}
