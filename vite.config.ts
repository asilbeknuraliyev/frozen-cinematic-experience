import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig(({ command, isPreview }) => ({
  base:
    command === "build" || isPreview ? "/frozen-cinematic-experience/" : "/",
  plugins: [react(), tailwind()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          webgl: ["three"],
          motion: ["framer-motion", "gsap", "gsap/ScrollTrigger", "lenis"],
        },
      },
    },
  },
}));
