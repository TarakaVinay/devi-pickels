export type Product = {
  id: string;
  name: string;
  telugu_name: string | null;
  description: string | null;
  price: number;
  unit: string;
  category: 'veg-pickle' | 'nonveg-pickle' | 'snack' | 'karampodi';
  tags: string[] | null;
  image_url: string | null;
  spice_level: 'mild' | 'medium' | 'hot';
  is_new: boolean;
  is_bestseller: boolean;
  sort_order: number;
  is_active: boolean;
};

export type OrderItem = {
  product_id: string;
  product_name: string;
  unit: string;
  price: number;
  quantity: number;
};

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export type Order = {
  id?: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  delivery_address?: string | null;
  items_total: number;
  status?: OrderStatus | string;
  notes?: string | null;
  created_at?: string;
};

export type OrderItemDetail = {
  id?: string;
  order_id?: string;
  product_id?: string | null;
  product_name: string;
  unit: string;
  price: number;
  quantity: number;
  subtotal: number;
};

export type OrderWithItems = Order & {
  order_items: OrderItemDetail[];
};

export type CartItem = {
  product: Product;
  qty: number;
};

export type ViewType = 'home' | 'pickles' | 'snacks' | 'karampodis' | 'about' | 'contact' | 'login' | 'admin';

export type UserRole = 'customer' | 'admin' | 'staff';

export type UserAccount = {
  id: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  profile_id?: string | null;
  full_name?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  avatar_url?: string | null;
  created_at?: string;
  updated_at?: string;
};
