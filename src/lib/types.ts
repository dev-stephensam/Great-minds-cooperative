export type UserRole = 'member' | 'sub_admin' | 'super_admin';
export type AdminPermission = 'loans' | 'contributions' | 'store' | 'notifications' | 'members';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  role: UserRole;
  admin_permissions: AdminPermission[];
  status: 'pending' | 'active' | 'suspended';
  wallet_balance: number;
  total_contributed: number;
  created_at: string;
}

export interface ContributionCampaign {
  id: string;
  title: string;
  description: string;
  cover_image_url?: string;
  gallery_urls?: string[];
  target_amount: number;
  current_amount: number;
  price_per_portion?: number;
  max_participants?: number;
  participants_count?: number;
  opted_in?: boolean;
  my_portions?: number;
  deadline?: string;
  status: 'active' | 'completed' | 'closed';
}

export interface Loan {
  id: string;
  applicant_name: string;
  applicant_email: string;
  applicant_phone: string;
  is_member: boolean;
  guarantor_name?: string;
  purpose: string;
  principal_amount: number;
  interest_rate: number;
  duration_months: number;
  total_repayable: number;
  amount_repaid: number;
  status: 'pending' | 'approved' | 'active' | 'completed' | 'rejected';
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  regular_price: number;
  member_price: number;
  stock_quantity: number;
  image_url?: string;
  category: string;
  is_active: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  channel: 'in_app' | 'email' | 'sms';
  is_read: boolean;
  created_at: string;
}

export type ApplicationStatus = 'pending' | 'approved' | 'rejected';
export type SubscriptionPaymentStatus = 'unpaid' | 'paid' | 'refunded';
export type SubscriptionPaymentMethod = 'card' | 'bank_transfer' | 'ussd';
export type IdDocumentType = 'nin' | 'voters_card' | 'international_passport' | 'drivers_license';
export type ApplicantGender = 'male' | 'female' | 'prefer_not_to_say';

export interface MembershipApplication {
  id: string;
  reference_id: string;
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: ApplicantGender;
  id_type: IdDocumentType;
  id_number: string;
  occupation: string;
  address?: string;
  next_of_kin: string;
  next_of_kin_phone: string;
  avatar_url?: string;
  agree_bylaws: boolean;
  password_set: boolean;
  subscription_amount: number;
  payment_status: SubscriptionPaymentStatus;
  payment_method?: SubscriptionPaymentMethod;
  payment_reference?: string;
  paid_at?: string;
  subscription_expires_at?: string;
  status: ApplicationStatus;
  review_notes?: string;
  reviewed_at?: string;
  created_at: string;
}
