import { useEffect, useState } from 'react';
import { ChevronDown, Award, Leaf, Flame, ArrowRight } from 'lucide-react';

type HeroProps = {
  onExploreClick?: (e: React.MouseEvent) => void;
  onStoryClick?: (e: React.MouseEvent) => void;
};

export default function Hero({ onExploreClick, onStoryClick }: HeroProps) {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const onScroll = () => setOffset(window.scrollY * 0.3);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section id="home" className="relative min-h-screen overflow-hidden flex items-center">
      {/* Background image */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(https://images.pexels.com/photos/9164642/pexels-photo-9164642.jpeg?auto=compress&cs=tinysrgb&w=1920)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transform: `translateY(${offset * 0.5}px) scale(1.1)`,
        }}
      />
      {/* Dark overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(26,15,10,0.85) 0%, rgba(26,15,10,0.7) 50%, rgba(26,15,10,0.9) 100%)',
        }}
      />
      {/* Warm tint */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 70% 50%, rgba(184,134,11,0.15) 0%, transparent 60%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 w-full">
        <div className="max-w-3xl">
          {/* Telugu tagline */}
          <p className="font-telugu text-lg md:text-xl mb-4 animate-fade-up" style={{ color: '#D4A82E' }}>
            ఆంధ్రా పచ్చళ్లు · మన ఇంటి రుచులు
          </p>

          {/* Ornamental divider */}
          <div className="divider-ornate mb-6 max-w-sm animate-fade-up" style={{ animationDelay: '0.1s' }}>
            <span style={{ color: '#D4A82E' }}>✦</span>
          </div>

          {/* Headline */}
          <h1
            className="font-display font-bold mb-6 animate-fade-up"
            style={{
              color: '#FFFCF7',
              fontSize: 'clamp(2.8rem, 7vw, 5.5rem)',
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
              animationDelay: '0.15s',
            }}
          >
            Authentic Andhra
            <br />
            <span className="italic" style={{ color: '#D4A82E' }}>Pickles</span> & Snacks
          </h1>

          {/* Description */}
          <p
            className="mb-10 max-w-xl animate-fade-up"
            style={{
              color: '#F5EBD8',
              fontSize: '1.15rem',
              lineHeight: 1.7,
              animationDelay: '0.25s',
            }}
          >
            Handcrafted with age-old family recipes from the heart of Andhra Pradesh.
            Sun-dried, stone-ground, and made with love — just like Ammamma used to make.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 mb-12 animate-fade-up" style={{ animationDelay: '0.35s' }}>
            <a
              href="#pickles"
              onClick={onExploreClick}
              className="btn-gold px-8 py-4 rounded-sm font-semibold text-base flex items-center justify-center gap-2"
            >
              Explore Products
              <ArrowRight size={18} />
            </a>
            <a
              href="#about"
              onClick={onStoryClick}
              className="btn-outline px-8 py-4 rounded-sm font-semibold text-base flex items-center justify-center gap-2"
              style={{ color: '#D4A82E', borderColor: '#D4A82E' }}
            >
              Our Story
            </a>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap gap-x-8 gap-y-3 animate-fade-up" style={{ animationDelay: '0.45s' }}>
            {[
              { icon: Award, text: '100% Homemade' },
              { icon: Leaf, text: 'No Preservatives' },
              { icon: Flame, text: 'Authentic Spice' },
            ].map((b) => (
              <div key={b.text} className="flex items-center gap-2" style={{ color: '#F5EBD8' }}>
                <b.icon size={16} style={{ color: '#D4A82E' }} />
                <span className="text-sm font-medium">{b.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center" style={{ color: '#D4A82E' }}>
        <span className="text-xs tracking-[0.2em] uppercase mb-2">Scroll</span>
        <ChevronDown size={18} className="animate-bounce" />
      </div>
    </section>
  );
}
