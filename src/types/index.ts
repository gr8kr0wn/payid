export type RegionCode = 'US' | 'EU' | 'UK' | 'CA' | 'AU' | 'BR' | 'JP' | 'NZ' | 'PL';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'BRL' | 'JPY' | 'NZD' | 'PLN';

export interface RegionInfo {
  code: RegionCode;
  name: string;
  country: string;
  flag: string;
  currency: CurrencyCode;
  symbol: string;
  accountWarning: string;
}

export type ProductCategory = 'vbucks' | 'crew' | 'balance';

export interface Product {
  id: string;
  title: string;
  subtitle: string;
  vbucksAmount: number;
  bonusAmount: number;
  category: ProductCategory;
  tag?: string;
  badgeColor?: 'gold' | 'cyan' | 'purple' | 'red';
  featured?: boolean;
  popularityRank: number;
  prices: Record<CurrencyCode, number>;
  originalPrices: Record<CurrencyCode, number>;
  description: string;
  platforms: string[];
  imageGradient: string;
  image?: string;
}

export interface DigitalCode {
  id: string;
  productId: string;
  regionCode: RegionCode;
  code: string;
  status: 'available' | 'reserved' | 'redeemed';
  orderId?: string;
  createdAt: string;
  redeemedAt?: string;
}

export type AccountTargetType = 'all' | 'new_users' | 'google' | 'email' | 'vip';

export interface DiscountCode {
  id: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minSpend: number;
  timesUsed: number;
  maxUses?: number;
  allowedAccountType: AccountTargetType;
  allowedRegions: RegionCode[];
  active: boolean;
  expiresAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface DeliveredCodeInfo {
  productId: string;
  productTitle: string;
  vbucksAmount: number;
  regionCode: RegionCode;
  code: string;
}

export type DeliveryStatus = 'pending' | 'sent' | 'flagged' | 'refunded';

export interface Order {
  id: string;
  userId?: string;
  customerEmail: string;
  regionCode: RegionCode;
  currency: CurrencyCode;
  items: {
    productId: string;
    productTitle: string;
    quantity: number;
    unitPrice: number;
  }[];
  subtotal: number;
  discountAmount: number;
  discountCode?: string;
  totalAmount: number;
  paymentMethod: 'card' | 'paypal' | 'crypto' | 'apple_pay';
  paymentStatus: 'completed' | 'processing' | 'failed';
  deliveryStatus: DeliveryStatus;
  deliveredCodes: DeliveredCodeInfo[];
  dispatchedByEmail?: string;
  dispatchedAt?: string;
  ipAddress?: string;
  agreedToTerms: boolean;
  confirmedRegionAccount: boolean;
  createdAt: string;
}

export interface StoreUser {
  id: string;
  email: string;
  name: string;
  provider: 'google' | 'email';
  countryCode: string;
  isBanned: boolean;
  banReason?: string;
  bannedAt?: string;
  ordersCount: number;
  totalSpent: number;
  createdAt: string;
}

export interface Review {
  id: string;
  authorName: string;
  countryCode: RegionCode;
  productTitle: string;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface SupportMessage {
  id: string;
  ticketId: string;
  senderRole: 'user' | 'admin';
  senderName: string;
  message: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userEmail: string;
  userName: string;
  orderId?: string;
  topic: string;
  status: 'open' | 'in_progress' | 'resolved';
  messages: SupportMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettings {
  allowedRegions: RegionCode[];
  officialSenderEmail: string;
  autoDispatchEnabled: boolean;
  maintenanceMode: boolean;
}
