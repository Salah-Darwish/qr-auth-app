import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

interface User {
  id: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  loginState: (user: User, token: string) => Promise<void>;
  logoutState: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,
  loginState: async (user, token) => {
    await SecureStore.setItemAsync('token', token);
    set({ user, token, isLoading: false });
  },
  logoutState: async () => {
    await SecureStore.deleteItemAsync('token');
    set({ user: null, token: null, isLoading: false });
  },
  setLoading: (loading) => set({ isLoading: loading }),
}));
