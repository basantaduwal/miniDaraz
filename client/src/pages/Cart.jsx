import { useState } from 'react';
import { Link } from 'react-router-dom';
import useCart from '../hooks/useCart';
import api from '../services/api';
import { resolveImageUrl } from '../utils/imageUrl';

const Cart = () => {
  const { cart, updateCartItem, removeCartItem, clearCart } = useCart();

  // Wizard state: 0 = Cart list, 1 = Shipping address, 2 = Simulated Payment, 3 = Order Success
  const [step, setStep] = useState(0);
  const [shippingAddress, setShippingAddress] = useState('');
  const [error, setError] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [paying, setPaying] = useState(false);

  const handleUpdateQty = async (productId, newQty) => {
    const res = await updateCartItem(productId, newQty);
    if (!res.success) setError(res.message);
  };

  const handleRemoveItem = async (productId) => {
    const res = await removeCartItem(productId);
    if (!res.success) setError(res.message);
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (shippingAddress.trim().length < 10) {
      setError('Please provide a complete shipping address (min 10 characters)');
      return;
    }

    setError('');
    setPlacingOrder(true);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: shippingAddress.trim(),
        paymentMethod: 'credit_card',
      });

      setCreatedOrder(data.order);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (cardNumber.replace(/\s/g, '').length !== 16) {
      setError('Please enter a valid 16-digit credit card number');
      return;
    }
    if (!cardExpiry.includes('/')) {
      setError('Please enter expiry date in MM/YY format');
      return;
    }
    if (cardCvv.length !== 3) {
      setError('Please enter a valid 3-digit CVV code');
      return;
    }

    setError('');
    setPaying(true);
    try {
      await api.post(`/orders/${createdOrder._id}/pay`);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment simulation failed');
    } finally {
      setPaying(false);
    }
  };

  // Step 0: Cart List View
  if (step === 0) {
    return (
      <div className="page-container py-10 lg:py-14 animate-fade-in-up">
        <div className="mb-8 flex items-baseline justify-between gap-4 border-b border-gray-200/80 pb-5">
          <h1 className="section-title">Shopping Cart</h1>
          <span className="tabular-price text-sm text-gray-500">
            {cart.items.length} {cart.items.length === 1 ? 'line item' : 'line items'}
          </span>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold mb-6 text-center">
            {error}
          </div>
        )}

        {cart.items.length === 0 ? (
          <div className="surface-card p-12 text-center space-y-4">
            <h2 className="font-display font-bold text-lg text-gray-950">Your cart is empty</h2>
            <p className="text-sm text-gray-600 max-w-sm mx-auto">
              Browse the catalog to add electronics, apparel, footwear, or homewares to your bag.
            </p>
            <div className="pt-1">
              <Link to="/products" className="btn-primary text-xs py-2.5 px-5">
                Explore Products
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item) => (
                <div
                  key={item.product._id}
                  className="surface-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-20 h-16 rounded-lg bg-[#f3f1ec] flex items-center justify-center shrink-0 overflow-hidden border border-gray-200/60">
                      {item.product.image ? (
                        <img
                          src={resolveImageUrl(item.product.image)}
                          alt={item.product.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs text-gray-400">No img</span>
                      )}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs text-gray-500 uppercase tracking-wider">{item.product.category}</p>
                      <h3 className="font-display font-bold text-gray-950 text-sm sm:text-base truncate">
                        {item.product.name}
                      </h3>
                      <p className="tabular-price text-sm text-[#e85d04] font-semibold">
                        Rs. {Number(item.product.price).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 border-t sm:border-t-0 border-gray-100 pt-3 sm:pt-0 shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">Qty</span>
                      <select
                        value={item.quantity}
                        onChange={(e) => handleUpdateQty(item.product._id, Number(e.target.value))}
                        className="input-field w-20 py-1.5 px-2 text-xs tabular-price"
                      >
                        {Array.from({ length: Math.min(item.product.stock, 10) }, (_, i) => i + 1).map((qty) => (
                          <option key={qty} value={qty}>
                            {qty}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.product._id)}
                      className="text-red-600 hover:text-red-700 text-xs font-semibold transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={clearCart}
                  className="btn-secondary text-xs py-2 px-4 text-red-600 border-red-200 hover:bg-red-50"
                >
                  Clear Cart
                </button>
                <Link to="/products" className="text-xs text-gray-700 hover:text-[#e85d04] font-semibold underline underline-offset-4 transition-colors">
                  Continue Shopping
                </Link>
              </div>
            </div>

            {/* Order Summary */}
            <div className="surface-card p-6 space-y-5 lg:sticky lg:top-24">
              <h2 className="font-display font-bold text-lg text-gray-950">Order Summary</h2>
              <div className="space-y-3 border-t border-gray-100 pt-4 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="tabular-price font-medium text-gray-900">
                    Rs. {Number(cart.totalPrice).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Standard Shipping</span>
                  <span className="text-emerald-700 font-semibold">Free</span>
                </div>
                <div className="border-t border-gray-100 pt-3 flex justify-between font-display font-bold text-base text-gray-950">
                  <span>Total</span>
                  <span className="tabular-price">Rs. {Number(cart.totalPrice).toLocaleString()}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full btn-primary h-11 text-sm"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Step 1: Shipping Address Form
  if (step === 1) {
    return (
      <div className="page-container py-14 flex items-center justify-center animate-fade-in-up">
        <div className="w-full max-w-lg surface-card p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#e85d04]">Step 1 of 2</p>
            <h2 className="font-display font-bold text-2xl text-gray-950">Delivery Details</h2>
            <p className="text-sm text-gray-600">Enter the complete delivery address for your order.</p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleCheckoutSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 block">Shipping Address</label>
              <textarea
                required
                rows="4"
                className="input-field py-3"
                placeholder="Street Address, Apartment/Unit, City, Region, Postal Code"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
              />
              <span className="text-xs text-gray-500 block">Minimum 10 characters required.</span>
            </div>

            <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="flex-1 btn-secondary h-11 text-sm"
              >
                Back to Cart
              </button>
              <button
                type="submit"
                disabled={placingOrder}
                className="flex-1 btn-primary h-11 text-sm disabled:opacity-50"
              >
                {placingOrder ? 'Processing...' : 'Continue to Payment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Step 2: Simulated Card Payment Screen
  if (step === 2) {
    return (
      <div className="page-container py-14 flex items-center justify-center animate-fade-in-up">
        <div className="w-full max-w-md surface-card p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#e85d04]">
              Step 2 of 2 · Simulated Gateway
            </p>
            <h2 className="font-display font-bold text-2xl text-gray-950">Card Payment</h2>
            <p className="text-sm text-gray-600">
              Amount due:{' '}
              <span className="tabular-price font-bold text-gray-950">
                Rs. {Number(createdOrder?.subtotal || 0).toLocaleString()}
              </span>
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 block">Card Number</label>
              <input
                type="text"
                required
                maxLength="16"
                placeholder="4111 2222 3333 4444"
                className="input-field font-mono tabular-price"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 block">Expiry Date</label>
                <input
                  type="text"
                  required
                  maxLength="5"
                  placeholder="MM/YY"
                  className="input-field font-mono tabular-price"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 block">CVV</label>
                <input
                  type="password"
                  required
                  maxLength="3"
                  placeholder="•••"
                  className="input-field font-mono tabular-price"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={paying}
              className="w-full btn-primary h-11 text-sm mt-2 disabled:opacity-50"
            >
              {paying ? 'Authorizing Transaction...' : 'Complete Payment'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Step 3: Order Confirmed View
  return (
    <div className="page-container py-16 flex items-center justify-center animate-fade-in-up">
      <div className="w-full max-w-lg surface-card p-8 sm:p-10 text-center space-y-6">
        <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center text-2xl font-bold mx-auto">
          ✓
        </div>

        <div className="space-y-1.5">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-gray-950">
            Order Confirmed
          </h2>
          <p className="text-sm text-gray-600">
            Your order has been placed and is now being prepared for shipment.
          </p>
        </div>

        <div className="mx-auto max-w-md space-y-3 rounded-lg border border-gray-200 bg-[#faf9f6] p-5 text-left text-sm">
          <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
            <span className="text-gray-500">Order Reference</span>
            <span className="break-anywhere font-mono font-semibold text-gray-950">{createdOrder?._id}</span>
          </div>
          <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
            <span className="text-gray-500">Amount Charged</span>
            <span className="tabular-price text-gray-950 font-bold">
              Rs. {Number(createdOrder?.subtotal || 0).toLocaleString()}
            </span>
          </div>
          <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
            <span className="text-gray-500">Payment Status</span>
            <span className="text-emerald-700 font-semibold">Paid (Simulated)</span>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => {
              window.location.href = '/orders';
            }}
            className="btn-primary text-sm py-2.5 px-5"
          >
            View Order History
          </button>
          <Link to="/" className="btn-secondary text-sm py-2.5 px-5">
            Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;
