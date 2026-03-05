import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '@/types';
import { 
  getCurrentUser, 
  setCurrentUser as setStoredUser,
  getUserByPhone, 
  createUser,
  updateUser as updateUserInDb,
  generateOTP,
  verifyOTP,
  initializeDatabase
} from '@/services/database';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (phone: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (userData: {
    name: string;
    phone: string;
    university: string;
    course: string;
    yearOfStudy: string;
    password: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  sendOTP: (phone: string) => Promise<{ success: boolean; otp?: string }>;
  verifyPhoneOTP: (phone: string, otp: string) => Promise<boolean>;
  updateUser: (updates: Partial<User>) => User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize database with sample data
    initializeDatabase();
    
    // Check for existing session
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setIsLoading(false);
  }, []);

  const login = async (phone: string, _password: string) => {
    try {
      // In a real app, you'd hash and compare passwords
      // For this demo, we'll accept any password for existing users
      const existingUser = getUserByPhone(phone);
      
      if (!existingUser) {
        return { success: false, error: 'User not found. Please register.' };
      }

      // Store user session
      setStoredUser(existingUser);
      setUser(existingUser);
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Login failed. Please try again.' };
    }
  };

  const register = async (userData: {
    name: string;
    phone: string;
    university: string;
    course: string;
    yearOfStudy: string;
    password: string;
  }) => {
    try {
      // Check if user already exists
      const existingUser = getUserByPhone(userData.phone);
      if (existingUser) {
        return { success: false, error: 'Phone number already registered.' };
      }

      // Create new user
      const newUser = createUser(userData);
      
      // Auto login after registration
      setStoredUser(newUser);
      setUser(newUser);
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Registration failed. Please try again.' };
    }
  };

  const updateUser = (updates: Partial<User>): User | null => {
    if (!user) return null;
    const updated = updateUserInDb(user.id, updates);
    if (updated) {
      setStoredUser(updated);
      setUser(updated);
    }
    return updated;
  };

  const logout = () => {
    setStoredUser(null);
    setUser(null);
  };

  const sendOTP = async (phone: string) => {
    const otp = generateOTP(phone);
    console.log(`OTP for ${phone}: ${otp}`); // For demo purposes
    return { success: true, otp }; // Return OTP for demo
  };

  const verifyPhoneOTP = async (phone: string, otp: string) => {
    return verifyOTP(phone, otp);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        sendOTP,
        verifyPhoneOTP,
        updateUser,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
