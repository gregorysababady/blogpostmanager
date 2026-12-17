import {
	useCallback,
	useEffect,
	useMemo,
	useState,
	type ReactNode,
} from "react";
import { authApi } from "../api/auth";
import { setUnauthorizedHandler } from "../api/client";
import { tokenStorage } from "../api/token";
import type { AuthUser, LoginInput, RegisterInput } from "../types";
import { AuthContext, type AuthStatus } from "./auth-context";
import { useQueryClient } from "@tanstack/react-query";

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<AuthUser | null>(null);
	const [status, setStatus] = useState<AuthStatus>(() =>
		tokenStorage.get() ? "loading" : "anonymous",
	);
	const queryClient = useQueryClient();
	// ...

	const logout = useCallback(() => {
		tokenStorage.clear();
		queryClient.clear(); // forget every cached query from this session
		setUser(null);
		setStatus("anonymous");
	}, [queryClient]);

	// On page load: if a token is stored, ask the API who it belongs to
	useEffect(() => {
		if (!tokenStorage.get()) return;

		let cancelled = false;
		authApi
			.me()
			.then((me) => {
				if (cancelled) return;
				setUser(me);
				setStatus("authenticated");
			})
			.catch(() => {
				if (!cancelled) logout(); // expired or invalid token
			});

		return () => {
			cancelled = true;
		};
	}, [logout]);

	// Any request that gets a 401 while logged in triggers a logout
	useEffect(() => {
		setUnauthorizedHandler(logout);
		return () => setUnauthorizedHandler(null);
	}, [logout]);

	const login = useCallback(async (input: LoginInput) => {
		const { accessToken } = await authApi.login(input);
		tokenStorage.set(accessToken);
		try {
			const me = await authApi.me();
			setUser(me);
			setStatus("authenticated");
		} catch (error) {
			tokenStorage.clear();
			throw error;
		}
	}, []);

	const register = useCallback(
		async (input: RegisterInput) => {
			await authApi.register(input);
			await login(input); // log in right after signing up
		},
		[login],
	);

	const value = useMemo(
		() => ({ user, status, login, register, logout }),
		[user, status, login, register, logout],
	);

	return (
		<AuthContext.Provider value={value}>{children}</AuthContext.Provider>
	);
}
