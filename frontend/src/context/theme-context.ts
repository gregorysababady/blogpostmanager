import { createContext } from "react";

export type ThemeContextValue = {
	/** Stored choice: "light", "dark" or "system" */
	theme: string;
	/** Theme actually applied to <html> */
	resolvedTheme: string | undefined;
	setTheme: (theme: string) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);
