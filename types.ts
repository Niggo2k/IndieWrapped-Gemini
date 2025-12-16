export type PaymentPlatform = 'Stripe' | 'LemonSqueezy' | 'Polar' | 'DodoPayments' | 'Paddle';
export type SocialPlatform = 'X' | 'BlueSky' | 'LinkedIn';

export interface PaymentSource {
  id: string;
  platform: PaymentPlatform;
  apiKey: string;
  orgId?: string;
}

export interface AppConfig {
  name: string;
  paymentSources: PaymentSource[];
  socialPlatform: SocialPlatform;
  socialHandle: string;
  githubHandle: string;
}

export interface FinancialStats {
  totalRevenue: number;
  mrr: number;
  churnRate: number;
  bestMonth: string;
  customers: number;
  platform: string;
}

export interface SocialStats {
  platform: SocialPlatform;
  handle: string;
  impressions: number;
  newFollowers: number;
  topPostLikes: number;
  engagementRate: number;
}

export interface CodeStats {
  handle: string;
  commits: number;
  repositories: number;
  longestStreak: number;
  topLanguage: string;
  issuesClosed: number;
}

export interface UserStats {
  name: string;
  finance: FinancialStats;
  social: SocialStats;
  code: CodeStats;
}

export interface AIInsight {
  archetype: string;
  summary: string;
  roast: string;
  superpower: string;
}

export enum AppStep {
  LANDING,
  INPUT,
  LOADING,
  WRAPPED,
}