import { create } from 'zustand';
import { User } from 'firebase/auth';

export type UserRole = 'learner' | 'contentManager' | 'superAdmin';

interface AuthState {
  user: User | null;
  userRole: UserRole | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setUserRole: (role: UserRole | null) => void;
  setLoading: (loading: boolean) => void;
  signOut: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  userRole: null,
  isLoading: true,
  setUser: (user) => set({ user, isLoading: false }),
  setUserRole: (userRole) => set({ userRole }),
  setLoading: (isLoading) => set({ isLoading }),
  signOut: () => set({ user: null, userRole: null }),
}));
