import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()], // No viteSingleFile()
  server: {
    port: 4000,
    strictPort: true,
  },
});