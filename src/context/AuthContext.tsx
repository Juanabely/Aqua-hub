import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'sponsor';
  connectionStatus: 'active' | 'inactive' | 'pending';
  isActive: boolean;
  isEmailVerified: boolean;
  monthlyContribution?: number;
  totalContributions?: number;
  location?: {
    type: string;
    coordinates: [number, number];
    address: string;
  };
  lastPaymentDate?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, password: string, inviteToken?: string) => Promise<{ success: boolean; error?: string }>;
  verifyEmail: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  updateLocation: (longitude: number, latitude: number, address?: string) => Promise<{ success: boolean; error?: string }>;
  updateMonthlyContribution: (amount: number) => Promise<{ success: boolean; error?: string }>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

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
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user && !!token;

  // Initialize auth state from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }

    setIsLoading(false);
  }, []);

  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  };

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const data = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Login failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (name: string, email: string, password: string, inviteToken?: string) => {
    try {
      setIsLoading(true);
      await apiCall('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, inviteToken }),
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Signup failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyEmail = async (email: string, otp: string) => {
    try {
      setIsLoading(true);
      const data = await apiCall('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ email, otp }),
      });

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Email verification failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const updateProfile = async (data: Partial<User>) => {
    try {
      const response = await apiCall('/api/users/profile', {
        method: 'PUT',
        body: JSON.stringify(data),
      });

      setUser(response);
      localStorage.setItem('user', JSON.stringify(response));

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Profile update failed' };
    }
  };

  const updateLocation = async (longitude: number, latitude: number, address?: string) => {
    try {
      const response = await apiCall('/api/users/location', {
        method: 'PUT',
        body: JSON.stringify({ longitude, latitude, address }),
      });

      setUser(prev => prev ? { ...prev, location: response.location } : null);
      if (user) {
        const updatedUser = { ...user, location: response.location };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Location update failed' };
    }
  };

  const updateMonthlyContribution = async (amount: number) => {
    try {
      await apiCall('/api/payments/update-monthly-contribution', {
        method: 'POST',
        body: JSON.stringify({ amount }),
      });

      setUser(prev => prev ? { ...prev, monthlyContribution: amount } : null);
      if (user) {
        const updatedUser = { ...user, monthlyContribution: amount };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Monthly contribution update failed' };
    }
  };

  const refreshUser = async () => {
    try {
      const data = await apiCall('/api/auth/me');
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
    } catch (error) {
      console.error('Error refreshing user data:', error);
      logout();
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    signup,
    verifyEmail,
    logout,
    updateProfile,
    updateLocation,
    updateMonthlyContribution,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
