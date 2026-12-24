import type { Product, OrderItem, OrderWithItems, OrderStatus, UserAccount } from '../types';
import { db } from './db';

const AUTH_KEY = 'devi_auth';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function filterProducts(products: Product[], search?: string): Product[] {
  if (!search) return products;
  const q = search.toLowerCase();
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      (p.telugu_name && p.telugu_name.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q))
  );
}

export async function fetchProducts(search?: string): Promise<Product[]> {
  const dbProducts = await db.getProducts();
  return filterProducts(dbProducts, search);
}

export async function fetchPickles(): Promise<Product[]> {
  const products = await fetchProducts();
  return products.filter((p) => p.category.includes('pickle'));
}

export async function fetchKaramPodis(): Promise<Product[]> {
  const products = await fetchProducts();
  return products.filter((p) => p.category === 'karampodi');
}

export async function fetchSnacks(): Promise<Product[]> {
  const products = await fetchProducts();
  return products.filter((p) => p.category === 'snack');
}


export async function fetchAbout(): Promise<{
  title: string;
  subtitle: string;
  description: string;
  features: any[];
}> {
  return {
    title: 'A Story Rooted in Tradition',
    subtitle: 'మా కథ',
    description:
      'Devi Pickles was born in a small Andhra village kitchen, where our grandmother (Ammamma) would carefully prepare pickles every summer.',
    features: [
      { title: 'Sun-Dried', desc: 'Mangoes and ingredients naturally sun-dried for authentic flavor.' },
      { title: 'Handcrafted', desc: 'Made in small batches by hand, just like home.' },
      { title: 'No Preservatives', desc: 'Zero artificial preservatives. Only natural ingredients.' },
      { title: 'Family Recipes', desc: 'Recipes passed down through generations of Andhra kitchens.' },
    ],
  };
}

export async function fetchContactInfo(): Promise<{
  phone: string;
  email: string;
  address: string;
  whatsapp: string;
}> {
  return {
    phone: '+91 97050 51132',
    email: 'support@devipickles.com',
    address: 'Main Road, Kovvur, East Godavari District, Andhra Pradesh - 534350',
    whatsapp: '+919705051132',
  };
}

export async function submitContactForm(data: {
  name: string;
  phone: string;
  message: string;
}): Promise<void> {
  const messages = readJson<unknown[]>('devi_messages', []);
  messages.push({ ...data, createdAt: new Date().toISOString() });
  localStorage.setItem('devi_messages', JSON.stringify(messages));
}

export function buildWhatsAppOrderUrl(
  orderId: string,
  customer: { name: string; phone: string; address?: string; notes?: string },
  items: OrderItem[]
): string {
  const rawPhone = (import.meta.env.VITE_STORE_WHATSAPP || '919705051132').replace(/\D/g, '');
  const itemsTotal = items.reduce((sum, item) => sum + item.price * Math.max(1, item.quantity), 0);

  const itemsList = items
    .map((it, idx) => `${idx + 1}. *${it.product_name}* (${it.unit}) x ${it.quantity} = ₹${it.price * it.quantity}`)
    .join('\n');

  const text =
    `🌶️ *New Order - Devi Pickles*\n\n` +
    `*Order ID:* #${orderId}\n` +
    `*Customer:* ${customer.name}\n` +
    `*Phone:* ${customer.phone}\n` +
    (customer.address ? `*Delivery Address:* ${customer.address}\n` : '') +
    (customer.notes ? `*Notes:* ${customer.notes}\n` : '') +
    `\n*Items Ordered:*\n${itemsList}\n\n` +
    `*Total Payable:* ₹${itemsTotal}\n\n` +
    `Please confirm my order and share payment details (UPI/GPay). Thank you!`;

  return `https://wa.me/${rawPhone}?text=${encodeURIComponent(text)}`;
}

export async function submitOrder(
  customer: { name: string; phone: string; email?: string; address?: string; notes?: string },
  items: OrderItem[]
): Promise<{ id: string; whatsappUrl: string }> {
  const result = await db.createOrder(customer, items);
  const id = result.orderId || 'ORD-' + Math.floor(100000 + Math.random() * 900000);
  const whatsappUrl = buildWhatsAppOrderUrl(id, customer, items);
  return { id, whatsappUrl };
}

function cartKey(sessionId: string) {
  return `devi_cart_${sessionId}`;
}

function wishlistKey(sessionId: string) {
  return `devi_wishlist_${sessionId}`;
}

export async function fetchCart(sessionId: string): Promise<Record<string, number>> {
  return readJson<Record<string, number>>(cartKey(sessionId), {});
}

