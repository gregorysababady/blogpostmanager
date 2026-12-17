import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
	const rootEnv = loadEnv(mode, "..", ""); // ../.env, ../.env.development (backend settings)

	const appPort = Number(rootEnv.APP_PORT) || 8080;
	const apiTarget = `http://localhost:${rootEnv.API_PORT || 8080}`;

	return {
		plugins: [react(), tailwindcss()],
		server: {
			port: appPort,
			proxy: {
				"/api": apiTarget,
			},
		},
	};
});
