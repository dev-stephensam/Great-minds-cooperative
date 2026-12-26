'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { InvoiceData, InvoiceModal } from '@/components/InvoiceModal';
import { DEMO_CAMPAIGNS, DEMO_INVOICES, DEMO_LOANS, DEMO_MEMBER, DEMO_NOTIFICATIONS, MONTHLY_CONTRIBUTION_CHART } from '@/lib/mock-data';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Bell, Coins, FileText, PiggyBank, PlusCircle, TrendingUp, Wallet } from 'lucide-react';

export default function MemberDashboardPage() {
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceData | null>(null);
  const activeLoan = DEMO_LOANS[0];
  const loanProgress = Math.round((activeLoan.amount_repaid / activeLoan.total_repayable) * 100);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Member Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <img
              src={DEMO_MEMBER.avatar_url}
              alt={DEMO_MEMBER.full_name}
              className="h-14 w-14 rounded-full object-cover ring-2 ring-emerald-600/20"
            />
            <div>
              <h1 className="text-xl font-bold text-slate-900">Welcome back, {DEMO_MEMBER.full_name}</h1>
              <p className="text-sm text-slate-500">Active Member &bull; {DEMO_MEMBER.email}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/contributions?mode=general"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition"
            >
              <PlusCircle className="h-4 w-4" />
              Make Contribution
            </Link>
            <Link
              href="/dashboard/contributions?mode=packages"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-700 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition"
            >
              Contribution Packages
            </Link>
            <Link
              href="/loans/apply"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Apply for Loan
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Contributed', value: `₦${DEMO_MEMBER.total_contributed.toLocaleString()}`, icon: PiggyBank, color: 'text-emerald-700 bg-emerald-50' },
            { label: 'Dividend Wallet', value: `₦${DEMO_MEMBER.wallet_balance.toLocaleString()}`, icon: Wallet, color: 'text-amber-700 bg-amber-50' },
            { label: 'Active Loan Balance', value: `₦${(activeLoan.total_repayable - activeLoan.amount_repaid).toLocaleString()}`, icon: Coins, color: 'text-blue-700 bg-blue-50' },
            { label: 'Est. Annual Dividend', value: '₦32,400', icon: TrendingUp, color: 'text-purple-700 bg-purple-50' },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{kpi.label}</span>
                <div className={`rounded-lg p-2 ${kpi.color}`}>
                  <kpi.icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-slate-900">{kpi.value}</p>
            </div>
          ))}
        </div>

        {/* Charts & Notifications */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">Your Contribution & Loan Activity (6 Months)</h2>
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MONTHLY_CONTRIBUTION_CHART}>
                  <defs>
                    <linearGradient id="colorContrib" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#047857" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#047857" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip />
                  <Area type="monotone" dataKey="contributions" stroke="#047857" fillOpacity={1} fill="url(#colorContrib)" name="Contributions (₦)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">
            {/* Active Loan Progress */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Active Loan Repayment</h2>
              <p className="mt-1 text-xs text-slate-500">{activeLoan.purpose}</p>
              <div className="mt-4">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Repaid: ₦{activeLoan.amount_repaid.toLocaleString()}</span>
                  <span>{loanProgress}%</span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-blue-600" style={{ width: `${loanProgress}%` }} />
                </div>
              </div>
            </div>

            {/* Notifications */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-emerald-700" />
                <h2 className="text-base font-bold text-slate-900">Recent Notifications</h2>
              </div>
              <div className="mt-3 space-y-3">
                {DEMO_NOTIFICATIONS.map((n) => (
                  <div key={n.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                    <p className="font-semibold text-slate-900">{n.title}</p>
                    <p className="mt-0.5 text-slate-600">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Opted-In Goal Packages */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Your Opted-In Goal Packages</h2>
            <Link href="/dashboard/contributions?mode=packages" className="text-xs font-semibold text-emerald-700 hover:underline">
              Browse All Packages &rarr;
            </Link>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {DEMO_CAMPAIGNS.filter((c) => c.opted_in).map((camp) => {
              const pct = Math.min(100, Math.round((camp.current_amount / camp.target_amount) * 100));
              return (
                <div key={camp.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-slate-900">{camp.title}</h3>
                    {camp.my_portions && (
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {camp.my_portions} {camp.my_portions === 1 ? 'portion' : 'portions'}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex justify-between text-xs text-slate-600">
                    <span>₦{camp.current_amount.toLocaleString()}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Invoices */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-emerald-700" />
            <h2 className="text-base font-bold text-slate-900">Your Recent Invoices &amp; Receipts</h2>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {DEMO_INVOICES.filter((i) => i.customerEmail === DEMO_MEMBER.email).map((inv) => (
              <div key={inv.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-bold text-slate-900">#{inv.invoiceNumber} &bull; {inv.category}</p>
                  <p className="text-xs text-slate-500">{inv.description} &bull; {inv.date}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-900">₦{inv.amount.toLocaleString()}</span>
                  <button
                    onClick={() => setSelectedInvoice(inv)}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    View Invoice
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <InvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
}
