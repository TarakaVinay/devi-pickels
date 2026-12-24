import type { Product } from '../../types';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  wishlist: string[];
  products: Product[];
  onAdd: (p: Product) => void;
  onToggleWishlist: (id: string) => void;
};

export default function WishlistDrawer({
  isOpen,
  onClose,
  wishlist,
  products,
  onAdd,
  onToggleWishlist,
}: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-md h-full overflow-y-auto bg-white shadow-2xl">
        <div
          className="sticky top-0 z-10 flex items-center justify-between px-5 py-4"
          style={{ background: 'var(--dark)', borderBottom: '1px solid var(--border-gold)' }}
        >
          <h3
            className="font-display text-xl font-bold flex items-center gap-2"
            style={{ color: 'var(--gold-light)' }}
          >
            Your Wishlist
          </h3>
          <button onClick={onClose} style={{ color: 'var(--gold-light)' }}>
            <span className="text-xl">×</span>
          </button>
        </div>

        {wishlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center px-6">
            <p className="mt-4 text-base" style={{ color: '#5C4033' }}>
              Your wishlist is empty. Save your favorite products here!
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {wishlist.map((id) => {
              const product = products.find((p) => p.id === id);
              if (!product) return null;
              return (
                <div
                  key={id}
                  className="flex gap-3 p-3 rounded-lg border items-center"
                  style={{ background: 'var(--warm-white)', borderColor: 'var(--border-gold)' }}
                >
                  <img
                    src={
                      product.image_url ||
                      'https://images.pexels.com/photos/9164642/pexels-photo-9164642.jpeg?auto=compress&cs=tinysrgb&w=200'
                    }
                    alt={product.name}
                    className="w-16 h-16 rounded object-cover flex-shrink-0"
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
                    <p className="text-xs mt-1" style={{ color: '#8B6914' }}>
                      {product.unit} · ₹{product.price}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => {
                        onAdd(product);
                        onToggleWishlist(id);
                      }}
                      className="px-3 py-1 rounded text-xs font-semibold bg-[var(--maroon)] text-white transition-opacity hover:opacity-90"
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={() => onToggleWishlist(id)}
                      className="px-3 py-1 rounded text-xs font-semibold text-[var(--dark)] transition-colors hover:bg-gray-200"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
