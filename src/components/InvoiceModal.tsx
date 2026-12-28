'use client';

import { Printer, X } from 'lucide-react';

export interface InvoiceData {
  id: string;
  invoiceNumber: string;
  date: string;
  dueDate?: string;
  customerName: string;
  customerEmail: string;
  category: 'Contribution' | 'Loan Repayment' | 'Store Order' | 'Package Share' | 'Annual Subscription';
  description: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
}

export function InvoiceModal({
  invoice,
  onClose,
}: {
  invoice: InvoiceData | null;
  onClose: () => void;
}) {
  if (!invoice) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Great Minds, God&apos;s People Corp
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900">
              INVOICE #{invoice.invoiceNumber}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 print:hidden"
            aria-label="Close invoice"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 text-xs">
          <div>
            <p className="font-semibold text-slate-400 uppercase">Billed To</p>
            <p className="mt-1 font-bold text-slate-900">{invoice.customerName}</p>
            <p className="text-slate-600">{invoice.customerEmail}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-slate-400 uppercase">Invoice Date</p>
            <p className="mt-1 font-bold text-slate-900">{invoice.date}</p>
            <span
              className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                invoice.status === 'Paid'
                  ? 'bg-emerald-100 text-emerald-800'
                  : invoice.status === 'Pending'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {invoice.status}
            </span>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Category</th>
                <th className="px-4 py-2.5 font-semibold">Description</th>
                <th className="px-4 py-2.5 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-800">{invoice.category}</td>
                <td className="px-4 py-3 text-slate-600">{invoice.description}</td>
                <td className="px-4 py-3 text-right font-bold text-slate-900">
                  ₦{invoice.amount.toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-sm font-bold text-slate-700">Total Amount</span>
          <span className="text-xl font-extrabold text-emerald-700">
            ₦{invoice.amount.toLocaleString()}
          </span>
        </div>

        <div className="mt-6 flex justify-end gap-3 print:hidden">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}
