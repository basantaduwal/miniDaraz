import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useCart from '../hooks/useCart';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartItemCount } = useCart();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#faf9f6]/95 backdrop-blur-md border-b border-gray-200/80">
      <div className="page-container">
        <div className="flex h-16 items-center justify-between gap-8">
          {/* Zone 1: Brand Mark + Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-gray-950 whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-[#e85d04] text-white flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </span>
            <span>Mini Daraz</span>
          </Link>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-gray-600">
            <NavLink
              to="/products"
              end
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  isActive
                    ? 'text-gray-950 border-gray-950'
                    : 'border-transparent hover:text-gray-950 hover:border-gray-300'
                }`
              }
            >
              Shop All
            </NavLink>
            <Link
              to="/products?category=Electronics"
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:text-gray-950 hover:border-gray-300 transition-colors"
            >
              Electronics
            </Link>
            <Link
              to="/products?category=Clothing"
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:text-gray-950 hover:border-gray-300 transition-colors"
            >
              Clothing
            </Link>
            <Link
              to="/products?category=Home+%26+Kitchen"
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:text-gray-950 hover:border-gray-300 transition-colors"
            >
              Home & Kitchen
            </Link>
            {isAuthenticated && !isAdmin && (
              <NavLink
                to="/orders"
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                    isActive
                      ? 'text-gray-950 border-gray-950'
                      : 'border-transparent hover:text-gray-950 hover:border-gray-300'
                  }`
                }
              >
                Orders
              </NavLink>
            )}
          </nav>

          {/* Zone 3: Search toggle, Cart & Account / Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search catalog"
              className="p-2 rounded-lg text-gray-600 hover:text-gray-950 hover:bg-black/5 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            {isAuthenticated && !isAdmin && (
              <Link
                to="/cart"
                aria-label="Shopping cart"
                className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-medium text-gray-700 hover:text-gray-950 hover:bg-black/5 transition-colors whitespace-nowrap shrink-0"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <span className="tabular-price text-xs font-semibold">
                  {cartItemCount}
                </span>
              </Link>
            )}

            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-900 hover:border-gray-300 transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="w-5 h-5 rounded-full bg-gray-900 text-white flex items-center justify-center text-[11px] font-bold uppercase shrink-0">
                    {user?.name?.charAt(0) || 'U'}
                  </span>
                  <span className="hidden sm:inline max-w-[110px] truncate">{user?.name}</span>
                  <svg className={`w-3.5 h-3.5 text-gray-500 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl border border-gray-200 shadow-lg py-1.5 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-[11px] text-gray-500">Signed in as</p>
                      <p className="text-xs font-semibold text-gray-900 truncate">{user?.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:text-gray-950 hover:bg-gray-50 transition-colors"
                    >
                      Profile
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:text-gray-950 hover:bg-gray-50 transition-colors"
                    >
                      My Orders
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="block px-4 py-2 text-sm font-medium text-[#e85d04] hover:bg-orange-50/60 transition-colors"
                      >
                        Admin Panel
                      </Link>
                    )}
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50/60 transition-colors"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="btn-primary px-4 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Expandable Search Bar (on demand only) */}
        {searchOpen && (
          <form onSubmit={handleSearch} className="pb-3 pt-1 animate-fade-in">
            <div className="relative flex items-center gap-2">
              <input
                ref={searchInputRef}
                type="text"
                className="input-field pr-24 text-sm"
                placeholder="Search electronics, apparel, footwear, homewares..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="submit"
                className="absolute right-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-gray-900 text-white hover:bg-[#e85d04] transition-colors"
              >
                Search
              </button>
            </div>
          </form>
        )}
      </div>
    </header>
  );
};

const Footer = () => (
  <footer className="bg-white border-t border-gray-200 mt-auto">
    <div className="page-container py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="space-y-3">
          <Link to="/" className="inline-flex items-center gap-2.5 font-display font-extrabold text-lg text-gray-950">
            <span className="w-7 h-7 rounded-lg bg-[#e85d04] text-white flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </span>
            <span>Mini Daraz</span>
          </Link>
          <p className="text-sm text-gray-600 leading-relaxed max-w-xs">
            Curated everyday essentials across electronics, apparel, footwear, and homewares—delivered directly to your doorstep.
          </p>
        </div>

        <div>
          <h4 className="font-display text-xs font-semibold text-gray-900 mb-3 tracking-wide">
            Departments
          </h4>
          <ul className="space-y-2.5 text-sm text-gray-600">
            <li>
              <Link to="/products" className="hover:text-gray-950 transition-colors">All Products</Link>
            </li>
            <li>
              <Link to="/products?category=Electronics" className="hover:text-gray-950 transition-colors">Electronics</Link>
            </li>
            <li>
              <Link to="/products?category=Clothing" className="hover:text-gray-950 transition-colors">Clothing</Link>
            </li>
            <li>
              <Link to="/products?category=Footwear" className="hover:text-gray-950 transition-colors">Footwear</Link>
            </li>
            <li>
              <Link to="/products?category=Home+%26+Kitchen" className="hover:text-gray-950 transition-colors">Home & Kitchen</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-xs font-semibold text-gray-900 mb-3 tracking-wide">
            Account
          </h4>
          <ul className="space-y-2.5 text-sm text-gray-600">
            <li>
              <Link to="/profile" className="hover:text-gray-950 transition-colors">Profile</Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-gray-950 transition-colors">Order History</Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-gray-950 transition-colors">Shopping Cart</Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-gray-950 transition-colors">Create Account</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-10 pt-6 border-t border-gray-200 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-gray-500">
        <p>© 2026 Mini Daraz. All rights reserved.</p>
        <p>Curated Commerce Platform</p>
      </div>
    </div>
  </footer>
);

const MainLayout = () => (
  <div className="flex flex-col min-h-screen bg-[#faf9f6] text-gray-950">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default MainLayout;