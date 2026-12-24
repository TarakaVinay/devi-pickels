import { useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, Clock, Send, Loader2 } from 'lucide-react';
import { submitContactForm } from '../services/api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitContactForm(form);
      setSent(true);
      setForm({ name: '', phone: '', message: '' });
      setTimeout(() => setSent(false), 4000);
    } catch (err) {
      console.error(err);
      alert('Failed to send message. Please try again or contact us via WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="pt-32 pb-20 md:pt-40 md:pb-28 min-h-[calc(100vh-72px)] texture-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="font-telugu text-base mb-2" style={{ color: 'var(--maroon)' }}>మమ్మని సంప్రదించండి</p>
          <div className="divider-ornate max-w-md mx-auto mb-4">
            <span style={{ color: 'var(--gold)' }}>✦</span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-3" style={{ color: 'var(--dark)' }}>
            Get in Touch
          </h2>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: '#5C4033' }}>
            Have a question or want to place a bulk order? We'd love to hear from you.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact info */}
          <div className="space-y-4">
            {[
              { icon: Phone, title: 'Call Us', value: '+91 97050 51132', sub: 'Mon - Sat, 9am to 7pm' },
              { icon: MessageCircle, title: 'WhatsApp', value: '+91 97050 51132', sub: 'Quick replies, easy ordering' },
              { icon: Mail, title: 'Email', value: 'devipickles@gmail.com', sub: 'For bulk & corporate orders' },
              { icon: MapPin, title: 'Visit Us', value: 'Guntur, Andhra Pradesh', sub: 'India — 522001' },
            ].map((c) => (
              <div
                key={c.title}
                className="group flex items-start gap-4 p-5 rounded-lg bg-white border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                style={{ borderColor: 'var(--border-gold)' }}
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
                  style={{ background: 'var(--dark)' }}
                >
                  <c.icon size={20} style={{ color: 'var(--gold-light)' }} />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold" style={{ color: 'var(--dark)' }}>{c.title}</h3>
                  <p className="text-sm font-medium" style={{ color: 'var(--maroon)' }}>{c.value}</p>
                  <p className="text-xs" style={{ color: '#8B6914' }}>{c.sub}</p>
                </div>
              </div>
            ))}

            {/* Hours */}
            <div className="flex items-center gap-4 p-5 rounded-lg" style={{ background: 'var(--dark)' }}>
              <Clock size={22} style={{ color: 'var(--gold-light)' }} />
              <div>
                <h3 className="font-display text-base font-bold" style={{ color: 'var(--gold-light)' }}>Business Hours</h3>
                <p className="text-xs" style={{ color: 'var(--soft-cream)' }}>Monday – Saturday: 9:00 AM – 7:00 PM</p>
                <p className="text-xs" style={{ color: 'var(--soft-cream)' }}>Sunday: 10:00 AM – 2:00 PM</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="p-8 rounded-lg bg-white border" style={{ borderColor: 'var(--border-gold)' }}>
            <h3 className="font-display text-2xl font-bold mb-6" style={{ color: 'var(--dark)' }}>
              Send us a message
            </h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--dark)' }}>Your Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 rounded border-2 outline-none transition-colors"
                  style={{ borderColor: 'var(--border-gold)', background: 'var(--warm-white)' }}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--gold)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--border-gold)')}
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--dark)' }}>Phone Number</label>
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
                <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--dark)' }}>Message</label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-4 py-3 rounded border-2 outline-none transition-colors resize-none"
                  style={{ borderColor: 'var(--border-gold)', background: 'var(--warm-white)' }}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--gold)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--border-gold)')}
                  placeholder="Tell us what you'd like to order..."
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 rounded font-bold text-base flex items-center justify-center gap-2"
              >
                {loading ? (
                  <><Loader2 size={18} className="animate-spin" /> Sending...</>
                ) : sent ? (
                  '✓ Message Sent!'
                ) : (
                  <><Send size={18} /> Send Message</>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
