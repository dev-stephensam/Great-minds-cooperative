'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, ShieldCheck, ShoppingBag, LayoutDashboard, UserPlus } from 'lucide-react';

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white font-bold shadow-sm">
            GM
          </div>
          <div>
            <span className="block text-base font-bold leading-tight text-slate-900">
              Great Minds Cooperative
            </span>
            <span className="block text-xs font-medium text-emerald-700">
              God&apos;s People Corp
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/dashboard/contributions" className="text-sm font-medium text-slate-600 hover:text-emerald-700 transition">
            Packages
          </Link>
          <Link href="/store" className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700 transition">
            <ShoppingBag className="h-4 w-4" />
            Store
          </Link>
          <Link href="/loans/apply" className="text-sm font-medium text-slate-600 hover:text-emerald-700 transition">
            Loans
          </Link>
          <Link href="/dashboard" className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700 transition">
            <LayoutDashboard className="h-4 w-4" />
            Member Portal
          </Link>
          <Link href="/admin" className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700 transition">
            <ShieldCheck className="h-4 w-4" />
            Admin
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
          >
            Sign In
          </Link>
          <Link
            href="/apply"
            className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
          >
            <UserPlus className="h-4 w-4" />
            Join Cooperative
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link href="/dashboard/contributions" onClick={() => setOpen(false)} className="text-sm font-medium text-slate-700">
              Goal Packages
            </Link>
            <Link href="/store" onClick={() => setOpen(false)} className="text-sm font-medium text-slate-700">
              Cooperative Store
            </Link>
            <Link href="/loans/apply" onClick={() => setOpen(false)} className="text-sm font-medium text-slate-700">
              Apply for Loan
            </Link>
            <Link href="/dashboard" onClick={() => setOpen(false)} className="text-sm font-medium text-slate-700">
              Member Portal
            </Link>
            <Link href="/admin" onClick={() => setOpen(false)} className="text-sm font-medium text-slate-700">
              Admin Console
            </Link>
            <hr className="border-slate-100" />
            <Link href="/login" onClick={() => setOpen(false)} className="text-sm font-semibold text-slate-700">
              Sign In
            </Link>
            <Link
              href="/apply"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-center text-sm font-semibold text-white"
            >
              Join Cooperative
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
