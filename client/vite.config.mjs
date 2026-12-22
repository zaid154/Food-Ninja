import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiUrl = env.VITE_API_URL || env.REACT_APP_API_URL || env.API_URL || "";

  return {
    plugins: [react(), tailwindcss()],
    server: { port: 1234 },
    preview: { port: 1234 },
    define: {
      // Keep process.env compatibility for Jest (CommonJS Babel) and existing Vercel env vars
      "process.env.REACT_APP_API_URL": JSON.stringify(apiUrl),
      "process.env.API_URL": JSON.stringify(env.API_URL || ""),
    },
  };
});
