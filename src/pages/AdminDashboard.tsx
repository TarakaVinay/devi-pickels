import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Package,
  Phone,
  MapPin,
  MessageCircle,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  AlertCircle,
  LogOut,
  RefreshCw,
  Search,
  ArrowLeft,
  ShieldCheck,
  ShieldAlert,
  TrendingUp,
  ShoppingBag,
  Plus,
  Edit2,
  Trash2,
  Flame,
  Eye,
  EyeOff,
  Star,
  Layers,
  Users,
  UserPlus,
  UserCheck,
  UserX,
  Menu,
  X,
  User,
} from 'lucide-react';
import type { OrderWithItems, OrderStatus, Product, UserAccount, UserRole } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  fetchAllOrders,
  updateOrderStatusApi,
  adminLoginApi,
  adminLogoutApi,
  isAdminAuthenticatedApi,
  fetchAllAdminProductsApi,
  createProductApi,
  updateProductApi,
  deleteProductApi,
  fetchAllAdminUsersApi,
  createAdminUserApi,
  updateAdminUserApi,
  deleteAdminUserApi,
} from '../services/api';

type AdminDashboardProps = {
  onBackToStore: () => void;
};

type AdminTab = 'orders' | 'products' | 'users';

// Helper to determine active tab from window hash
function getTabFromHash(): AdminTab {
  const hash = window.location.hash.toLowerCase();
  if (hash.includes('/products')) return 'products';
  if (hash.includes('/users')) return 'users';
  return 'orders';
}

interface ProductFormData {
  id?: string;
  name: string;
  telugu_name: string;
  description: string;
  price: number;
  unit: string;
  category: 'veg-pickle' | 'nonveg-pickle' | 'snack' | 'karampodi';
  spice_level: 'mild' | 'medium' | 'hot';
  image_url: string;
  is_bestseller: boolean;
  is_new: boolean;
  is_active: boolean;
  sort_order: number;
}

