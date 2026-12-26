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
