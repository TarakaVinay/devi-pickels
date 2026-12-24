import { Plus, Flame, Heart } from 'lucide-react';
import type { Product } from '../../types';

type Props = {
  product: Product;
  onAdd: (p: Product) => void;
  onBuyNow: (p: Product) => void;
  isFavorite: boolean;
  onToggleWishlist: (id: string) => void;
};

const spiceColors: Record<string, string> = {
  mild: '#6B7A3A',
  medium: '#D4A82E',
  hot: '#8B1A1A',
};

export default function ProductCard({ product, onAdd, onBuyNow, isFavorite, onToggleWishlist }: Props) {
  return (
    <div className="product-card bg-white rounded-lg overflow-hidden border" style={{ borderColor: 'var(--border-gold)' }}>
      {/* Image */}
      <div className="relative h-56 overflow-hidden bg-gray-100">
        <img
          src={product.image_url || 'https://images.pexels.com/photos/9164642/pexels-photo-9164642.jpeg?auto=compress&cs=tinysrgb&w=600'}
          alt={product.name}
          className="product-image w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = 'https://images.pexels.com/photos/9164642/pexels-photo-9164642.jpeg?auto=compress&cs=tinysrgb&w=600';
          }}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.is_new && (
            <span className="badge-pulse px-2.5 py-1 text-xs font-bold rounded text-white" style={{ background: 'var(--maroon)' }}>
              NEW
            </span>
          )}
          {product.is_bestseller && (
            <span className="px-2.5 py-1 text-xs font-bold rounded" style={{ background: '#D4A82E', color: 'var(--dark)' }}>
              ★ BESTSELLER
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button 
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleWishlist(product.id); }}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm transition-transform hover:scale-110 border"
          style={{ borderColor: 'var(--border-gold)', color: isFavorite ? 'var(--maroon)' : 'var(--dark)' }}
          aria-label="Add to wishlist"
        >
          <Heart size={15} fill={isFavorite ? 'var(--maroon)' : 'none'} />
        </button>

        {/* Spice level */}
        <div className="absolute bottom-3 right-3 flex items-center gap-0.5 px-2 py-1 rounded-full" style={{ background: 'rgba(255,252,247,0.9)' }}>
          {[...Array(3)].map((_, i) => (
            <Flame
              key={i}
              size={11}
              fill={i < (product.spice_level === 'hot' ? 3 : product.spice_level === 'medium' ? 2 : 1) ? spiceColors[product.spice_level] : 'none'}
              style={{ color: spiceColors[product.spice_level] }}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-display text-lg font-bold leading-tight" style={{ color: 'var(--dark)' }}>
            {product.name}
          </h3>
        </div>
        {product.telugu_name && (
          <p className="font-telugu text-sm mb-2" style={{ color: 'var(--maroon-light)' }}>
            {product.telugu_name}
          </p>
        )}
        <p className="text-sm mb-3 line-clamp-2" style={{ color: '#5C4033', lineHeight: 1.6 }}>
          {product.description}
        </p>

        {/* Tags */}
        {product.tags && product.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {product.tags.slice(0, 3).map((t) => (
              <span key={t} className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(184,134,11,0.1)', color: '#8B6914' }}>
                {t}
              </span>
            ))}
          </div>
        )}

        {/* Price + Add */}
        <div className="flex flex-col gap-3 mt-2">
          <div>
            <span className="font-display text-2xl font-bold" style={{ color: 'var(--maroon)' }}>
              ₹{product.price}
            </span>
            <span className="text-sm ml-1" style={{ color: '#8B6914' }}>
              / {product.unit}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onAdd(product)}
              className="flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded text-sm font-semibold border-2 transition-colors hover:bg-gray-50"
              style={{ borderColor: 'var(--maroon)', color: 'var(--maroon)' }}
            >
              <Plus size={16} />
              Cart
            </button>
            <button
              onClick={() => onBuyNow(product)}
              className="btn-primary flex-1 flex items-center justify-center px-2 py-2 rounded text-sm font-semibold border-2 border-transparent"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
