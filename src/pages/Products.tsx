import { useState, useRef } from 'react';
import ProductCard from '../components/common/ProductCard';
import type { Product, CartItem } from '../types';
import { X, Trash2, Plus, Minus, ShoppingBag, Loader2, MessageCircle } from 'lucide-react';

type Props = {
  products: Product[];
  loading: boolean;
  onAdd: (p: Product) => void;
  onBuyNow: (p: Product) => void;
  onRemove: (id: string) => void;
  onQtyChange: (id: string, delta: number) => void;
  cartItems: CartItem[];
  cartTotal: number;
  onClearCart: () => void;
  onCheckout: (info: { name: string; phone: string; address: string }) => Promise<{ id: string; whatsappUrl: string } | void>;
  showCart: boolean;
  checkoutMode: boolean;
  setCheckoutMode: (val: boolean) => void;
  onCartClose: () => void;
  forceCategory?: 'pickles' | 'snacks' | 'karampodis';
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
};

const categories = [
  { id: 'all', label: 'All', telugu: 'అన్నీ' },
  { id: 'veg-pickle', label: 'Veg Pickles', telugu: 'శాఖాహారం' },
  { id: 'nonveg-pickle', label: 'Non-Veg Pickles', telugu: 'మాంసాహారం' },
  { id: 'karampodi', label: 'Karam Podis', telugu: 'కారం పొడి' },
  { id: 'snack', label: 'Andhra Snacks', telugu: 'స్నాక్స్' },
];

