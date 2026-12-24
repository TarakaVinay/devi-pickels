import { Award, Leaf, Heart, Sun, Hand } from 'lucide-react';

export default function About() {
  const features = [
    { icon: Sun, title: 'Sun-Dried', desc: 'Mangoes and ingredients naturally sun-dried for authentic flavor.' },
    { icon: Hand, title: 'Handcrafted', desc: 'Made in small batches by hand, just like home.' },
    { icon: Leaf, title: 'No Preservatives', desc: 'Zero artificial preservatives. Only natural ingredients.' },
    { icon: Heart, title: 'Family Recipes', desc: 'Recipes passed down through generations of Andhra kitchens.' },
  ];

  return (
    <section
      id="about"
      className="pt-32 pb-20 md:pt-40 md:pb-28 min-h-[calc(100vh-72px)] flex items-center"
      style={{ background: 'var(--dark)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left - Image */}
          <div className="relative h-[500px] md:h-[600px] w-full">
            <img
              src="https://images.pexels.com/photos/5410409/pexels-photo-5410409.jpeg?auto=compress&cs=tinysrgb&w=800"
              alt="Andhra pickles"
              className="absolute top-0 right-0 w-[85%] h-[75%] object-cover rounded-lg shadow-2xl z-10 transition-transform duration-700 hover:scale-[1.02]"
              style={{ border: '1px solid var(--border-gold)' }}
            />
            <img
              src="https://images.pexels.com/photos/9164642/pexels-photo-9164642.jpeg?auto=compress&cs=tinysrgb&w=800"
              alt="Spices"
              className="absolute bottom-4 left-0 w-[65%] h-[55%] object-cover rounded-lg shadow-xl z-20 transition-transform duration-700 hover:-translate-y-2"
              style={{ border: '4px solid var(--dark)' }}
            />
            {/* Floating stat card */}
            <div
              className="absolute -bottom-6 md:bottom-12 -right-4 md:-right-6 bg-white rounded-lg p-5 shadow-2xl z-30"
              style={{ border: '1px solid var(--border-gold)' }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ background: 'var(--dark)' }}
                >
                  <Award size={24} style={{ color: 'var(--gold-light)' }} />
                </div>
                <div>
                  <div className="font-display text-2xl font-bold" style={{ color: 'var(--dark)' }}>
                    10+ Years
                  </div>
                  <div className="text-sm" style={{ color: '#5C4033' }}>
                    of tradition
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right - Story */}
          <div>
            <p className="font-telugu text-base mb-2" style={{ color: 'var(--gold-light)' }}>
              మా కథ
            </p>
            <div className="divider-ornate max-w-xs mb-6" style={{ justifyContent: 'flex-start' }}>
              <span style={{ color: 'var(--gold-light)' }}>✦</span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-6" style={{ color: 'var(--warm-white)' }}>
              A Story Rooted in{' '}
              <span className="italic" style={{ color: 'var(--gold-light)' }}>
                Tradition
              </span>
            </h2>
            <div className="space-y-4 text-base" style={{ color: 'var(--soft-cream)', lineHeight: 1.8 }}>
              <p>
                Devi Pickles was born in a small Andhra village kitchen, where our grandmother (Ammamma) would
                carefully prepare pickles every summer. The aroma of sun-dried mangoes, roasting mustard, and
                fiery red chillies would fill the entire home.
              </p>
              <p>
                Today, we carry forward those same recipes — measured by hand, cooked with patience, and
                preserved with love. Every jar of Devi Pickles is a tribute to that timeless tradition.
              </p>
              <p>
                From the iconic <em style={{ color: 'var(--gold-light)' }}>Avakaya</em> to fiery{' '}
                <em style={{ color: 'var(--gold-light)' }}>Gongura</em>, from tender{' '}
                <em style={{ color: 'var(--gold-light)' }}>Chicken Pickle</em> to crispy{' '}
                <em style={{ color: 'var(--gold-light)' }}>Murukulu</em> — we bring the authentic taste of
                Andhra to your doorstep.
              </p>
            </div>

            {/* Features grid */}
            <div className="grid grid-cols-2 gap-4 mt-8">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="p-4 rounded-lg transition-all duration-300 hover:scale-105"
                  style={{
                    background: 'rgba(184,134,11,0.08)',
                    border: '1px solid var(--border-gold)',
                  }}
                >
                  <f.icon size={22} style={{ color: 'var(--gold-light)' }} />
                  <h3
                    className="font-display text-sm font-bold mt-2 mb-1"
                    style={{ color: 'var(--warm-white)' }}
                  >
                    {f.title}
                  </h3>
                  <p className="text-xs" style={{ color: 'var(--soft-cream)', lineHeight: 1.5 }}>
                    {f.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
