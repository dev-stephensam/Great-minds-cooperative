'use client';

import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Calculator, CheckCircle2 } from 'lucide-react';

export default function LoanApplyPage() {
  const [isMember, setIsMember] = useState(true);
  const [amount, setAmount] = useState(200000);
  const [months, setMonths] = useState(6);
  const [submitted, setSubmitted] = useState(false);

  const extraTiers = Math.max(0, (months - 3) / 3);
  const interestRate = (isMember ? 5 : 12) + extraTiers * 2;
  const totalRepayable = amount + (amount * interestRate) / 100;
  const monthlyPayment = Math.round(totalRepayable / months);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            {submitted ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
                <h2 className="mt-4 text-2xl font-bold text-slate-900">Loan Application Received</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Your request for <strong>₦{amount.toLocaleString()}</strong> ({interestRate}% interest) has been submitted for admin review.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-6 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-slate-900">Apply for a Cooperative Loan</h1>
                <p className="mt-1 text-sm text-slate-500">Available to both cooperative members and non-members.</p>

                <div className="mt-5 flex rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setIsMember(true)}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                      isMember ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Member (from 5%)
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMember(false)}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                      !isMember ? 'bg-white text-amber-700 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Non-Member (from 12%)
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Full Name *</label>
                      <input required type="text" className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Email *</label>
                      <input required type="email" className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Loan Amount (₦) *</label>
                      <input
                        required
                        type="number"
                        min={10000}
                        step={5000}
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value) || 0)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Duration (Months) *</label>
                      <select
                        value={months}
                        onChange={(e) => setMonths(Number(e.target.value))}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      >
                        {[3, 6, 9, 12].map((m) => (
                          <option key={m} value={m}>
                            {m} Months {m > 3 ? `(+${((m - 3) / 3) * 2}% rate)` : '(Base rate)'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {!isMember && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Member Guarantor Name / Email *</label>
                      <input
                        required
                        type="text"
                        placeholder="Active cooperative member vouching for you"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-slate-700">Purpose of Loan *</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Briefly describe how you plan to use the funds..."
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white hover:bg-emerald-800 transition"
                  >
                    Submit Loan Application
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Live Loan Summary */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-900 p-6 text-white shadow-sm">
              <div className="flex items-center gap-2 text-amber-300">
                <Calculator className="h-5 w-5" />
                <h2 className="font-bold">Repayment Estimate</h2>
              </div>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-emerald-200">Applicant Type</span>
                  <span className="font-semibold">{isMember ? 'Member' : 'Non-Member'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-200">Principal</span>
                  <span className="font-semibold">₦{amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-200">Interest Rate</span>
                  <span className="font-semibold text-amber-300">{interestRate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-200">Duration</span>
                  <span className="font-semibold">{months} Months</span>
                </div>
                <hr className="border-emerald-700" />
                <div className="flex justify-between text-base font-bold">
                  <span>Total Repayable</span>
                  <span>₦{totalRepayable.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-amber-300 font-semibold">
                  <span>Est. Monthly Payment</span>
                  <span>₦{monthlyPayment.toLocaleString()}/mo</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
