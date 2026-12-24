import type { Product, OrderItem, OrderWithItems, OrderStatus, UserAccount } from '../types';

/**
 * Clean, decoupled Database Adapter Interface.
 * 
 * The frontend only talks to this interface. It doesn't know or care if the database
 * is Neon, Supabase, self-hosted PostgreSQL, or any other service.
 */
export interface DatabaseAdapter {
  createOrder(
    customer: { name: string; phone: string; email?: string; address?: string; notes?: string },
    items: OrderItem[]
  ): Promise<{ success: boolean; orderId: string; error?: string }>;

  getOrders(): Promise<OrderWithItems[]>;

  updateOrderStatus(orderId: string, status: OrderStatus): Promise<boolean>;

  getProducts(): Promise<Product[]>;

  getAllAdminProducts(): Promise<Product[]>;

  createProduct(product: Partial<Product>): Promise<{ success: boolean; product?: Product; error?: string }>;

  updateProduct(id: string, updates: Partial<Product>): Promise<{ success: boolean; product?: Product; error?: string }>;

  deleteProduct(id: string): Promise<{ success: boolean; error?: string }>;

  getAllAdminUsers(): Promise<UserAccount[]>;

  createUser(user: Partial<UserAccount> & { password?: string }): Promise<{ success: boolean; user?: UserAccount; error?: string }>;

  updateUser(id: string, updates: Partial<UserAccount> & { password?: string }): Promise<{ success: boolean; user?: UserAccount; error?: string }>;

  deleteUser(id: string): Promise<{ success: boolean; error?: string }>;

  adminLogin(email: string, password: string): Promise<{ success: boolean; error?: string }>;

  adminLogout(): void;

  isAdminAuthenticated(): boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Secure Server API Adapter (Connects to server.js running with Neon / Postgres)
// ─────────────────────────────────────────────────────────────────────────────

class ApiDatabaseAdapter implements DatabaseAdapter {
  private getAuthHeaders(): Record<string, string> {
    try {
      const jwtToken = localStorage.getItem('devi_auth_token');
      if (jwtToken) {
        return {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwtToken}`,
        };
      }
      const raw = sessionStorage.getItem('devi_admin_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.token) {
          return {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${parsed.token}`,
          };
        }
      }
    } catch {}
    return { 'Content-Type': 'application/json' };
  }

  async createOrder(
    customer: { name: string; phone: string; email?: string; address?: string; notes?: string },
    items: OrderItem[]
  ): Promise<{ success: boolean; orderId: string; error?: string }> {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer, items }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        return { success: true, orderId: data.orderId };
      }
      return { success: false, orderId: '', error: data.error || 'Failed to place order in database' };
    } catch (e: any) {
      return { success: false, orderId: '', error: e.message || 'Network error' };
    }
  }

  async getOrders(): Promise<OrderWithItems[]> {
    try {
      const res = await fetch('/api/orders', {
        headers: this.getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data) ? (data as OrderWithItems[]) : [];
      }
      if (res.status === 401 || res.status === 403) {
        console.warn('Unauthorized or forbidden to fetch orders.');
        return [];
      }
    } catch (e) {
      console.error('Failed to fetch orders from database:', e);
    }
    return [];
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<boolean> {
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ status }),
      });
      return res.ok;
    } catch (e) {
      console.error('Failed to update order status in database:', e);
      return false;
    }
  }

  async getProducts(): Promise<Product[]> {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) return data;
      }
    } catch (e) {
      console.error('Failed to fetch products from database:', e);
    }
    return [];
  }

  async getAllAdminProducts(): Promise<Product[]> {
    try {
      const res = await fetch('/api/admin/products', {
        headers: this.getAuthHeaders(),
      });
      if (res.ok) {
        return (await res.json()) as Product[];
      }
    } catch (e) {
      console.error('Failed to fetch admin products from database:', e);
    }
    return [];
  }

  async createProduct(product: Partial<Product>): Promise<{ success: boolean; product?: Product; error?: string }> {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(product),
      });
      if (res.ok) {
        const data = await res.json();
        return { success: true, product: data };
      }
      const err = await res.json().catch(() => ({}));
      return { success: false, error: err.error || 'Failed to create product' };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<{ success: boolean; product?: Product; error?: string }> {
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        return { success: true, product: data };
      }
      const err = await res.json().catch(() => ({}));
      return { success: false, error: err.error || 'Failed to update product' };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  async deleteProduct(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });
      if (res.ok) {
        return { success: true };
      }
      const err = await res.json().catch(() => ({}));
      return { success: false, error: err.error || 'Failed to delete product' };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  async getAllAdminUsers(): Promise<UserAccount[]> {
    try {
      const res = await fetch('/api/admin/users', {
        headers: this.getAuthHeaders(),
      });
      if (res.ok) {
        return (await res.json()) as UserAccount[];
      }
    } catch (e) {
      console.error('Failed to fetch admin users from database:', e);
    }
    return [];
  }

  async createUser(user: Partial<UserAccount> & { password?: string }): Promise<{ success: boolean; user?: UserAccount; error?: string }> {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(user),
      });
      if (res.ok) {
        const data = await res.json();
        return { success: true, user: data };
      }
      const err = await res.json().catch(() => ({}));
      return { success: false, error: err.error || 'Failed to create user' };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  async updateUser(id: string, updates: Partial<UserAccount> & { password?: string }): Promise<{ success: boolean; user?: UserAccount; error?: string }> {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        return { success: true, user: data };
      }
      const err = await res.json().catch(() => ({}));
      return { success: false, error: err.error || 'Failed to update user' };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  async deleteUser(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });
      if (res.ok) {
        return { success: true };
      }
      const err = await res.json().catch(() => ({}));
      return { success: false, error: err.error || 'Failed to delete user' };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }

  async adminLogin(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.token) {
        sessionStorage.setItem('devi_admin_session', JSON.stringify({ email, token: data.token }));
        return { success: true };
      }
      return { success: false, error: data.error || 'Invalid credentials' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed' };
    }
  }

  adminLogout(): void {
    try {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: this.getAuthHeaders(),
      }).catch(() => {});
    } catch {}
    sessionStorage.removeItem('devi_admin_session');
    localStorage.removeItem('devi_auth_token');
    localStorage.removeItem('devi_auth_user');
  }

  isAdminAuthenticated(): boolean {
    try {
      // 1. Inspect JWT token payload first (cryptographically signed source of truth)
      const token = localStorage.getItem('devi_auth_token');
      if (token) {
        const parts = token.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          if (!payload || payload.role !== 'admin') {
            // Customer token is active - explicitly deny admin status
            return false;
          }
          return true;
        }
        return false;
      }

      // 2. Check devi_auth_user in localStorage
      const userRaw = localStorage.getItem('devi_auth_user');
      if (userRaw) {
        const u = JSON.parse(userRaw);
        if (u && u.role !== 'admin') {
          return false;
        }
      }

      // 3. Check legacy admin session in sessionStorage
      const adminRaw = sessionStorage.getItem('devi_admin_session');
      if (adminRaw) {
        const adminSession = JSON.parse(adminRaw);
        if (adminSession?.token) {
          const parts = adminSession.token.split('.');
          if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1]));
            return Boolean(payload && payload.role === 'admin');
          }
        }
      }
    } catch {}
    return false;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Singleton Export
// ─────────────────────────────────────────────────────────────────────────────

export const db: DatabaseAdapter = new ApiDatabaseAdapter();
