import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import api from '../services/api';
import { resolveImageUrl } from '../utils/imageUrl';

const CATEGORY_OPTIONS = ['Electronics', 'Clothing', 'Footwear', 'Books', 'Home & Kitchen'];

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [stock, setStock] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const categoryDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target)) {
        setCategoryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products');
      setProducts(data.products || []);
    } catch {
      setError('Failed to fetch product listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openCreateModal = () => {
    setEditProduct(null);
    setName('');
    setDescription('');
    setPrice('');
    setCategory('Electronics');
    setStock('');
    setImageFile(null);
    setError('');
    setShowModal(true);
  };

  const openEditModal = (prod) => {
    setEditProduct(prod);
    setName(prod.name);
    setDescription(prod.description);
    setPrice(prod.price);
    setCategory(prod.category);
    setStock(prod.stock);
    setImageFile(null);
    setError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product? This will also remove the image file from disk.')) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await api.delete(`/products/${id}`);
      setSuccess('Product deleted successfully');
      fetchProducts();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim()) {
      setError('Product name is required');
      return;
    }
    if (!description.trim()) {
      setError('Product description is required');
      return;
    }
    if (price === '' || price === null) {
      setError('Price is required');
      return;
    }
    if (stock === '' || stock === null) {
      setError('Stock quantity is required');
      return;
    }
    if (Number(price) < 0) {
      setError('Price cannot be negative');
      return;
    }
    if (Number(stock) < 0) {
      setError('Stock quantity cannot be negative');
      return;
    }
    if (!editProduct && !imageFile) {
      setError('Product image is required for new items');
      return;
    }

    setSubmitLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('description', description.trim());
      formData.append('price', price);
      formData.append('category', category);
      formData.append('stock', stock || 0);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      if (editProduct) {
        await api.put(`/products/${editProduct._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setSuccess('Product updated successfully');
      } else {
        await api.post('/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setSuccess('Product created successfully');
      }

      setShowModal(false);
      fetchProducts();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-200 pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-950">Products Inventory</h1>
          <p className="text-sm text-gray-600 mt-0.5">Manage catalog entries and stock levels</p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-primary text-xs py-2.5 px-4">
          + Create Product
        </button>
      </div>

      {success && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold text-center">
          {success}
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold text-center">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 skeleton rounded-lg" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="surface-card p-12 text-center space-y-3">
          <h2 className="font-display font-bold text-lg text-gray-950">No products found</h2>
          <p className="text-sm text-gray-600">Get started by creating your first product listing.</p>
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-[720px] w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-[#faf9f6] text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#f3f1ec] border border-gray-200/70 flex items-center justify-center shrink-0 overflow-hidden">
                        {prod.image ? (
                          <img src={resolveImageUrl(prod.image)} alt={prod.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[10px] text-gray-400">Img</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-gray-950 font-semibold block truncate max-w-[200px]">{prod.name}</span>
                        <span className="text-xs text-gray-500 block truncate max-w-[200px]">{prod.description}</span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-700">{prod.category}</td>
                    <td className="p-4 tabular-price font-semibold text-gray-950">
                      Rs. {Number(prod.price).toLocaleString()}
                    </td>
                    <td className={`p-4 tabular-price font-medium ${prod.stock === 0 ? 'text-red-600' : 'text-gray-700'}`}>
                      {prod.stock} units
                    </td>
                    <td className="p-4 text-right space-x-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(prod)}
                        className="text-gray-900 hover:text-[#e85d04] text-xs font-semibold transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(prod._id)}
                        className="text-red-600 hover:text-red-700 text-xs font-semibold transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && createPortal(
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center overflow-y-auto p-4 backdrop-blur-xs animate-fade-in">
          <div className="max-h-[90dvh] w-full max-w-lg space-y-5 overflow-y-auto rounded-xl border border-gray-200 bg-white p-6 sm:p-8 shadow-xl">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4">
              <h3 className="font-display font-bold text-xl text-gray-950">
                {editProduct ? 'Edit Product' : 'Create Product'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 block">Product Name</label>
                <input
                  type="text"
                  placeholder="e.g. Mechanical Keyboard"
                  className="input-field py-2 text-sm"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 block">Description</label>
                <textarea
                  rows="3"
                  placeholder="Describe your product specs..."
                  className="input-field py-2.5 text-sm"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 block">Price (Rs.)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="2500"
                    className="input-field py-2 text-sm tabular-price"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 block">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="50"
                    className="input-field py-2 text-sm tabular-price"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1 relative" ref={categoryDropdownRef}>
                <label className="text-xs font-semibold text-gray-700 block">Category</label>
                <button
                  type="button"
                  onClick={() => setCategoryDropdownOpen((open) => !open)}
                  className="input-field py-2 text-sm w-full flex items-center justify-between text-left"
                >
                  <span>{category}</span>
                  <svg
                    className={`w-4 h-4 text-gray-500 transition-transform ${categoryDropdownOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {categoryDropdownOpen && (
                  <ul className="absolute z-10 mt-1 w-full max-h-56 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                    {CATEGORY_OPTIONS.map((opt) => (
                      <li key={opt}>
                        <button
                          type="button"
                          onClick={() => {
                            setCategory(opt);
                            setCategoryDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                            opt === category
                              ? 'bg-orange-50 text-[#e85d04] font-semibold'
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {opt}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 block">Product Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files[0])}
                  className="w-full text-xs text-gray-600 file:mr-4 file:rounded-lg file:border file:border-gray-200 file:bg-[#faf9f6] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-gray-800 file:cursor-pointer hover:file:bg-gray-100"
                />
                {editProduct && (
                  <span className="text-xs text-gray-500 block mt-1">Leave blank to keep the current image file.</span>
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 btn-secondary text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="flex-1 btn-primary text-sm disabled:opacity-50"
                >
                  {submitLoading ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default AdminProducts;