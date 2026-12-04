import {
  Product,
  DigitalCode,
  DiscountCode,
  Order,
  RegionCode,
  CurrencyCode,
  Review,
  StoreUser,
  SupportTicket,
  StoreSettings
} from '../types';
import { INITIAL_PRODUCTS } from '../data/products';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const PRODUCTS_KEY = 'vstore_products_v1';
const CODES_KEY = 'vstore_digital_codes_v1';
const DISCOUNTS_KEY = 'vstore_discount_codes_v2';
const ORDERS_KEY = 'vstore_orders_v2';
const REVIEWS_KEY = 'vstore_reviews_v1';
const USERS_KEY = 'vstore_users_v1';
const TICKETS_KEY = 'vstore_tickets_v1';
const SETTINGS_KEY = 'vstore_settings_v1';

const DEFAULT_SETTINGS: StoreSettings = {
  allowedRegions: ['US', 'EU', 'UK', 'CA', 'AU', 'BR', 'JP', 'NZ', 'PL'],
  officialSenderEmail: 'delivery@v-buy.gg',
  autoDispatchEnabled: false,
  maintenanceMode: false
};

const DEFAULT_DISCOUNTS: DiscountCode[] = [
  {
    id: 'FORTNITE10',
    discountType: 'percentage',
    discountValue: 10,
    minSpend: 0,
    timesUsed: 142,
    allowedAccountType: 'all',
    allowedRegions: ['US', 'EU', 'UK', 'CA', 'AU', 'BR'],
    active: true
  },
  {
    id: 'VICTORY5',
    discountType: 'fixed',
    discountValue: 5,
    minSpend: 20,
    timesUsed: 89,
    allowedAccountType: 'vip',
    allowedRegions: ['US', 'UK', 'CA'],
    active: true
  },
  {
    id: 'GOOGLE15',
    discountType: 'percentage',
    discountValue: 15,
    minSpend: 10,
    timesUsed: 31,
    allowedAccountType: 'google',
    allowedRegions: ['US', 'EU', 'UK'],
    active: true
  }
];

const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    authorName: 'Tyler "Vortex" R.',
    countryCode: 'US',
    productTitle: '5,000 V-Bucks Card',
    rating: 5,
    comment: 'Super fast! Got my official delivery email within a minute and redeemed on PC immediately for the new Battle Pass.',
    status: 'approved',
    createdAt: new Date(Date.now() - 7200000).toISOString()
  },
  {
    id: 'rev-2',
    authorName: 'Liam K.',
    countryCode: 'UK',
    productTitle: '2,800 V-Bucks Card',
    rating: 5,
    comment: 'Cheaper than console store prices and promo code FORTNITE10 worked like a charm. 100% legit UK code.',
    status: 'approved',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'rev-3',
    authorName: 'Julian B.',
    countryCode: 'EU',
    productTitle: '13,500 V-Bucks Card',
    rating: 5,
    comment: 'Got the ultimate pack with the bonus 3,500 V-Bucks. Code activated instantly on my Euro Epic account. Will buy again!',
    status: 'approved',
    createdAt: new Date(Date.now() - 259200000).toISOString()
  }
];

