// User/Ambassador Types
export interface User {
  id: string;
  name: string;
  phone: string;
  university: string;
  course: string;
  yearOfStudy: string;
  referralCode: string;
  balance: number;
  role: 'ambassador' | 'admin';
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Sale {
  id: string;
  userId: string;
  ambassadorName?: string;
  referralCode?: string;
  productName: string;
  customerName: string;
  customerPhone: string;
  amount: number;
  commission: number;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  screenshot?: string;
  rejectionReason?: string;
  createdAt: string;
  approvedAt?: string;
  paidAt?: string;
}

export interface Material {
  id: string;
  title: string;
  url: string;
  type: 'poster' | 'video' | 'priceList' | 'image';
  description?: string;
  createdAt: string;
}

export interface Payout {
  id: string;
  userId: string;
  ambassadorName?: string;
  amount: number;
  status: 'pending' | 'paid';
  createdAt: string;
  paidAt?: string;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  referralCode: string;
  totalSales: number;
  totalCommission: number;
  rank: number;
}

export interface DashboardStats {
  totalAmbassadors: number;
  totalSales: number;
  pendingSales: number;
  totalCommissions: number;
  dailySales: number;
  dailyCommissions: number;
}

// Form Types
export interface RegisterFormData {
  name: string;
  phone: string;
  university: string;
  course: string;
  yearOfStudy: string;
  password: string;
}

export interface SaleFormData {
  productName: string;
  customerName: string;
  customerPhone: string;
  amount: number;
  screenshot?: string;
}

export interface MaterialFormData {
  title: string;
  type: 'poster' | 'video' | 'priceList' | 'image';
  description?: string;
  file?: File;
}

// Product Types
export interface Product {
  id: string;
  name: string;
  price: number;
  commissionRate: number;
  category: string;
}
