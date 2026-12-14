import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import { resolveImageUrl } from '../utils/imageUrl';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cartLoading } = useCart();
  const { isAuthenticated, isAdmin } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load product details');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setSuccessMsg('');
    const res = await addToCart(product._id, quantity);
    if (res.success) {
      setSuccessMsg(`Added ${quantity} item(s) to your cart.`);
      setTimeout(() => setSuccessMsg(''), 4000);
    } else {
      setError(res.message);
    }
  };

  if (loading) {
    return (
      <div className="page-container py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="aspect-[4/3] skeleton rounded-xl" />
          <div className="space-y-5">
            <div className="h-5 w-1/4 skeleton" />
            <div className="h-10 w-3/4 skeleton" />
            <div className="h-7 w-1/3 skeleton" />
            <div className="h-28 w-full skeleton" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="page-container py-20 text-center space-y-4">
        <h2 className="font-display font-bold text-2xl text-gray-950">Product unavailable</h2>
        <p className="text-sm text-gray-600">{error || 'This product could not be found.'}</p>
        <button onClick={() => navigate('/products')} className="btn-secondary text-sm">
          Back to Catalog
        </button>
      </div>
    );
  }

  const isOutOfStock = product.stock === 0;
  const maxQtySelect = Math.min(product.stock, 10);
  const qtyOptions = Array.from({ length: maxQtySelect }, (_, i) => i + 1);

  return (
    <div className="page-container py-10 lg:py-16 animate-fade-in-up">
      <div className="mb-6 text-xs text-gray-500 flex items-center gap-2">
        <Link to="/products" className="hover:text-gray-950 transition-colors">Catalog</Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:text-gray-950 transition-colors"
        >
          {product.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-gray-900 font-medium truncate max-w-[200px]">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Product Gallery */}
        <div className="lg:col-span-7">
          <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#f3f1ec] border border-gray-200/80 flex items-center justify-center">
            {product.image ? (
              <img
                src={resolveImageUrl(product.image)}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <span className="text-sm">Product image unavailable</span>
              </div>
            )}
          </div>
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 surface-card p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="uppercase tracking-wider font-semibold text-[#e85d04]">
                {product.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className={isOutOfStock ? 'text-red-600 font-semibold' : 'text-emerald-700 font-semibold'}>
                {isOutOfStock ? 'Out of stock' : `${product.stock} in stock`}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-gray-950 [text-wrap:balance]">
              {product.name}
            </h1>
          </div>

          <p className="tabular-price font-display font-extrabold text-2xl text-gray-950">
            Rs. {Number(product.price).toLocaleString()}
          </p>

          <div className="border-t border-gray-100 pt-5 space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Description
            </h2>
            <p className="text-sm text-gray-700 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="border-t border-gray-100 pt-5 space-y-4">
            {!isOutOfStock && !isAdmin && (
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="qty-select" className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Quantity
                </label>
                <select
                  id="qty-select"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="input-field w-24 py-2 text-sm tabular-price"
                >
                  {qtyOptions.map((qty) => (
                    <option key={qty} value={qty}>
                      {qty}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold text-center">
                {successMsg}
              </div>
            )}

            {!isAdmin ? (
              <button
                type="button"
                disabled={isOutOfStock || cartLoading}
                onClick={handleAddToCart}
                className="btn-primary w-full h-12 text-sm disabled:opacity-50"
              >
                {isOutOfStock ? 'Out of Stock' : cartLoading ? 'Adding to Cart...' : 'Add to Cart'}
              </button>
            ) : (
              <div className="p-3.5 bg-orange-50 border border-orange-200 text-orange-900 rounded-lg text-xs font-medium">
                Signed in as Admin. Manage this listing from the Admin Inventory panel.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
