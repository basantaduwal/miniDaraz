import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import { resolveImageUrl } from '../utils/imageUrl';

const CATEGORIES = ['', 'Electronics', 'Clothing', 'Footwear', 'Books', 'Home & Kitchen'];

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');

  useEffect(() => {
    setKeyword(searchParams.get('keyword') || '');
    setCategory(searchParams.get('category') || '');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
  }, [searchParams]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (keyword.trim()) params.keyword = keyword.trim();
      if (category.trim()) params.category = category.trim();
      if (minPrice.trim()) params.minPrice = minPrice.trim();
      if (maxPrice.trim()) params.maxPrice = maxPrice.trim();

      const { data } = await api.get('/products', { params });
      setProducts(data.products || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [keyword, category, minPrice, maxPrice]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleApplyFilters = (e) => {
    e?.preventDefault();
    const params = {};
    if (keyword.trim()) params.keyword = keyword.trim();
    if (category.trim()) params.category = category.trim();
    if (minPrice.trim()) params.minPrice = minPrice.trim();
    if (maxPrice.trim()) params.maxPrice = maxPrice.trim();
    setSearchParams(params);
  };

  const handleCategoryTab = (cat) => {
    setCategory(cat);
    const params = {};
    if (keyword.trim()) params.keyword = keyword.trim();
    if (cat) params.category = cat;
    if (minPrice.trim()) params.minPrice = minPrice.trim();
    if (maxPrice.trim()) params.maxPrice = maxPrice.trim();
    setSearchParams(params);
  };

  const handleClearFilters = () => {
    setKeyword('');
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSearchParams({});
  };

  return (
    <div className="page-container py-10 lg:py-14 animate-fade-in-up">
      <div className="flex flex-col gap-6 pb-8 border-b border-gray-200/80 mb-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="section-title">Catalog</h1>
            <p className="text-sm text-gray-600">
              Filter by department, keyword, or price range.
            </p>
          </div>
          <span className="tabular-price text-sm text-gray-500">
            {products.length} {products.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Interactive department filter tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const label = cat || 'All';
            const isActive = category === cat;
            return (
              <button
                key={label}
                type="button"
                onClick={() => handleCategoryTab(cat)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-gray-950 text-white'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300 hover:text-gray-950'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 surface-card p-6 h-fit space-y-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display font-bold text-base text-gray-950">Refine</h2>
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-xs text-[#e85d04] hover:text-[#c84b04] font-semibold transition-colors"
            >
              Reset
            </button>
          </div>

          <form onSubmit={handleApplyFilters} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 block">Keyword</label>
              <input
                type="text"
                placeholder="Product name..."
                className="input-field py-2 text-sm"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 block">Department</label>
              <select
                className="input-field py-2 text-sm bg-white"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All Departments</option>
                <option value="Electronics">Electronics</option>
                <option value="Clothing">Clothing</option>
                <option value="Footwear">Footwear</option>
                <option value="Books">Books</option>
                <option value="Home & Kitchen">Home & Kitchen</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 block">Price Range (Rs.)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  className="input-field py-2 text-sm tabular-price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
                <span className="text-gray-400 text-xs">–</span>
                <input
                  type="number"
                  placeholder="Max"
                  className="input-field py-2 text-sm tabular-price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="w-full btn-primary text-xs py-2.5">
              Apply Filters
            </button>
          </form>
        </aside>

        {/* Catalog Grid */}
        <div className="min-w-0 flex-1 space-y-6">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <div key={num} className="h-80 skeleton rounded-xl" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="surface-card p-12 text-center space-y-3">
              <h3 className="font-display font-bold text-lg text-gray-950">No matching products</h3>
              <p className="text-sm text-gray-600 max-w-sm mx-auto">
                No items matched your current filter selection. Try clearing your filters or switching departments.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="btn-secondary text-xs px-4 py-2"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((prod) => (
                <div key={prod._id} className="surface-card overflow-hidden card-hover flex flex-col">
                  <Link
                    to={`/products/${prod._id}`}
                    className="aspect-[4/3] w-full bg-[#f3f1ec] relative overflow-hidden flex items-center justify-center group"
                  >
                    {prod.image ? (
                      <img
                        src={resolveImageUrl(prod.image)}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-gray-400">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <span className="text-xs">No image</span>
                      </div>
                    )}
                  </Link>

                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="uppercase tracking-wider font-medium">{prod.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className={prod.stock === 0 ? 'text-red-600 font-medium' : 'text-emerald-700 font-medium'}>
                          {prod.stock === 0 ? 'Out of stock' : 'In stock'}
                        </span>
                      </div>
                      <Link to={`/products/${prod._id}`}>
                        <h3 className="font-display font-semibold text-gray-950 text-base line-clamp-1 hover:text-[#e85d04] transition-colors">
                          {prod.name}
                        </h3>
                      </Link>
                      <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                        {prod.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
                      <span className="tabular-price font-display font-bold text-base text-gray-950">
                        Rs. {Number(prod.price).toLocaleString()}
                      </span>
                      <Link
                        to={`/products/${prod._id}`}
                        className="btn-primary px-3.5 py-1.5 min-h-0 text-xs whitespace-nowrap shrink-0"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;