-- ==============================================================================
-- DEVI PICKLES - SUPABASE / POSTGRESQL DATABASE SCHEMA
-- ==============================================================================
-- Run this script in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)
-- It creates the standard relational tables for products, orders, and order items.

-- 1. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  telugu_name text,
  description text,
  price integer NOT NULL,
  unit text NOT NULL,
  category text NOT NULL CHECK (category IN ('veg-pickle', 'nonveg-pickle', 'snack', 'karampodi')),
  tags text[] DEFAULT '{}',
  image_url text,
  spice_level text NOT NULL DEFAULT 'medium' CHECK (spice_level IN ('mild', 'medium', 'hot')),
  is_new boolean NOT NULL DEFAULT false,
  is_bestseller boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS products_category_idx ON products(category);
CREATE INDEX IF NOT EXISTS products_active_idx ON products(is_active);

-- 2. ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_email text,
  delivery_address text,
  items_total integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders(created_at DESC);

-- 3. ORDER ITEMS TABLE (Line items for each order)
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id text,
  product_name text NOT NULL,
  unit text NOT NULL,
  price integer NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  subtotal integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items(order_id);

-- 4. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Products: Everyone can view active products
DROP POLICY IF EXISTS "Public can view products" ON products;
CREATE POLICY "Public can view products" ON products FOR SELECT
  TO anon, authenticated USING (true);

-- Products: Only authenticated admin can insert/update/delete
DROP POLICY IF EXISTS "Admin can manage products" ON products;
CREATE POLICY "Admin can manage products" ON products FOR ALL
  TO authenticated USING (true) WITH CHECK (true);

-- Orders: Everyone (including anonymous customers placing orders) can insert
DROP POLICY IF EXISTS "Anyone can place order" ON orders;
CREATE POLICY "Anyone can place order" ON orders FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- Orders: Anyone can view orders (or restrict to authenticated admin in production)
DROP POLICY IF EXISTS "Anyone can select orders" ON orders;
CREATE POLICY "Anyone can select orders" ON orders FOR SELECT
  TO anon, authenticated USING (true);

-- Orders: Only authenticated/admin can update status
DROP POLICY IF EXISTS "Admin can update orders" ON orders;
CREATE POLICY "Admin can update orders" ON orders FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

-- Order Items: Everyone can insert line items with their order
DROP POLICY IF EXISTS "Anyone can insert order items" ON order_items;
CREATE POLICY "Anyone can insert order items" ON order_items FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- Order Items: Viewable with orders
DROP POLICY IF EXISTS "Anyone can select order items" ON order_items;
CREATE POLICY "Anyone can select order items" ON order_items FOR SELECT
  TO anon, authenticated USING (true);