interface UserFormData {
  id?: string;
  email: string;
  password?: string;
  role: UserRole;
  is_active: boolean;
  full_name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

const initialProductForm: ProductFormData = {
  name: '',
  telugu_name: '',
  description: '',
  price: 550,
  unit: '500 GM',
  category: 'veg-pickle',
  spice_level: 'hot',
  image_url: '/assets/images/pickles/veg/mango-pickle.jpg',
  is_bestseller: false,
  is_new: false,
  is_active: true,
  sort_order: 10,
};

const initialUserForm: UserFormData = {
  email: '',
  password: '',
  role: 'customer',
  is_active: true,
  full_name: '',
  phone: '',
  address: '',
  city: '',
  state: 'Andhra Pradesh',
  pincode: '',
};

export default function AdminDashboard({ onBackToStore }: AdminDashboardProps) {
  const { user: authUser, isAdmin, adminLogin: contextAdminLogin, logout: contextLogout } = useAuth();
  
  // Strictly enforce admin role (never authenticate customers as admin)
  const isCurrentlyAdmin = Boolean(isAdmin || (isAdminAuthenticatedApi() && (!authUser || authUser.role === 'admin')));
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(isCurrentlyAdmin);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    if (isAdmin) {
      setIsAuthenticated(true);
    } else if (authUser && authUser.role !== 'admin') {
      setIsAuthenticated(false);
    }
  }, [isAdmin, authUser]);

  // Active Tab & Hash Routing
  const [activeTab, setActiveTab] = useState<AdminTab>(getTabFromHash());
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Sync hash with tab
  const setTabAndHash = (tab: AdminTab) => {
    setActiveTab(tab);
    window.location.hash = `#admin/${tab}`;
    setIsSidebarOpen(false);
  };

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(getTabFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (authUser && authUser.role !== 'admin') {
      document.title = 'Access Denied (403) | Devi Pickles';
    } else if (!isAuthenticated) {
      document.title = 'Admin Sign In | Devi Pickles';
    } else {
      const tabTitle = activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
      document.title = `${tabTitle} Management | Devi Pickles Admin Portal`;
    }
  }, [isAuthenticated, activeTab, authUser]);

  // Feedback Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Orders State
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Products State
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>('all');
  const [productSearchQuery, setProductSearchQuery] = useState('');

  // Product Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productFormData, setProductFormData] = useState<ProductFormData>(initialProductForm);
  const [productModalSubmitting, setProductModalSubmitting] = useState(false);
  const [productModalError, setProductModalError] = useState<string | null>(null);

  // Users State
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userRoleFilter, setUserRoleFilter] = useState<string>('all');
  const [userSearchQuery, setUserSearchQuery] = useState('');

  // User Modal State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [userFormData, setUserFormData] = useState<UserFormData>(initialUserForm);
  const [userModalSubmitting, setUserModalSubmitting] = useState(false);
  const [userModalError, setUserModalError] = useState<string | null>(null);

  // Load Data
  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const data = await fetchAllOrders();
      setOrders(data);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const data = await fetchAllAdminProductsApi();
      setProducts(data);
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const data = await fetchAllAdminUsersApi();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  const refreshAllData = useCallback(() => {
    loadOrders();
    loadProducts();
    loadUsers();
  }, [loadOrders, loadProducts, loadUsers]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshAllData();
    }
  }, [isAuthenticated, refreshAllData]);

  // Auth Handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');

    try {
      const result = await contextAdminLogin(loginEmail, loginPassword);
      if (result.success) {
        setIsAuthenticated(true);
      } else {
        setLoginError(result.error || 'Invalid credentials');
      }
    } catch (err: any) {
      setLoginError(err.message || 'Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    contextLogout();
    adminLogoutApi();
    setIsAuthenticated(false);
  };

  // Order Handlers
  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingOrderId(orderId);
    try {
      const success = await updateOrderStatusApi(orderId, newStatus);
      if (success) {
        setOrders((prev) =>
          prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
        );
        showToast(`Order #${orderId.slice(0, 8)} status updated to ${newStatus}`);
      } else {
        alert('Failed to update status in database. Please check connection.');
      }
    } catch (err) {
      console.error('Error updating order:', err);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Product Handlers
  const handleToggleProductActive = async (product: Product) => {
    const updatedStatus = !product.is_active;
    try {
      const res = await updateProductApi(product.id, { is_active: updatedStatus });
      if (res.success) {
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? { ...p, is_active: updatedStatus } : p))
        );
        showToast(
          `"${product.name}" is now ${updatedStatus ? 'In Stock (Live)' : 'Out of Stock (Hidden)'}`
        );
      } else {
        alert(res.error || 'Failed to update product stock status');
      }
    } catch (err) {
      console.error('Error updating product stock:', err);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${product.name}"?\nThis cannot be undone.`
    );
    if (!confirmed) return;

    try {
      const res = await deleteProductApi(product.id);
      if (res.success) {
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
        showToast(`Product "${product.name}" was successfully deleted`);
      } else {
        alert(res.error || 'Failed to delete product');
      }
    } catch (err) {
      console.error('Error deleting product:', err);
    }
  };

  const handleOpenAddProductModal = () => {
    setEditingProduct(null);
    setProductFormData(initialProductForm);
    setProductModalError(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setProductFormData({
      id: product.id,
      name: product.name,
      telugu_name: product.telugu_name || '',
      description: product.description || '',
      price: product.price,
      unit: product.unit,
      category: product.category,
      spice_level: product.spice_level,
      image_url: product.image_url || '',
      is_bestseller: product.is_bestseller,
      is_new: product.is_new,
      is_active: product.is_active,
      sort_order: product.sort_order || 0,
    });
    setProductModalError(null);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductModalSubmitting(true);
    setProductModalError(null);

    try {
      if (editingProduct) {
        const res = await updateProductApi(editingProduct.id, {
          name: productFormData.name,
          telugu_name: productFormData.telugu_name || null,
          description: productFormData.description || null,
          price: Number(productFormData.price),
          unit: productFormData.unit,
          category: productFormData.category,
          spice_level: productFormData.spice_level,
          image_url: productFormData.image_url || null,
          is_bestseller: productFormData.is_bestseller,
          is_new: productFormData.is_new,
          is_active: productFormData.is_active,
          sort_order: Number(productFormData.sort_order),
        });

        if (res.success && res.product) {
          setProducts((prev) =>
            prev.map((p) => (p.id === editingProduct.id ? (res.product as Product) : p))
          );
          setIsProductModalOpen(false);
          showToast(`Product "${productFormData.name}" updated successfully!`);
        } else {
          setProductModalError(res.error || 'Failed to update product');
        }
      } else {
        const res = await createProductApi({
          name: productFormData.name,
          telugu_name: productFormData.telugu_name || null,
          description: productFormData.description || null,
          price: Number(productFormData.price),
          unit: productFormData.unit,
          category: productFormData.category,
          spice_level: productFormData.spice_level,
          image_url: productFormData.image_url || null,
          is_bestseller: productFormData.is_bestseller,
          is_new: productFormData.is_new,
          is_active: productFormData.is_active,
          sort_order: Number(productFormData.sort_order),
        });

        if (res.success && res.product) {
          setProducts((prev) => [res.product as Product, ...prev]);
          setIsProductModalOpen(false);
          showToast(`Product "${productFormData.name}" created successfully!`);
        } else {
          setProductModalError(res.error || 'Failed to create product');
        }
      }
    } catch (err: any) {
      setProductModalError(err.message || 'Operation failed');
    } finally {
      setProductModalSubmitting(false);
    }
  };

  // User Handlers
  const handleToggleUserActive = async (user: UserAccount) => {
    const updatedStatus = !user.is_active;
    try {
      const res = await updateAdminUserApi(user.id, { is_active: updatedStatus });
      if (res.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, is_active: updatedStatus } : u))
        );
        showToast(
          `User ${user.email} is now ${updatedStatus ? 'Active' : 'Deactivated'}`
        );
      } else {
        alert(res.error || 'Failed to update user status');
      }
    } catch (err) {
      console.error('Error updating user status:', err);
    }
  };

  const handleDeleteUser = async (user: UserAccount) => {
    if (user.email === 'admin@devipickles.com') {
      alert('The master administrator account cannot be deleted.');
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete user "${user.email}" (${user.full_name || 'No name'})?\nThis will permanently delete the user and their profile.`
    );
    if (!confirmed) return;

    try {
      const res = await deleteAdminUserApi(user.id);
      if (res.success) {
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
        showToast(`User "${user.email}" deleted successfully`);
      } else {
        alert(res.error || 'Failed to delete user');
      }
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  const handleOpenAddUserModal = () => {
    setEditingUser(null);
    setUserFormData(initialUserForm);
    setUserModalError(null);
    setIsUserModalOpen(true);
  };

  const handleOpenEditUserModal = (user: UserAccount) => {
    setEditingUser(user);
    setUserFormData({
      id: user.id,
      email: user.email,
      password: '',
      role: user.role,
      is_active: user.is_active,
      full_name: user.full_name || '',
      phone: user.phone || '',
      address: user.address || '',
      city: user.city || '',
      state: user.state || 'Andhra Pradesh',
      pincode: user.pincode || '',
    });
    setUserModalError(null);
    setIsUserModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserModalSubmitting(true);
    setUserModalError(null);

    try {
      if (editingUser) {
        const payload: Partial<UserAccount> & { password?: string } = {
          role: userFormData.role,
          is_active: userFormData.is_active,
          full_name: userFormData.full_name || null,
          phone: userFormData.phone || null,
          address: userFormData.address || null,
          city: userFormData.city || null,
          state: userFormData.state || null,
          pincode: userFormData.pincode || null,
        };
        if (userFormData.password && userFormData.password.trim()) {
          payload.password = userFormData.password.trim();
        }

        const res = await updateAdminUserApi(editingUser.id, payload);
        if (res.success && res.user) {
          setUsers((prev) =>
            prev.map((u) => (u.id === editingUser.id ? (res.user as UserAccount) : u))
          );
          setIsUserModalOpen(false);
          showToast(`User "${editingUser.email}" updated successfully!`);
        } else {
          setUserModalError(res.error || 'Failed to update user');
        }
      } else {
        if (!userFormData.password || !userFormData.password.trim()) {
          setUserModalError('Password is required for new users');
          setUserModalSubmitting(false);
          return;
        }

        const res = await createAdminUserApi({
          email: userFormData.email,
          password: userFormData.password,
          role: userFormData.role,
          is_active: userFormData.is_active,
          full_name: userFormData.full_name || null,
          phone: userFormData.phone || null,
          address: userFormData.address || null,
          city: userFormData.city || null,
          state: userFormData.state || 'Andhra Pradesh',
          pincode: userFormData.pincode || null,
        });

        if (res.success && res.user) {
          setUsers((prev) => [res.user as UserAccount, ...prev]);
          setIsUserModalOpen(false);
          showToast(`User "${userFormData.email}" created successfully!`);
        } else {
          setUserModalError(res.error || 'Failed to create user');
        }
      }
    } catch (err: any) {
      setUserModalError(err.message || 'Operation failed');
    } finally {
      setUserModalSubmitting(false);
    }
  };

  // Filter & Search Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      const q = orderSearchQuery.toLowerCase().trim();
      if (!q) return matchesStatus;

      const matchesSearch =
        (order.id && order.id.toLowerCase().includes(q)) ||
        order.customer_name.toLowerCase().includes(q) ||
        order.customer_phone.includes(q) ||
        (order.delivery_address && order.delivery_address.toLowerCase().includes(q));

      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, orderSearchQuery]);

  // Filter & Search Products
  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchesCategory =
        productCategoryFilter === 'all' || prod.category === productCategoryFilter;
      const q = productSearchQuery.toLowerCase().trim();
      if (!q) return matchesCategory;

      const matchesSearch =
        prod.name.toLowerCase().includes(q) ||
        (prod.telugu_name && prod.telugu_name.toLowerCase().includes(q)) ||
        (prod.description && prod.description.toLowerCase().includes(q)) ||
        prod.unit.toLowerCase().includes(q) ||
        prod.price.toString().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [products, productCategoryFilter, productSearchQuery]);

  // Filter & Search Users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
      const q = userSearchQuery.toLowerCase().trim();
      if (!q) return matchesRole;

      const matchesSearch =
        u.email.toLowerCase().includes(q) ||
        (u.full_name && u.full_name.toLowerCase().includes(q)) ||
        (u.phone && u.phone.includes(q)) ||
        (u.city && u.city.toLowerCase().includes(q)) ||
        (u.state && u.state.toLowerCase().includes(q)) ||
        u.role.toLowerCase().includes(q);

      return matchesRole && matchesSearch;
    });
  }, [users, userRoleFilter, userSearchQuery]);

  // Stats
  const orderStats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.status === 'pending').length;
    const confirmed = orders.filter((o) => o.status === 'confirmed').length;
    const shipped = orders.filter((o) => o.status === 'shipped').length;
    const delivered = orders.filter((o) => o.status === 'delivered').length;
    const totalRevenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + (o.items_total || 0), 0);

    return { total, pending, confirmed, shipped, delivered, totalRevenue };
  }, [orders]);

  const productStats = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((p) => p.is_active).length;
    const outOfStock = products.filter((p) => !p.is_active).length;
    const bestsellers = products.filter((p) => p.is_bestseller).length;
    return { total, inStock, outOfStock, bestsellers };
  }, [products]);

  const userStats = useMemo(() => {
    const total = users.length;
    const customers = users.filter((u) => u.role === 'customer').length;
    const admins = users.filter((u) => u.role === 'admin' || u.role === 'staff').length;
    const active = users.filter((u) => u.is_active).length;
    return { total, customers, admins, active };
  }, [users]);

  const getStatusBadge = (status?: string) => {
    const s = (status || 'pending').toLowerCase();
    switch (s) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <CheckCircle2 size={13} /> Confirmed
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
            <Truck size={13} /> Shipped
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">
            <CheckCircle2 size={13} /> Delivered
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
            <XCircle size={13} /> Cancelled
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock size={13} /> Pending
          </span>
        );
    }
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
            <ShieldCheck size={12} /> Admin
          </span>
        );
      case 'staff':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <UserCheck size={12} /> Staff
          </span>
        );
      case 'customer':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <User size={12} /> Customer
          </span>
        );
    }
  };

  const getSpiceBadge = (spice: string) => {
    switch (spice) {
      case 'hot':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-red-100 text-red-700">
            <Flame size={11} className="text-red-500 fill-red-500" /> Hot
          </span>
        );
      case 'medium':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 text-amber-700">
            <Flame size={11} className="text-amber-500" /> Medium
          </span>
        );
      case 'mild':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-700">
            Mild
          </span>
        );
    }
  };

  const getWhatsAppChatUrl = (phone: string, orderId: string, customerName: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const fullPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
    const text = `Hi ${customerName}, this is Devi Pickles regarding your order #${orderId.slice(0, 8)}.`;
    return `https://wa.me/${fullPhone}?text=${encodeURIComponent(text)}`;
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 1. Customer Access Denied Guard (Logged in as customer, attempting to view admin)
  // ─────────────────────────────────────────────────────────────────────────────
  if (authUser && !isAdmin) {
    return (
      <div className="min-h-screen texture-paper flex flex-col justify-center items-center px-4 py-12">
        <div
          className="bg-white max-w-md w-full rounded-2xl border p-8 shadow-2xl text-center"
          style={{ borderColor: 'var(--border-gold)' }}
        >
          <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 bg-red-100 text-red-600 shadow">
            <ShieldAlert size={34} />
          </div>

          <h2 className="font-display text-2xl font-bold mb-2 text-gray-900">
            Access Denied
          </h2>
          <p className="text-xs text-gray-500 mb-4">
            Signed in as customer: <strong className="text-gray-800">{authUser.email}</strong>
          </p>

          <div className="bg-red-50 text-red-700 border border-red-200 p-3.5 rounded-xl text-xs mb-6 text-left leading-relaxed">
            <p className="font-bold mb-1">Restricted Administrative Area</p>
            Your account does not have administrator privileges. Customer accounts cannot access orders, inventory, or user controls.
          </div>

          <div className="space-y-3">
            <button
              onClick={onBackToStore}
              className="btn-gold w-full py-3 rounded-xl text-xs font-bold shadow flex items-center justify-center gap-2"
            >
              <ArrowLeft size={16} /> Return to Storefront
            </button>

            <button
              onClick={() => {
                contextLogout();
                setIsAuthenticated(false);
              }}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:text-gray-900 hover:bg-gray-100 border border-gray-300 transition-colors"
            >
              Sign Out & Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. Unauthenticated Login Screen
  // ─────────────────────────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen texture-paper flex flex-col justify-center items-center px-4 py-12">
        <button
          onClick={onBackToStore}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold transition-colors hover:underline"
          style={{ color: 'var(--maroon)' }}
        >
          <ArrowLeft size={16} /> Back to Store
        </button>

        <div
          className="bg-white max-w-md w-full rounded-2xl border p-8 shadow-xl"
          style={{ borderColor: 'var(--border-gold)' }}
        >
          <div className="text-center mb-6">
            <div
              className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-3 shadow-md"
              style={{ background: 'var(--maroon)', color: 'var(--gold-light)' }}
            >
              <ShieldCheck size={28} />
            </div>
            <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--dark)' }}>
              Devi Pickles Admin
            </h2>
            <p className="text-xs mt-1 text-gray-500">
              Sign in to manage orders, products, and customer accounts
            </p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 rounded-lg text-sm bg-red-50 text-red-700 border border-red-200 flex items-center gap-2">
              <AlertCircle size={16} className="flex-shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-gray-700">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@devipickles.com"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-gray-700">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="btn-gold w-full py-3 rounded-xl font-bold text-sm tracking-wide shadow-md transition-all flex items-center justify-center gap-2"
            >
              {loginLoading ? 'Verifying...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. Authenticated Admin Dashboard Layout with Side Navigation
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-neutral-100 flex text-neutral-800">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* SIDE NAVIGATION BAR (SIDEBAR)                                      */}
      {/* ───────────────────────────────────────────────────────────────── */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 flex flex-col justify-between transition-transform duration-300 ease-in-out shadow-xl border-r ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{
          background: 'var(--dark)',
          borderColor: 'rgba(212, 175, 55, 0.25)',
        }}
      >
        <div>
          {/* Sidebar Header Brand */}
          <div className="h-16 px-5 border-b flex items-center justify-between" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center font-display font-bold text-base shadow"
                style={{ background: 'var(--maroon)', color: 'var(--gold-light)', border: '1px solid var(--border-gold)' }}
              >
                DP
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-white tracking-wide">
                  Devi Pickles
                </h2>
                <span className="text-[10px] text-amber-300 font-semibold uppercase tracking-wider block">
                  Admin Portal
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden text-white/70 hover:text-white p-1 rounded-lg"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Links with URL Routes */}
          <nav className="p-3 space-y-1.5 mt-3">
            {/* Orders Nav Link */}
            <button
              onClick={() => setTabAndHash('orders')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold text-xs tracking-wide transition-all ${
                activeTab === 'orders'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-neutral-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShoppingBag size={17} className={activeTab === 'orders' ? 'text-white' : 'text-amber-400'} />
                <span>Orders</span>
              </div>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                  activeTab === 'orders' ? 'bg-amber-700 text-amber-100' : 'bg-white/10 text-white/80'
                }`}
              >
                {orders.length}
              </span>
            </button>

            {/* Products & Inventory Nav Link */}
            <button
              onClick={() => setTabAndHash('products')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold text-xs tracking-wide transition-all ${
                activeTab === 'products'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-neutral-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Layers size={17} className={activeTab === 'products' ? 'text-white' : 'text-amber-400'} />
                <span>Products & Stock</span>
              </div>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                  activeTab === 'products' ? 'bg-amber-700 text-amber-100' : 'bg-white/10 text-white/80'
                }`}
              >
                {products.length}
              </span>
            </button>

            {/* Users & Customers Nav Link */}
            <button
              onClick={() => setTabAndHash('users')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold text-xs tracking-wide transition-all ${
                activeTab === 'users'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-neutral-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users size={17} className={activeTab === 'users' ? 'text-white' : 'text-amber-400'} />
                <span>Users & Customers</span>
              </div>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                  activeTab === 'users' ? 'bg-amber-700 text-amber-100' : 'bg-white/10 text-white/80'
                }`}
              >
                {users.length}
              </span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer Controls */}
        <div className="p-4 border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
          {/* Admin User Info Card */}
          <div className="p-3 rounded-xl bg-white/5 border border-white/10 mb-3 flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs"
              style={{ background: 'var(--maroon)', color: 'var(--gold-light)' }}
            >
              <ShieldCheck size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">Master Admin</p>
              <p className="text-[11px] text-gray-400 truncate">admin@devipickles.com</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <button
              onClick={onBackToStore}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ArrowLeft size={15} /> Back to Storefront
            </button>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-300 hover:text-red-100 hover:bg-red-900/40 transition-colors"
            >
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* MAIN CONTENT AREA                                                 */}
      {/* ───────────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              title="Toggle Menu"
            >
              <Menu size={20} />
            </button>

            <h1 className="font-display text-base font-bold text-gray-900 capitalize">
              {activeTab === 'orders'
                ? 'Customer Orders'
                : activeTab === 'products'
                ? 'Products & Inventory'
                : 'Users & Customer Accounts'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {activeTab === 'products' && (
              <button
                onClick={handleOpenAddProductModal}
                className="btn-gold flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold shadow hover:shadow-md transition-all"
              >
                <Plus size={16} />
                <span className="hidden sm:inline">Add Product</span>
              </button>
            )}

            {activeTab === 'users' && (
              <button
                onClick={handleOpenAddUserModal}
                className="btn-gold flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold shadow hover:shadow-md transition-all"
              >
                <UserPlus size={16} />
                <span className="hidden sm:inline">Add User</span>
              </button>
            )}

            <button
              onClick={refreshAllData}
              disabled={loadingOrders || loadingProducts || loadingUsers}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
              title="Refresh Data from PostgreSQL"
            >
              <RefreshCw
                size={14}
                className={loadingOrders || loadingProducts || loadingUsers ? 'animate-spin' : ''}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* Toast Notification Banner */}
          {toastMessage && (
            <div className="mb-6 p-3.5 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-200 text-sm font-semibold flex items-center gap-2 animate-fadeIn shadow-sm">
              <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* ───────────────────────────────────────────────────────────── */}
          {/* VIEW 1: ORDERS MANAGEMENT (`#admin/orders`)                    */}
          {/* ───────────────────────────────────────────────────────────── */}
          {activeTab === 'orders' && (
            <div>
              {/* Orders Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Total Orders</span>
                    <ShoppingBag size={18} className="text-amber-600" />
                  </div>
                  <div className="font-display text-2xl font-bold text-gray-900">{orderStats.total}</div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Pending Orders</span>
                    <Clock size={18} className="text-amber-500" />
                  </div>
                  <div className="font-display text-2xl font-bold text-amber-600">{orderStats.pending}</div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Shipped / Delivered</span>
                    <Truck size={18} className="text-purple-600" />
                  </div>
                  <div className="font-display text-2xl font-bold text-gray-900">
                    {orderStats.shipped + orderStats.delivered}
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Total Sales</span>
                    <TrendingUp size={18} className="text-emerald-600" />
                  </div>
                  <div className="font-display text-2xl font-bold text-emerald-700">
                    ₹{orderStats.totalRevenue.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Toolbar */}
              <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
                  {(['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors capitalize ${
                          statusFilter === st
                            ? 'bg-amber-600 text-white shadow-sm'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {st} {st !== 'all' && `(${orders.filter((o) => o.status === st).length})`}
                      </button>
                    )
                  )}
                </div>

                <div className="relative w-full md:w-72">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name, phone, order ID..."
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-300 text-xs focus:outline-none focus:border-amber-600"
                  />
                </div>
              </div>

              {/* Order Cards */}
              {loadingOrders ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500">
                  <RefreshCw size={24} className="animate-spin mx-auto mb-3 text-amber-600" />
                  <p className="text-sm">Loading orders from PostgreSQL...</p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500">
                  <Package size={36} className="mx-auto mb-3 text-gray-300" />
                  <h3 className="font-semibold text-gray-700 text-base">No orders found</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    {orderSearchQuery || statusFilter !== 'all'
                      ? 'Try adjusting your search query or filter.'
                      : 'Incoming customer orders will show up here.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => {
                    const orderIdStr = (order.id || '').slice(0, 8);
                    const orderDate = order.created_at
                      ? new Date(order.created_at).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Just now';

                    return (
                      <div
                        key={order.id}
                        className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 transition-shadow hover:shadow-md"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-sm font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                              #{orderIdStr}
                            </span>
                            <span className="text-xs text-gray-400">{orderDate}</span>
                          </div>

                          <div className="flex items-center gap-3">
                            {getStatusBadge(order.status)}

                            <select
                              disabled={updatingOrderId === order.id}
                              value={order.status || 'pending'}
                              onChange={(e) =>
                                handleStatusChange(order.id!, e.target.value as OrderStatus)
                              }
                              className="text-xs font-semibold bg-gray-50 border border-gray-300 rounded-lg px-2.5 py-1 focus:outline-none focus:border-amber-600 text-gray-700 cursor-pointer"
                            >
                              <option value="pending">Mark as Pending</option>
                              <option value="confirmed">Mark as Confirmed</option>
                              <option value="shipped">Mark as Shipped</option>
                              <option value="delivered">Mark as Delivered</option>
                              <option value="cancelled">Mark as Cancelled</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6 pt-4">
                          <div className="space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                              Customer Details
                            </h4>
                            <p className="font-semibold text-sm text-gray-900">{order.customer_name}</p>

                            <div className="flex items-center gap-3 text-xs">
                              <a
                                href={`tel:${order.customer_phone}`}
                                className="inline-flex items-center gap-1 text-gray-600 hover:text-amber-700 font-medium"
                              >
                                <Phone size={13} className="text-amber-600" />
                                {order.customer_phone}
                              </a>

                              <a
                                href={getWhatsAppChatUrl(
                                  order.customer_phone,
                                  order.id || '',
                                  order.customer_name
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors"
                              >
                                <MessageCircle size={12} /> WhatsApp
                              </a>
                            </div>

                            {order.delivery_address && (
                              <div className="flex items-start gap-1.5 text-xs text-gray-500 pt-1">
                                <MapPin size={13} className="mt-0.5 flex-shrink-0 text-gray-400" />
                                <span>{order.delivery_address}</span>
                              </div>
                            )}

                            {order.notes && (
                              <p className="text-xs text-gray-500 italic bg-gray-50 p-2 rounded-lg">
                                "{order.notes}"
                              </p>
                            )}
                          </div>

                          <div className="md:col-span-2 space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                              Ordered Items ({order.order_items?.length || 0})
                            </h4>

                            <div className="bg-gray-50 rounded-xl p-3.5 space-y-2 border border-gray-100">
                              {order.order_items && order.order_items.length > 0 ? (
                                order.order_items.map((item, idx) => (
                                  <div
                                    key={item.id || idx}
                                    className="flex items-center justify-between text-xs py-1 border-b border-gray-200/60 last:border-0"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold text-gray-800">
                                        {item.product_name}
                                      </span>
                                      <span className="text-gray-400">({item.unit})</span>
                                      <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                                        x{item.quantity}
                                      </span>
                                    </div>
                                    <span className="font-mono font-medium text-gray-700">
                                      ₹{item.subtotal || item.price * item.quantity}
                                    </span>
                                  </div>
                                ))
                              ) : (
                                <p className="text-xs text-gray-400 italic">No line items recorded</p>
                              )}

                              <div className="flex items-center justify-between pt-2 border-t border-gray-300 font-bold text-sm text-gray-900">
                                <span>Total Amount</span>
                                <span className="font-mono text-emerald-700 text-base">
                                  ₹{order.items_total}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ───────────────────────────────────────────────────────────── */}
          {/* VIEW 2: PRODUCTS MANAGEMENT (`#admin/products`)               */}
          {/* ───────────────────────────────────────────────────────────── */}
          {activeTab === 'products' && (
            <div>
              {/* Product Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Total Catalog</span>
                    <Layers size={18} className="text-amber-600" />
                  </div>
                  <div className="font-display text-2xl font-bold text-gray-900">
                    {productStats.total}
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">In Stock (Live)</span>
                    <Eye size={18} className="text-emerald-600" />
                  </div>
                  <div className="font-display text-2xl font-bold text-emerald-600">
                    {productStats.inStock}
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Out of Stock</span>
                    <EyeOff size={18} className="text-gray-400" />
                  </div>
                  <div className="font-display text-2xl font-bold text-gray-500">
                    {productStats.outOfStock}
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Bestsellers</span>
                    <Star size={18} className="text-amber-500 fill-amber-500" />
                  </div>
                  <div className="font-display text-2xl font-bold text-amber-600">
                    {productStats.bestsellers}
                  </div>
                </div>
              </div>

              {/* Products Toolbar */}
              <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
                  {[
                    { id: 'all', label: 'All Items' },
                    { id: 'veg-pickle', label: 'Veg Pickles' },
                    { id: 'nonveg-pickle', label: 'Non-Veg Pickles' },
                    { id: 'karampodi', label: 'Karam Podis' },
                    { id: 'snack', label: 'Snacks' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setProductCategoryFilter(cat.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                        productCategoryFilter === cat.id
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {cat.label}{' '}
                      {cat.id !== 'all' &&
                        `(${products.filter((p) => p.category === cat.id).length})`}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-80">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by title, Telugu name, price..."
                    value={productSearchQuery}
                    onChange={(e) => setProductSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-300 text-xs focus:outline-none focus:border-amber-600"
                  />
                </div>
              </div>

              {/* Product Grid */}
              {loadingProducts ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500">
                  <RefreshCw size={24} className="animate-spin mx-auto mb-3 text-amber-600" />
                  <p className="text-sm">Loading product catalog from PostgreSQL...</p>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500">
                  <Package size={36} className="mx-auto mb-3 text-gray-300" />
                  <h3 className="font-semibold text-gray-700 text-base">No products found</h3>
                  <p className="text-xs text-gray-400 mt-1 mb-4">
                    {productSearchQuery || productCategoryFilter !== 'all'
                      ? 'No products matched your search or category filter.'
                      : 'Your catalog is empty. Click "+ Add Product" to get started.'}
                  </p>
                  <button
                    onClick={handleOpenAddProductModal}
                    className="btn-gold px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow"
                  >
                    <Plus size={16} /> Add First Product
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredProducts.map((product) => (
                    <div
                      key={product.id}
                      className={`bg-white rounded-2xl border shadow-sm p-4 flex flex-col justify-between transition-all hover:shadow-md ${
                        product.is_active
                          ? 'border-gray-200'
                          : 'border-gray-200/60 bg-gray-50/60 opacity-80'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                            {product.category.replace('-', ' ')}
                          </span>

                          <div className="flex items-center gap-1.5">
                            {product.is_bestseller && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                                <Star size={10} className="fill-amber-600 text-amber-600" /> Bestseller
                              </span>
                            )}
                            {getSpiceBadge(product.spice_level)}
                          </div>
                        </div>

                        <div className="flex items-start gap-3.5 mb-3">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="w-16 h-16 object-cover rounded-xl border border-gray-200 flex-shrink-0"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  '/assets/images/pickles/veg/mango-pickle.jpg';
                              }}
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 flex-shrink-0">
                              <Package size={24} />
                            </div>
                          )}

                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2">
                              {product.name}
                            </h3>
                            {product.telugu_name && (
                              <p className="text-xs text-amber-800/80 font-medium mt-0.5 truncate">
                                {product.telugu_name}
                              </p>
                            )}
                            <div className="mt-1 flex items-baseline gap-2">
                              <span className="font-mono text-base font-extrabold text-gray-900">
                                ₹{product.price}
                              </span>
                              <span className="text-xs text-gray-500 font-medium">/ {product.unit}</span>
                            </div>
                          </div>
                        </div>

                        {product.description && (
                          <p className="text-xs text-gray-500 line-clamp-2 mb-3 bg-gray-50 p-2 rounded-lg">
                            {product.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2 mt-auto">
                        <button
                          type="button"
                          onClick={() => handleToggleProductActive(product)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                            product.is_active
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                          }`}
                          title="Click to toggle Stock Status"
                        >
                          {product.is_active ? (
                            <>
                              <Eye size={12} className="text-emerald-700" /> In Stock
                            </>
                          ) : (
                            <>
                              <EyeOff size={12} className="text-gray-500" /> Out of Stock
                            </>
                          )}
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEditProductModal(product)}
                            className="p-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200 transition-colors"
                            title="Edit Product Details & Price"
                          >
                            <Edit2 size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                            className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ───────────────────────────────────────────────────────────── */}
          {/* VIEW 3: USERS & CUSTOMERS (`#admin/users`)                     */}
          {/* ───────────────────────────────────────────────────────────── */}
          {activeTab === 'users' && (
            <div>
              {/* User Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Total Users</span>
                    <Users size={18} className="text-amber-600" />
                  </div>
                  <div className="font-display text-2xl font-bold text-gray-900">{userStats.total}</div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Customers</span>
                    <User size={18} className="text-emerald-600" />
                  </div>
                  <div className="font-display text-2xl font-bold text-emerald-600">{userStats.customers}</div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Staff & Admins</span>
                    <ShieldCheck size={18} className="text-purple-600" />
                  </div>
                  <div className="font-display text-2xl font-bold text-purple-700">{userStats.admins}</div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Active Accounts</span>
                    <UserCheck size={18} className="text-blue-600" />
                  </div>
                  <div className="font-display text-2xl font-bold text-blue-700">{userStats.active}</div>
                </div>
              </div>

              {/* Users Toolbar */}
              <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
                  {[
                    { id: 'all', label: 'All Users' },
                    { id: 'customer', label: 'Customers' },
                    { id: 'staff', label: 'Staff' },
                    { id: 'admin', label: 'Admins' },
                  ].map((rf) => (
                    <button
                      key={rf.id}
                      onClick={() => setUserRoleFilter(rf.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                        userRoleFilter === rf.id
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {rf.label}{' '}
                      {rf.id !== 'all' &&
                        `(${users.filter((u) => u.role === rf.id).length})`}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-80">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name, email, phone, city..."
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-300 text-xs focus:outline-none focus:border-amber-600"
                  />
                </div>
              </div>

              {/* Users List / Cards */}
              {loadingUsers ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500">
                  <RefreshCw size={24} className="animate-spin mx-auto mb-3 text-amber-600" />
                  <p className="text-sm">Loading users from PostgreSQL...</p>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500">
                  <Users size={36} className="mx-auto mb-3 text-gray-300" />
                  <h3 className="font-semibold text-gray-700 text-base">No users found</h3>
                  <p className="text-xs text-gray-400 mt-1 mb-4">
                    {userSearchQuery || userRoleFilter !== 'all'
                      ? 'No users matched your search criteria.'
                      : 'No users registered yet.'}
                  </p>
                  <button
                    onClick={handleOpenAddUserModal}
                    className="btn-gold px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow"
                  >
                    <UserPlus size={16} /> Add First User
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredUsers.map((user) => {
                    const initials = (user.full_name || user.email || 'U')
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase();

                    const joinDate = user.created_at
                      ? new Date(user.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                      : 'Joined recently';

                    return (
                      <div
                        key={user.id}
                        className={`bg-white rounded-2xl border p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:shadow-md ${
                          user.is_active ? 'border-gray-200' : 'border-gray-200 bg-gray-50/60 opacity-75'
                        }`}
                      >
                        {/* User Identity & Avatar */}
                        <div className="flex items-center gap-3.5">
                          <div
                            className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-xs shadow-inner flex-shrink-0"
                            style={{
                              background:
                                user.role === 'admin'
                                  ? 'linear-gradient(135deg, #7e22ce, #a855f7)'
                                  : user.role === 'staff'
                                  ? 'linear-gradient(135deg, #1d4ed8, #3b82f6)'
                                  : 'linear-gradient(135deg, #047857, #10b981)',
                              color: '#fff',
                            }}
                          >
                            {initials}
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-sm text-gray-900">
                                {user.full_name || 'No Name Provided'}
                              </h4>
                              {getRoleBadge(user.role)}
                            </div>
                            <p className="text-xs text-gray-500 font-mono mt-0.5">{user.email}</p>
                            <p className="text-[11px] text-gray-400 mt-0.5 font-mono">UUID: {user.id}</p>
                          </div>
                        </div>

                        {/* Contact & Location Details */}
                        <div className="text-xs text-gray-600 space-y-1">
                          {user.phone ? (
                            <a
                              href={`tel:${user.phone}`}
                              className="flex items-center gap-1.5 hover:text-amber-700 font-medium"
                            >
                              <Phone size={13} className="text-amber-600" />
                              <span>{user.phone}</span>
                            </a>
                          ) : (
                            <span className="text-gray-400 italic">No phone added</span>
                          )}

                          {user.city || user.state ? (
                            <div className="flex items-center gap-1.5 text-gray-500">
                              <MapPin size={13} className="text-gray-400 flex-shrink-0" />
                              <span>
                                {[user.city, user.state].filter(Boolean).join(', ')}
                              </span>
                            </div>
                          ) : (
                            <span className="text-gray-400 italic block">No location added</span>
                          )}
                        </div>

                        {/* Status Toggle & Action Buttons */}
                        <div className="flex items-center justify-end gap-2 pt-2 md:pt-0 border-t md:border-0 border-gray-100">
                          {/* Active / Deactivated Toggle */}
                          <button
                            type="button"
                            onClick={() => handleToggleUserActive(user)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                              user.is_active
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                            }`}
                            title="Toggle user active status"
                          >
                            {user.is_active ? (
                              <>
                                <UserCheck size={12} className="text-emerald-700" /> Active
                              </>
                            ) : (
                              <>
                                <UserX size={12} className="text-gray-500" /> Deactivated
                              </>
                            )}
                          </button>

                          {/* Edit User */}
                          <button
                            type="button"
                            onClick={() => handleOpenEditUserModal(user)}
                            className="p-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200 transition-colors"
                            title="Edit User Role & Profile"
                          >
                            <Edit2 size={14} />
                          </button>

                          {/* Delete User */}
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(user)}
                            disabled={user.email === 'admin@devipickles.com'}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              user.email === 'admin@devipickles.com'
                                ? 'border-gray-100 text-gray-300 cursor-not-allowed'
                                : 'border-gray-200 text-gray-400 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
                            }`}
                            title={
                              user.email === 'admin@devipickles.com'
                                ? 'Master admin cannot be deleted'
                                : 'Delete User'
                            }
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* MODAL 1: ADD / EDIT PRODUCT                                       */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            <div
              className="sticky top-0 z-10 px-6 py-4 flex items-center justify-between border-b"
              style={{ background: 'var(--dark)', borderColor: 'var(--border-gold)' }}
            >
              <h3 className="font-display text-lg font-bold text-white">
                {editingProduct ? 'Edit Product Details' : 'Add New Pickle / Product'}
              </h3>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              {productModalError && (
                <div className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  <span>{productModalError}</span>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={productFormData.name}
                    onChange={(e) =>
                      setProductFormData({ ...productFormData, name: e.target.value })
                    }
                    placeholder="e.g. Gongura Pickle – 1 KG"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Telugu Title
                  </label>
                  <input
                    type="text"
                    value={productFormData.telugu_name}
                    onChange={(e) =>
                      setProductFormData({ ...productFormData, telugu_name: e.target.value })
                    }
                    placeholder="e.g. గోంగూర పచ్చడి"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={productFormData.category}
                    onChange={(e) =>
                      setProductFormData({
                        ...productFormData,
                        category: e.target.value as ProductFormData['category'],
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none bg-white"
                  >
                    <option value="veg-pickle">Vegetarian Pickle</option>
                    <option value="nonveg-pickle">Non-Vegetarian Pickle</option>
                    <option value="karampodi">Karam Podi</option>
                    <option value="snack">Traditional Snack</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Spice Level *
                  </label>
                  <select
                    value={productFormData.spice_level}
                    onChange={(e) =>
                      setProductFormData({
                        ...productFormData,
                        spice_level: e.target.value as ProductFormData['spice_level'],
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none bg-white"
                  >
                    <option value="mild">Mild</option>
                    <option value="medium">Medium</option>
                    <option value="hot">Hot (Authentic Andhra)</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={productFormData.price}
                    onChange={(e) =>
                      setProductFormData({ ...productFormData, price: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Unit / Size *
                  </label>
                  <input
                    type="text"
                    required
                    value={productFormData.unit}
                    onChange={(e) =>
                      setProductFormData({ ...productFormData, unit: e.target.value })
                    }
                    placeholder="e.g. 1 KG, 500 GM"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={productFormData.sort_order}
                    onChange={(e) =>
                      setProductFormData({ ...productFormData, sort_order: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Image Path / URL
                </label>
                <input
                  type="text"
                  value={productFormData.image_url}
                  onChange={(e) =>
                    setProductFormData({ ...productFormData, image_url: e.target.value })
                  }
                  placeholder="/assets/images/pickles/veg/mango-pickle.jpg"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Product Description
                </label>
                <textarea
                  rows={3}
                  value={productFormData.description}
                  onChange={(e) =>
                    setProductFormData({ ...productFormData, description: e.target.value })
                  }
                  placeholder="Traditional sun-dried preparation with stone-ground spices..."
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <div className="pt-2 border-t border-gray-100 grid sm:grid-cols-3 gap-3">
                <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={productFormData.is_active}
                    onChange={(e) =>
                      setProductFormData({ ...productFormData, is_active: e.target.checked })
                    }
                    className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                  />
                  <span className="text-xs font-bold text-gray-700">In Stock (Active)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={productFormData.is_bestseller}
                    onChange={(e) =>
                      setProductFormData({
                        ...productFormData,
                        is_bestseller: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                  />
                  <span className="text-xs font-bold text-gray-700">Mark Bestseller</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={productFormData.is_new}
                    onChange={(e) =>
                      setProductFormData({ ...productFormData, is_new: e.target.checked })
                    }
                    className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                  />
                  <span className="text-xs font-bold text-gray-700">Mark New Arrival</span>
                </label>
              </div>

              <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={productModalSubmitting}
                  className="btn-gold px-6 py-2 rounded-xl text-xs font-bold tracking-wide shadow flex items-center gap-2"
                >
                  {productModalSubmitting ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" /> Saving...
                    </>
                  ) : editingProduct ? (
                    'Update Product'
                  ) : (
                    'Create Product'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* MODAL 2: ADD / EDIT USER & CUSTOMER                               */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            <div
              className="sticky top-0 z-10 px-6 py-4 flex items-center justify-between border-b"
              style={{ background: 'var(--dark)', borderColor: 'var(--border-gold)' }}
            >
              <h3 className="font-display text-lg font-bold text-white">
                {editingUser ? `Edit User: ${editingUser.email}` : 'Add New User / Customer'}
              </h3>
              <button
                onClick={() => setIsUserModalOpen(false)}
                className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              {userModalError && (
                <div className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  <span>{userModalError}</span>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    disabled={Boolean(editingUser)}
                    value={userFormData.email}
                    onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                    placeholder="user@devipickles.com"
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none ${
                      editingUser
                        ? 'bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed'
                        : 'border-gray-300 focus:border-amber-600'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    User Role *
                  </label>
                  <select
                    value={userFormData.role}
                    onChange={(e) =>
                      setUserFormData({
                        ...userFormData,
                        role: e.target.value as UserRole,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none bg-white"
                  >
                    <option value="customer">Customer (Storefront Access)</option>
                    <option value="staff">Staff (Order Processing)</option>
                    <option value="admin">Admin (Full Control)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  {editingUser ? 'New Password (leave blank to keep current)' : 'Password *'}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  value={userFormData.password}
                  onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={userFormData.full_name}
                    onChange={(e) =>
                      setUserFormData({ ...userFormData, full_name: e.target.value })
                    }
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={userFormData.phone}
                    onChange={(e) => setUserFormData({ ...userFormData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Delivery / Street Address
                </label>
                <input
                  type="text"
                  value={userFormData.address}
                  onChange={(e) => setUserFormData({ ...userFormData, address: e.target.value })}
                  placeholder="Flat / House No, Street Name"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={userFormData.city}
                    onChange={(e) => setUserFormData({ ...userFormData, city: e.target.value })}
                    placeholder="e.g. Vijayawada"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    value={userFormData.state}
                    onChange={(e) => setUserFormData({ ...userFormData, state: e.target.value })}
                    placeholder="Andhra Pradesh"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Pincode
                  </label>
                  <input
                    type="text"
                    value={userFormData.pincode}
                    onChange={(e) => setUserFormData({ ...userFormData, pincode: e.target.value })}
                    placeholder="520008"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={userFormData.is_active}
                    onChange={(e) =>
                      setUserFormData({ ...userFormData, is_active: e.target.checked })
                    }
                    className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                  />
                  <span className="text-xs font-bold text-gray-700">
                    Account Active (User can log in)
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={userModalSubmitting}
                  className="btn-gold px-6 py-2 rounded-xl text-xs font-bold tracking-wide shadow flex items-center gap-2"
                >
                  {userModalSubmitting ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" /> Saving...
                    </>
                  ) : editingUser ? (
                    'Update User'
                  ) : (
                    'Create User'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