export default function Products({
  products,
  loading,
  onAdd,
  onBuyNow,
  onRemove,
  onQtyChange,
  cartItems,
  cartTotal,
  onClearCart,
  onCheckout,
  showCart,
  checkoutMode,
  setCheckoutMode,
  onCartClose,
  forceCategory,
  wishlist,
  onToggleWishlist,
}: Props) {
  const [active, setActive] = useState('all');
  const snacksRef = useRef<HTMLDivElement>(null);
  const [paymentMethod, setPaymentMethod] = useState('upi');

  const handleCategoryChange = (cat: string) => {
    setActive(cat);
    if (cat === 'snack') {
      setTimeout(() => snacksRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    }
  };

  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [placedOrderInfo, setPlacedOrderInfo] = useState<{ id: string; whatsappUrl: string } | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', address: '' });

  const isStandalone = !!forceCategory;

  const filtered =
    forceCategory === 'pickles'
      ? products.filter((p) => p.category.includes('pickle'))
      : forceCategory === 'snacks'
      ? products.filter((p) => p.category === 'snack')
      : forceCategory === 'karampodis'
      ? products.filter((p) => p.category === 'karampodi')
      : active === 'all'
      ? products
      : products.filter((p) => p.category === active);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await onCheckout(form);
      if (res && res.whatsappUrl) {
        setPlacedOrderInfo(res);
        try {
          window.open(res.whatsappUrl, '_blank');
        } catch {}
      }
      setOrderSuccess(true);
      setForm({ name: '', phone: '', address: '' });
      setTimeout(() => {
        setOrderSuccess(false);
        setPlacedOrderInfo(null);
        setCheckoutMode(false);
        onCartClose();
      }, 6000);
    } catch (err) {
      alert('Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Products Section */}
      <section
        id="pickles"
        className={`${
          isStandalone
            ? 'pt-32 pb-20 md:pt-40 md:pb-28 min-h-[calc(100vh-72px)]'
            : 'py-20 md:py-28'
        } texture-paper`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Heading */}
          <div className="text-center mb-12">
            <p className="font-telugu text-base mb-2" style={{ color: 'var(--maroon)' }}>
              మన పచ్చళ్లు
            </p>
            <div className="divider-ornate max-w-md mx-auto mb-4">
              <span style={{ color: 'var(--gold)' }}>✦</span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-3" style={{ color: 'var(--dark)' }}>
            {forceCategory === 'pickles'
                ? 'Our Pickles'
                : forceCategory === 'snacks'
                ? 'Our Andhra Snacks'
                : forceCategory === 'karampodis'
                ? 'Karam Podis'
                : 'Our Products'}
            </h2>
            <p className="text-lg max-w-2xl mx-auto" style={{ color: '#5C4033' }}>
              {forceCategory === 'pickles'
                ? 'Authentic, hand-crafted pickles made with age-old family recipes.'
                : forceCategory === 'snacks'
                ? 'Crispy, crunchy, and perfectly spiced traditional Andhra snacks.'
                : forceCategory === 'karampodis'
                ? 'Bold, aromatic spice powders crafted with roasted lentils, red chillies, and traditional Andhra spices.'
                : 'From classic avakaya to fiery chicken pickle, karam podis, and crispy snacks — explore our full range of homemade Andhra delicacies.'}
            </p>
          </div>

          {/* Snacks anchor */}
          <div id="snacks" ref={snacksRef} className="scroll-mt-24" />

          {/* Category filter */}
          {!isStandalone && (
            <div className="flex flex-wrap justify-center gap-2 mb-12">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleCategoryChange(c.id)}
                  className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200"
                  style={{
                    background: active === c.id ? 'var(--dark)' : 'transparent',
                    color: active === c.id ? 'var(--gold-light)' : 'var(--dark)',
                    border: '1.5px solid ' + (active === c.id ? 'var(--dark)' : 'var(--border-gold)'),
                  }}
                >
                  {c.label}
                  <span className="font-telugu ml-1.5 text-xs opacity-60">{c.telugu}</span>
                </button>
              ))}
            </div>
          )}

          {/* Product grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="animate-spin" size={32} style={{ color: 'var(--gold)' }} />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={onAdd}
                  onBuyNow={onBuyNow}
                  isFavorite={wishlist.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Cart drawer */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/50" onClick={onCartClose} />
          <div className="relative w-full max-w-md h-full overflow-y-auto bg-white shadow-2xl">
            {/* Header */}
            <div
              className="sticky top-0 z-10 flex items-center justify-between px-5 py-4"
              style={{ background: 'var(--dark)', borderBottom: '1px solid var(--border-gold)' }}
            >
              <h3
                className="font-display text-xl font-bold flex items-center gap-2"
                style={{ color: 'var(--gold-light)' }}
              >
                <ShoppingBag size={20} />
                {checkoutMode ? 'Checkout' : 'Your Order'}
              </h3>
              <button onClick={onCartClose} style={{ color: 'var(--gold-light)' }}>
                <X size={22} />
              </button>
            </div>

            {orderSuccess ? (
              <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                  style={{ background: 'rgba(107,122,58,0.15)' }}
                >
                  <span style={{ color: '#6B7A3A', fontSize: '2rem' }}>✓</span>
                </div>
                <h4 className="font-display text-xl font-bold mb-1" style={{ color: 'var(--dark)' }}>
                  Order Placed Successfully!
                </h4>
                {placedOrderInfo?.id && (
                  <div
                    className="my-2 px-3 py-1 rounded text-xs font-mono font-bold"
                    style={{ background: '#fdf8f5', color: 'var(--maroon)', border: '1px solid var(--border-gold)' }}
                  >
                    Order ID: #{placedOrderInfo.id}
                  </div>
                )}
                <p className="text-sm mt-1 mb-4" style={{ color: '#5C4033' }}>
                  Your order is safely stored in our database. You can also chat with us directly on WhatsApp!
                </p>
                {placedOrderInfo?.whatsappUrl && (
                  <a
                    href={placedOrderInfo.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded font-bold text-sm text-white bg-green-600 hover:bg-green-700 transition-colors shadow"
                  >
                    <MessageCircle size={18} /> Open WhatsApp Order
                  </a>
                )}
              </div>
            ) : cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center px-6">
                <ShoppingBag size={40} style={{ color: 'var(--gold)', opacity: 0.4 }} />
                <p className="mt-4 text-base" style={{ color: '#5C4033' }}>
                  Your cart is empty. Add some delicious pickles!
                </p>
              </div>
            ) : checkoutMode ? (
              /* Checkout form */
              <form onSubmit={handleCheckout} className="flex flex-col h-full">
                <div className="flex-1 p-5 space-y-4">
                  <button
                    type="button"
                    onClick={() => setCheckoutMode(false)}
                    className="text-sm font-medium mb-2"
                    style={{ color: 'var(--gold)' }}
                  >
                    ← Back to cart
                  </button>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--dark)' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-4 py-3 rounded border-2 outline-none transition-colors"
                      style={{ borderColor: 'var(--border-gold)', background: 'var(--warm-white)' }}
                      onFocus={(e) => (e.target.style.borderColor = 'var(--gold)')}
                      onBlur={(e) => (e.target.style.borderColor = 'var(--border-gold)')}
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--dark)' }}>
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded border-2 outline-none transition-colors"
                      style={{ borderColor: 'var(--border-gold)', background: 'var(--warm-white)' }}
                      onFocus={(e) => (e.target.style.borderColor = 'var(--gold)')}
                      onBlur={(e) => (e.target.style.borderColor = 'var(--border-gold)')}
                      placeholder="+91 ..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--dark)' }}>
                      Delivery Address *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="w-full px-4 py-3 rounded border-2 outline-none transition-colors resize-none"
                      style={{ borderColor: 'var(--border-gold)', background: 'var(--warm-white)' }}
                      onFocus={(e) => (e.target.style.borderColor = 'var(--gold)')}
                      onBlur={(e) => (e.target.style.borderColor = 'var(--border-gold)')}
                      placeholder="Complete delivery address"
                    />
                  </div>

                  {/* Payment Method */}
                  <div className="pt-2">
                    <label className="block text-sm font-semibold mb-3" style={{ color: 'var(--dark)' }}>
                      Payment Method
                    </label>
                    <div className="space-y-2">
                      <label
                        className="flex items-center gap-3 p-3 border rounded cursor-pointer transition-colors"
                        style={{
                          borderColor: paymentMethod === 'upi' ? 'var(--gold)' : 'var(--border-gold)',
                          background:
                            paymentMethod === 'upi' ? 'rgba(184,134,11,0.05)' : 'var(--warm-white)',
                        }}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value="upi"
                          checked={paymentMethod === 'upi'}
                          onChange={() => setPaymentMethod('upi')}
                          className="accent-[var(--gold)]"
                        />
                        <div>
                          <span className="block text-sm font-bold" style={{ color: 'var(--dark)' }}>
                            UPI Apps
                          </span>
                          <span className="block text-xs" style={{ color: '#5C4033' }}>
                            Google Pay, PhonePe, Paytm
                          </span>
                        </div>
                      </label>

                      {paymentMethod === 'upi' && (
                        <div
                          className="p-3 bg-white border rounded text-center"
                          style={{ borderColor: 'var(--border-gold)' }}
                        >
                          <img
                            src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg"
                            alt="UPI"
                            className="h-6 mx-auto mb-2 opacity-80"
                          />
                          <p className="text-xs" style={{ color: '#5C4033' }}>
                            Scan QR or enter UPI ID after clicking Pay.
                          </p>
                        </div>
                      )}

                      <label
                        className="flex items-center gap-3 p-3 border rounded cursor-pointer transition-colors"
                        style={{
                          borderColor: paymentMethod === 'card' ? 'var(--gold)' : 'var(--border-gold)',
                          background:
                            paymentMethod === 'card' ? 'rgba(184,134,11,0.05)' : 'var(--warm-white)',
                        }}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value="card"
                          checked={paymentMethod === 'card'}
                          onChange={() => setPaymentMethod('card')}
                          className="accent-[var(--gold)]"
                        />
                        <div>
                          <span className="block text-sm font-bold" style={{ color: 'var(--dark)' }}>
                            Credit / Debit Card
                          </span>
                          <span className="block text-xs" style={{ color: '#5C4033' }}>
                            Visa, Mastercard, RuPay
                          </span>
                        </div>
                      </label>

                      {paymentMethod === 'card' && (
                        <div
                          className="p-3 bg-white border rounded space-y-2"
                          style={{ borderColor: 'var(--border-gold)' }}
                        >
                          <input
                            type="text"
                            placeholder="Card Number"
                            className="w-full px-3 py-2 text-sm border rounded outline-none"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="MM/YY"
                              className="w-1/2 px-3 py-2 text-sm border rounded outline-none"
                            />
                            <input
                              type="text"
                              placeholder="CVV"
                              className="w-1/2 px-3 py-2 text-sm border rounded outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Order summary */}
                  <div className="pt-3 border-t" style={{ borderColor: 'var(--border-gold)' }}>
                    <h4 className="font-display font-bold text-sm mb-2" style={{ color: 'var(--dark)' }}>
                      Order Summary
                    </h4>
                    {cartItems.map(({ product, qty }) => (
                      <div
                        key={product.id}
                        className="flex justify-between text-sm py-1"
                        style={{ color: '#5C4033' }}
                      >
                        <span>
                          {product.name} × {qty}
                        </span>
                        <span className="font-semibold">₹{product.price * qty}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Submit */}
                <div
                  className="sticky bottom-0 p-5"
                  style={{ background: 'var(--dark)', borderTop: '1px solid var(--border-gold)' }}
                >
                  <div className="flex justify-between mb-4">
                    <span className="font-display text-lg" style={{ color: 'var(--soft-cream)' }}>
                      Total
                    </span>
                    <span
                      className="font-display text-2xl font-bold"
                      style={{ color: 'var(--gold-light)' }}
                    >
                      ₹{cartTotal}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gold w-full py-3.5 rounded font-bold text-lg flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={20} className="animate-spin" /> Processing Payment...
                      </>
                    ) : (
                      `Pay ₹${cartTotal}`
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <>
                {/* Cart items */}
                <div className="p-4 space-y-3">
                  {cartItems.map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="flex gap-3 p-3 rounded-lg border"
                      style={{ background: 'var(--warm-white)', borderColor: 'var(--border-gold)' }}
                    >
                      <img
                        src={
                          product.image_url ||
                          'https://images.pexels.com/photos/9164642/pexels-photo-9164642.jpeg?auto=compress&cs=tinysrgb&w=200'
                        }
                        alt={product.name}
                        className="w-14 h-14 rounded object-cover flex-shrink-0"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.onerror = null;
                          target.src =
                            'https://images.pexels.com/photos/9164642/pexels-photo-9164642.jpeg?auto=compress&cs=tinysrgb&w=200';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <h4
                          className="font-display font-bold text-sm leading-tight"
                          style={{ color: 'var(--dark)' }}
                        >
                          {product.name}
                        </h4>
                        <p className="text-xs" style={{ color: '#8B6914' }}>
                          {product.unit} · ₹{product.price}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onQtyChange(product.id, -1)}
                              className="w-7 h-7 rounded flex items-center justify-center"
                              style={{ background: 'var(--dark)', color: 'var(--gold-light)' }}
                            >
                              <Minus size={14} />
                            </button>
                            <span className="font-bold text-sm" style={{ color: 'var(--dark)' }}>
                              {qty}
                            </span>
                            <button
                              onClick={() => onQtyChange(product.id, 1)}
                              className="w-7 h-7 rounded flex items-center justify-center"
                              style={{ background: 'var(--dark)', color: 'var(--gold-light)' }}
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold" style={{ color: 'var(--maroon)' }}>
                              ₹{product.price * qty}
                            </span>
                            <button onClick={() => onRemove(product.id)} style={{ color: 'var(--maroon)' }}>
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div
                  className="sticky bottom-0 p-5"
                  style={{ background: 'var(--dark)', borderTop: '1px solid var(--border-gold)' }}
                >
                  <div className="flex justify-between mb-4">
                    <span className="font-display text-lg" style={{ color: 'var(--soft-cream)' }}>
                      Total
                    </span>
                    <span
                      className="font-display text-2xl font-bold"
                      style={{ color: 'var(--gold-light)' }}
                    >
                      ₹{cartTotal}
                    </span>
                  </div>
                  <button
                    onClick={() => setCheckoutMode(true)}
                    className="btn-gold w-full py-3.5 rounded font-bold text-lg"
                  >
                    Proceed to Checkout
                  </button>
                  <button
                    onClick={onClearCart}
                    className="w-full mt-2 py-2 text-sm"
                    style={{ color: 'var(--soft-cream)' }}
                  >
                    Clear cart
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
