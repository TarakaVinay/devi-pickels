import { useState, useCallback, useEffect, useMemo } from 'react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Hero from './components/sections/Hero';
import Bestsellers from './components/sections/Bestsellers';
import HowToOrder from './components/sections/HowToOrder';
import Testimonials from './components/sections/Testimonials';
import WishlistDrawer from './components/wishlist/WishlistDrawer';
import Products from './pages/Products';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import { useAuth } from './context/AuthContext';
import {
  fetchProducts,
  fetchPickles,
  fetchSnacks,
  fetchKaramPodis,
  fetchAbout,
  fetchContactInfo,
  submitOrder,
  fetchCart,
  addToCartApi,
  removeFromCartApi,
  clearCartApi,
  fetchWishlist,
  addToWishlistApi,
  removeFromWishlistApi,
  trackWhatsAppClick,
  hasLocalSession,
} from './services/api';
import type { Product, OrderItem, ViewType } from './types';
import { getSessionId } from './utils/session';
import { MessageCircle } from 'lucide-react';

export default function App() {
  const [sessionId] = useState(getSessionId());
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const { isAuthenticated, user } = useAuth();
  const isLoggedIn = isAuthenticated;
  const [loginMessage, setLoginMessage] = useState('');

  const handleNavigate = useCallback(
    async (view: 'home' | 'pickles' | 'snacks' | 'karampodis' | 'about' | 'contact') => {
      setCurrentView(view);
      window.scrollTo(0, 0);
      setLoading(true);
      try {
        if (view === 'pickles') {
          const pickleData = await fetchPickles();
          setProducts(pickleData);
        } else if (view === 'snacks') {
          const snackData = await fetchSnacks();
          setProducts(snackData);
        } else if (view === 'karampodis') {
          const podiData = await fetchKaramPodis();
          setProducts(podiData);
        } else if (view === 'about') {
          await fetchAbout();
        } else if (view === 'contact') {
          await fetchContactInfo();
        } else {
          const allData = await fetchProducts(searchQuery);
          setProducts(allData);
        }
      } catch (err) {
        console.error(`Failed to load data for view ${view}:`, err);
      } finally {
        setLoading(false);
      }
    },
    [searchQuery]
  );

  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash.startsWith('#admin')) {
        setCurrentView('admin');
        window.scrollTo(0, 0);
      } else if (hash === '' || hash === '#home') {
        setCurrentView((prev) => (prev === 'admin' ? 'home' : prev));
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  useEffect(() => {
    switch (currentView) {
      case 'admin':
        document.title = 'Admin Portal | Devi Pickles';
        break;
      case 'pickles':
        document.title = 'Traditional Pickles | Devi Pickles';
        break;
      case 'snacks':
        document.title = 'Authentic Snacks | Devi Pickles';
        break;
      case 'karampodis':
        document.title = 'Karam Podis | Devi Pickles';
        break;
      case 'about':
        document.title = 'Our Story & Heritage | Devi Pickles';
        break;
      case 'contact':
        document.title = 'Contact & Direct Orders | Devi Pickles';
        break;
      case 'login':
        document.title = 'My Account | Devi Pickles';
        break;
      default:
        document.title = 'Devi Pickles | Authentic Homemade Andhra Pickles & Snacks';
        break;
    }
  }, [currentView]);

  useEffect(() => {
    setLoading(true);
    fetchProducts(searchQuery)
      .then((data) => setProducts(data))
      .catch((err) => console.error('Failed to load products:', err))
      .finally(() => setLoading(false));
  }, [searchQuery]);

  useEffect(() => {
    fetchCart(sessionId)
      .then(setCart)
      .catch(console.error);
    fetchWishlist(sessionId)
      .then(setWishlist)
      .catch(console.error);
  }, [sessionId]);

  const onToggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        if (prev.includes(productId)) {
          removeFromWishlistApi(sessionId, productId).catch(console.error);
          return prev.filter((id) => id !== productId);
        } else {
          addToWishlistApi(sessionId, productId).catch(console.error);
          return [...prev, productId];
        }
      });
    },
    [sessionId]
  );

  const onAdd = useCallback(
    (p: Product) => {
      if (!isLoggedIn) {
        setLoginMessage('Please log in to continue.');
        setCurrentView('login');
        window.scrollTo(0, 0);
        return;
      }
      setCart((prev) => {
        const nextQty = (prev[p.id] || 0) + 1;
        addToCartApi(sessionId, p.id, nextQty).catch(console.error);
        return { ...prev, [p.id]: nextQty };
      });
    },
    [sessionId, isLoggedIn]
  );

  const onBuyNow = useCallback(
    (p: Product) => {
      if (!isLoggedIn) {
        setLoginMessage('Please log in to continue.');
        setCurrentView('login');
        window.scrollTo(0, 0);
        return;
      }
      setCart((prev) => {
        const nextQty = (prev[p.id] || 0) + 1;
        addToCartApi(sessionId, p.id, nextQty).catch(console.error);
        return { ...prev, [p.id]: nextQty };
      });
      setCheckoutMode(true);
      setShowCart(true);
    },
    [sessionId, isLoggedIn]
  );

  const onRemove = useCallback(
    (id: string) => {
      setCart((prev) => {
        removeFromCartApi(sessionId, id).catch(console.error);
        const next = { ...prev };
        delete next[id];
        return next;
      });
    },
    [sessionId]
  );

  const onQtyChange = useCallback(
    (id: string, delta: number) => {
      setCart((prev) => {
        const current = prev[id] || 0;
        const next = Math.max(0, current + delta);
        if (next === 0) {
          removeFromCartApi(sessionId, id).catch(console.error);
          const copy = { ...prev };
          delete copy[id];
          return copy;
        }
        addToCartApi(sessionId, id, next).catch(console.error);
        return { ...prev, [id]: next };
      });
    },
    [sessionId]
  );

  const onClearCart = useCallback(() => {
    clearCartApi(sessionId).catch(console.error);
    setCart({});
  }, [sessionId]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const product = products.find((p) => p.id === id);
        return product ? { product, qty } : null;
      })
      .filter((x): x is { product: Product; qty: number } => x !== null);
  }, [cart, products]);

  const cartTotal = useMemo(() => {
    return cartItems.reduce((sum, { product, qty }) => sum + product.price * qty, 0);
  }, [cartItems]);

  const cartCount = useMemo(() => {
    return Object.values(cart).reduce((a, b) => a + b, 0);
  }, [cart]);

  const onCheckout = useCallback(
    async (info: { name: string; phone: string; address: string }) => {
      const items: OrderItem[] = cartItems.map(({ product, qty }) => ({
        product_id: product.id,
        product_name: product.name,
        unit: product.unit,
        price: product.price,
        quantity: qty,
      }));

      const res = await submitOrder(
        { name: info.name, phone: info.phone, address: info.address },
        items
      );

      await clearCartApi(sessionId);
      setCart({});
      return res;
    },
    [cartItems, sessionId]
  );

  const handleCartClick = useCallback(() => {
    setShowCart(true);
  }, []);

  if (currentView === 'admin') {
    return (
      <AdminDashboard
        onBackToStore={() => {
          setCurrentView('home');
          window.location.hash = '';
          window.scrollTo(0, 0);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar
        cartCount={cartCount}
        onCartClick={handleCartClick}
        wishlistCount={wishlist.length}
        onWishlistClick={() => setShowWishlist(true)}
        onLoginClick={() => {
          setLoginMessage('');
          setCurrentView('login');
          window.scrollTo(0, 0);
        }}
        onSearch={setSearchQuery}
        currentView={currentView}
        onNavigate={handleNavigate}
      />

      {currentView === 'home' && (
        <>
          <Hero
            onExploreClick={(e) => {
              e.preventDefault();
              handleNavigate('pickles');
            }}
            onStoryClick={(e) => {
              e.preventDefault();
              handleNavigate('about');
            }}
          />
          <Bestsellers
            products={products}
            onAdd={onAdd}
            onBuyNow={onBuyNow}
            wishlist={wishlist}
            onToggleWishlist={onToggleWishlist}
          />
          <Products
            products={products}
            loading={loading}
            onAdd={onAdd}
            onBuyNow={onBuyNow}
            onRemove={onRemove}
            onQtyChange={onQtyChange}
            cartItems={cartItems}
            cartTotal={cartTotal}
            onClearCart={onClearCart}
            onCheckout={onCheckout}
            showCart={showCart}
            checkoutMode={checkoutMode}
            setCheckoutMode={setCheckoutMode}
            onCartClose={() => {
              setShowCart(false);
              setCheckoutMode(false);
            }}
            wishlist={wishlist}
            onToggleWishlist={onToggleWishlist}
          />
          <HowToOrder />
          <Testimonials />
        </>
      )}

      {currentView === 'pickles' && (
        <Products
          products={products}
          loading={loading}
          onAdd={onAdd}
          onBuyNow={onBuyNow}
          onRemove={onRemove}
          onQtyChange={onQtyChange}
          cartItems={cartItems}
          cartTotal={cartTotal}
          onClearCart={onClearCart}
          onCheckout={onCheckout}
          showCart={showCart}
          checkoutMode={checkoutMode}
          setCheckoutMode={setCheckoutMode}
          onCartClose={() => {
            setShowCart(false);
            setCheckoutMode(false);
          }}
          wishlist={wishlist}
          onToggleWishlist={onToggleWishlist}
          forceCategory="pickles"
        />
      )}

      {currentView === 'snacks' && (
        <Products
          products={products}
          loading={loading}
          onAdd={onAdd}
          onBuyNow={onBuyNow}
          onRemove={onRemove}
          onQtyChange={onQtyChange}
          cartItems={cartItems}
          cartTotal={cartTotal}
          onClearCart={onClearCart}
          onCheckout={onCheckout}
          showCart={showCart}
          checkoutMode={checkoutMode}
          setCheckoutMode={setCheckoutMode}
          onCartClose={() => {
            setShowCart(false);
            setCheckoutMode(false);
          }}
          wishlist={wishlist}
          onToggleWishlist={onToggleWishlist}
          forceCategory="snacks"
        />
      )}

      {currentView === 'karampodis' && (
        <Products
          products={products}
          loading={loading}
          onAdd={onAdd}
          onBuyNow={onBuyNow}
          onRemove={onRemove}
          onQtyChange={onQtyChange}
          cartItems={cartItems}
          cartTotal={cartTotal}
          onClearCart={onClearCart}
          onCheckout={onCheckout}
          showCart={showCart}
          checkoutMode={checkoutMode}
          setCheckoutMode={setCheckoutMode}
          onCartClose={() => {
            setShowCart(false);
            setCheckoutMode(false);
          }}
          wishlist={wishlist}
          onToggleWishlist={onToggleWishlist}
          forceCategory="karampodis"
        />
      )}

      {currentView === 'about' && <About />}
      {currentView === 'contact' && <Contact />}
      {currentView === 'login' && (
        <Login
          message={loginMessage}
          onLoginSuccess={() => {
            setCurrentView('home');
            window.scrollTo(0, 0);
          }}
        />
      )}

      <Footer />

      {/* Floating WhatsApp */}
      <a
        href="https://wa.me/919705051132"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackWhatsAppClick()}
        className="whatsapp-pulse fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110"
        style={{ background: '#25D366' }}
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle size={28} style={{ color: 'white' }} />
      </a>

      {/* Wishlist Drawer */}
      <WishlistDrawer
        isOpen={showWishlist}
        onClose={() => setShowWishlist(false)}
        wishlist={wishlist}
        products={products}
        onAdd={onAdd}
        onToggleWishlist={onToggleWishlist}
      />
    </div>
  );
}
