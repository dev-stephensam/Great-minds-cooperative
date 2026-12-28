'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { InvoiceData, InvoiceModal } from '@/components/InvoiceModal';
import {
  APPLICATIONS_STORAGE_KEY,
  GENDER_LABELS,
  ID_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
  SEEDED_APPLICATIONS,
  buildSubscriptionInvoice,
  formatShortDate,
  loadApplications,
  reviewApplication,
} from '@/lib/applications-store';
import type { MembershipApplication } from '@/lib/types';
import { DEMO_CAMPAIGNS, DEMO_INVOICES, DEMO_LOANS, MONTHLY_CONTRIBUTION_CHART } from '@/lib/mock-data';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Bell, Check, ChevronDown, ChevronUp, Coins, FileText, Plus, Shield, Users, X } from 'lucide-react';

type AdminTab = 'overview' | 'members' | 'campaigns' | 'loans' | 'invoices' | 'notifications' | 'admins';

export default function AdminConsolePage() {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceData | null>(null);
  const [applications, setApplications] = useState<MembershipApplication[]>(SEEDED_APPLICATIONS);
  const [expandedAppId, setExpandedAppId] = useState<string | null>(null);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [campaigns, setCampaigns] = useState(DEMO_CAMPAIGNS);
  const [newCampTitle, setNewCampTitle] = useState('');
  const [newCampTarget, setNewCampTarget] = useState(500000);
  const [newCampPortionPrice, setNewCampPortionPrice] = useState(50000);
  const [newCampMax, setNewCampMax] = useState(10);
  const [notifSent, setNotifSent] = useState(false);
  const [dividendDistributed, setDividendDistributed] = useState(false);

  useEffect(() => {
    const syncApps = () => setApplications(loadApplications());
    syncApps();
    const onStorage = (e: StorageEvent) => {
      if (e.key === APPLICATIONS_STORAGE_KEY) syncApps();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', syncApps);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', syncApps);
    };
  }, []);

  const handleAppAction = (id: string, status: 'approved' | 'rejected') => {
    const updated = reviewApplication(id, status, reviewNotes[id]);
    setApplications(updated);
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampTitle.trim()) return;
    setCampaigns((prev) => [
      {
        id: `camp-${Date.now()}`,
        title: newCampTitle,
        description: 'Custom cooperative goal-based contribution package.',
        target_amount: newCampTarget,
        current_amount: 0,
        price_per_portion: newCampPortionPrice > 0 ? newCampPortionPrice : undefined,
        max_participants: newCampMax,
        participants_count: 0,
        deadline: '2026-12-31',
        status: 'active',
      },
      ...prev,
    ]);
    setNewCampTitle('');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin &amp; Cooperative Console</h1>
            <p className="text-sm text-slate-500">Super Admin &bull; Full Cooperative Management</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['overview', 'Overview'],
                ['members', 'Applications'],
                ['campaigns', 'Packages'],
                ['loans', 'Loans & Dividends'],
                ['invoices', 'Invoices'],
                ['notifications', 'Notifications'],
                ['admins', 'Admin Roles'],
              ] as [AdminTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  tab === key ? 'bg-emerald-700 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="mt-6 space-y-6">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Cooperative Pool', value: '₦4,850,000', icon: Coins },
                { label: 'Active Members', value: '142', icon: Users },
                { label: 'Active Loans', value: '₦1,240,000', icon: Shield },
                { label: 'Pending Approvals', value: `${applications.filter((a) => a.status === 'pending').length}`, icon: Bell },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>{kpi.label}</span>
                    <kpi.icon className="h-4 w-4 text-emerald-700" />
                  </div>
                  <p className="mt-3 text-2xl font-extrabold text-slate-900">{kpi.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Cooperative Cashflow: Contributions vs. Loans</h2>
              <div className="mt-4 h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MONTHLY_CONTRIBUTION_CHART}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="contributions" fill="#047857" name="Contributions (₦)" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="loans" fill="#f59e0b" name="Loans Disbursed (₦)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* MEMBERSHIP APPLICATIONS TAB */}
        {tab === 'members' && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Membership Applications</h2>
                <p className="text-xs text-slate-500">
                  Review submitted bio/KYC details and verified ₦3,000 annual subscription payments.
                </p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                {applications.filter((a) => a.status === 'pending').length} Pending Review
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {applications.map((app) => {
                const isExpanded = expandedAppId === app.id;
                return (
                  <div
                    key={app.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/50 overflow-hidden"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 bg-white">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold text-slate-900">{app.full_name}</p>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                            {app.reference_id}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              app.payment_status === 'paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : app.payment_status === 'refunded'
                                ? 'bg-slate-200 text-slate-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {app.payment_status === 'paid'
                              ? `Paid — ₦${app.subscription_amount.toLocaleString()}`
                              : app.payment_status === 'refunded'
                              ? 'Refunded'
                              : 'Unpaid'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {app.email} &bull; {app.occupation} &bull; Applied {formatShortDate(app.created_at)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedInvoice(buildSubscriptionInvoice(app))}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <FileText className="h-3.5 w-3.5 text-emerald-700" />
                          Receipt
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedAppId(isExpanded ? null : app.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {isExpanded ? (
                            <>
                              Hide KYC <ChevronUp className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              Details <ChevronDown className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                        {app.status !== 'pending' && (
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                              app.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {app.status}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Expandable Bio & KYC Details */}
                    {isExpanded && (
                      <div className="border-t border-slate-200 p-4 sm:p-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                        <div>
                          <p className="text-slate-400 font-semibold uppercase text-[10px]">Phone</p>
                          <p className="mt-0.5 font-medium text-slate-900">{app.phone}</p>
                        </div>
                        <div>
                          <p className="text-slate-400 font-semibold uppercase text-[10px]">Date of Birth &amp; Gender</p>
                          <p className="mt-0.5 font-medium text-slate-900">
                            {app.date_of_birth} &bull; {GENDER_LABELS[app.gender]}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400 font-semibold uppercase text-[10px]">KYC Identity</p>
                          <p className="mt-0.5 font-mono font-semibold text-slate-900">
                            {ID_TYPE_LABELS[app.id_type].split(' (')[0]}: {app.id_number}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400 font-semibold uppercase text-[10px]">Residential Address</p>
                          <p className="mt-0.5 font-medium text-slate-900">{app.address || '—'}</p>
                        </div>
                        <div>
                          <p className="text-slate-400 font-semibold uppercase text-[10px]">Next of Kin</p>
                          <p className="mt-0.5 font-medium text-slate-900">
                            {app.next_of_kin} ({app.next_of_kin_phone})
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400 font-semibold uppercase text-[10px]">Subscription Payment</p>
                          <p className="mt-0.5 font-medium text-slate-900">
                            {app.payment_method ? PAYMENT_METHOD_LABELS[app.payment_method] : 'Online'} &bull;{' '}
                            <span className="font-mono">{app.payment_reference || '—'}</span>
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Pending Review Controls */}
                    {app.status === 'pending' && (
                      <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-5 flex flex-wrap items-center gap-3">
                        <input
                          type="text"
                          value={reviewNotes[app.id] || ''}
                          onChange={(e) =>
                            setReviewNotes((prev) => ({ ...prev, [app.id]: e.target.value }))
                          }
                          placeholder="Optional review note (visible to applicant)..."
                          className="flex-1 min-w-[220px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleAppAction(app.id, 'approved')}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAppAction(app.id, 'rejected')}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Saved Admin Review Note */}
                    {app.status !== 'pending' && app.review_notes && (
                      <div className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 sm:px-5 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">Admin Note:</span> {app.review_notes}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* GOAL-BASED CAMPAIGNS TAB */}
        {tab === 'campaigns' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <form onSubmit={handleCreateCampaign} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 h-fit">
              <h2 className="text-lg font-bold text-slate-900">Create Contribution Package</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Package Title *</label>
                <input
                  required
                  type="text"
                  value={newCampTitle}
                  onChange={(e) => setNewCampTitle(e.target.value)}
                  placeholder="e.g. Easter Package 2027"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Target Amount (₦)</label>
                <input
                  type="number"
                  value={newCampTarget}
                  onChange={(e) => setNewCampTarget(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Price per Portion (₦, Optional)</label>
                <input
                  type="number"
                  value={newCampPortionPrice}
                  onChange={(e) => setNewCampPortionPrice(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Max Participants (Optional)</label>
                <input
                  type="number"
                  value={newCampMax}
                  onChange={(e) => setNewCampMax(Number(e.target.value) || 1)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">
                <Plus className="h-4 w-4" /> Create Package
              </button>
            </form>

            <div className="lg:col-span-2 space-y-4">
              {campaigns.map((c) => (
                <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">{c.title}</h3>
                    <p className="text-xs text-slate-500">
                      Goal: ₦{c.target_amount.toLocaleString()} &bull; {c.participants_count}/{c.max_participants} Joined
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 capitalize">
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LOANS & DIVIDENDS TAB */}
        {tab === 'loans' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Active Loans</h2>
              <div className="mt-4 space-y-3">
                {DEMO_LOANS.map((loan) => (
                  <div key={loan.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{loan.applicant_name} ({loan.is_member ? 'Member' : 'Non-Member'})</span>
                      <span>₦{loan.principal_amount.toLocaleString()}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Rate: {loan.interest_rate}% &bull; Repaid: ₦{loan.amount_repaid.toLocaleString()} / ₦{loan.total_repayable.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
              <h2 className="text-lg font-bold text-slate-900">Pro-Rata Dividend Distribution</h2>
              <p className="mt-1 text-xs text-slate-600">
                Distribute earned loan interest to all active members proportionally based on their total contributions.
              </p>
              <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-emerald-900">Available Interest Pool</span>
                  <span className="font-bold text-emerald-800">₦420,000</span>
                </div>
              </div>
              <button
                onClick={() => setDividendDistributed(true)}
                className="mt-4 w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
              >
                {dividendDistributed ? 'Dividends Credited to Member Wallets!' : 'Run Pro-Rata Distribution'}
              </button>
            </div>
          </div>
        )}

        {/* INVOICES TAB */}
        {tab === 'invoices' && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-emerald-700" />
              <h2 className="text-lg font-bold text-slate-900">All Cooperative Invoices</h2>
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {DEMO_INVOICES.map((inv) => (
                <div key={inv.id} className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm">
                  <div>
                    <p className="font-bold text-slate-900">
                      #{inv.invoiceNumber} &bull; {inv.customerName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {inv.category} &bull; {inv.description} &bull; {inv.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {inv.status}
                    </span>
                    <span className="font-bold text-slate-900">₦{inv.amount.toLocaleString()}</span>
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      View / Print
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NOTIFICATIONS TAB */}
        {tab === 'notifications' && (
          <div className="mt-6 max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Broadcast Notification</h2>
            <p className="mt-1 text-xs text-slate-500">Send announcements via In-App, Email, and SMS/WhatsApp.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setNotifSent(true);
              }}
              className="mt-4 space-y-4"
            >
              <input required type="text" placeholder="Notification Title" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
              <textarea required rows={3} placeholder="Message to members..." className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
              <button type="submit" className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">
                {notifSent ? 'Broadcast Sent!' : 'Send to All Members'}
              </button>
            </form>
          </div>
        )}

        {/* ADMIN ROLES TAB */}
        {tab === 'admins' && (
          <div className="mt-6 max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Create Sub-Admin</h2>
            <p className="mt-1 text-xs text-slate-500">Assign scoped permissions (Loans, Contributions, Store, Notifications).</p>
            <div className="mt-4 space-y-3">
              <input type="email" placeholder="Member Email" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
              <div className="flex flex-wrap gap-3 text-xs font-medium text-slate-700">
                {['Loans', 'Contributions', 'Store', 'Notifications', 'Members'].map((perm) => (
                  <label key={perm} className="flex items-center gap-1.5">
                    <input type="checkbox" defaultChecked className="rounded text-emerald-700" />
                    {perm}
                  </label>
                ))}
              </div>
              <button className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">
                Grant Sub-Admin Access
              </button>
            </div>
          </div>
        )}
      </main>
      <InvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
}
