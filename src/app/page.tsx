import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { DEMO_PRODUCTS } from '@/lib/mock-data';
import { ArrowRight, Coins, HandHeart, PiggyBank, ShoppingBag, TrendingUp } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-700/60 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-100 ring-1 ring-emerald-500/40">
              Trusted Cooperative Society
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Great Minds, <span className="text-amber-300">God&apos;s People Corp</span>
            </h1>
            <p className="max-w-xl text-lg text-emerald-100/90">
              Build wealth together through flexible savings, goal-based group packages, low-interest loans, annual pro-rata dividends, and exclusive member discounts.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/apply"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg hover:bg-amber-300 transition"
              >
                Apply for Membership
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/loans/apply"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3.5 text-sm font-semibold text-white ring-1 ring-white/25 hover:bg-white/20 transition"
              >
                Apply for a Loan
              </Link>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=900&h=650&fit=crop"
                alt="Cooperative community members"
                className="h-80 w-full rounded-xl object-cover"
              />
              <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-emerald-950/60 p-3">
                  <p className="text-xl font-bold text-amber-300">5%</p>
                  <p className="text-xs text-emerald-100">Member Loan Rate</p>
                </div>
                <div className="rounded-lg bg-emerald-950/60 p-3">
                  <p className="text-xl font-bold text-amber-300">Pro-Rata</p>
                  <p className="text-xs text-emerald-100">Dividend Sharing</p>
                </div>
                <div className="rounded-lg bg-emerald-950/60 p-3">
                  <p className="text-xl font-bold text-amber-300">15%+</p>
                  <p className="text-xs text-emerald-100">Store Discounts</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900">Everything Your Cooperative Needs</h2>
          <p className="mt-2 text-slate-600">Transparent, member-first financial tools built for collective growth.</p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: PiggyBank,
              title: 'Flexible Contributions',
              desc: 'Contribute anytime toward your personal savings or opt into seasonal group packages.',
            },
            {
              icon: Coins,
              title: 'Accessible Loans',
              desc: 'Low-interest loans for members and guarantor-backed loans for non-members.',
            },
            {
              icon: TrendingUp,
              title: 'Annual Dividends',
              desc: 'Interest earned by the cooperative is shared pro-rata based on your contributions.',
            },
            {
              icon: ShoppingBag,
              title: 'Member Store',
              desc: 'Shop bulk food & household essentials at exclusive member-only discounted prices.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <item.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Mini E-Commerce Store */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Cooperative Mini-Store</h2>
            <p className="mt-2 text-slate-600">Open to everyone — logged-in members enjoy automatic discounted prices.</p>
          </div>
          <Link href="/store" className="text-sm font-semibold text-emerald-700 hover:underline">
            Browse full store &rarr;
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DEMO_PRODUCTS.map((product) => (
            <div key={product.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {product.image_url && (
                <img src={product.image_url} alt={product.name} className="h-44 w-full object-cover" />
              )}
              <div className="p-4">
                <span className="text-xs font-medium text-emerald-700">{product.category}</span>
                <h3 className="mt-1 font-bold text-slate-900 line-clamp-1">{product.name}</h3>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-lg font-extrabold text-emerald-700">
                    ₦{product.member_price.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400 line-through">
                    ₦{product.regular_price.toLocaleString()}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-medium text-amber-600">Member Price</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <HandHeart className="h-5 w-5 text-emerald-700" />
            Great Minds, God&apos;s People Corp
          </div>
          <p className="text-xs text-slate-500">
            &copy; 2026 Great Minds, God&apos;s People Corp. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
