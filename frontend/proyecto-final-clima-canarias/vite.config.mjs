import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite transforma JSX y prepara los archivos optimizados que publica Vercel.
export default defineConfig({ plugins: [react()] });
