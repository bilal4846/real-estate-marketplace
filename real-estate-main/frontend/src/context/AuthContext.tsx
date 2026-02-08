import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

export type UserRole = 'buyer' | 'seller' | 'agent';

export interface User {
  _id?: string;
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  savedProperties?: string[];
  phone?: string;

  // NEW: Profile fields jo backend mein hain
  profilePhoto?: string;
  profileCompleted?: boolean;

  // Common profile fields
  city?: string;
  areas?: string[];
  bio?: string;

  // Role-specific nested objects
  agentInfo?: {
    yearsExperience?: number;
    specialties?: string[];
    serviceLocations?: string[];
    companyName?: string;
    languages?: string[];
    totalDealsClosed?: number;
    officeAddress?: string;
    responseTime?: string;
    gallery?: string[];
  };

  sellerInfo?: {
    sellerType?: string;
    numProperties?: number;
    preferredContact?: string;
    availability?: string;
    companyName?: string;
    gallery?: string[];
  };

  // UPDATED BUYER INFO — Ab yeh sab fields support karta hai
  buyerInfo?: {
    buyerType?: string;                    // e.g. 'first-time', 'investor'
    purpose?: string;                      // 'own', 'investment', 'rental'
    budgetMin?: number;                    // Min budget (alag field)
    budgetMax?: number;                    // Max budget (alag field)
    propertyTypes?: string[];              // ['House', 'Apartment', ...] → ab propertyTypes
    bedrooms?: number;                     // Number of bedrooms
    bathrooms?: number;                    // Optional: bathrooms bhi add kar sakte ho baad mein
    timeline?: string;                     // 'immediate', '3months', 'flexible'
    financing?: string;                    // 'cash', 'loan', 'installment'
    preferredContact?: string;             // 'phone', 'whatsapp', 'email'
  };

  // Add any other fields you might need later
  age?: number;
  completionPercentage?: number;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string, role: UserRole, phone?: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user data on mount
    const initializeAuth = () => {
      const storedUser = localStorage.getItem('user');
      const token = localStorage.getItem('token');
      if (storedUser && token) {
        try {
          const userData: User = JSON.parse(storedUser);
          console.log('Restored User from localStorage:', userData);
          setUser(userData);
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } catch (error) {
          console.error('Error parsing user data:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        }
      } else {
        console.log('No user or token found on mount');
        setUser(null);
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password,
      });

      if (response.data._id && response.data.token) {
        const backendUser = response.data;

        const userData: User = {
          _id: backendUser._id,
          id: backendUser._id,
          name: backendUser.name || 'Unknown',
          email: backendUser.email || '',
          role: backendUser.role || 'buyer',
          avatar: backendUser.avatar || '',
          profilePhoto: backendUser.profilePhoto || '',
          phone: backendUser.phone || '',
          savedProperties: backendUser.savedProperties || [],
          profileCompleted: backendUser.profileCompleted ?? false,

          // Common fields
          city: backendUser.city,
          areas: backendUser.areas || [],
          bio: backendUser.bio || '',
          age: backendUser.age,

          // Role-specific FULL nested objects
          agentInfo: backendUser.agentInfo || {},
          sellerInfo: backendUser.sellerInfo || {},
          buyerInfo: backendUser.buyerInfo || {}, // Ab yeh poora updated structure support karega

          completionPercentage: backendUser.completionPercentage,
        };

        setUser(userData);
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(userData));
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
        setIsLoading(false);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login Error:', error);
      setIsLoading(false);
      return false;
    }
  };

  const register = async (name: string, email: string, password: string, role: UserRole, phone?: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/auth/register', {
        name,
        email,
        password,
        role,
        phone,
      });
      console.log('Register Response:', response.data);

      if (response.data._id) {
        const loginSuccess = await login(email, password);
        setIsLoading(false);
        return loginSuccess;
      } else {
        console.log('Register Failed: No _id in response');
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      console.error('Register Error:', error.response?.data || error.message);
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    console.log('Logout: Clearing user data and token');
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
  };

  const value: AuthContextType = {
    user,
    login,
    register,
    logout,
    isLoading,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};