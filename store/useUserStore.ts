import { create } from "zustand";

interface UserState {
  userId: string | null;
  setUser: (id: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
  userId: null,
  setUser: (id) => set({ userId: id }),
}));
