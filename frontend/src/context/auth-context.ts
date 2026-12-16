import { createContext } from "react";
import type { AuthUser, LoginInput, RegisterInput } from "../types";

export type AuthStatus = "loading" | "authenticated" | "anonymous";

export type AuthContextValue = {
	user: AuthUser | null;
	status: AuthStatus;
	login: (input: LoginInput) => Promise<void>;
	register: (input: RegisterInput) => Promise<void>;
	logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
