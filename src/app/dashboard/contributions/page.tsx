'use client';

import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { DEMO_CAMPAIGNS } from '@/lib/mock-data';
import { CheckCircle2, CreditCard, Package, PiggyBank, Upload, Users } from 'lucide-react';

export default function ContributionsPage() {
  const [mode, setMode] = useState<'general' | 'packages'>('general');
  const [selectedCampaign, setSelectedCampaign] = useState<string>(DEMO_CAMPAIGNS[0].id);
  const [portions, setPortions] = useState(1);
  const [amount, setAmount] = useState(25000);
  const [method, setMethod] = useState<'gateway' | 'bank_transfer'>('gateway');
  const [receiptName, setReceiptName] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const activeCamp = DEMO_CAMPAIGNS.find((c) => c.id === selectedCampaign);
  const portionTarget = activeCamp?.price_per_portion
    ? activeCamp.price_per_portion * portions
    : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {mode === 'general' ? 'General Contribution' : 'Contribution Packages'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {mode === 'general'
                ? 'Make a flexible contribution to your cooperative savings.'
                : 'Opt-in to goal-based packages and pay in full or multiple installments toward your portions.'}
            </p>
          </div>

          <div className="flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => {
                setMode('general');
                setSubmitted(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                mode === 'general' ? 'bg-emerald-700 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <PiggyBank className="h-4 w-4" />
              General Contribution
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('packages');
                setSubmitted(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                mode === 'packages' ? 'bg-emerald-700 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Package className="h-4 w-4" />
              Contribution Packages
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Left Column: Either General Info or Packages List */}
          {mode === 'packages' ? (
            <div className="lg:col-span-2 space-y-5">
              {DEMO_CAMPAIGNS.map((camp) => {
                const pct = Math.min(100, Math.round((camp.current_amount / camp.target_amount) * 100));
                const isSelected = selectedCampaign === camp.id;
                return (
                  <div
                    key={camp.id}
                    className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition ${
                      isSelected ? 'border-emerald-600 ring-2 ring-emerald-600/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="grid sm:grid-cols-3">
                      {camp.cover_image_url && (
                        <img src={camp.cover_image_url} alt={camp.title} className="h-48 w-full object-cover sm:h-full" />
                      )}
                      <div className="p-5 sm:col-span-2 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between text-xs font-semibold text-emerald-700">
                            <span className="inline-flex items-center gap-1">
                              <Users className="h-3.5 w-3.5" />
                              {camp.participants_count}/{camp.max_participants} Participants
                            </span>
                            <span>Deadline: {camp.deadline}</span>
                          </div>
                          <h3 className="mt-1.5 text-lg font-bold text-slate-900">{camp.title}</h3>
                          {camp.price_per_portion && (
                            <p className="mt-0.5 text-xs font-bold text-amber-700">
                              Fixed Share: ₦{camp.price_per_portion.toLocaleString()} / portion (installments allowed)
                            </p>
                          )}
                          <p className="mt-1 text-sm text-slate-600">{camp.description}</p>
                        </div>

                        <div className="mt-4">
                          <div className="flex justify-between text-xs font-semibold text-slate-700">
                            <span>₦{camp.current_amount.toLocaleString()} raised</span>
                            <span>Goal: ₦{camp.target_amount.toLocaleString()} ({pct}%)</span>
                          </div>
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedCampaign(camp.id)}
                            className={`mt-4 rounded-xl px-4 py-2 text-xs font-bold transition ${
                              isSelected
                                ? 'bg-emerald-700 text-white'
                                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            }`}
                          >
                            {isSelected ? 'Selected Package' : 'Opt-In & Contribute'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm h-fit">
              <h2 className="text-lg font-bold text-slate-900">About General Cooperative Savings</h2>
              <p className="mt-2 text-sm text-slate-600">
                Your general contributions build your cooperative equity, increase your loan eligibility, and determine your pro-rata share of annual interest/dividend payouts.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-emerald-50 p-4">
                  <p className="text-xs font-semibold text-emerald-800">Suggested Monthly Target</p>
                  <p className="mt-1 text-xl font-extrabold text-emerald-900">₦25,000+</p>
                </div>
                <div className="rounded-xl bg-amber-50 p-4">
                  <p className="text-xs font-semibold text-amber-800">Annual Dividend Basis</p>
                  <p className="mt-1 text-xl font-extrabold text-amber-900">Pro-Rata</p>
                </div>
              </div>
            </div>
          )}

          {/* Right Column: Payment Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
            {submitted ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h2 className="mt-3 text-lg font-bold text-slate-900">Contribution Recorded!</h2>
                <p className="mt-1 text-xs text-slate-600">
                  {method === 'gateway'
                    ? 'Your payment has been verified and credited.'
                    : 'Your bank transfer receipt has been submitted for admin approval.'}
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
                >
                  Make Another Contribution
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900">
                  {mode === 'general' ? 'General Savings Payment' : 'Package Payment'}
                </h2>

                {mode === 'packages' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Selected Package</label>
                      <select
                        value={selectedCampaign}
                        onChange={(e) => setSelectedCampaign(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                      >
                        {DEMO_CAMPAIGNS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    {activeCamp?.price_per_portion && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Number of Portions (₦{activeCamp.price_per_portion.toLocaleString()} each)
                        </label>
                        <select
                          value={portions}
                          onChange={(e) => setPortions(Number(e.target.value))}
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                        >
                          {[1, 2, 3, 4, 5].map((p) => (
                            <option key={p} value={p}>
                              {p} {p === 1 ? 'Portion' : 'Portions'} — Target: ₦{(activeCamp.price_per_portion! * p).toLocaleString()}
                            </option>
                          ))}
                        </select>
                        {portionTarget && (
                          <p className="mt-1 text-[11px] text-slate-500">
                            You can pay any amount now and make multiple contributions until you reach ₦{portionTarget.toLocaleString()}.
                          </p>
                        )}
                      </div>
                    )}
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Amount to Pay Now (₦)</label>
                  <input
                    required
                    type="number"
                    min={1000}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value) || 0)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Payment Method</label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMethod('gateway')}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold ${
                        method === 'gateway'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <CreditCard className="h-4 w-4" />
                      Online Pay
                    </button>
                    <button
                      type="button"
                      onClick={() => setMethod('bank_transfer')}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold ${
                        method === 'bank_transfer'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <Upload className="h-4 w-4" />
                      Bank Transfer
                    </button>
                  </div>
                </div>

                {method === 'bank_transfer' && (
                  <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 space-y-2">
                    <p className="font-semibold text-slate-800">Cooperative Bank Account:</p>
                    <p>Great Minds God&apos;s People Corp &bull; 0123456789 (GTBank)</p>
                    <label className="block font-semibold text-slate-700 pt-1">Upload Receipt *</label>
                    <input
                      required
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setReceiptName(e.target.files?.[0]?.name || null)}
                      className="w-full text-xs"
                    />
                    {receiptName && <p className="text-emerald-700 font-medium">Attached: {receiptName}</p>}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white hover:bg-emerald-800 transition"
                >
                  Pay ₦{amount.toLocaleString()}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