export async function addToCartApi(
  sessionId: string,
  productId: string,
  quantity: number
): Promise<Record<string, number>> {
  const cart = readJson<Record<string, number>>(cartKey(sessionId), {});
  cart[productId] = quantity;
  localStorage.setItem(cartKey(sessionId), JSON.stringify(cart));
  return cart;
}

export async function removeFromCartApi(
  sessionId: string,
  productId: string
): Promise<Record<string, number>> {
  const cart = readJson<Record<string, number>>(cartKey(sessionId), {});
  delete cart[productId];
  localStorage.setItem(cartKey(sessionId), JSON.stringify(cart));
  return cart;
}

export async function clearCartApi(sessionId: string): Promise<Record<string, number>> {
  localStorage.setItem(cartKey(sessionId), JSON.stringify({}));
  return {};
}

export async function trackWhatsAppClick(): Promise<void> {}

export function hasLocalSession(): boolean {
  return Boolean(readJson<{ email: string } | null>(AUTH_KEY, null)?.email);
}

export const loginApi = async (email: string, password: string) => {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (res.ok) {
    const data = await res.json();
    localStorage.setItem(AUTH_KEY, JSON.stringify({ email: data.user.email, user: data.user, token: data.token }));
    return data;
  }
  const err = await res.json().catch(() => ({}));
  throw new Error(err.error || 'Invalid credentials');
};

export const registerApi = async (email: string, password: string) => {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (res.ok) {
    return await res.json();
  }
  const err = await res.json().catch(() => ({}));
  throw new Error(err.error || 'Registration failed');
};

export async function fetchWishlist(sessionId: string): Promise<string[]> {
  return readJson<string[]>(wishlistKey(sessionId), []);
}

export async function addToWishlistApi(sessionId: string, productId: string): Promise<string[]> {
  const wishlist = readJson<string[]>(wishlistKey(sessionId), []);
  if (!wishlist.includes(productId)) wishlist.push(productId);
  localStorage.setItem(wishlistKey(sessionId), JSON.stringify(wishlist));
  return wishlist;
}

export async function removeFromWishlistApi(
  sessionId: string,
  productId: string
): Promise<string[]> {
  const wishlist = readJson<string[]>(wishlistKey(sessionId), []).filter((id) => id !== productId);
  localStorage.setItem(wishlistKey(sessionId), JSON.stringify(wishlist));
  return wishlist;
}

// ─────────────────────────────────────────────────────────────────────────────
// Admin Order & Dashboard APIs (Decoupled, calls db adapter)
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchAllOrders(): Promise<OrderWithItems[]> {
  return db.getOrders();
}

export async function updateOrderStatusApi(orderId: string, status: OrderStatus): Promise<boolean> {
  return db.updateOrderStatus(orderId, status);
}

export async function adminLoginApi(email: string, password: string): Promise<{ success: boolean; error?: string }> {
  return db.adminLogin(email, password);
}

export function adminLogoutApi(): void {
  db.adminLogout();
}

export function isAdminAuthenticatedApi(): boolean {
  return db.isAdminAuthenticated();
}

// ─────────────────────────────────────────────────────────────────────────────
// Admin Product Management APIs (Decoupled, calls db adapter)
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchAllAdminProductsApi(): Promise<Product[]> {
  return db.getAllAdminProducts();
}

export async function createProductApi(
  product: Partial<Product>
): Promise<{ success: boolean; product?: Product; error?: string }> {
  return db.createProduct(product);
}

export async function updateProductApi(
  id: string,
  updates: Partial<Product>
): Promise<{ success: boolean; product?: Product; error?: string }> {
  return db.updateProduct(id, updates);
}

export async function deleteProductApi(
  id: string
): Promise<{ success: boolean; error?: string }> {
  return db.deleteProduct(id);
}

// ─────────────────────────────────────────────────────────────────────────────
// Admin User & Customer Management APIs
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchAllAdminUsersApi(): Promise<UserAccount[]> {
  return db.getAllAdminUsers();
}

export async function createAdminUserApi(
  user: Partial<UserAccount> & { password?: string }
): Promise<{ success: boolean; user?: UserAccount; error?: string }> {
  return db.createUser(user);
}

export async function updateAdminUserApi(
  id: string,
  updates: Partial<UserAccount> & { password?: string }
): Promise<{ success: boolean; user?: UserAccount; error?: string }> {
  return db.updateUser(id, updates);
}

export async function deleteAdminUserApi(
  id: string
): Promise<{ success: boolean; error?: string }> {
  return db.deleteUser(id);
}
