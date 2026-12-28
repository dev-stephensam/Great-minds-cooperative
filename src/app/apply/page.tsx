'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { z } from 'zod';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { InvoiceData, InvoiceModal } from '@/components/InvoiceModal';
import { PaymentCheckoutModal } from '@/components/PaymentCheckoutModal';
import {
  ANNUAL_SUBSCRIPTION_FEE,
  APPLICATIONS_STORAGE_KEY,
  BioDraftData,
  EMPTY_BIO_DRAFT,
  GENDER_LABELS,
  ID_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
  buildSubscriptionInvoice,
  clearBioDraft,
  formatShortDate,
  generateApplicationRef,
  loadApplications,
  loadBioDraft,
  loadCurrentApplicationId,
  saveBioDraft,
  saveCurrentApplicationId,
  upsertApplication,
} from '@/lib/applications-store';
import type {
  ApplicantGender,
  IdDocumentType,
  MembershipApplication,
  SubscriptionPaymentMethod,
} from '@/lib/types';

type Phase = 1 | 2 | 3;

const bioFormSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Please enter your full name.'),
    email: z.string().trim().email('Please enter a valid email address.'),
    phone: z
      .string()
      .trim()
      .min(10, 'Please enter a valid phone number (at least 10 digits).'),
    dateOfBirth: z
      .string()
      .min(1, 'Date of birth is required.')
      .refine((val) => {
        const dob = new Date(val);
        if (Number.isNaN(dob.getTime())) return false;
        const today = new Date();
        const age = today.getFullYear() - dob.getFullYear();
        const m = today.getMonth() - dob.getMonth();
        const exactAge = m < 0 || (m === 0 && today.getDate() < dob.getDate()) ? age - 1 : age;
        return exactAge >= 18;
      }, 'You must be at least 18 years old to apply.'),
    gender: z.enum(['male', 'female', 'prefer_not_to_say'], {
      message: 'Please select your gender.',
    }),
    idType: z.enum(['nin', 'voters_card', 'international_passport', 'drivers_license']),
    idNumber: z
      .string()
      .trim()
      .min(6, 'Please enter a valid ID number (minimum 6 characters).'),
    occupation: z.string().trim().min(2, 'Occupation is required.'),
    address: z.string().trim().optional(),
    nextOfKin: z.string().trim().min(2, 'Next of kin name is required.'),
    nextOfKinPhone: z
      .string()
      .trim()
      .min(10, 'Please enter a valid next of kin phone number.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
      .regex(/\d/, 'Password must include at least one number.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    agreeBylaws: z.literal(true, {
      message: 'You must agree to the cooperative bylaws to continue.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

const STEPS: { num: Phase; title: string; subtitle: string; icon: typeof UserPlus }[] = [
  { num: 1, title: 'Bio & KYC Form', subtitle: 'Personal details & password', icon: UserPlus },
  {
    num: 2,
    title: 'Annual Fee',
    subtitle: `₦${ANNUAL_SUBSCRIPTION_FEE.toLocaleString()} online payment`,
    icon: CreditCard,
  },
  { num: 3, title: 'Admin Approval', subtitle: 'Review & activation', icon: ShieldCheck },
];

export default function MembershipApplyPage() {
  const [hydrated, setHydrated] = useState(false);
  const [phase, setPhase] = useState<Phase>(1);
  const [form, setForm] = useState<BioDraftData>(EMPTY_BIO_DRAFT);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [avatarNote, setAvatarNote] = useState<string | null>(null);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<MembershipApplication | null>(null);
  const [invoiceModalData, setInvoiceModalData] = useState<InvoiceData | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Hydrate existing application or saved draft from localStorage on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const activeId = loadCurrentApplicationId();
      if (activeId) {
        const existing = loadApplications().find((a) => a.id === activeId);
        if (existing) {
          setSubmittedApp(existing);
          setPhase(3);
          setHydrated(true);
          return;
        }
      }
      const savedDraft = loadBioDraft();
      if (savedDraft) {
        setForm(savedDraft);
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Auto-save non-sensitive bio/KYC draft fields while in Phase 1 or 2
  useEffect(() => {
    if (!hydrated || phase === 3) return;
    saveBioDraft(form);
  }, [form, hydrated, phase]);

  // Listen for live admin updates across tabs
  useEffect(() => {
    if (!submittedApp) return;
    const syncStatus = () => {
      const latest = loadApplications().find((a) => a.id === submittedApp.id);
      if (latest) {
        setSubmittedApp(latest);
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === APPLICATIONS_STORAGE_KEY) {
        syncStatus();
      }
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', syncStatus);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', syncStatus);
    };
  }, [submittedApp]);

  const updateField = <K extends keyof BioDraftData>(key: K, value: BioDraftData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarNote(null);

    if (file.size > 400 * 1024) {
      updateField('avatarUrl', URL.createObjectURL(file));
      setAvatarNote('Large image previewed for this session only (under 400 KB recommended).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('avatarUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePhaseOneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = bioFormSchema.safeParse({
      ...form,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      setErrors(fieldErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setErrors({});
    setPhase(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePaymentSuccess = ({
    method,
    reference,
  }: {
    method: SubscriptionPaymentMethod;
    reference: string;
  }) => {
    const now = new Date().toISOString();
    const newApp: MembershipApplication = {
      id: `app-${Date.now()}`,
      reference_id: generateApplicationRef(),
      full_name: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      date_of_birth: form.dateOfBirth,
      gender: (form.gender || 'prefer_not_to_say') as ApplicantGender,
      id_type: form.idType,
      id_number: form.idNumber.trim(),
      occupation: form.occupation.trim(),
      address: form.address.trim() || undefined,
      next_of_kin: form.nextOfKin.trim(),
      next_of_kin_phone: form.nextOfKinPhone.trim(),
      avatar_url: form.avatarUrl && form.avatarUrl.startsWith('data:') ? form.avatarUrl : undefined,
      agree_bylaws: true,
      password_set: true,
      subscription_amount: ANNUAL_SUBSCRIPTION_FEE,
      payment_status: 'paid',
      payment_method: method,
      payment_reference: reference,
      paid_at: now,
      status: 'pending',
      created_at: now,
    };

    upsertApplication(newApp);
    saveCurrentApplicationId(newApp.id);
    clearBioDraft();
    setPassword('');
    setConfirmPassword('');
    setCheckoutOpen(false);
    setSubmittedApp(newApp);
    setPhase(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleManualRefreshStatus = () => {
    if (!submittedApp) return;
    const latest = loadApplications().find((a) => a.id === submittedApp.id);
    if (latest) {
      setSubmittedApp(latest);
    }
  };

  const handleStartNewApplication = () => {
    saveCurrentApplicationId(null);
    clearBioDraft();
    setSubmittedApp(null);
    setForm(EMPTY_BIO_DRAFT);
    setPassword('');
    setConfirmPassword('');
    setErrors({});
    setPhase(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyRef = async (ref: string) => {
    try {
      await navigator.clipboard.writeText(ref);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const pwHasLength = password.length >= 8;
  const pwHasUpper = /[A-Z]/.test(password);
  const pwHasNumber = /\d/.test(password);

  const initials = (form.fullName || submittedApp?.full_name || 'GM')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {/* Page Heading */}
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5" />
            Membership Registration
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            Join Great Minds, God&apos;s People Corp
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Complete the three quick steps below to become a verified cooperative member.
          </p>
        </div>

        {/* Modern 3-Phase Stepper */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
          <ol className="flex items-start justify-between gap-2 sm:gap-4">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isCompleted = phase > step.num || (step.num === 3 && submittedApp?.status === 'approved');
              const isActive = phase === step.num && !isCompleted;
              const canJumpBack = step.num === 1 && phase === 2;

              return (
                <li key={step.num} className="flex flex-1 items-start">
                  <button
                    type="button"
                    disabled={!canJumpBack}
                    onClick={() => canJumpBack && setPhase(1)}
                    className={`flex flex-1 flex-col items-center text-center transition ${
                      canJumpBack ? 'cursor-pointer hover:opacity-85' : 'cursor-default'
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 font-bold transition ${
                        isCompleted
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : isActive
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-700 ring-4 ring-emerald-100'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                      }`}
                    >
                      {isCompleted ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                    </div>
                    <span
                      className={`mt-2.5 text-xs sm:text-sm font-bold ${
                        isCompleted || isActive ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      <span className="hidden sm:inline">{step.num}. </span>
                      {step.title}
                    </span>
                    <span className="mt-0.5 hidden sm:block text-[11px] text-slate-500">
                      {step.subtitle}
                    </span>
                  </button>
                  {idx < STEPS.length - 1 && (
                    <div className="mt-5 h-0.5 flex-1 max-w-[80px] rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full bg-emerald-700 transition-all duration-300 ${
                          phase > step.num ? 'w-full' : 'w-0'
                        }`}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* Loading skeleton prior to localStorage hydration */}
        {!hydrated ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
            </div>
          </div>
        ) : (
          <div className="mt-6">
            {/* ========================= PHASE 1: BIO & KYC FORM ========================= */}
            {phase === 1 && (
              <form
                onSubmit={handlePhaseOneSubmit}
                noValidate
                className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <UserPlus className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">Phase 1: Bio &amp; KYC Details</h2>
                      <p className="text-xs text-slate-500">
                        Fill in your personal profile, ID details, and choose your account password.
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    Step 1 of 3
                  </span>
                </div>

                {Object.keys(errors).length > 0 && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                    Please fix the highlighted fields below before continuing to payment.
                  </div>
                )}

                {/* Section: Personal Profile */}
                <section className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                    Personal Information
                  </h3>

                  {/* Optional Profile Picture */}
                  <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white">
                      {form.avatarUrl ? (
                        <img
                          src={form.avatarUrl}
                          alt="Profile preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Upload className="h-6 w-6 text-slate-400" />
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700">
                        Profile Picture <span className="font-normal text-slate-400">(Optional)</span>
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="mt-1 text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                      />
                      {avatarNote && <p className="mt-1 text-[11px] text-amber-700">{avatarNote}</p>}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Full Name *</label>
                      <input
                        type="text"
                        value={form.fullName}
                        onChange={(e) => updateField('fullName', e.target.value)}
                        placeholder="e.g. Adaeze Okafor"
                        className={`mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                          errors.fullName
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-300 focus:border-emerald-600'
                        }`}
                      />
                      {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700">Email Address *</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="you@example.com"
                        className={`mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                          errors.email
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-300 focus:border-emerald-600'
                        }`}
                      />
                      {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700">Phone Number *</label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder="+234 800 000 0000"
                        className={`mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                          errors.phone
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-300 focus:border-emerald-600'
                        }`}
                      />
                      {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700">Occupation *</label>
                      <input
                        type="text"
                        value={form.occupation}
                        onChange={(e) => updateField('occupation', e.target.value)}
                        placeholder="e.g. Business Owner"
                        className={`mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                          errors.occupation
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-300 focus:border-emerald-600'
                        }`}
                      />
                      {errors.occupation && (
                        <p className="mt-1 text-xs text-red-600">{errors.occupation}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700">Date of Birth *</label>
                      <input
                        type="date"
                        value={form.dateOfBirth}
                        onChange={(e) => updateField('dateOfBirth', e.target.value)}
                        className={`mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                          errors.dateOfBirth
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-300 focus:border-emerald-600'
                        }`}
                      />
                      {errors.dateOfBirth && (
                        <p className="mt-1 text-xs text-red-600">{errors.dateOfBirth}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700">Gender *</label>
                      <select
                        value={form.gender}
                        onChange={(e) => updateField('gender', e.target.value as ApplicantGender | '')}
                        className={`mt-1 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none ${
                          errors.gender
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-300 focus:border-emerald-600'
                        }`}
                      >
                        <option value="">Select gender</option>
                        <option value="female">Female</option>
                        <option value="male">Male</option>
                        <option value="prefer_not_to_say">Prefer not to say</option>
                      </select>
                      {errors.gender && <p className="mt-1 text-xs text-red-600">{errors.gender}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Residential Address <span className="font-normal text-slate-400">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => updateField('address', e.target.value)}
                      placeholder="Street, City, State"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </section>

                {/* Section: KYC Identity Verification */}
                <section className="space-y-4 border-t border-slate-100 pt-6">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                      Identity Verification (KYC)
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Used by cooperative admins to verify your membership application.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">ID Document Type *</label>
                      <select
                        value={form.idType}
                        onChange={(e) => updateField('idType', e.target.value as IdDocumentType)}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                      >
                        {(Object.entries(ID_TYPE_LABELS) as [IdDocumentType, string][]).map(
                          ([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700">ID Number *</label>
                      <input
                        type="text"
                        value={form.idNumber}
                        onChange={(e) => updateField('idNumber', e.target.value)}
                        placeholder={form.idType === 'nin' ? 'e.g. 48291037465' : 'Enter document number'}
                        className={`mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono focus:outline-none ${
                          errors.idNumber
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-300 focus:border-emerald-600'
                        }`}
                      />
                      {errors.idNumber && <p className="mt-1 text-xs text-red-600">{errors.idNumber}</p>}
                    </div>
                  </div>
                </section>

                {/* Section: Next of Kin */}
                <section className="space-y-4 border-t border-slate-100 pt-6">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                    Next of Kin
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Next of Kin Name *</label>
                      <input
                        type="text"
                        value={form.nextOfKin}
                        onChange={(e) => updateField('nextOfKin', e.target.value)}
                        placeholder="Full name"
                        className={`mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                          errors.nextOfKin
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-300 focus:border-emerald-600'
                        }`}
                      />
                      {errors.nextOfKin && (
                        <p className="mt-1 text-xs text-red-600">{errors.nextOfKin}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Next of Kin Phone *</label>
                      <input
                        type="tel"
                        value={form.nextOfKinPhone}
                        onChange={(e) => updateField('nextOfKinPhone', e.target.value)}
                        placeholder="+234 800 000 0000"
                        className={`mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                          errors.nextOfKinPhone
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-300 focus:border-emerald-600'
                        }`}
                      />
                      {errors.nextOfKinPhone && (
                        <p className="mt-1 text-xs text-red-600">{errors.nextOfKinPhone}</p>
                      )}
                    </div>
                  </div>
                </section>

                {/* Section: Account Password Setup */}
                <section className="space-y-4 border-t border-slate-100 pt-6">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                        <Lock className="h-4 w-4 text-emerald-700" />
                        Create Account Password
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Your login activates once an admin approves your application. For your security, passwords are not saved in browser storage.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Password *</label>
                      <div className="relative mt-1">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errors.password) {
                              setErrors((prev) => {
                                const next = { ...prev };
                                delete next.password;
                                return next;
                              });
                            }
                          }}
                          placeholder="Create a strong password"
                          autoComplete="new-password"
                          className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm focus:outline-none ${
                            errors.password
                              ? 'border-red-400 focus:border-red-500'
                              : 'border-slate-300 focus:border-emerald-600'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700">Confirm Password *</label>
                      <div className="relative mt-1">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            if (errors.confirmPassword) {
                              setErrors((prev) => {
                                const next = { ...prev };
                                delete next.confirmPassword;
                                return next;
                              });
                            }
                          }}
                          placeholder="Re-enter your password"
                          autoComplete="new-password"
                          className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm focus:outline-none ${
                            errors.confirmPassword
                              ? 'border-red-400 focus:border-red-500'
                              : 'border-slate-300 focus:border-emerald-600'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        >
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>
                      )}
                    </div>
                  </div>

                  {/* Password Rule Pills */}
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    {[
                      { ok: pwHasLength, label: '8+ characters' },
                      { ok: pwHasUpper, label: '1 uppercase letter' },
                      { ok: pwHasNumber, label: '1 number' },
                    ].map((rule) => (
                      <span
                        key={rule.label}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium ${
                          rule.ok
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                        {rule.label}
                      </span>
                    ))}
                  </div>
                </section>

                {/* Bylaws Agreement */}
                <div className="border-t border-slate-100 pt-6">
                  <label className="flex items-start gap-2.5 text-sm text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.agreeBylaws}
                      onChange={(e) => updateField('agreeBylaws', e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                    <span>
                      I agree to abide by the cooperative bylaws of{' '}
                      <strong>Great Minds, God&apos;s People Corp</strong> and understand that membership activation requires the ₦{ANNUAL_SUBSCRIPTION_FEE.toLocaleString()} annual subscription fee and admin approval.
                    </span>
                  </label>
                  {errors.agreeBylaws && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.agreeBylaws}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Link href="/" className="text-sm font-medium text-slate-500 hover:text-slate-700">
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 transition"
                  >
                    Continue to Subscription Fee (₦{ANNUAL_SUBSCRIPTION_FEE.toLocaleString()})
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}

            {/* ========================= PHASE 2: ANNUAL SUBSCRIPTION FEE ========================= */}
            {phase === 2 && (
              <div className="grid gap-6 lg:grid-cols-5">
                {/* Payment Summary Card */}
                <div className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                        <CreditCard className="h-6 w-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-slate-900">Phase 2: Annual Subscription</h2>
                        <p className="text-xs text-slate-500">One-year cooperative membership fee</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                      Step 2 of 3
                    </span>
                  </div>

                  {/* Fee Breakdown */}
                  <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <div className="flex items-center justify-between text-sm text-slate-600">
                      <span>Annual Membership Subscription (12 months)</span>
                      <span className="font-semibold text-slate-900">
                        ₦{ANNUAL_SUBSCRIPTION_FEE.toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-sm text-slate-600">
                      <span>Online Processing Surcharge</span>
                      <span className="font-semibold text-emerald-700">₦0</span>
                    </div>
                    <hr className="my-4 border-slate-200" />
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold text-slate-900">Total Due Now</span>
                      <span className="text-2xl font-extrabold text-emerald-700">
                        ₦{ANNUAL_SUBSCRIPTION_FEE.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* What's Included */}
                  <div className="mt-6">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Included with Membership
                    </p>
                    <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 text-xs text-slate-700">
                      {[
                        'Member-discounted mini-store prices',
                        'Pro-rata annual interest dividends',
                        'Access to goal-based savings packages',
                        'Lower-interest cooperative loans (5%)',
                      ].map((benefit) => (
                        <li key={benefit} className="flex items-center gap-2">
                          <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Refund Policy Callout */}
                  <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <p>
                      <strong>100% Refundable Guarantee:</strong> Once paid, your application goes straight to our admin review queue. If your application is not approved, your ₦{ANNUAL_SUBSCRIPTION_FEE.toLocaleString()} subscription fee is refunded in full.
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setPhase(1);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Edit Bio
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheckoutOpen(true)}
                      className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 transition"
                    >
                      <Lock className="h-4 w-4" />
                      Pay ₦{ANNUAL_SUBSCRIPTION_FEE.toLocaleString()} Online
                    </button>
                  </div>

                  <p className="mt-3 text-[11px] text-slate-400">
                    Pay securely via Card, Bank Transfer, or USSD inside our simulated checkout.
                  </p>
                </div>

                {/* Applicant Summary Sidebar */}
                <aside className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">Applicant Summary</h3>
                    <button
                      type="button"
                      onClick={() => setPhase(1)}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
                      {form.avatarUrl ? (
                        <img src={form.avatarUrl} alt={form.fullName} className="h-full w-full object-cover" />
                      ) : (
                        initials
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{form.fullName}</p>
                      <p className="truncate text-xs text-slate-500">{form.email}</p>
                    </div>
                  </div>

                  <dl className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Phone</dt>
                      <dd className="font-medium text-slate-900">{form.phone}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Date of Birth</dt>
                      <dd className="font-medium text-slate-900">{form.dateOfBirth}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Gender</dt>
                      <dd className="font-medium text-slate-900">
                        {form.gender ? GENDER_LABELS[form.gender] : '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Occupation</dt>
                      <dd className="font-medium text-slate-900">{form.occupation}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">ID Type</dt>
                      <dd className="text-right font-medium text-slate-900">
                        {ID_TYPE_LABELS[form.idType].split(' (')[0]}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">ID Number</dt>
                      <dd className="font-mono font-semibold text-slate-900">{form.idNumber}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Next of Kin</dt>
                      <dd className="font-medium text-slate-900">{form.nextOfKin}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Password</dt>
                      <dd className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                      </dd>
                    </div>
                  </dl>
                </aside>
              </div>
            )}

            {/* ========================= PHASE 3: WAIT FOR ADMIN APPROVAL ========================= */}
            {phase === 3 && submittedApp && (
              <div className="space-y-6">
                {/* Status Hero Card */}
                <div
                  className={`rounded-2xl border bg-white p-6 sm:p-8 shadow-sm ${
                    submittedApp.status === 'approved'
                      ? 'border-emerald-200'
                      : submittedApp.status === 'rejected'
                      ? 'border-red-200'
                      : 'border-amber-200'
                  }`}
                >
                  <div className="flex flex-col items-center text-center">
                    <div
                      className={`flex h-16 w-16 items-center justify-center rounded-full ${
                        submittedApp.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : submittedApp.status === 'rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {submittedApp.status === 'approved' ? (
                        <CheckCircle2 className="h-9 w-9" />
                      ) : submittedApp.status === 'rejected' ? (
                        <XCircle className="h-9 w-9" />
                      ) : (
                        <Clock className="h-9 w-9" />
                      )}
                    </div>

                    <span
                      className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                        submittedApp.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : submittedApp.status === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {submittedApp.status === 'pending'
                        ? 'Pending Admin Approval'
                        : submittedApp.status === 'approved'
                        ? 'Membership Approved'
                        : 'Application Declined'}
                    </span>

                    <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                      {submittedApp.status === 'approved'
                        ? `Welcome aboard, ${submittedApp.full_name}!`
                        : submittedApp.status === 'rejected'
                        ? 'Your application was not approved'
                        : 'Application Submitted — Awaiting Review'}
                    </h2>

                    <p className="mt-2 max-w-xl text-sm text-slate-600">
                      {submittedApp.status === 'approved'
                        ? `Your cooperative membership is now active through ${formatShortDate(submittedApp.subscription_expires_at)}. Sign in with ${submittedApp.email} and the password you created.`
                        : submittedApp.status === 'rejected'
                        ? `Your ₦${submittedApp.subscription_amount.toLocaleString()} annual subscription fee has been marked for full refund. Please review the admin note below if provided.`
                        : `Thank you, ${submittedApp.full_name}. We've received your bio details and ₦${submittedApp.subscription_amount.toLocaleString()} annual subscription payment. Our admin team is reviewing your application and will activate your account once approved.`}
                    </p>

                    {/* Reference ID Pill */}
                    <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs">
                      <span className="text-slate-500">Application Ref:</span>
                      <span className="font-mono font-bold text-slate-900">
                        {submittedApp.reference_id}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyRef(submittedApp.reference_id)}
                        className="ml-1 inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-slate-200 hover:bg-emerald-50"
                      >
                        {copiedRef ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        {copiedRef ? 'Copied' : 'Copy'}
                      </button>
                    </div>

                    {/* Admin Note */}
                    {submittedApp.review_notes && (
                      <div className="mt-4 w-full max-w-lg rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs">
                        <p className="font-bold uppercase tracking-wide text-slate-500">Admin Note</p>
                        <p className="mt-1 text-slate-800">{submittedApp.review_notes}</p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      {submittedApp.status === 'approved' && (
                        <Link
                          href="/login"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 transition"
                        >
                          Go to Login
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => setInvoiceModalData(buildSubscriptionInvoice(submittedApp))}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                      >
                        <FileText className="h-4 w-4 text-emerald-700" />
                        View / Print Receipt
                      </button>
                      {submittedApp.status === 'pending' && (
                        <button
                          type="button"
                          onClick={handleManualRefreshStatus}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                        >
                          <RefreshCw className="h-4 w-4" />
                          Refresh Status
                        </button>
                      )}
                      {submittedApp.status === 'rejected' && (
                        <button
                          type="button"
                          onClick={handleStartNewApplication}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 transition"
                        >
                          Submit New Application
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress Timeline + Submitted Details */}
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-900">Registration Timeline</h3>
                    <ol className="mt-4 space-y-4 text-xs">
                      <li className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <p className="font-bold text-slate-900">Bio &amp; KYC Form Submitted</p>
                          <p className="text-slate-500">{formatShortDate(submittedApp.created_at)}</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <p className="font-bold text-slate-900">
                            ₦{submittedApp.subscription_amount.toLocaleString()} Annual Fee{' '}
                            {submittedApp.payment_status === 'refunded' ? '(Refunded)' : 'Paid'}
                          </p>
                          <p className="text-slate-500">
                            {submittedApp.payment_method
                              ? PAYMENT_METHOD_LABELS[submittedApp.payment_method]
                              : 'Online Payment'}{' '}
                            &bull; Ref: <span className="font-mono">{submittedApp.payment_reference}</span>
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                            submittedApp.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-700'
                              : submittedApp.status === 'rejected'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {submittedApp.status === 'approved' ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : submittedApp.status === 'rejected' ? (
                            <XCircle className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <div>
                          <p className="font-bold text-slate-900">Admin Verification &amp; Approval</p>
                          <p className="text-slate-500">
                            {submittedApp.status === 'pending'
                              ? 'In progress — usually reviewed within 24–48 hours.'
                              : `${submittedApp.status === 'approved' ? 'Approved' : 'Declined'} on ${formatShortDate(submittedApp.reviewed_at)}`}
                          </p>
                        </div>
                      </li>
                    </ol>

                    {submittedApp.status === 'pending' && (
                      <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
                        <span className="font-semibold">Demo tip:</span> Open the{' '}
                        <Link href="/admin" className="font-bold underline hover:text-emerald-700">
                          Admin Console → Applications
                        </Link>{' '}
                        to approve or decline this application and watch this page update live.
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">Submitted Summary</h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          submittedApp.payment_status === 'refunded'
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {submittedApp.payment_status === 'refunded'
                          ? 'Refunded'
                          : `Paid — ₦${submittedApp.subscription_amount.toLocaleString()}`}
                      </span>
                    </div>

                    <dl className="mt-4 space-y-2.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Full Name</dt>
                        <dd className="font-semibold text-slate-900">{submittedApp.full_name}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Email</dt>
                        <dd className="font-medium text-slate-900">{submittedApp.email}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Phone</dt>
                        <dd className="font-medium text-slate-900">{submittedApp.phone}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Occupation</dt>
                        <dd className="font-medium text-slate-900">{submittedApp.occupation}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">KYC ID</dt>
                        <dd className="font-mono font-medium text-slate-900">
                          {submittedApp.id_type.toUpperCase().replace('_', ' ')} • {submittedApp.id_number}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Next of Kin</dt>
                        <dd className="font-medium text-slate-900">
                          {submittedApp.next_of_kin} ({submittedApp.next_of_kin_phone})
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                      <Link href="/" className="font-semibold text-slate-600 hover:text-slate-900">
                        Back to Home
                      </Link>
                      <button
                        type="button"
                        onClick={handleStartNewApplication}
                        className="font-semibold text-emerald-700 hover:underline"
                      >
                        Start another application
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Online Checkout Modal (Phase 2) */}
      <PaymentCheckoutModal
        open={checkoutOpen}
        amount={ANNUAL_SUBSCRIPTION_FEE}
        email={form.email}
        fullName={form.fullName}
        onClose={() => setCheckoutOpen(false)}
        onSuccess={handlePaymentSuccess}
      />

      {/* Receipt / Invoice Modal */}
      <InvoiceModal invoice={invoiceModalData} onClose={() => setInvoiceModalData(null)} />
    </div>
  );
}
