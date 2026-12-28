'use client';

import { useState } from 'react';
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Hash,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { SubscriptionPaymentMethod } from '@/lib/types';
import { generatePaymentRef } from '@/lib/applications-store';

interface PaymentCheckoutModalProps {
  open: boolean;
  amount: number;
  email: string;
  fullName: string;
  onClose: () => void;
  onSuccess: (result: { method: SubscriptionPaymentMethod; reference: string }) => void;
}

type CheckoutState = 'idle' | 'processing' | 'verifying' | 'failed' | 'success';

const USSD_BANKS = [
  { code: 'gtb', name: 'GTBank', ussd: '*737*2*3000*8492#' },
  { code: 'zenith', name: 'Zenith Bank', ussd: '*966*3000*8492#' },
  { code: 'access', name: 'Access Bank', ussd: '*901*3000*8492#' },
  { code: 'first', name: 'First Bank', ussd: '*894*3000*8492#' },
  { code: 'uba', name: 'UBA', ussd: '*919*3000*8492#' },
];

export function PaymentCheckoutModal(props: PaymentCheckoutModalProps) {
  if (!props.open) return null;
  return <PaymentCheckoutModalBody {...props} />;
}

function PaymentCheckoutModalBody({
  amount,
  email,
  fullName,
  onClose,
  onSuccess,
}: PaymentCheckoutModalProps) {
  const [method, setMethod] = useState<SubscriptionPaymentMethod>('card');
  const [state, setState] = useState<CheckoutState>('idle');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [reference, setReference] = useState('');

  // Card inputs (demo only, never persisted)
  const [cardNumber, setCardNumber] = useState('4084 0841 2345 6789');
  const [cardExpiry, setCardExpiry] = useState('12/29');
  const [cardCvv, setCardCvv] = useState('408');
  const [selectedBank, setSelectedBank] = useState(USSD_BANKS[0].code);

  const isBusy = state === 'processing' || state === 'verifying';
  const activeUssd = USSD_BANKS.find((b) => b.code === selectedBank) ?? USSD_BANKS[0];

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      // Clipboard API unavailable; silently ignore
    }
  };

  const formatCardNumber = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const handlePay = () => {
    if (method === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12 || cardExpiry.length < 5 || cardCvv.length < 3) {
        setErrorMessage('Please enter valid demo card details before continuing.');
        return;
      }
    }

    setErrorMessage('');
    setState('processing');

    window.setTimeout(() => {
      setState('verifying');
      window.setTimeout(() => {
        if (simulateFailure) {
          setState('failed');
          setErrorMessage(
            method === 'card'
              ? 'Your bank declined this simulated transaction. Toggle off "Simulate failed payment" and try again.'
              : method === 'bank_transfer'
              ? 'Transfer not yet detected in this simulated check. Toggle off "Simulate failed payment" and re-verify.'
              : 'USSD session timed out in this simulation. Toggle off "Simulate failed payment" and retry.'
          );
          return;
        }

        const payRef = generatePaymentRef();
        setReference(payRef);
        setState('success');

        window.setTimeout(() => {
          onSuccess({ method, reference: payRef });
        }, 900);
      }, 950);
    }, 850);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Online Subscription Payment"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 px-5 py-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-xs font-extrabold tracking-tight">
                GM
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-emerald-300">
                  Great Minds Checkout
                </p>
                <p className="text-xs text-slate-300 truncate max-w-[200px]">{email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-right">
                <p className="text-[11px] text-slate-400">Pay</p>
                <p className="text-lg font-extrabold text-emerald-400">
                  ₦{amount.toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                disabled={isBusy || state === 'success'}
                onClick={onClose}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-40"
                aria-label="Close checkout"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 font-semibold text-amber-300">
              DEMO MODE • No real money charged
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <Lock className="h-3 w-3" /> SSL Secured
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5">
          {state === 'success' ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">Payment Successful!</h3>
              <p className="mt-1 text-xs text-slate-500">
                Reference: <span className="font-mono font-semibold text-slate-800">{reference}</span>
              </p>
              <p className="mt-2 text-xs text-emerald-700 font-medium">
                Submitting your application for admin review...
              </p>
            </div>
          ) : state === 'processing' || state === 'verifying' ? (
            <div className="py-10 text-center">
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-emerald-700" />
              <h3 className="mt-4 text-base font-bold text-slate-900">
                {state === 'processing' ? 'Processing payment...' : 'Verifying transaction...'}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Please don&apos;t close this window while we confirm your ₦{amount.toLocaleString()} payment.
              </p>
            </div>
          ) : (
            <>
              {/* Payment Method Tabs */}
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
                {(
                  [
                    { id: 'card', label: 'Card', icon: CreditCard },
                    { id: 'bank_transfer', label: 'Transfer', icon: Building2 },
                    { id: 'ussd', label: 'USSD', icon: Hash },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = method === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setMethod(tab.id);
                        setErrorMessage('');
                        if (state === 'failed') setState('idle');
                      }}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                        active
                          ? 'bg-white text-emerald-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Method Content */}
              <div className="mt-4">
                {method === 'card' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Card Number
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="0000 0000 0000 0000"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-emerald-600 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                          placeholder="MM/YY"
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-emerald-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          CVV
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="123"
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-emerald-600 focus:outline-none"
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Pre-filled with a Paystack-style test card for {fullName || 'your account'}.
                    </p>
                  </div>
                )}

                {method === 'bank_transfer' && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                    <p className="text-xs text-slate-600">
                      Transfer exactly <strong className="text-slate-900">₦{amount.toLocaleString()}</strong> to this temporary virtual account:
                    </p>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Bank Name</span>
                        <span className="font-semibold text-slate-900">Wema Bank (Simulated)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Account Name</span>
                        <span className="font-semibold text-slate-900">Great Minds / Paystack-Demo</span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-white border border-slate-200 px-3 py-2">
                        <div>
                          <span className="block text-[10px] uppercase text-slate-400">Account Number</span>
                          <span className="font-mono text-sm font-bold text-slate-900">9910482736</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy('acct', '9910482736')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          {copiedKey === 'acct' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          {copiedKey === 'acct' ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Expires in</span>
                        <span className="font-semibold text-amber-700">29:59 mins</span>
                      </div>
                    </div>
                  </div>
                )}

                {method === 'ussd' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Select Your Bank
                      </label>
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                      >
                        {USSD_BANKS.map((bank) => (
                          <option key={bank.code} value={bank.code}>
                            {bank.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <div>
                        <p className="text-[11px] text-slate-500">Dial this code on your phone:</p>
                        <p className="mt-0.5 font-mono text-base font-extrabold text-slate-900">
                          {activeUssd.ussd}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy('ussd', activeUssd.ussd)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        {copiedKey === 'ussd' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedKey === 'ussd' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Error Banner */}
              {errorMessage && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Demo Failure Toggle */}
              <label className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulateFailure}
                  onChange={(e) => setSimulateFailure(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-amber-400 text-amber-600 focus:ring-amber-500"
                />
                <span>Simulate a failed payment (for testing retry flow)</span>
              </label>

              {/* CTA */}
              <button
                type="button"
                onClick={handlePay}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 transition"
              >
                {state === 'failed' ? (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Retry Payment (₦{amount.toLocaleString()})
                  </>
                ) : method === 'card' ? (
                  `Pay ₦${amount.toLocaleString()}`
                ) : method === 'bank_transfer' ? (
                  "I've Sent the Money"
                ) : (
                  'Confirm USSD Payment'
                )}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Secured checkout simulation • Refundable if application is declined
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
