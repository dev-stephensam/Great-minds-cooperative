'use client';

import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { DEMO_PRODUCTS } from '@/lib/mock-data';
import { Product } from '@/lib/types';
import { CheckCircle2, ShoppingCart, Tag, Trash2 } from 'lucide-react';

export default function StorePage() {
  const [isMemberView, setIsMemberView] = useState(true);
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  const [checkedOut, setCheckedOut] = useState(false);

  const addToCart = (product: Product) => {
    setCheckedOut(false);
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) => (i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== id));
  };

  const total = cart.reduce((sum, item) => {
    const price = isMemberView ? item.product.member_price : item.product.regular_price;
    return sum + price * item.qty;
  }, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Cooperative Mini-Store</h1>
            <p className="mt-1 text-sm text-slate-600">
              Bulk food & household essentials. Members enjoy automatic discounted pricing.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
            <button
              onClick={() => setIsMemberView(true)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                isMemberView ? 'bg-emerald-700 text-white' : 'text-slate-600'
              }`}
            >
              Member Pricing
            </button>
            <button
              onClick={() => setIsMemberView(false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                !isMemberView ? 'bg-slate-800 text-white' : 'text-slate-600'
              }`}
            >
              Guest Pricing
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Product Grid */}
          <div className="lg:col-span-2 grid gap-6 sm:grid-cols-2">
            {DEMO_PRODUCTS.map((product) => {
              const activePrice = isMemberView ? product.member_price : product.regular_price;
              const savings = product.regular_price - product.member_price;
              return (
                <div key={product.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col">
                  {product.image_url && (
                    <img src={product.image_url} alt={product.name} className="h-44 w-full object-cover" />
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-700">{product.category}</span>
                      {isMemberView && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                          <Tag className="h-3 w-3" />
                          Save ₦{savings.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-bold text-slate-900">{product.name}</h3>
                    <p className="mt-1 flex-1 text-xs text-slate-600">{product.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <div>
                        <span className="text-lg font-extrabold text-slate-900">
                          ₦{activePrice.toLocaleString()}
                        </span>
                        {isMemberView && (
                          <span className="ml-2 text-xs text-slate-400 line-through">
                            ₦{product.regular_price.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => addToCart(product)}
                        className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-emerald-700" />
              <h2 className="text-lg font-bold text-slate-900">Your Cart ({cart.length})</h2>
            </div>

            {checkedOut ? (
              <div className="mt-6 text-center py-4">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <p className="mt-2 text-sm font-bold text-slate-900">Order Placed!</p>
                <p className="mt-1 text-xs text-slate-500">Thank you for shopping with Great Minds Corp.</p>
              </div>
            ) : cart.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">Your cart is empty. Add items from the store.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {cart.map((item) => {
                  const price = isMemberView ? item.product.member_price : item.product.regular_price;
                  return (
                    <div key={item.product.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">{item.product.name}</p>
                        <p className="text-slate-500">
                          {item.qty} &times; ₦{price.toLocaleString()}
                        </p>
                      </div>
                      <button onClick={() => removeFromCart(item.product.id)} className="text-slate-400 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
                <hr className="border-slate-100" />
                <div className="flex justify-between text-base font-bold text-slate-900">
                  <span>Total</span>
                  <span>₦{total.toLocaleString()}</span>
                </div>
                <button
                  onClick={() => {
                    setCheckedOut(true);
                    setCart([]);
                  }}
                  className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white hover:bg-emerald-800 transition"
                >
                  Checkout Now
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
