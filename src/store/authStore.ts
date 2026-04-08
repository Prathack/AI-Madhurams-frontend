import { create } from "zustand";
import { persist } from "zustand/middleware";
import { loginUser, logoutUser } from "@/lib/api";

interface AuthState {
    isLoggedIn: boolean;
    user: {
        name: string;
        email: string;
    } | null;
    login: () => Promise<void>;
    logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            isLoggedIn: false,
            user: null,
            login: async () => {
                try {
                    await loginUser();
                    set({
                        isLoggedIn: true,
                        user: { name: "Indian Student", email: "student@antigravity.ai" }
                    });
                } catch (error) {
                    console.error("Login failed", error);
                }
            },
            logout: async () => {
                try {
                    await logoutUser();
                    set({ isLoggedIn: false, user: null });
                } catch (error) {
                    console.error("Logout failed", error);
                }
            },
        }),
        {
            name: "auth-storage",
        }
    )
);
