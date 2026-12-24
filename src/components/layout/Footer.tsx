import { Instagram, Facebook, MessageCircle, Phone, MapPin } from 'lucide-react';
import Logo from '../common/Logo';

export default function Footer() {
  return (
    <footer style={{ background: '#0D0705', borderTop: '1px solid var(--border-gold)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Logo size="sm" />
            <p className="mt-5 max-w-sm text-sm" style={{ color: 'var(--soft-cream)', lineHeight: 1.7 }}>
              Authentic Andhra pickles and snacks, handcrafted with traditional family recipes.
              Bringing the taste of home to your doorstep since 2015.
            </p>
            <div className="flex gap-3 mt-6">
              {[Instagram, Facebook, MessageCircle].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
                  style={{ background: 'rgba(184,134,11,0.1)', border: '1px solid var(--border-gold)' }}
                >
                  <Icon size={18} style={{ color: 'var(--gold-light)' }} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-display text-base font-bold mb-4" style={{ color: 'var(--gold-light)' }}>Quick Links</h3>
            <ul className="space-y-2.5">
              {[
                { label: 'Home', href: '#home' },
                { label: 'Veg Pickles', href: '#pickles' },
                { label: 'Non-Veg Pickles', href: '#pickles' },
                { label: 'Snacks', href: '#snacks' },
                { label: 'About Us', href: '#about' },
                { label: 'Contact', href: '#contact' },
              ].map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="text-sm transition-colors hover:text-[var(--gold-light)]" style={{ color: 'var(--soft-cream)' }}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-base font-bold mb-4" style={{ color: 'var(--gold-light)' }}>Reach Us</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm" style={{ color: 'var(--soft-cream)' }}>
                <Phone size={15} style={{ color: 'var(--gold-light)' }} />
                +91 97050 51132
              </li>
              <li className="flex items-center gap-2 text-sm" style={{ color: 'var(--soft-cream)' }}>
                <MessageCircle size={15} style={{ color: 'var(--gold-light)' }} />
                devipickles@gmail.com
              </li>
              <li className="flex items-start gap-2 text-sm" style={{ color: 'var(--soft-cream)' }}>
                <MapPin size={15} style={{ color: 'var(--gold-light)' }} className="mt-0.5 flex-shrink-0" />
                Guntur, Andhra Pradesh, India — 522001
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 flex flex-col md:flex-row justify-between items-center gap-3" style={{ borderTop: '1px solid rgba(184,134,11,0.15)' }}>
          <div className="flex items-center gap-3 text-sm" style={{ color: 'var(--soft-cream)' }}>
            <p>
              © 2025 Devi Pickles. Made with <span style={{ color: 'var(--maroon-light)' }}>♥</span> in Andhra Pradesh.
            </p>
            <span className="opacity-30">|</span>
            <a
              href="#admin"
              className="text-xs transition-colors hover:text-[var(--gold-light)] opacity-60 hover:opacity-100"
            >
              Admin Portal
            </a>
          </div>
          <p className="font-telugu text-sm" style={{ color: 'var(--gold-light)' }}>మన ఇంటి రుచులు</p>
        </div>
      </div>
    </footer>
  );
}
