import { ArrowRight, Star } from 'lucide-react';
import type { Product } from '../../types';
import ProductCard from '../common/ProductCard';

type Props = {
  products: Product[];
  onAdd: (p: Product) => void;
  onBuyNow: (p: Product) => void;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
};

export default function Bestsellers({ products, onAdd, onBuyNow, wishlist, onToggleWishlist }: Props) {
  const bestsellers = products.filter((p) => p.is_bestseller).slice(0, 4);

  if (bestsellers.length === 0) return null;

  return (
    <section className="py-20 md:py-24" style={{ background: 'var(--soft-cream)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Star size={18} fill="var(--gold)" style={{ color: 'var(--gold)' }} />
              <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--gold)' }}>
                Most Loved
              </span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold" style={{ color: 'var(--dark)' }}>
              Bestsellers
            </h2>
            <p className="font-telugu text-sm mt-1" style={{ color: 'var(--maroon)' }}>
              అందరికీ ఇష్టమైనవి
            </p>
          </div>
          <a
            href="#pickles"
            className="flex items-center gap-2 text-sm font-semibold transition-colors hover:gap-3"
            style={{ color: 'var(--dark)' }}
          >
            View all products
            <ArrowRight size={16} />
          </a>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestsellers.map((product) => (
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
      </div>
    </section>
  );
}
