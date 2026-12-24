import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    name: 'Lakshmi Prasad',
    location: 'Hyderabad',
    text: 'The Mango Avakaya tastes exactly like my grandmother used to make. The mustard and chilli balance is perfect. I have ordered four times already!',
    rating: 5,
  },
  {
    name: 'Rajesh Kumar',
    location: 'Bengaluru',
    text: 'The Chicken Pickle is absolutely fire. Spicy, flavorful, and you can taste the gingelly oil. Best non-veg pickle I have had outside Andhra.',
    rating: 5,
  },
  {
    name: 'Sunita Reddy',
    location: 'Visakhapatnam',
    text: 'Gongura pickle is my favorite and Devi Pickles nails it. The tanginess and spice level are spot on. Fresh and homemade taste.',
    rating: 5,
  },
  {
    name: 'Venkat Rao',
    location: 'Chennai',
    text: 'Ordered the Murukulu and Spicy Mixture for Diwali. Crunchy, fresh, and the packaging was excellent. My whole family loved it.',
    rating: 5,
  },
  {
    name: 'Priya Sharma',
    location: 'Pune',
    text: 'I was skeptical about ordering pickles online, but the Mutton Pickle exceeded all expectations. Tender meat, bold spices, and authentic Andhra flavor.',
    rating: 5,
  },
  {
    name: 'Krishna Murthy',
    location: 'Vijayawada',
    text: 'The Prawn Pickle is a coastal Andhra delicacy done right. Tastes just like home. Quick delivery and great customer service.',
    rating: 5,
  },
];

export default function Testimonials() {
  return (
    <section className="py-20 md:py-28 texture-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="font-telugu text-base mb-2" style={{ color: 'var(--maroon)' }}>మా కస్టమర్ల మాటలు</p>
          <div className="divider-ornate max-w-md mx-auto mb-4">
            <span style={{ color: 'var(--gold)' }}>✦</span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-3" style={{ color: 'var(--dark)' }}>
            What Our Customers Say
          </h2>
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={20} fill="var(--gold)" style={{ color: 'var(--gold)' }} />
              ))}
            </div>
            <span className="text-sm font-medium" style={{ color: '#5C4033' }}>
              4.9 / 5 from 500+ happy customers
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="p-6 rounded-lg bg-white border transition-all duration-300 hover:shadow-lg"
              style={{ borderColor: 'var(--border-gold)' }}
            >
              <Quote size={28} style={{ color: 'var(--gold)', opacity: 0.3 }} />
              <div className="flex gap-1 mt-3 mb-3">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} size={14} fill="var(--gold)" style={{ color: 'var(--gold)' }} />
                ))}
              </div>
              <p className="text-sm mb-5" style={{ color: '#5C4033', lineHeight: 1.7 }}>
                "{t.text}"
              </p>
              <div className="flex items-center gap-3 pt-3 border-t" style={{ borderColor: 'var(--border-gold)' }}>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-sm"
                  style={{ background: 'var(--dark)', color: 'var(--gold-light)' }}
                >
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="font-display font-bold text-sm" style={{ color: 'var(--dark)' }}>{t.name}</p>
                  <p className="text-xs" style={{ color: '#8B6914' }}>{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
