import type { InvoiceData } from '@/components/InvoiceModal';
import type {
  ApplicantGender,
  ApplicationStatus,
  IdDocumentType,
  MembershipApplication,
} from './types';

export const ANNUAL_SUBSCRIPTION_FEE = 3000;
export const APPLICATIONS_STORAGE_KEY = 'gm_membership_applications_v1';
export const CURRENT_APP_ID_KEY = 'gm_current_application_id_v1';
export const DRAFT_STORAGE_KEY = 'gm_application_draft_v1';

export interface BioDraftData {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: ApplicantGender | '';
  idType: IdDocumentType;
  idNumber: string;
  occupation: string;
  address: string;
  nextOfKin: string;
  nextOfKinPhone: string;
  avatarUrl: string | null;
  agreeBylaws: boolean;
}

export const EMPTY_BIO_DRAFT: BioDraftData = {
  fullName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  gender: '',
  idType: 'nin',
  idNumber: '',
  occupation: '',
  address: '',
  nextOfKin: '',
  nextOfKinPhone: '',
  avatarUrl: null,
  agreeBylaws: false,
};

export const ID_TYPE_LABELS: Record<IdDocumentType, string> = {
  nin: 'National Identity Number (NIN)',
  voters_card: "Permanent Voter's Card (PVC)",
  international_passport: 'International Passport',
  drivers_license: "Driver's License",
};

export const GENDER_LABELS: Record<ApplicantGender, string> = {
  male: 'Male',
  female: 'Female',
  prefer_not_to_say: 'Prefer not to say',
};

export const PAYMENT_METHOD_LABELS: Record<'card' | 'bank_transfer' | 'ussd', string> = {
  card: 'Card Payment',
  bank_transfer: 'Bank Transfer',
  ussd: 'USSD',
};

export const SEEDED_APPLICATIONS: MembershipApplication[] = [
  {
    id: 'app-seed-1',
    reference_id: 'GM-APP-2026-1041',
    full_name: 'Tunde Bakare',
    email: 'tunde.b@example.com',
    phone: '+234 803 456 7812',
    date_of_birth: '1991-05-14',
    gender: 'male',
    id_type: 'nin',
    id_number: '48291037465',
    occupation: 'Trader',
    address: '14 Allen Avenue, Ikeja, Lagos',
    next_of_kin: 'Adebisi Bakare',
    next_of_kin_phone: '+234 802 119 4401',
    agree_bylaws: true,
    password_set: true,
    subscription_amount: ANNUAL_SUBSCRIPTION_FEE,
    payment_status: 'paid',
    payment_method: 'card',
    payment_reference: 'PAY-GM-849201',
    paid_at: '2026-12-20T09:15:00Z',
    status: 'pending',
    created_at: '2026-12-20T09:10:00Z',
  },
  {
    id: 'app-seed-2',
    reference_id: 'GM-APP-2026-1042',
    full_name: 'Ngozi Nwosu',
    email: 'ngozi.n@example.com',
    phone: '+234 809 321 6650',
    date_of_birth: '1988-11-02',
    gender: 'female',
    id_type: 'voters_card',
    id_number: '90F5B12A8840',
    occupation: 'Teacher',
    address: '7 Independence Layout, Enugu',
    next_of_kin: 'Emeka Nwosu',
    next_of_kin_phone: '+234 806 551 9082',
    agree_bylaws: true,
    password_set: true,
    subscription_amount: ANNUAL_SUBSCRIPTION_FEE,
    payment_status: 'paid',
    payment_method: 'bank_transfer',
    payment_reference: 'PAY-GM-849354',
    paid_at: '2026-12-22T14:32:00Z',
    status: 'pending',
    created_at: '2026-12-22T14:25:00Z',
  },
];

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export function generateApplicationRef(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `GM-APP-${year}-${suffix}`;
}

export function generatePaymentRef(): string {
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `PAY-GM-${suffix}`;
}

export function loadApplications(): MembershipApplication[] {
  if (!isBrowser()) return SEEDED_APPLICATIONS;
  try {
    const raw = window.localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    if (!raw) return SEEDED_APPLICATIONS;
    const stored = JSON.parse(raw) as MembershipApplication[];
    if (!Array.isArray(stored) || stored.length === 0) return SEEDED_APPLICATIONS;
    return stored;
  } catch {
    return SEEDED_APPLICATIONS;
  }
}

export function saveApplications(apps: MembershipApplication[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(apps));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function upsertApplication(app: MembershipApplication): MembershipApplication[] {
  const existing = loadApplications();
  const index = existing.findIndex((item) => item.id === app.id);
  const updated =
    index >= 0
      ? existing.map((item) => (item.id === app.id ? app : item))
      : [app, ...existing];
  saveApplications(updated);
  return updated;
}

export function reviewApplication(
  id: string,
  status: Exclude<ApplicationStatus, 'pending'>,
  notes?: string
): MembershipApplication[] {
  const now = new Date();
  const expiresAt = new Date(now);
  expiresAt.setFullYear(expiresAt.getFullYear() + 1);

  const updated = loadApplications().map((app) => {
    if (app.id !== id) return app;
    return {
      ...app,
      status,
      review_notes: notes?.trim() || undefined,
      reviewed_at: now.toISOString(),
      payment_status: status === 'rejected' && app.payment_status === 'paid' ? 'refunded' : app.payment_status,
      subscription_expires_at: status === 'approved' ? expiresAt.toISOString() : undefined,
    };
  });
  saveApplications(updated);
  return updated;
}

export function loadCurrentApplicationId(): string | null {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(CURRENT_APP_ID_KEY);
  } catch {
    return null;
  }
}

export function saveCurrentApplicationId(id: string | null): void {
  if (!isBrowser()) return;
  try {
    if (id) {
      window.localStorage.setItem(CURRENT_APP_ID_KEY, id);
    } else {
      window.localStorage.removeItem(CURRENT_APP_ID_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadBioDraft(): BioDraftData | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    return { ...EMPTY_BIO_DRAFT, ...(JSON.parse(raw) as Partial<BioDraftData>) };
  } catch {
    return null;
  }
}

export function saveBioDraft(draft: BioDraftData): void {
  if (!isBrowser()) return;
  try {
    // Never store raw passwords in draft — only non-secret bio/KYC fields
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors (e.g., large avatar data URL)
  }
}

export function clearBioDraft(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function buildSubscriptionInvoice(app: MembershipApplication): InvoiceData {
  const dateSource = app.paid_at || app.created_at;
  const formattedDate = new Date(dateSource).toLocaleDateString('en-CA');
  return {
    id: `inv-${app.id}`,
    invoiceNumber: app.payment_reference || app.reference_id,
    date: formattedDate,
    customerName: app.full_name,
    customerEmail: app.email,
    category: 'Annual Subscription',
    description: `Annual Membership Subscription Fee (${new Date(dateSource).getFullYear()}/${new Date(dateSource).getFullYear() + 1})`,
    amount: app.subscription_amount,
    status: app.payment_status === 'paid' || app.payment_status === 'refunded' ? 'Paid' : 'Pending',
  };
}

export function formatShortDate(iso?: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
