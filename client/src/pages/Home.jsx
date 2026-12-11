import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import useAuth from '../hooks/useAuth';

import heroCollectionImg from '../assets/images/hero_curated_collection_1796973683770.jpg';
import electronicsImg from '../assets/images/dept_electronics_studio_1796973684136.jpg';
import clothingImg from '../assets/images/dept_clothing_studio_1796973684599.jpg';
import footwearImg from '../assets/images/dept_footwear_studio_1796973683716.jpg';
import homeKitchenImg from '../assets/images/dept_home_kitchen_1796973685321.jpg';

const DEPARTMENTS = [
  {
    name: 'Electronics',
    subtitle: 'Audio gear, keyboards & desk essentials',
    image: electronicsImg,
    to: '/products?category=Electronics',
  },
  {
    name: 'Clothing',
    subtitle: 'Heavyweight cotton & everyday layers',
    image: clothingImg,
    to: '/products?category=Clothing',
  },
  {
    name: 'Footwear',
    subtitle: 'Minimalist court sneakers & leather',
    image: footwearImg,
    to: '/products?category=Footwear',
  },
  {
    name: 'Home & Kitchen',
    subtitle: 'Stoneware vessels & dining accents',
    image: homeKitchenImg,
    to: '/products?category=Home+%26+Kitchen',
  },
];

const Home = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadFeatured = async () => {
      try {
        const { data } = await api.get('/products');
        if (active && Array.isArray(data?.products)) {
          setFeaturedProducts(data.products.slice(0, 6));
        }
      } catch {
        // Leave empty array gracefully when offline
      } finally {
        if (active) setLoading(false);
      }
    };
    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="animate-fade-in-up">
      {/* Section 1: Storefront Hero */}
      <section className="border-b border-gray-200/80 bg-[#faf9f6]">
        <div className="page-container py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#e85d04]">
                Curated Everyday Storefront
              </p>
              <h1 className="font-display font-extrabold text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] tracking-tight text-gray-950 [text-wrap:balance]">
                Thoughtful essentials for work, home, and daily carry.
              </h1>
              <p className="text-base text-gray-600 leading-relaxed max-w-md">
                Explore durable hardware, natural fabrics, and clean homewares—carefully stocked with transparent pricing and direct doorstep delivery.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link to="/products" className="btn-primary px-6 py-3 text-sm">
                  Shop Collection
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
                {!isAuthenticated ? (
                  <Link to="/register" className="btn-secondary px-5 py-3 text-sm">
                    Create Account
                  </Link>
                ) : (
                  <Link
                    to="/products?category=Electronics"
                    className="text-sm font-semibold text-gray-700 hover:text-gray-950 underline underline-offset-4 transition-colors"
                  >
                    Browse Electronics
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative h-72 sm:h-96 lg:h-full lg:min-h-[420px] rounded-xl overflow-hidden bg-[#f3f1ec] border border-gray-200/80">
                <img
                  src={heroCollectionImg}
                  alt="Curated collection of wireless headphones, ceramic coffee carafe, knitwear, and wristwatch"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Curated Departments */}
      <section className="py-16 lg:py-20">
        <div className="page-container space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="section-title">Shop by Department</h2>
              <p className="text-sm text-gray-600">
                Four core categories tailored for everyday utility.
              </p>
            </div>
            <Link
              to="/products"
              className="text-sm font-semibold text-gray-900 hover:text-[#e85d04] transition-colors whitespace-nowrap shrink-0"
            >
              View full catalog →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {DEPARTMENTS.map((dept) => (
              <Link
                key={dept.name}
                to={dept.to}
                className="group surface-card overflow-hidden card-hover flex flex-col"
              >
                <div className="aspect-[4/3] w-full bg-[#f3f1ec] overflow-hidden">
                  <img
                    src={dept.image}
                    alt={dept.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 space-y-1">
                  <h3 className="font-display font-bold text-base text-gray-950 group-hover:text-[#e85d04] transition-colors">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {dept.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Featured Arrivals */}
      <section className="py-16 lg:py-20 border-t border-gray-200/80 bg-white">
        <div className="page-container space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="section-title">Featured Arrivals</h2>
              <p className="text-sm text-gray-600">
                Latest additions available in the catalog right now.
              </p>
            </div>
            <Link
              to="/products"
              className="btn-secondary text-xs py-2 px-4 whitespace-nowrap shrink-0"
            >
              Browse All Products
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 skeleton rounded-xl" />
              ))}
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-[#faf9f6] p-10 text-center space-y-4">
              <h3 className="font-display font-bold text-lg text-gray-950">
                Catalog inventory is awaiting new listings
              </h3>
              <p className="text-sm text-gray-600 max-w-md mx-auto">
                Browse the department filters or sign in as an administrator to publish new products to the storefront.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <Link to="/products" className="btn-primary text-xs px-5 py-2.5">
                  Open Catalog
                </Link>
                {isAdmin && (
                  <Link to="/admin/products" className="btn-secondary text-xs px-5 py-2.5">
                    Manage Inventory
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((prod) => (
                <Link
                  key={prod._id}
                  to={`/products/${prod._id}`}
                  className="group surface-card overflow-hidden card-hover flex flex-col"
                >
                  <div className="aspect-[4/3] w-full bg-[#f3f1ec] overflow-hidden flex items-center justify-center">
                    {prod.image ? (
                      <img
                        src={prod.image}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <span className="text-xs font-medium text-gray-400">No image</span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="uppercase tracking-wider font-medium">{prod.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className={prod.stock === 0 ? 'text-red-600 font-medium' : 'text-emerald-700 font-medium'}>
                          {prod.stock === 0 ? 'Out of stock' : 'In stock'}
                        </span>
                      </div>
                      <h3 className="font-display font-semibold text-base text-gray-950 line-clamp-1 group-hover:text-[#e85d04] transition-colors">
                        {prod.name}
                      </h3>
                      <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                        {prod.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <span className="tabular-price font-display font-bold text-base text-gray-950">
                        Rs. {Number(prod.price).toLocaleString()}
                      </span>
                      <span className="text-xs font-semibold text-gray-700 group-hover:text-[#e85d04] transition-colors">
                        View details →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 4: Storefront Standards */}
      <section className="py-14 border-t border-gray-200/80 bg-[#faf9f6]">
        <div className="page-container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <h3 className="font-display font-bold text-base text-gray-950">
                01. Verified Inventory
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Real-time stock tracking across all departments so you only order items ready for immediate dispatch.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-bold text-base text-gray-950">
                02. Transparent Pricing
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Straightforward itemized checkout with free standard delivery and zero hidden processing surcharges.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-bold text-base text-gray-950">
                03. Order Tracking
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Follow every order from placement through processing and delivery inside your personal order history.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
