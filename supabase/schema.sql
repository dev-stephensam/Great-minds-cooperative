-- Great Minds, God's People Corp - Cooperative Management Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES (Extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  avatar_url TEXT, -- Optional profile picture
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'sub_admin', 'super_admin')),
  admin_permissions JSONB DEFAULT '[]'::jsonb, -- e.g. ["loans", "contributions", "store", "notifications"]
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'suspended')),
  wallet_balance NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  total_contributed NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. MEMBERSHIP APPLICATIONS
CREATE TABLE IF NOT EXISTS public.membership_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reference_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'prefer_not_to_say')),
  id_type TEXT NOT NULL CHECK (id_type IN ('nin', 'voters_card', 'international_passport', 'drivers_license')),
  id_number TEXT NOT NULL,
  address TEXT,
  occupation TEXT NOT NULL,
  next_of_kin TEXT NOT NULL,
  next_of_kin_phone TEXT NOT NULL,
  avatar_url TEXT,
  agree_bylaws BOOLEAN NOT NULL DEFAULT FALSE,
  password_set BOOLEAN NOT NULL DEFAULT FALSE,
  subscription_amount NUMERIC(12, 2) NOT NULL DEFAULT 3000.00,
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
  payment_method TEXT CHECK (payment_method IN ('card', 'bank_transfer', 'ussd')),
  payment_reference TEXT UNIQUE,
  paid_at TIMESTAMPTZ,
  subscription_expires_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES public.profiles(id),
  reviewed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. CONTRIBUTION CAMPAIGNS (Goal-Based Packages: e.g. 10 People 1 Cow, Christmas Package)
CREATE TABLE IF NOT EXISTS public.contribution_campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  cover_image_url TEXT, -- Optional campaign cover image
  gallery_urls JSONB DEFAULT '[]'::jsonb, -- Optional array of gallery image URLs
  target_amount NUMERIC(12, 2) NOT NULL,
  current_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  max_participants INTEGER, -- Optional cap, e.g. 10 for "10 People 1 Cow"
  deadline TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'closed')),
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. CAMPAIGN ENROLLMENTS (Opt-in tracking)
CREATE TABLE IF NOT EXISTS public.campaign_enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES public.contribution_campaigns(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  committed_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  contributed_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(campaign_id, user_id)
);

-- 5. CONTRIBUTIONS (General & Campaign-specific)
CREATE TABLE IF NOT EXISTS public.contributions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.contribution_campaigns(id) ON DELETE SET NULL,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('gateway', 'bank_transfer')),
  payment_reference TEXT,
  receipt_url TEXT, -- For manual bank transfer proof
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approved_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. LOANS (Members & Non-Members)
CREATE TABLE IF NOT EXISTS public.loans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  applicant_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL, -- NULL for non-members
  applicant_name TEXT NOT NULL,
  applicant_email TEXT NOT NULL,
  applicant_phone TEXT NOT NULL,
  is_member BOOLEAN NOT NULL DEFAULT FALSE,
  guarantor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL, -- Required/optional for non-members
  purpose TEXT,
  principal_amount NUMERIC(12, 2) NOT NULL CHECK (principal_amount > 0),
  interest_rate NUMERIC(5, 2) NOT NULL, -- e.g. 5.00 for members, 12.00 for non-members
  duration_months INTEGER NOT NULL CHECK (duration_months > 0),
  total_repayable NUMERIC(12, 2) NOT NULL,
  amount_repaid NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'active', 'completed', 'rejected')),
  approved_by UUID REFERENCES public.profiles(id),
  due_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. LOAN REPAYMENTS
CREATE TABLE IF NOT EXISTS public.loan_repayments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  loan_id UUID NOT NULL REFERENCES public.loans(id) ON DELETE CASCADE,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('gateway', 'bank_transfer')),
  receipt_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. DIVIDEND PERIODS & PAYOUTS
CREATE TABLE IF NOT EXISTS public.dividend_periods (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL, -- e.g. "2026 Annual Dividend"
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_interest_pool NUMERIC(12, 2) NOT NULL CHECK (total_interest_pool >= 0),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'distributed')),
  distributed_by UUID REFERENCES public.profiles(id),
  distributed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.dividend_payouts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  period_id UUID NOT NULL REFERENCES public.dividend_periods(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  contribution_weight NUMERIC(8, 6) NOT NULL, -- Pro-rata share
  payout_amount NUMERIC(12, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'credited' CHECK (status IN ('credited', 'paid_out')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. MINI E-COMMERCE STORE
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  regular_price NUMERIC(12, 2) NOT NULL CHECK (regular_price >= 0),
  member_price NUMERIC(12, 2) NOT NULL CHECK (member_price >= 0),
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  category TEXT DEFAULT 'General',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  total_amount NUMERIC(12, 2) NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('gateway', 'bank_transfer')),
  receipt_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'fulfilled', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12, 2) NOT NULL
);

-- 10. NOTIFICATIONS (In-app, Email, SMS/WhatsApp)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE, -- NULL = broadcast to all members
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'in_app' CHECK (channel IN ('in_app', 'email', 'sms')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  sent_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contribution_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loan_repayments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dividend_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dividend_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Public read access for active campaigns and products
CREATE POLICY "Public can view active campaigns" ON public.contribution_campaigns FOR SELECT USING (true);
CREATE POLICY "Public can view active products" ON public.products FOR SELECT USING (is_active = true);

-- Public insert for membership applications, guest loans, and guest orders
CREATE POLICY "Anyone can submit membership application" ON public.membership_applications FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can apply for a loan" ON public.loans FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can create an order" ON public.orders FOR INSERT WITH CHECK (true);

-- Authenticated users can read their own data
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can view own contributions" ON public.contributions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own contributions" ON public.contributions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (user_id IS NULL OR auth.uid() = user_id);
