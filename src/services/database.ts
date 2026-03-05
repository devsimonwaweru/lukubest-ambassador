import type { User, Sale, Material, Payout, LeaderboardEntry, Product, DashboardStats } from '@/types';

// Database Keys
const DB_KEYS = {
  USERS: 'luku_users',
  SALES: 'luku_sales',
  MATERIALS: 'luku_materials',
  PAYOUTS: 'luku_payouts',
  PRODUCTS: 'luku_products',
  CURRENT_USER: 'luku_current_user',
  OTP_STORAGE: 'luku_otp',
};

// Generate UUID
export const generateId = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

// Generate Referral Code
export const generateReferralCode = (name: string): string => {
  const first3Letters = name.slice(0, 3).toUpperCase();
  const random3Digits = Math.floor(100 + Math.random() * 900);
  return `LUKU-${first3Letters}${random3Digits}`;
};

// Initialize Database with Sample Data
export const initializeDatabase = (): void => {
  // Check if already initialized
  if (localStorage.getItem(DB_KEYS.USERS)) return;

  // Create default admin
  const adminUser: User = {
    id: generateId(),
    name: 'Admin User',
    phone: '254712345678',
    university: 'Meru University',
    course: 'Administration',
    yearOfStudy: 'N/A',
    referralCode: 'LUKU-ADM001',
    balance: 0,
    role: 'admin',
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  // Create sample products
  const products: Product[] = [
    { id: generateId(), name: 'Luku Best T-Shirt', price: 1500, commissionRate: 0.1, category: 'Apparel' },
    { id: generateId(), name: 'Luku Best Hoodie', price: 2500, commissionRate: 0.15, category: 'Apparel' },
    { id: generateId(), name: 'Luku Best Cap', price: 800, commissionRate: 0.1, category: 'Accessories' },
    { id: generateId(), name: 'Luku Best Bag', price: 2000, commissionRate: 0.12, category: 'Accessories' },
    { id: generateId(), name: 'Luku Best Water Bottle', price: 600, commissionRate: 0.08, category: 'Accessories' },
    { id: generateId(), name: 'Luku Best Notebook', price: 400, commissionRate: 0.1, category: 'Stationery' },
    { id: generateId(), name: 'Luku Best Pen Set', price: 350, commissionRate: 0.1, category: 'Stationery' },
    { id: generateId(), name: 'Luku Best Phone Case', price: 900, commissionRate: 0.12, category: 'Tech' },
  ];

  // Create sample materials
  const materials: Material[] = [
    {
      id: generateId(),
      title: 'Luku Best Product Catalog 2024',
      url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80',
      type: 'poster',
      description: 'Complete product catalog with all items and prices',
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: 'Brand Guidelines',
      url: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=800&q=80',
      type: 'poster',
      description: 'Official brand colors, logos, and usage guidelines',
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: 'Promotional Video',
      url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800&q=80',
      type: 'video',
      description: 'Share this video on your social media',
      createdAt: new Date().toISOString(),
    },
  ];

  localStorage.setItem(DB_KEYS.USERS, JSON.stringify([adminUser]));
  localStorage.setItem(DB_KEYS.PRODUCTS, JSON.stringify(products));
  localStorage.setItem(DB_KEYS.MATERIALS, JSON.stringify(materials));
  localStorage.setItem(DB_KEYS.SALES, JSON.stringify([]));
  localStorage.setItem(DB_KEYS.PAYOUTS, JSON.stringify([]));
};

// User Operations
export const getUsers = (): User[] => {
  const data = localStorage.getItem(DB_KEYS.USERS);
  return data ? JSON.parse(data) : [];
};

export const getUserById = (id: string): User | null => {
  const users = getUsers();
  return users.find((u) => u.id === id) || null;
};

export const getUserByPhone = (phone: string): User | null => {
  const users = getUsers();
  return users.find((u) => u.phone === phone) || null;
};

export const getUserByReferralCode = (code: string): User | null => {
  const users = getUsers();
  return users.find((u) => u.referralCode === code) || null;
};

export const createUser = (userData: Omit<User, 'id' | 'referralCode' | 'balance' | 'role' | 'status' | 'createdAt'>): User => {
  const users = getUsers();
  const newUser: User = {
    ...userData,
    id: generateId(),
    referralCode: generateReferralCode(userData.name),
    balance: 0,
    role: 'ambassador',
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
  return newUser;
};

export const updateUser = (id: string, updates: Partial<User>): User | null => {
  const users = getUsers();
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return null;
  users[index] = { ...users[index], ...updates };
  localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
  return users[index];
};

export const addToBalance = (userId: string, amount: number): User | null => {
  const user = getUserById(userId);
  if (!user) return null;
  return updateUser(userId, { balance: user.balance + amount });
};

// Sale Operations
export const getSales = (): Sale[] => {
  const data = localStorage.getItem(DB_KEYS.SALES);
  return data ? JSON.parse(data) : [];
};

export const getSalesByUserId = (userId: string): Sale[] => {
  const sales = getSales();
  return sales.filter((s) => s.userId === userId).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getPendingSales = (): Sale[] => {
  const sales = getSales();
  const users = getUsers();
  return sales
    .filter((s) => s.status === 'pending')
    .map((s) => ({
      ...s,
      ambassadorName: users.find((u) => u.id === s.userId)?.name,
      referralCode: users.find((u) => u.id === s.userId)?.referralCode,
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getApprovedSales = (): Sale[] => {
  const sales = getSales();
  return sales.filter((s) => s.status === 'approved' || s.status === 'paid');
};

export const createSale = (saleData: Omit<Sale, 'id' | 'commission' | 'status' | 'createdAt'>): Sale => {
  const sales = getSales();
  const products = getProducts();
  const product = products.find((p) => p.name === saleData.productName);
  const commission = product ? saleData.amount * product.commissionRate : saleData.amount * 0.1;

  const newSale: Sale = {
    ...saleData,
    id: generateId(),
    commission: Math.round(commission),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  sales.push(newSale);
  localStorage.setItem(DB_KEYS.SALES, JSON.stringify(sales));
  return newSale;
};

export const approveSale = (saleId: string): Sale | null => {
  const sales = getSales();
  const index = sales.findIndex((s) => s.id === saleId);
  if (index === -1) return null;
  
  sales[index] = { 
    ...sales[index], 
    status: 'approved',
    approvedAt: new Date().toISOString(),
  };
  localStorage.setItem(DB_KEYS.SALES, JSON.stringify(sales));
  
  // Add commission to user balance
  addToBalance(sales[index].userId, sales[index].commission);
  
  return sales[index];
};

export const rejectSale = (saleId: string, reason?: string): Sale | null => {
  const sales = getSales();
  const index = sales.findIndex((s) => s.id === saleId);
  if (index === -1) return null;
  sales[index] = { 
    ...sales[index], 
    status: 'rejected',
    rejectionReason: reason,
  };
  localStorage.setItem(DB_KEYS.SALES, JSON.stringify(sales));
  return sales[index];
};

export const markSaleAsPaid = (saleId: string): Sale | null => {
  const sales = getSales();
  const index = sales.findIndex((s) => s.id === saleId);
  if (index === -1) return null;
  sales[index] = { 
    ...sales[index], 
    status: 'paid',
    paidAt: new Date().toISOString(),
  };
  localStorage.setItem(DB_KEYS.SALES, JSON.stringify(sales));
  return sales[index];
};

// Material Operations
export const getMaterials = (): Material[] => {
  const data = localStorage.getItem(DB_KEYS.MATERIALS);
  return data ? JSON.parse(data) : [];
};

export const createMaterial = (materialData: Omit<Material, 'id' | 'createdAt'>): Material => {
  const materials = getMaterials();
  const newMaterial: Material = {
    ...materialData,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  materials.push(newMaterial);
  localStorage.setItem(DB_KEYS.MATERIALS, JSON.stringify(materials));
  return newMaterial;
};

export const deleteMaterial = (id: string): boolean => {
  const materials = getMaterials();
  const filtered = materials.filter((m) => m.id !== id);
  if (filtered.length === materials.length) return false;
  localStorage.setItem(DB_KEYS.MATERIALS, JSON.stringify(filtered));
  return true;
};

// Product Operations
export const getProducts = (): Product[] => {
  const data = localStorage.getItem(DB_KEYS.PRODUCTS);
  return data ? JSON.parse(data) : [];
};

export const getProductNames = (): string[] => {
  const products = getProducts();
  return products.map((p) => p.name);
};

// Payout Operations
export const getPayouts = (): Payout[] => {
  const data = localStorage.getItem(DB_KEYS.PAYOUTS);
  return data ? JSON.parse(data) : [];
};

export const getPayoutsByUserId = (userId: string): Payout[] => {
  const payouts = getPayouts();
  return payouts.filter((p) => p.userId === userId);
};

export const createPayout = (userId: string, amount: number): Payout => {
  const payouts = getPayouts();
  const users = getUsers();
  const user = users.find((u) => u.id === userId);
  
  const newPayout: Payout = {
    id: generateId(),
    userId,
    ambassadorName: user?.name,
    amount,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  payouts.push(newPayout);
  localStorage.setItem(DB_KEYS.PAYOUTS, JSON.stringify(payouts));
  return newPayout;
};

export const markPayoutAsPaid = (payoutId: string): Payout | null => {
  const payouts = getPayouts();
  const index = payouts.findIndex((p) => p.id === payoutId);
  if (index === -1) return null;
  payouts[index] = { 
    ...payouts[index], 
    status: 'paid',
    paidAt: new Date().toISOString(),
  };
  localStorage.setItem(DB_KEYS.PAYOUTS, JSON.stringify(payouts));
  return payouts[index];
};

// Leaderboard
export const getLeaderboard = (period: 'daily' | 'weekly' | 'monthly' = 'daily'): LeaderboardEntry[] => {
  const sales = getSales();
  const users = getUsers();
  const ambassadors = users.filter((u) => u.role === 'ambassador');

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfDay);
  startOfWeek.setDate(startOfDay.getDate() - startOfDay.getDay());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  let filteredSales = sales.filter((s) => s.status === 'approved' || s.status === 'paid');

  if (period === 'daily') {
    filteredSales = filteredSales.filter((s) => new Date(s.createdAt) >= startOfDay);
  } else if (period === 'weekly') {
    filteredSales = filteredSales.filter((s) => new Date(s.createdAt) >= startOfWeek);
  } else if (period === 'monthly') {
    filteredSales = filteredSales.filter((s) => new Date(s.createdAt) >= startOfMonth);
  }

  const leaderboard: LeaderboardEntry[] = ambassadors.map((user) => {
    const userSales = filteredSales.filter((s) => s.userId === user.id);
    const totalSales = userSales.reduce((sum, s) => sum + s.amount, 0);
    const totalCommission = userSales.reduce((sum, s) => sum + s.commission, 0);
    
    return {
      userId: user.id,
      name: user.name,
      referralCode: user.referralCode,
      totalSales,
      totalCommission,
      rank: 0,
    };
  });

  // Sort by total sales descending
  leaderboard.sort((a, b) => b.totalSales - a.totalSales);
  
  // Assign ranks
  leaderboard.forEach((entry, index) => {
    entry.rank = index + 1;
  });

  return leaderboard.slice(0, 10);
};

// Dashboard Stats
export const getDashboardStats = (): DashboardStats => {
  const users = getUsers();
  const sales = getSales();
  const ambassadors = users.filter((u) => u.role === 'ambassador');
  
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  const dailySales = sales.filter((s) => new Date(s.createdAt) >= startOfDay);
  const approvedSales = sales.filter((s) => s.status === 'approved' || s.status === 'paid');
  
  return {
    totalAmbassadors: ambassadors.length,
    totalSales: sales.length,
    pendingSales: sales.filter((s) => s.status === 'pending').length,
    totalCommissions: approvedSales.reduce((sum, s) => sum + s.commission, 0),
    dailySales: dailySales.length,
    dailyCommissions: dailySales
      .filter((s) => s.status === 'approved' || s.status === 'paid')
      .reduce((sum, s) => sum + s.commission, 0),
  };
};

// Auth Operations
export const setCurrentUser = (user: User | null): void => {
  if (user) {
    localStorage.setItem(DB_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(DB_KEYS.CURRENT_USER);
  }
};

export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem(DB_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
};

// OTP Operations (Mock)
export const generateOTP = (phone: string): string => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otps = JSON.parse(localStorage.getItem(DB_KEYS.OTP_STORAGE) || '{}');
  otps[phone] = { otp, expires: Date.now() + 5 * 60 * 1000 }; // 5 minutes
  localStorage.setItem(DB_KEYS.OTP_STORAGE, JSON.stringify(otps));
  return otp;
};

export const verifyOTP = (phone: string, otp: string): boolean => {
  const otps = JSON.parse(localStorage.getItem(DB_KEYS.OTP_STORAGE) || '{}');
  const record = otps[phone];
  if (!record) return false;
  if (Date.now() > record.expires) return false;
  return record.otp === otp;
};

// Clear Database (for testing)
export const clearDatabase = (): void => {
  Object.values(DB_KEYS).forEach((key) => localStorage.removeItem(key));
};
