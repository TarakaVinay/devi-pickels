import { Search, ShoppingCart, Phone, Package } from 'lucide-react';

const steps = [
  {
    icon: Search,
    num: '01',
    title: 'Browse & Choose',
    telugu: 'ఎంచండి',
    desc: 'Explore our range of authentic Andhra pickles and snacks. Add your favorites to the cart.',
  },
  {
    icon: ShoppingCart,
    num: '02',
    title: 'Add to Cart',
    telugu: 'కార్ట్‌లో వేయండి',
    desc: 'Review your selections, adjust quantities, and proceed to checkout when ready.',
  },
  {
    icon: Phone,
    num: '03',
    title: 'Place Order',
    telugu: 'ఆర్డర్ ఇవ్వండి',
    desc: 'Fill in your name, phone, and delivery address. Your order is saved securely.',
  },
  {
    icon: Package,
    num: '04',
    title: 'Get Delivery',
    telugu: 'డెలివరీ',
    desc: 'We confirm your order via call and ship it fresh to your doorstep across India.',
  },
];

export default function HowToOrder() {
  return (
    <section className="py-20 md:py-28" style={{ background: 'var(--dark)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="font-telugu text-base mb-2" style={{ color: 'var(--gold-light)' }}>ఎలా ఆర్డర్ చేయాలి</p>
          <div className="divider-ornate max-w-md mx-auto mb-4">
            <span style={{ color: 'var(--gold-light)' }}>✦</span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-3" style={{ color: 'var(--warm-white)' }}>
            How to Order
          </h2>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: 'var(--soft-cream)' }}>
            Fresh homemade pickles delivered to your door in four simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s, i) => (
            <div key={s.num} className="relative">
              {/* Connector line */}
              {i < steps.length - 1 && (
                <div
                  className="hidden lg:block absolute top-8 left-[60%] w-full h-px"
                  style={{ background: 'linear-gradient(90deg, var(--gold-light), transparent)' }}
                />
              )}
              <div
                className="relative p-6 rounded-lg transition-all duration-300 hover:scale-105"
                style={{ background: 'rgba(184,134,11,0.06)', border: '1px solid var(--border-gold)' }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center"
                    style={{ background: 'var(--dark)', border: '1.5px solid var(--gold-light)' }}
                  >
                    <s.icon size={24} style={{ color: 'var(--gold-light)' }} />
                  </div>
                  <span className="font-display text-3xl font-bold opacity-30" style={{ color: 'var(--gold-light)' }}>
                    {s.num}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold mb-1" style={{ color: 'var(--warm-white)' }}>
                  {s.title}
                </h3>
                <p className="font-telugu text-sm mb-2" style={{ color: 'var(--gold-light)' }}>{s.telugu}</p>
                <p className="text-sm" style={{ color: 'var(--soft-cream)', lineHeight: 1.6 }}>
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
