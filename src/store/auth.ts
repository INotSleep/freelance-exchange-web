import { create } from "zustand";
import { persist } from "zustand/middleware";

type AuthState = {
	// "Bearer <jwt>" exactly as POST /auth/login returns it
	token: string | null;
	email: string | null;
	// set when the API rejects the token, the layout then sends the user to /login
	sessionExpired: boolean;
	login: (token: string, email: string) => void;
	logout: () => void;
	expireSession: () => void;
};

export const useAuthStore = create<AuthState>()(
	persist(
		(set) => ({
			token: null,
			email: null,
			sessionExpired: false,
			login: (token, email): void => {
				set({ token, email, sessionExpired: false });
			},
			logout: (): void => {
				set({ token: null, email: null, sessionExpired: false });
			},
			expireSession: (): void => {
				set({ token: null, email: null, sessionExpired: true });
			},
		}),
		{
			name: "freelance-auth",
			partialize: (state) => ({ token: state.token, email: state.email }),
		}
	)
);
