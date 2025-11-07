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
  createdAt: string;
  updatedAt: string;
}

export interface EmailSubscription {
  id: string;
  userId: string;
  categories: string[];
  active: boolean;
  unsubscribeToken: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  supabaseId: string;
}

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
