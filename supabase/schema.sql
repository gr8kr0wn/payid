-- Shared Supabase SQL Schema for V-Buy Storefront & Standalone Admin Website

-- 1. Store Settings (Geo-blocking & Official Email Config)
CREATE TABLE IF NOT EXISTS store_settings (
    id TEXT PRIMARY KEY DEFAULT 'global',
    allowed_regions JSONB NOT NULL DEFAULT '["US","EU","UK","CA","AU","BR"]'::jsonb,
    official_sender_email TEXT NOT NULL DEFAULT 'delivery@v-buy.gg',
    auto_dispatch_enabled BOOLEAN DEFAULT false,
    maintenance_mode BOOLEAN DEFAULT false,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO store_settings (id, allowed_regions, official_sender_email)
VALUES ('global', '["US","EU","UK","CA","AU","BR"]'::jsonb, 'delivery@v-buy.gg')
ON CONFLICT (id) DO NOTHING;

-- 2. Users Table (Synced with Auth + Ban System)
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    provider TEXT NOT NULL CHECK (provider IN ('google', 'email')),
    country_code TEXT DEFAULT 'US',
    is_banned BOOLEAN DEFAULT false,
    ban_reason TEXT,
    banned_at TIMESTAMPTZ,
    orders_count INTEGER DEFAULT 0,
    total_spent NUMERIC DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    vbucks_amount INTEGER NOT NULL,
    bonus_amount INTEGER DEFAULT 0,
    category TEXT NOT NULL CHECK (category IN ('vbucks', 'crew', 'balance')),
    image_gradient TEXT,
    tag TEXT,
    featured BOOLEAN DEFAULT false,
    popularity_rank INTEGER DEFAULT 0,
    prices JSONB NOT NULL,
    original_prices JSONB,
    description TEXT,
    platforms JSONB DEFAULT '["PC", "PlayStation", "Xbox", "Cloud", "Mobile", "Switch"]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Regional Gift Card Codes Vault
CREATE TABLE IF NOT EXISTS gift_card_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
    region_code TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'redeemed')),
    order_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    redeemed_at TIMESTAMPTZ
);

-- 5. Targeted Discount / Coupon Codes
CREATE TABLE IF NOT EXISTS discount_codes (
    id TEXT PRIMARY KEY,
    discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
    discount_value NUMERIC NOT NULL,
    min_spend NUMERIC DEFAULT 0,
    max_uses INTEGER,
    times_used INTEGER DEFAULT 0,
    allowed_account_type TEXT NOT NULL DEFAULT 'all' CHECK (allowed_account_type IN ('all', 'new_users', 'google', 'email', 'vip')),
    allowed_regions JSONB NOT NULL DEFAULT '["US","EU","UK","CA","AU","BR"]'::jsonb,
    active BOOLEAN DEFAULT true,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO discount_codes (id, discount_type, discount_value, min_spend, allowed_account_type, allowed_regions, active)
VALUES
    ('FORTNITE10', 'percentage', 10, 0, 'all', '["US","EU","UK","CA","AU","BR"]'::jsonb, true),
    ('VICTORY5', 'fixed', 5.00, 20.00, 'vip', '["US","UK","CA"]'::jsonb, true),
    ('GOOGLE15', 'percentage', 15, 10.00, 'google', '["US","EU","UK"]'::jsonb, true)
ON CONFLICT (id) DO NOTHING;

-- 6. Orders Table (Pending Delivery -> Sent by Admin)
CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    customer_email TEXT NOT NULL,
    region_code TEXT NOT NULL,
    currency TEXT NOT NULL,
    items JSONB NOT NULL,
    subtotal NUMERIC NOT NULL,
    discount_amount NUMERIC DEFAULT 0,
    discount_code TEXT,
    total_amount NUMERIC NOT NULL,
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'completed',
    delivery_status TEXT NOT NULL DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'sent', 'flagged', 'refunded')),
    delivered_codes JSONB DEFAULT '[]'::jsonb,
    dispatched_by_email TEXT,
    dispatched_at TIMESTAMPTZ,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Customer Reviews (Moderated by Admin)
CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_name TEXT NOT NULL,
    country_code TEXT NOT NULL,
    product_title TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Customer Care Support Tickets & Messages
CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    user_email TEXT NOT NULL,
    user_name TEXT NOT NULL,
    order_id TEXT,
    topic TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS support_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id TEXT REFERENCES support_tickets(id) ON DELETE CASCADE,
    sender_role TEXT NOT NULL CHECK (sender_role IN ('user', 'admin')),
    sender_name TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Enable Row Level Security (RLS) on all public tables
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE gift_card_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_messages ENABLE ROW LEVEL SECURITY;

-- Policies for Storefront + Admin Panel (anon & authenticated clients)
-- Note: For production hardening, move admin mutations behind Supabase Auth admin claims.
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'store_settings',
        'users',
        'products',
        'gift_card_codes',
        'discount_codes',
        'orders',
        'reviews',
        'support_tickets',
        'support_messages'
    ]
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "allow_public_all_%I" ON %I;', tbl, tbl);
        EXECUTE format('CREATE POLICY "allow_public_all_%I" ON %I FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);', tbl, tbl);
    END LOOP;
END $$;
