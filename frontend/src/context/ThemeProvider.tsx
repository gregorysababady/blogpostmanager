import { useTheme } from "@heroui/react";
import type { ReactNode } from "react";
import { ThemeContext } from "./theme-context";

/** The single HeroUI theme controller of the app (applies the class on <html>). */
export function ThemeProvider({ children }: { children: ReactNode }) {
	const value = useTheme("system");
	return (
		<ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
	);
}