export function generateEpicCode(prefix: string = 'FN'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const getChunk = (len: number) => {
    let res = '';
    for (let i = 0; i < len; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return res;
  };
  return `${prefix}${getChunk(2)}-${getChunk(4)}-${getChunk(4)}-${getChunk(4)}`;
}

function generateInitialCodePool(): DigitalCode[] {
  const regions: RegionCode[] = ['US', 'EU', 'UK', 'CA', 'AU', 'BR', 'JP', 'NZ', 'PL'];
  const pool: DigitalCode[] = [];
  INITIAL_PRODUCTS.forEach((product) => {
    regions.forEach((region) => {
      for (let i = 0; i < 5; i++) {
        pool.push({
          id: `${product.id}-${region}-${i}-${Date.now()}`,
          productId: product.id,
          regionCode: region,
          code: generateEpicCode(region.slice(0, 2)),
          status: 'available',
          createdAt: new Date().toISOString()
        });
      }
    });
  });
  return pool;
}

class StoreService {
  private products: Product[] = [];
  private codes: DigitalCode[] = [];
  private discounts: DiscountCode[] = [];
  private orders: Order[] = [];
  private reviews: Review[] = [];
  private users: StoreUser[] = [];
  private tickets: SupportTicket[] = [];
  private settings: StoreSettings = DEFAULT_SETTINGS;
  private listeners: (() => void)[] = [];

  constructor() {
    this.init();
  }

  private init() {
    this.products = this.loadOrSeed(PRODUCTS_KEY, INITIAL_PRODUCTS);
    this.codes = this.loadOrSeed(CODES_KEY, generateInitialCodePool());
    this.discounts = this.loadOrSeed(DISCOUNTS_KEY, DEFAULT_DISCOUNTS);
    this.orders = this.loadOrSeed(ORDERS_KEY, []);
    this.reviews = this.loadOrSeed(REVIEWS_KEY, DEFAULT_REVIEWS);
    this.users = this.loadOrSeed(USERS_KEY, []);
    this.tickets = this.loadOrSeed(TICKETS_KEY, []);
    this.settings = this.loadOrSeed(SETTINGS_KEY, DEFAULT_SETTINGS);

    this.syncFromSupabase();
  }

  private loadOrSeed<T>(key: string, fallback: T): T {
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    }
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }

  private async syncFromSupabase() {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const [settingsRes, discountsRes, reviewsRes] = await Promise.all([
        supabase.from('store_settings').select('*').eq('id', 'global').single(),
        supabase.from('discount_codes').select('*'),
        supabase.from('reviews').select('*').eq('status', 'approved')
      ]);

      if (settingsRes.data) {
        this.settings = {
          allowedRegions: settingsRes.data.allowed_regions || DEFAULT_SETTINGS.allowedRegions,
          officialSenderEmail: settingsRes.data.official_sender_email || DEFAULT_SETTINGS.officialSenderEmail,
          autoDispatchEnabled: Boolean(settingsRes.data.auto_dispatch_enabled),
          maintenanceMode: Boolean(settingsRes.data.maintenance_mode)
        };
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
      }

      if (discountsRes.data && discountsRes.data.length > 0) {
        this.discounts = discountsRes.data.map((d: any) => ({
          id: d.id,
          discountType: d.discount_type,
          discountValue: Number(d.discount_value),
          minSpend: Number(d.min_spend || 0),
          timesUsed: d.times_used || 0,
          maxUses: d.max_uses,
          allowedAccountType: d.allowed_account_type || 'all',
          allowedRegions: d.allowed_regions || ['US', 'EU', 'UK', 'CA', 'AU', 'BR'],
          active: d.active ?? true,
          expiresAt: d.expires_at
        }));
        localStorage.setItem(DISCOUNTS_KEY, JSON.stringify(this.discounts));
      }

      if (reviewsRes.data && reviewsRes.data.length > 0) {
        this.reviews = reviewsRes.data.map((r: any) => ({
          id: r.id,
          authorName: r.author_name,
          countryCode: r.country_code,
          productTitle: r.product_title,
          rating: r.rating,
          comment: r.comment,
          status: r.status,
          createdAt: r.created_at
        }));
        localStorage.setItem(REVIEWS_KEY, JSON.stringify(this.reviews));
      }

      this.notify();
    } catch {
      // Offline / local fallback
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  public getSettings(): StoreSettings {
    return { ...this.settings };
  }

  public getProducts(): Product[] {
    return [...this.products];
  }

  public getProductById(id: string): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  public getStockForProduct(productId: string, regionCode: RegionCode): number {
    return this.codes.filter(
      c => c.productId === productId && c.regionCode === regionCode && c.status === 'available'
    ).length;
  }

  // --- Users & Ban Check ---
  public async upsertAndCheckUser(user: {
    id: string;
    email: string;
    name: string;
    provider: 'google' | 'email';
    countryCode: RegionCode;
  }): Promise<{ banned: boolean; banReason?: string }> {
    if (isSupabaseConfigured && supabase) {
      const { data: existing } = await supabase
        .from('users')
        .select('*')
        .eq('email', user.email)
        .single();

      if (existing) {
        if (existing.is_banned) {
          return { banned: true, banReason: existing.ban_reason || 'Account suspended by administrator.' };
        }
        return { banned: false };
      }

      await supabase.from('users').insert({
        id: user.id,
        email: user.email,
        name: user.name,
        provider: user.provider,
        country_code: user.countryCode
      });
      return { banned: false };
    }

    const found = this.users.find(u => u.email.toLowerCase() === user.email.toLowerCase());
    if (found) {
      if (found.isBanned) {
        return { banned: true, banReason: found.banReason || 'Account suspended by administrator.' };
      }
      return { banned: false };
    }

    const newUser: StoreUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      provider: user.provider,
      countryCode: user.countryCode,
      isBanned: false,
      ordersCount: 0,
      totalSpent: 0,
      createdAt: new Date().toISOString()
    };
    this.users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(this.users));
    return { banned: false };
  }

  // --- Targeted Discount Validation ---
  public validateDiscountCode(
    codeStr: string,
    subtotal: number,
    options?: { regionCode?: RegionCode; provider?: 'google' | 'email'; userEmail?: string }
  ): { valid: boolean; discountAmount: number; message: string; discount?: DiscountCode } {
    const normalized = codeStr.trim().toUpperCase();
    const discount = this.discounts.find(d => d.id.toUpperCase() === normalized);

    if (!discount) {
      return { valid: false, discountAmount: 0, message: 'Invalid promo code.' };
    }
    if (!discount.active) {
      return { valid: false, discountAmount: 0, message: 'This promo code has expired or is inactive.' };
    }
    if (options?.regionCode && discount.allowedRegions.length > 0 && !discount.allowedRegions.includes(options.regionCode)) {
      return {
        valid: false,
        discountAmount: 0,
        message: `This promo code is not valid in ${options.regionCode}.`
      };
    }

    // Account-type targeting check
    if (discount.allowedAccountType && discount.allowedAccountType !== 'all') {
      if (discount.allowedAccountType === 'google' && options?.provider !== 'google') {
        return { valid: false, discountAmount: 0, message: 'This coupon is exclusive to Google sign-in accounts.' };
      }
      if (discount.allowedAccountType === 'email' && options?.provider !== 'email') {
        return { valid: false, discountAmount: 0, message: 'This coupon is exclusive to Email accounts.' };
      }
      if (discount.allowedAccountType === 'new_users' && options?.userEmail) {
        const prevOrders = this.orders.filter(o => o.customerEmail.toLowerCase() === options.userEmail?.toLowerCase()).length;
        if (prevOrders > 0) {
          return { valid: false, discountAmount: 0, message: 'This coupon is only valid for first-time buyers.' };
        }
      }
      if (discount.allowedAccountType === 'vip' && options?.userEmail) {
        const prevOrders = this.orders.filter(o => o.customerEmail.toLowerCase() === options.userEmail?.toLowerCase()).length;
        if (prevOrders < 1) {
          return { valid: false, discountAmount: 0, message: 'VIP coupon requires at least 1 previous order.' };
        }
      }
    }

    if (discount.minSpend > 0 && subtotal < discount.minSpend) {
      return {
        valid: false,
        discountAmount: 0,
        message: `Requires minimum spend of $${discount.minSpend.toFixed(2)}.`
      };
    }
    if (discount.maxUses && discount.timesUsed >= discount.maxUses) {
      return { valid: false, discountAmount: 0, message: 'This promo code has reached its usage limit.' };
    }

    let calculatedDiscount =
      discount.discountType === 'percentage'
        ? (subtotal * discount.discountValue) / 100
        : Math.min(discount.discountValue, subtotal);

    calculatedDiscount = Math.round(calculatedDiscount * 100) / 100;

    return {
      valid: true,
      discountAmount: calculatedDiscount,
      message: `Code "${discount.id}" applied: ${
        discount.discountType === 'percentage'
          ? `${discount.discountValue}% OFF`
          : `$${discount.discountValue.toFixed(2)} OFF`
      }!`,
      discount
    };
  }

  // --- Orders (Created as PENDING for Official Admin Email Delivery) ---
  public async processOrder(orderParams: {
    userId?: string;
    customerEmail: string;
    regionCode: RegionCode;
    currency: CurrencyCode;
    items: { productId: string; quantity: number }[];
    discountCode?: string;
    paymentMethod: 'card' | 'paypal' | 'crypto' | 'apple_pay';
    provider?: 'google' | 'email';
  }): Promise<Order> {
    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}-${orderParams.regionCode}`;

    let subtotal = 0;
    const orderItems = orderParams.items.map(item => {
      const product = this.getProductById(item.productId);
      if (!product) throw new Error(`Product not found: ${item.productId}`);
      const unitPrice = product.prices[orderParams.currency] || product.prices.USD;
      subtotal += unitPrice * item.quantity;

      return {
        productId: product.id,
        productTitle: product.title,
        quantity: item.quantity,
        unitPrice
      };
    });

    let discountAmount = 0;
    if (orderParams.discountCode) {
      const val = this.validateDiscountCode(orderParams.discountCode, subtotal, {
        regionCode: orderParams.regionCode,
        provider: orderParams.provider,
        userEmail: orderParams.customerEmail
      });
      if (val.valid && val.discount) {
        discountAmount = val.discountAmount;
        val.discount.timesUsed += 1;
        localStorage.setItem(DISCOUNTS_KEY, JSON.stringify(this.discounts));
      }
    }

    const totalAmount = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);

    const order: Order = {
      id: orderId,
      userId: orderParams.userId,
      customerEmail: orderParams.customerEmail,
      regionCode: orderParams.regionCode,
      currency: orderParams.currency,
      items: orderItems,
      subtotal,
      discountAmount,
      discountCode: orderParams.discountCode,
      totalAmount,
      paymentMethod: orderParams.paymentMethod,
      paymentStatus: 'completed',
      deliveryStatus: 'pending',
      deliveredCodes: [],
      agreedToTerms: true,
      confirmedRegionAccount: true,
      createdAt: new Date().toISOString()
    };

    this.orders.unshift(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(this.orders));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('orders').insert({
        id: order.id,
        user_id: order.userId,
        customer_email: order.customerEmail,
        region_code: order.regionCode,
        currency: order.currency,
        items: order.items,
        subtotal: order.subtotal,
        discount_amount: order.discountAmount,
        discount_code: order.discountCode,
        total_amount: order.totalAmount,
        payment_method: order.paymentMethod,
        payment_status: order.paymentStatus,
        delivery_status: 'pending',
        delivered_codes: []
      });
    }

    this.notify();
    return order;
  }

  // --- Reviews ---
  public getApprovedReviews(): Review[] {
    return this.reviews.filter(r => r.status === 'approved');
  }

  public async submitReview(review: {
    authorName: string;
    countryCode: RegionCode;
    productTitle: string;
    rating: number;
    comment: string;
  }): Promise<void> {
    const newRev: Review = {
      id: `rev-${Date.now()}`,
      ...review,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    this.reviews.unshift(newRev);
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(this.reviews));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('reviews').insert({
        author_name: newRev.authorName,
        country_code: newRev.countryCode,
        product_title: newRev.productTitle,
        rating: newRev.rating,
        comment: newRev.comment,
        status: 'pending'
      });
    }
    this.notify();
  }

  // --- Support Tickets / Customer Care Chat ---
  public async createSupportTicket(params: {
    userEmail: string;
    userName: string;
    orderId?: string;
    topic: string;
    message: string;
  }): Promise<SupportTicket> {
    const ticketId = `TKT-${Math.floor(10000 + Math.random() * 90000)}`;
    const now = new Date().toISOString();

    const ticket: SupportTicket = {
      id: ticketId,
      userEmail: params.userEmail,
      userName: params.userName,
      orderId: params.orderId,
      topic: params.topic,
      status: 'open',
      messages: [
        {
          id: `msg-${Date.now()}`,
          ticketId,
          senderRole: 'user',
          senderName: params.userName,
          message: params.message,
          createdAt: now
        }
      ],
      createdAt: now,
      updatedAt: now
    };

    this.tickets.unshift(ticket);
    localStorage.setItem(TICKETS_KEY, JSON.stringify(this.tickets));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('support_tickets').insert({
        id: ticket.id,
        user_email: ticket.userEmail,
        user_name: ticket.userName,
        order_id: ticket.orderId,
        topic: ticket.topic,
        status: 'open'
      });
      await supabase.from('support_messages').insert({
        ticket_id: ticket.id,
        sender_role: 'user',
        sender_name: ticket.userName,
        message: params.message
      });
    }

    this.notify();
    return ticket;
  }

  public getTicketsByEmail(email: string): SupportTicket[] {
    return this.tickets.filter(t => t.userEmail.toLowerCase() === email.toLowerCase());
  }
}

export const storeService = new StoreService();
