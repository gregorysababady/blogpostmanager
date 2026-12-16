import type {
	AuthUser,
	LoginInput,
	LoginResponse,
	RegisteredUser,
	RegisterInput,
} from "../types";
import { apiFetch } from "./client";

export const authApi = {
	login: (input: LoginInput) =>
		apiFetch<LoginResponse>("/auth/login", { method: "POST", body: input }),

	register: (input: RegisterInput) =>
		apiFetch<RegisteredUser>("/auth/register", {
			method: "POST",
			body: input,
		}),

	me: () => apiFetch<AuthUser>("/auth/me"),
};
