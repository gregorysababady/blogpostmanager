const STORAGE_KEY = "bpm.accessToken";

/**
 * Persists the JWT in localStorage so the user stays logged in after a refresh.
 * Every access is wrapped in try/catch: localStorage can be unavailable
 * (private browsing, blocked storage).
 */
export const tokenStorage = {
	get(): string | null {
		try {
			return localStorage.getItem(STORAGE_KEY);
		} catch {
			return null;
		}
	},

	set(token: string): void {
		try {
			localStorage.setItem(STORAGE_KEY, token);
		} catch {
			// Storage unavailable: the user stays logged in until the page is closed
		}
	},

	clear(): void {
		try {
			localStorage.removeItem(STORAGE_KEY);
		} catch {
			// Nothing to clear
		}
	},
};
